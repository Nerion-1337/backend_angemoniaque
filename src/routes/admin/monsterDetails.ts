import { assertNotInRanks } from '../../game/rankUp.js';
import { RarityKey, assertRarity } from '../../game/rarities.js';
import { def, router, z, P } from '../../lib/route.js'; import { pool, fail } from '../../lib/db.js';
import { Effects } from '../../game/spellEffects.js'; import { Cond } from '../../game/conditions.js';
import { audit } from '../../lib/audit.js'; import { bumpContent } from '../../game/content.js';
import { Usable, checkUsable } from './common.js'; import { GROUP, MONSTER_SLOTS } from '../inventory.js';
/**
 * Étape 2 — Phase 3b : catalogue global de sorts (base de sorts du jeu), capacités des
 * monstres (actives : sorts qu'ils peuvent LANCER ; passives : sorts appliqués EN CONTINU
 * sans consommation d'énergie, cible + périmètre — les auras de la phase 3 initiale sont
 * fusionnées ici), et parties du corps équipables par type (7 slots, style personnage).
 */
export const spellRoutes = router();
/**
 * Sort v2 (migration 63) : nom, description, rareté, plafond (nombre ou % des personnages qui le maîtrisent), XP par lancer, coûts
 * (énergie, énergie divine), délai de relance, effets (moteur v2) et conditions (prix du lanceur). `usableBy` : races qui peuvent le
 * lancer (migration 9G). Plus de genre, dégâts ni prix ; ces anciens champs sont ignorés.
 */
const Spell = z.object({
  name: z.string().max(80), description: z.string().max(400).optional(),
  rarity: RarityKey.optional(),
  capMode: z.enum(['none', 'count', 'percent']).optional(), capValue: z.number().min(0).max(1e9).nullable().optional(),
  energyCost: z.number().int().min(0).optional(),
  /** Énergie divine exigée en plus (0 par défaut), payée par le personnage (migration 42). */
  divineEnergyCost: z.number().int().min(0).max(1e6).optional(),
  /** Délai avant de pouvoir relancer le sort, en heures (décimales permises ; 0 = aucun), par lanceur (migration 43). */
  cooldownH: z.number().min(0).max(8760).optional(),
  /** Migration 79 : énergie par heure payée par le lanceur en plus du coût, pendant la durée des effets (sans durée : jusqu'à sa mort ;
   *  sort d'invocation : jusqu'au rappel ou à la mort de l'invocation). */
  upkeepPerH: z.number().int().min(0).max(1e6).optional(),
  /** Effets ({} = aucun) ; conditions (prix du lanceur). */
  effects: z.union([z.object({}).strict(), Effects]).optional(), conditions: z.union([z.object({}).strict(), Cond]).optional(),
  /** XP gagnée par le lanceur à chaque lancer réussi (migration 35), pondérée par l'écart de rang avec la cible. */
  xpUse: z.number().int().min(0).max(1e6).optional(),
  usableBy: Usable.optional()
});
/** Invocation : l'élément doit exister (monture = type de monstre montable). */
const SUMMON_SQL: Record<string, string> = { monster: 'SELECT 1 FROM monsters WHERE id=$1', item: 'SELECT 1 FROM items WHERE id=$1', building: 'SELECT 1 FROM buildings WHERE id=$1' };
async function checkSummon(e: any) {
  if (e?.summon && !(await pool.query(SUMMON_SQL[e.summon.kind], [e.summon.refId])).rowCount) fail(404, 'Élément à invoquer inconnu');
}
const capOf = (b: any) => (b.capMode === 'none' ? null : b.capValue ?? null);
def(spellRoutes, 'get', '/admin/content/spells', null, async c => {
  const q = c.req.query('q'), rarity = c.req.query('rarity');
  const where: string[] = ['s.level_of IS NULL'], args: any[] = [];   // niveaux (migration 81) : dans les onglets du sort
  if (q) { where.push(`s.name ILIKE $${args.push(`%${q}%`)}`); }
  if (rarity) { where.push(`s.rarity=$${args.push(rarity)}`); }
  // Décompte « appris par N » (personnages qui le possèdent) par sort.
  const { rows } = await pool.query(
    `SELECT s.*,COALESCE(l.n,0) learners FROM spells s
     LEFT JOIN (SELECT spell_id,count(*)::int n FROM character_spells GROUP BY spell_id) l ON l.spell_id=s.id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY s.name`, args);
  return rows;
});
def(spellRoutes, 'get', '/admin/content/spells/{id}', null, async c => {   // une fiche (onglets de niveaux, migration 81)
  const { rows: [row] } = await pool.query('SELECT * FROM spells WHERE id=$1', [P(c, 'id')]); if (!row) fail(404, 'Sort inconnu'); return row;
});
def(spellRoutes, 'post', '/admin/content/spells', Spell, async (c, b) => {
  await assertRarity(b.rarity);
  await checkSummon(b.effects); await checkUsable(b.usableBy);
  const { rows: [row] } = await pool.query(
    `INSERT INTO spells(name,energy_cost,description,rarity,effects,conditions,xp_use,divine_energy_cost,cooldown_h,cap_mode,cap_value,shop,upkeep_per_h,usable_by)
     VALUES ($1,COALESCE($2,10),$3,$4,$5,$6,$7,$8,$9,$10,$11,false,$12,$13) RETURNING *`,
    [b.name, b.energyCost ?? null, b.description ?? null, b.rarity ?? 'commun', JSON.stringify(b.effects ?? {}), JSON.stringify(b.conditions ?? {}), b.xpUse ?? 0, b.divineEnergyCost ?? 0, b.cooldownH ?? 0, b.capMode ?? 'none', capOf(b), b.upkeepPerH ?? 0, JSON.stringify([...new Set(b.usableBy ?? [])])]);
  await audit(c, 'spell.create', 'spell', row.id, null, b);
  return row;
});
def(spellRoutes, 'put', '/admin/content/spells/{id}', Spell.partial(), async (c, b) => {
  await assertRarity(b.rarity);
  await checkSummon(b.effects); await checkUsable(b.usableBy);
  const { rows: [row] } = await pool.query(
    `UPDATE spells SET name=COALESCE($2,name), energy_cost=COALESCE($3,energy_cost), description=COALESCE($4,description), rarity=COALESCE($5,rarity),
      effects=CASE WHEN $6::jsonb IS NULL THEN effects ELSE $6::jsonb END, conditions=CASE WHEN $7::jsonb IS NULL THEN conditions ELSE $7::jsonb END,
      xp_use=COALESCE($8,xp_use), divine_energy_cost=COALESCE($9,divine_energy_cost), cooldown_h=COALESCE($10,cooldown_h),
      cap_mode=COALESCE($11,cap_mode), cap_value=CASE WHEN $11::text IS NULL THEN cap_value ELSE $12 END, upkeep_per_h=COALESCE($13,upkeep_per_h), usable_by=COALESCE($14::jsonb,usable_by)
     WHERE id=$1 RETURNING *`,
    [P(c, 'id'), b.name, b.energyCost ?? null, b.description ?? null, b.rarity ?? null, b.effects !== undefined ? JSON.stringify(b.effects) : null, b.conditions !== undefined ? JSON.stringify(b.conditions) : null,
     b.xpUse ?? null, b.divineEnergyCost ?? null, b.cooldownH ?? null, b.capMode ?? null, b.capMode ? capOf(b) : null, b.upkeepPerH ?? null, b.usableBy ? JSON.stringify([...new Set(b.usableBy)]) : null]);
  if (!row) fail(404, 'Sort inconnu');
  await audit(c, 'spell.update', 'spell', P(c, 'id'), null, b);
  return row;
});
def(spellRoutes, 'delete', '/admin/content/spells/{id}', null, async c => {
  if ((await pool.query('SELECT 1 FROM character_spells WHERE spell_id=$1', [P(c, 'id')])).rowCount) fail(409, 'Sort appris par des joueurs');
  await assertNotInRanks(pool, 'spell', P(c, 'id'));
  const r = await pool.query('DELETE FROM spells WHERE id=$1 RETURNING id', [P(c, 'id')]);
  if (!r.rowCount) fail(404, 'Sort inconnu');
  await audit(c, 'spell.delete', 'spell', P(c, 'id'), null, null);
  return { ok: true };
});

/** Capacités, équipement et parties équipables du monstre (sous-collections). */
export const monsterDetailRoutes = router();
async function requireMonster(id: number) {
  if ((await pool.query('SELECT 1 FROM monsters WHERE id=$1', [id])).rowCount === 0) fail(404, 'Monstre inconnu');
}
export const SLOTS = z.enum(MONSTER_SLOTS);

// ── Capacités : actives (sorts lancés) et passives (en continu, sans énergie) ─────────
def(monsterDetailRoutes, 'get', '/admin/content/monsters/{id}/spells', null, async c => {
  const id = P(c, 'id');
  await requireMonster(id);
  const { rows } = await pool.query(
    `SELECT ms.*, s.name, s.kind, s.energy_cost FROM monster_spells ms
     JOIN spells s ON s.id=ms.spell_id WHERE ms.monster_id=$1 ORDER BY ms.mode, ms.id`, [id]);
  return rows;
});
def(monsterDetailRoutes, 'post', '/admin/content/monsters/{id}/spells',
  z.object({ spellId: z.number().int(), mode: z.enum(['active', 'passive']), target: z.enum(['ally', 'enemy']).optional(), radius: z.number().int().min(1).max(50).optional() }), async (c, b) => {
  const id = P(c, 'id');
  await requireMonster(id);
  if ((await pool.query('SELECT 1 FROM spells WHERE id=$1', [b.spellId])).rowCount === 0) fail(404, 'Sort inconnu');
  // Cible/périmètre : réservés aux passives (en continu) ; actives lancées à la demande.
  const target = b.mode === 'passive' ? b.target ?? null : null;
  const radius = b.mode === 'passive' ? (b.radius ?? 3) : null;
  const { rows: [row] } = await pool.query(
    `INSERT INTO monster_spells(monster_id,spell_id,mode,target,radius) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (monster_id,spell_id,mode) DO NOTHING RETURNING *`, [id, b.spellId, b.mode, target, radius]);
  if (!row) fail(409, 'Capacité déjà attribuée dans ce mode');
  await audit(c, 'monster.spell', 'monster', id, null, b);
  return row;
});
def(monsterDetailRoutes, 'delete', '/admin/content/monsters/{id}/spells/{rowId}', null, async c => {
  const r = await pool.query('DELETE FROM monster_spells WHERE id=$1 AND monster_id=$2 RETURNING id', [P(c, 'rowId'), P(c, 'id')]);
  if (!r.rowCount) fail(404, 'Capacité inconnue');
  await audit(c, 'monster.spell.delete', 'monster', P(c, 'id'), null, { rowId: P(c, 'rowId') });
  return { ok: true };
});

// ── Équipement (objet + slot) ───────────────────────────────────────────────────────────
def(monsterDetailRoutes, 'get', '/admin/content/monsters/{id}/equips', null, async c => {
  const id = P(c, 'id');
  await requireMonster(id);
  const { rows } = await pool.query(
    `SELECT me.*, i.name item_name, i.slot item_slot FROM monster_equips me
     JOIN items i ON i.id=me.item_id WHERE me.monster_id=$1 ORDER BY array_position(ARRAY['weapon_main','weapon_off','head','chest','foot','amulet','ring_l','ring_r','bracelet_l','bracelet_r'], me.slot)`, [id]);
  return rows;
});
/** Équipe un monstre (mêmes règles que l'inventaire, parties équipables du type) ; aussi appelé pour chaque membre d'un groupe. */
export async function equipMonster(db: any, id: number, b: { itemId: number; slot: string }) {
  const { rows: [it] } = await db.query('SELECT slot, two_handed FROM items WHERE id=$1', [b.itemId]);
  if (!it) fail(404, 'Objet inconnu');
  if (!GROUP[it.slot]?.includes(b.slot)) fail(400, `Cet objet (${it.slot ?? 'sans type'}) ne se porte pas sur cet emplacement`);   // mêmes règles que l'inventaire
  if (it.two_handed && b.slot !== 'weapon_main') fail(400, 'Arme à deux mains : main principale seulement');
  // La restriction aux parties équipables est définie par type (monster_slots) et bornée
  // côté serveur : une instance est soumise à la grille de son prototype (le type lui-même
  // à la sienne). Aucune partie sélectionnée pour le type → aucun équipement possible.
  const { rows: [m] } = await db.query("SELECT COALESCE((data->>'prototype')::int, id) grid_ref FROM monsters WHERE id=$1", [id]);
  const { rows: grid } = await db.query('SELECT slot FROM monster_slots WHERE monster_id=$1', [m.grid_ref]);
  if (grid.length === 0) fail(400, 'Aucune partie du corps sélectionnée pour ce type (onglet Spécificités) : aucun équipement possible');
  if (!grid.some(g => g.slot === b.slot)) fail(400, `La partie « ${b.slot} » n'est pas équipables pour ce type (cochées : ${grid.map(g => g.slot).join(', ')})`);
  const hands = (await db.query("SELECT me.slot, i.two_handed FROM monster_equips me JOIN items i ON i.id=me.item_id WHERE me.monster_id=$1 AND me.slot IN ('weapon_main','weapon_off')", [id])).rows;
  if (b.slot === 'weapon_off' && hands.some((h: any) => h.slot === 'weapon_main' && h.two_handed)) fail(409, 'Arme à deux mains équipée : l\'autre main est occupée');
  if (it.two_handed && hands.some((h: any) => h.slot === 'weapon_off')) fail(409, 'Arme à deux mains : libérez d\'abord l\'autre main');
  // Une pièce par emplacement : poser sur un emplacement occupé remplace la pièce.
  const { rows: [row] } = await db.query(
    `INSERT INTO monster_equips(monster_id,item_id,slot) VALUES ($1,$2,$3)
     ON CONFLICT (monster_id,slot) DO UPDATE SET item_id=EXCLUDED.item_id RETURNING *`, [id, b.itemId, b.slot]);
  return row;
}
def(monsterDetailRoutes, 'post', '/admin/content/monsters/{id}/equips', z.object({ itemId: z.number().int(), slot: SLOTS }), async (c, b) => {
  const id = P(c, 'id');
  await requireMonster(id);
  const row = await equipMonster(pool, id, b);
  await audit(c, 'monster.equip', 'monster', id, null, b);
  return row;
});
def(monsterDetailRoutes, 'delete', '/admin/content/monsters/{id}/equips/{slot}', null, async c => {
  const slot = c.req.param('slot');   // emplacement (texte) : deux pièces identiques peuvent être portées
  const r = await pool.query('DELETE FROM monster_equips WHERE monster_id=$1 AND slot=$2 RETURNING id', [P(c, 'id'), slot]);
  if (!r.rowCount) fail(404, 'Équipement inconnu');
  await audit(c, 'monster.equip.delete', 'monster', P(c, 'id'), null, { slot });
  return { ok: true };
});

// ── Parties du corps équipables (grille style personnage, par type de monstre) ─────────
def(monsterDetailRoutes, 'get', '/admin/content/monsters/{id}/slots', null, async c => {
  const id = P(c, 'id');
  await requireMonster(id);
  const { rows } = await pool.query('SELECT slot FROM monster_slots WHERE monster_id=$1 ORDER BY slot', [id]);
  return rows;
});
def(monsterDetailRoutes, 'post', '/admin/content/monsters/{id}/slots', z.object({ slot: SLOTS }), async (c, b) => {
  const id = P(c, 'id');
  await requireMonster(id);
  await pool.query('INSERT INTO monster_slots(monster_id,slot) VALUES ($1,$2) ON CONFLICT DO NOTHING', [id, b.slot]);
  await audit(c, 'monster.slot', 'monster', id, null, b);
  return { ok: true };
});
def(monsterDetailRoutes, 'delete', '/admin/content/monsters/{id}/slots/{slot}', null, async c => {
  const slot = c.req.param('slot');   // texte (« mains ») : surtout pas P(), qui le convertit en NaN → suppression impossible
  const r = await pool.query('DELETE FROM monster_slots WHERE monster_id=$1 AND slot=$2 RETURNING slot', [P(c, 'id'), slot]);
  if (!r.rowCount) fail(404, 'Slot inconnu');
  await audit(c, 'monster.slot.delete', 'monster', P(c, 'id'), null, { slot });
  return { ok: true };
});

// ── Liens d'un sort : monstres (monster_spells), objets, bâtiments (entity_spells) ─────────
const LINK_TBL: Record<string, string> = { monster: 'monsters', item: 'items', building: 'buildings' };
def(spellRoutes, 'get', '/admin/content/spells/{id}/links', null, async c => {
  const id = P(c, 'id');
  const mon = (await pool.query("SELECT ms.id, 'monster' kind, ms.monster_id ref_id, ms.mode, m.name FROM monster_spells ms JOIN monsters m ON m.id=ms.monster_id WHERE ms.spell_id=$1 ORDER BY m.name", [id])).rows;
  const ent = (await pool.query(`SELECT es.id, es.kind, es.ref_id, es.mode, COALESCE(i.name, b.name) name FROM entity_spells es
    LEFT JOIN items i ON es.kind='item' AND i.id=es.ref_id LEFT JOIN buildings b ON es.kind='building' AND b.id=es.ref_id
    WHERE es.spell_id=$1 ORDER BY es.kind, name`, [id])).rows;
  return [...mon, ...ent];
});
/** Sorts liés à UN élément (fiche de l'objet, du bâtiment) : liens entity_spells avec le nom du sort. */
def(spellRoutes, 'get', '/admin/content/element-spells', null, async c => {
  const kind = c.req.query('kind'), refId = Number(c.req.query('refId'));
  if (!['item', 'building'].includes(kind ?? '') || !refId) fail(400, 'kind (item|building) et refId requis');
  return (await pool.query('SELECT es.id, es.kind, es.ref_id, es.mode, es.spell_id, s.name spell_name, s.energy_cost FROM entity_spells es JOIN spells s ON s.id=es.spell_id WHERE es.kind=$1 AND es.ref_id=$2 ORDER BY s.name, es.mode', [kind, refId])).rows;
});
/** Modes : active (à activer), passive (en continu) ; objets seulement : on_hit (au coup porté), on_struck (à l'attaque reçue). */
def(spellRoutes, 'post', '/admin/content/spells/{id}/links', z.object({ kind: z.enum(['monster', 'item', 'building']), refId: z.number().int(), mode: z.enum(['active', 'passive', 'on_hit', 'on_struck']).default('active'), affects: z.enum(['scope', 'others']).default('scope') }), async (c, b) => {
  const id = P(c, 'id');
  if ((b.mode === 'on_hit' || b.mode === 'on_struck') && b.kind !== 'item') fail(400, 'Au coup porté / à l\'attaque reçue : objets seulement');
  if (!(await pool.query('SELECT 1 FROM spells WHERE id=$1', [id])).rowCount) fail(404, 'Sort inconnu');
  if (!(await pool.query(`SELECT 1 FROM ${LINK_TBL[b.kind]} WHERE id=$1`, [b.refId])).rowCount) fail(404, 'Élément inconnu');
  const r = b.kind === 'monster'
    ? await pool.query("INSERT INTO monster_spells(monster_id,spell_id,mode,radius) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id", [b.refId, id, b.mode, b.mode === 'passive' ? 3 : null])
    : await pool.query('INSERT INTO entity_spells(kind,ref_id,spell_id,mode,affects) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id', [b.kind, b.refId, id, b.mode, b.affects]);   // affects : structures (qui le sort touche dans la zone)
  if (!r.rowCount) fail(409, 'Lien déjà existant');
  await bumpContent(); await audit(c, 'spell.link', 'spell', id, null, b);
  return { ok: true, id: r.rows[0].id };
});
def(spellRoutes, 'delete', '/admin/content/spells/{id}/links/{kind}/{linkId}', null, async c => {
  const kind = c.req.param('kind'), linkId = P(c, 'linkId');
  const r = kind === 'monster' ? await pool.query('DELETE FROM monster_spells WHERE id=$1 AND spell_id=$2', [linkId, P(c, 'id')])
    : await pool.query('DELETE FROM entity_spells WHERE id=$1 AND spell_id=$2', [linkId, P(c, 'id')]);
  if (!r.rowCount) fail(404, 'Lien inconnu');
  await bumpContent(); await audit(c, 'spell.unlink', 'spell', P(c, 'id'), { kind, linkId }, null);
  return { ok: true };
});
