/** Niveaux (migration 81) des objets, sorts, structures (types) et monstres (types).
 *  Niveau 1 = l'élément de base ; niveau n = copie cachée (`level_of` = base, `level` = n) avec TOUTES ses caractéristiques, éditée en admin
 *  comme l'élément ; `xp_cost` = XP du joueur pour passer au niveau n. Monter : objet du sac, sort appris, structure du joueur → remplacés par
 *  la copie du niveau suivant ; invocation → +l'écart des caractéristiques entre les deux niveaux de son type. */
import { fail, log } from '../lib/db.js';
export const LEVEL_TABLES = { item: 'items', spell: 'spells', building: 'buildings', monster: 'monsters' } as const;
export type LevelKind = keyof typeof LEVEL_TABLES;
const SKIP = new Set(['id', 'name', 'level_of', 'level', 'xp_cost']);
const colsOf = async (db: any, table: string) => (await db.query(
  `SELECT column_name c FROM information_schema.columns WHERE table_schema=current_schema() AND table_name=$1 AND (column_default IS NULL OR column_default NOT LIKE 'nextval%') ORDER BY ordinal_position`, [table])).rows.map((r: any) => r.c as string);
/** Lignes liées recopiées avec un niveau : sorts liés (objet, structure), capacités / équipement / butin (monstre). */
const LINKED: Record<LevelKind, [string, string, string?][]> = {
  item: [['entity_spells', 'ref_id', "kind='item'"]], building: [['entity_spells', 'ref_id', "kind='building'"]], spell: [],
  monster: [['monster_spells', 'monster_id'], ['monster_equips', 'monster_id'], ['monster_loot', 'monster_id']] };
async function copyLinked(db: any, kind: LevelKind, from: number, to: number) {
  for (const [t, fk, where] of LINKED[kind]) {
    const cols = (await colsOf(db, t)).filter(c => c !== fk);
    await db.query(`INSERT INTO ${t}(${fk},${cols.join(',')}) SELECT $2,${cols.join(',')} FROM ${t} WHERE ${fk}=$1${where ? ` AND ${where}` : ''}`, [from, to]);
  }
}
export async function baseOf(db: any, kind: LevelKind, id: number) {
  const { rows: [r] } = await db.query(`SELECT * FROM ${LEVEL_TABLES[kind]} WHERE id=$1`, [id]); if (!r) fail(404, 'Élément inconnu');
  if (r.level_of) return (await db.query(`SELECT * FROM ${LEVEL_TABLES[kind]} WHERE id=$1`, [r.level_of])).rows[0];
  return r;
}
/** Niveaux d'un élément (base en tête, niveau 1). */
export async function levelsOf(db: any, kind: LevelKind, id: number) {
  const b = await baseOf(db, kind, id);
  const { rows } = await db.query(`SELECT id, name, level, xp_cost FROM ${LEVEL_TABLES[kind]} WHERE id=$1 OR level_of=$1 ORDER BY level`, [b.id]);
  return { base: b.id, levels: rows.map((r: any) => (r.id === b.id ? { ...r, level: 1, xp_cost: 0 } : r)) };
}
function levelable(kind: LevelKind, b: any) {
  if (kind === 'building' && !b.is_type) fail(409, 'Les niveaux se règlent sur un type de structure');
  if (kind === 'monster' && b.data?.placed) fail(409, 'Les niveaux se règlent sur le type du monstre, pas sur un monstre posé');
}
/** Ajoute le niveau suivant : copie du DERNIER niveau (toutes ses caractéristiques et ses liens). */
export async function addLevel(db: any, kind: LevelKind, id: number) {
  const b = await baseOf(db, kind, id); levelable(kind, b);
  const { levels } = await levelsOf(db, kind, b.id), last = levels[levels.length - 1], n = last.level + 1, t = LEVEL_TABLES[kind];
  if (n > 100) fail(409, '100 niveaux au plus');
  const cols = (await colsOf(db, t)).filter(c => !SKIP.has(c)), extra = kind === 'item' || kind === 'spell' ? ', shop=false' : '';
  const { rows: [row] } = await db.query(`INSERT INTO ${t}(name,level_of,level,xp_cost,${cols.join(',')}) SELECT $2,$3,$4,0,${cols.join(',')} FROM ${t} WHERE id=$1 RETURNING id`,
    [last.id, `${b.name} · niv. ${n}`, b.id, n]);
  if (extra) await db.query(`UPDATE ${t} SET shop=false WHERE id=$1`, [row.id]);
  await copyLinked(db, kind, last.id, row.id);
  return { id: row.id, level: n };
}
/** Retire le DERNIER niveau, s'il n'est détenu par personne. */
export async function dropLevel(db: any, kind: LevelKind, id: number) {
  const { rows: [r] } = await db.query(`SELECT * FROM ${LEVEL_TABLES[kind]} WHERE id=$1`, [id]); if (!r?.level_of) fail(409, 'Le niveau 1 est l\'élément lui-même');
  if ((await db.query(`SELECT 1 FROM ${LEVEL_TABLES[kind]} WHERE level_of=$1 AND level > $2`, [r.level_of, r.level])).rowCount) fail(409, 'Retirez d\'abord les niveaux au-dessus');
  const used = { item: 'SELECT 1 FROM character_items WHERE item_id=$1', spell: 'SELECT 1 FROM character_spells WHERE spell_id=$1',
    building: 'SELECT 1 FROM buildings WHERE type_id=$1', monster: 'SELECT 1 FROM summons WHERE monster_id=$2 AND level >= $3' }[kind];
  if ((await db.query(used, kind === 'monster' ? [id, r.level_of, r.level] : [id])).rowCount) fail(409, 'Ce niveau est détenu par des joueurs');
  await db.query(`DELETE FROM ${LEVEL_TABLES[kind]} WHERE id=$1`, [id]);
}
const nextRow = async (db: any, kind: LevelKind, baseId: number, level: number) =>
  (await db.query(`SELECT * FROM ${LEVEL_TABLES[kind]} WHERE level_of=$1 AND level=$2`, [baseId, level + 1])).rows[0];
/** Niveau suivant d'un élément (SQL de sous-requête pour les listes du jeu) : { level, xp } ou null. */
export const NEXT_SQL = (t: string, alias: string) =>
  `(SELECT json_build_object('level', n.level, 'xp', n.xp_cost) FROM ${t} n WHERE n.level_of=COALESCE(${alias}.level_of, ${alias}.id) AND n.level=${alias}.level+1)`;
const SUMMON_STATS = ['hp_max', 'energy_max', 'divine_energy_max', 'recovery', 'see', 'strength', 'agility', 'armor', 'magic_armor'];
const RESERVE: Record<string, string> = { hp_max: 'hp_current', energy_max: 'energy_current', divine_energy_max: 'divine_energy_current' };
/** Le joueur monte l'un de ses éléments au niveau suivant, en payant l'XP de ce niveau. */
export async function levelUp(db: any, me: any, kind: 'item' | 'spell' | 'building' | 'summon', id: number) {
  let next: any, apply: () => Promise<void>, label: string;
  if (kind === 'item') {
    const { rows: [h] } = await db.query(`SELECT ci.ctid::text tid, i.* FROM character_items ci JOIN items i ON i.id=ci.item_id
      WHERE ci.character_id=$1 AND ci.item_id=$2 AND ci.equipped_slot IS NULL AND NOT COALESCE(ci.in_chest, false) LIMIT 1`, [me.id, id]);
    if (!h) fail(404, 'Objet absent de votre sac (déséquipez-le d\'abord)');
    next = await nextRow(db, 'item', h.level_of ?? h.id, h.level); label = h.name;
    apply = async () => { await db.query('UPDATE character_items SET item_id=$2 WHERE ctid=$1::tid AND character_id=$3', [h.tid, next.id, me.id]); };
  } else if (kind === 'spell') {
    const { rows: [s] } = await db.query('SELECT s.* FROM character_spells cs JOIN spells s ON s.id=cs.spell_id WHERE cs.character_id=$1 AND cs.spell_id=$2', [me.id, id]);
    if (!s) fail(404, 'Sort non appris');
    next = await nextRow(db, 'spell', s.level_of ?? s.id, s.level); label = s.name;
    apply = async () => { await db.query('UPDATE character_spells SET spell_id=$3 WHERE character_id=$1 AND spell_id=$2', [me.id, id, next.id]);
      await db.query('UPDATE spell_cooldowns SET spell_id=$3 WHERE character_id=$1 AND spell_id=$2', [me.id, id, next.id]); };
  } else if (kind === 'building') {
    const { rows: [b] } = await db.query('SELECT b.name, t.* FROM buildings b JOIN buildings t ON t.id=b.type_id WHERE b.id=$1 AND b.owner_id=$2', [id, me.id]);
    if (!b) fail(404, 'Structure introuvable (la vôtre, d\'un type)');
    next = await nextRow(db, 'building', b.level_of ?? b.id, b.level); label = b.name;
    apply = async () => { await db.query('UPDATE buildings SET type_id=$2, level=$3 WHERE id=$1', [id, next.id, next.level]);
      const { INHERIT, propagate } = await import('./structTypes.js'); await propagate(db, next.id, [...INHERIT, 'data']); };
  } else {
    const { rows: [s] } = await db.query('SELECT * FROM summons WHERE id=$1 AND owner_id=$2', [id, me.id]); if (!s) fail(404, 'Invocation introuvable');
    if (!s.monster_id) fail(409, 'Invocation sans type');
    const cur = s.level > 1 ? (await db.query('SELECT * FROM monsters WHERE level_of=$1 AND level=$2', [s.monster_id, s.level])).rows[0] : (await db.query('SELECT * FROM monsters WHERE id=$1', [s.monster_id])).rows[0];
    next = await nextRow(db, 'monster', s.monster_id, s.level); label = s.name;
    apply = async () => {
      const sets = SUMMON_STATS.map(k => [k, (Number(next[k]) || 0) - (Number(cur?.[k]) || 0)] as const).filter(([, d]) => d)
        .map(([k, d]) => `${k}=GREATEST(0, ${k}+${d})${RESERVE[k] ? `, ${RESERVE[k]}=LEAST(GREATEST(0, ${RESERVE[k]}+${d}), GREATEST(0, ${k}+${d}))` : ''}${k === 'strength' ? `, damage=GREATEST(0, damage+${d})` : ''}`);
      await db.query(`UPDATE summons SET level=level+1${sets.length ? ', ' + sets.join(', ') : ''} WHERE id=$1`, [id]); };
  }
  if (!next) fail(409, `${label} est à son niveau maximal`);
  if (Number(me.xp) < next.xp_cost) fail(409, `XP insuffisante (${next.xp_cost})`);
  await db.query('UPDATE characters SET xp=xp-$2 WHERE id=$1', [me.id, next.xp_cost]);
  await apply();
  await log(db, me.id, `${label} : niveau ${next.level} (−${next.xp_cost} XP)`);
  return { ok: true, level: next.level, cost: next.xp_cost };
}
