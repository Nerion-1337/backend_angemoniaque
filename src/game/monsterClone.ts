/**
 * Monstre posé sur une carte = copie COMPLÈTE de son type (migration 9L) : modifier l'un ne change jamais l'autre. Le lien `data.prototype`
 * ne sert plus qu'à savoir de quel type il vient (listes, plafonds, parties équipables). « Appliquer aux monstres posés » (routes/admin/
 * monsterApply.ts) recopie des réglages choisis du type.
 */
import { fail } from '../lib/db.js'; import { attachDivine } from './respawn.js';
/** Réglages de la fiche du type recopiés sur le monstre posé, et proposés par « Appliquer aux monstres posés ». */
export const TYPE_FIELDS = ['hp_max', 'recovery', 'energy_max', 'divine_energy_max', 'strength', 'agility', 'armor', 'magic_armor', 'range', 'see', 'rank', 'xp_reward', 'xp_hit', 'gold_current',
  'rarity', 'locomotion', 'air_toggle_cost', 'ground_immune', 'ai_aggro', 'ai_combat', 'ai_flee', 'ai_flee_hp', 'size', 'model', 'icon'] as const;
/** Réglages propres à un monstre posé, seulement initialisés depuis le type. */
const RESPAWN_FIELDS = ['respawn', 'respawn_limits', 'reincarnate_delay_h', 'divine_family', 'guards_item'];
/** Nom montré aux joueurs : « Loup #12 » → « Loup » (le numéro distingue les monstres dans l'admin). */
export const shownName = (n: string) => n.replace(/ #\d+$/, '');
/** Premier numéro libre de « Nom #n ». */
export async function nextNumber(db: any, name: string) {
  return (await db.query(`SELECT COALESCE(max(substring(name from '#([0-9]{1,8})$')::int), 0)+1 n FROM monsters WHERE starts_with(name, $1) AND substr(name, $2::int) ~ '^[0-9]{1,8}$'`, [`${name} #`, name.length + 3])).rows[0].n as number;
}
/** Crée la copie d'un type (sans la poser). `kind` : placed (posé par l'admin) ou spawned (sauvage, règle d'apparition). */
export async function cloneMonster(db: any, type: any, kind: 'placed' | 'spawned', n: number): Promise<number> {
  const cols = [...TYPE_FIELDS, ...(kind === 'placed' ? RESPAWN_FIELDS : ['guards_item'])].join(',');
  const { rows: [r] } = await db.query(`INSERT INTO monsters(name,data,hp_current,energy_current,divine_energy_current,${cols})
    SELECT $2, jsonb_build_object($3::text, true, 'prototype', id, 'behavior', COALESCE(data->>'behavior', 'passif')), hp_max, energy_max, COALESCE(divine_energy_max, 0), ${cols} FROM monsters WHERE id=$1 RETURNING id`, [type.id, `${type.name} #${n}`, kind]);
  await copySpells(db, type.id, [r.id]);
  await db.query('INSERT INTO monster_equips(monster_id,item_id,slot) SELECT $2,item_id,slot FROM monster_equips WHERE monster_id=$1', [type.id, r.id]);
  return r.id;
}
/** Capacités (sorts) du type recopiées sur ces monstres, à la place des leurs. */
export async function copySpells(db: any, typeId: number, ids: number[]) {
  await db.query('DELETE FROM monster_spells WHERE monster_id=ANY($1::int[])', [ids]);
  await db.query('INSERT INTO monster_spells(monster_id,spell_id,mode,target,radius) SELECT i.id, s.spell_id, s.mode, s.target, s.radius FROM monster_spells s CROSS JOIN unnest($2::int[]) i(id) WHERE s.monster_id=$1', [typeId, ids]);
}
export type PlaceOpts = { mapId: number; x: number; y: number; n?: number; gold?: number; reincarnateH?: number; respawn?: boolean; items?: boolean; resources?: boolean; divineLoot?: boolean; divineItem?: boolean; ai?: boolean; groupId?: number | null };
/** Pose un monstre du type sur une case déjà vérifiée : copie, butin choisi (objets / ressources / divins), ancrage sur sa case. */
export async function placeMonster(db: any, type: any, o: PlaceOpts) {
  const n = o.n ?? await nextNumber(db, type.name), id = await cloneMonster(db, type, 'placed', n);
  await db.query(`UPDATE monsters SET ai_home_x=$2, ai_home_y=$3, gold_current=COALESCE($4, gold_current), reincarnate_delay_h=COALESCE($5, reincarnate_delay_h), respawn=COALESCE($6, respawn),
    ai_enabled=$7, group_id=$8, divine_family=CASE WHEN $9::boolean THEN divine_family END WHERE id=$1`, [id, o.x, o.y, o.gold ?? null, o.reincarnateH ?? null, o.respawn ?? null, !!o.ai, o.groupId ?? null, o.divineItem !== false]);
  if (type.divine_family && o.divineItem !== false) await attachDivine(db, { id, divine_family: type.divine_family });
  const { rowCount: drops } = await db.query(`INSERT INTO monster_loot(monster_id,item_id,divine_id,resource,drop_rate,qty_min,qty_max) SELECT $2,item_id,divine_id,resource,drop_rate,qty_min,qty_max FROM monster_loot
    WHERE monster_id=$1 AND ((item_id IS NOT NULL AND $3) OR (resource IS NOT NULL AND $4) OR (divine_id IS NOT NULL AND $5)) ORDER BY id`, [type.id, id, !!o.items, !!o.resources, !!o.divineLoot]);
  await db.query('INSERT INTO positions(map_id,coord_x,coord_y,monsters_id) VALUES ($1,$2,$3,$4)', [o.mapId, o.x, o.y, id]);
  return { id, name: `${type.name} #${n}`, drops: drops ?? 0 };
}
/** SQL : suite « col=valeur » d'une mise à jour de caractéristiques ; un monstre vivant et plein le reste quand son maximum change, sinon sa
 *  réserve est seulement ramenée sous le nouveau maximum (un monstre mort reste mort). `val(col)` : expression de la nouvelle valeur. */
const RESERVE: Record<string, string> = { hp_max: 'hp_current', energy_max: 'energy_current', divine_energy_max: 'divine_energy_current' };
export const statSets = (cols: string[], val: (c: string) => string) => cols.flatMap(c => [`${c}=${val(c)}`, ...(RESERVE[c]
  ? [`${RESERVE[c]}=CASE WHEN m.${RESERVE[c]} > 0 AND m.${RESERVE[c]} >= m.${c} THEN ${val(c)} ELSE LEAST(m.${RESERVE[c]}, ${val(c)}) END`] : [])]).join(', ');
/** Type à poser : jamais un monstre déjà posé ni un niveau. */
export async function requireType(db: any, id: number) {
  const { rows: [t] } = await db.query('SELECT * FROM monsters WHERE id=$1', [id]);
  if (!t) fail(404, 'Monstre inconnu'); if (t.data?.prototype) fail(400, `${t.name} est un monstre déjà posé : choisissez son type`);
  return t;
}
