import { def, router, z, P } from '../../lib/route.js'; import { pool, fail } from '../../lib/db.js'; import { Activation, checkActivation } from '../../game/activation.js'; import { RespawnLimit, respawnBlockers } from '../../game/respawn.js'; import { syncGates } from '../../game/gates.js'; import { Activations, checkActivations } from '../../game/structActivation.js'; import { instanceBody, propagate, placeFromType } from '../../game/structTypes.js';
import { audit } from '../../lib/audit.js'; import { bumpContent } from '../../game/content.js';
import { safeInsert, safeUpdate, requireRow, extras } from './common.js';
export const buildingRoutes = router();
const Building = z.object({
  name: z.string().max(80), kind: z.string().max(30).optional(), invulnerable: z.boolean().optional(), owner_id: z.number().int().optional(),
  structure: z.number().int().optional(), size: z.number().int().optional(),
  /** XP gagnée par le joueur à chaque coup porté (touché) contre cette structure (migration 47) ; une structure invulnérable n'est pas attaquable. */
  xp_hit: z.number().int().min(0).max(1e6).optional(),
  prerequisites: z.record(z.any()).optional(), data: z.record(z.any()).optional(),
  /** Lot 4 : armure de la structure ; case occupable ; bonus de l'occupant ; attaques possibles contre l'occupant. */
  armor: z.number().int().min(0).optional(), occupiable: z.boolean().optional(),
  bonus_armor: z.number().int().optional(), bonus_magic_armor: z.number().int().optional(), bonus_see: z.number().int().optional(), bonus_range: z.number().int().optional(), bonus_radius: z.number().int().min(0).max(100).optional(),
  occupant_attack: z.object({ melee: z.boolean(), ranged: z.boolean(), spell: z.boolean() }).optional(),
  /** Conditions d'activation de la capacité (lot E, migration 28) : groupes alternatifs. */
  activation: Activation.optional(),
  /** Migration 48 : zone sans combat / sans construction (rayon en cases autour de la structure, 0 = aucune). */
  peace_radius: z.number().int().min(0).max(100).optional(), nobuild_radius: z.number().int().min(0).max(100).optional(),
  /** Réapparition de CETTE structure après sa destruction : recréée ou non, délai (heures), conditions (éléments limités). */
  respawn: z.boolean().optional(), respawn_delay_h: z.number().min(0).max(8760).optional(), respawn_limits: z.array(RespawnLimit).max(30).optional(),
  /** Porte : son monde, le monde vers lequel elle mène (activation : `activations`). */
  realm: z.enum(['human', 'demon', 'angel', 'dead']).nullable().optional(), leads_to: z.enum(['human', 'demon', 'angel']).nullable().optional(),
  /** Migration 49 : éléments d'activation (alternatives, chacune avec sa durée) ; structure visible ou non sur la carte des joueurs. */
  activations: Activations.optional(), visible: z.boolean().optional(),
  /** Migration 50 : type de structure (réglages globaux) ; apparence (clé du rendu 3D) ; structure posée : colonnes remises sur le type. */
  /** Migration 53 : régénération (points de structure / h) ; combinaisons de réparation au choix, chacune = ressources d'une réparation totale (de 1 point au maximum). */
  recovery: z.number().int().min(0).max(1e9).optional(), repair: z.array(z.record(z.number().int().min(1).max(1e6))).max(10).optional(),
  is_type: z.boolean().optional(), model: z.string().regex(/^[a-z0-9_]{1,40}$/).nullable().optional(), icon: z.string().regex(/^[a-z0-9_]{1,40}$/).nullable().optional(), inherit: z.array(z.string().max(40)).max(40).optional()
});
def(buildingRoutes, 'get', '/admin/content/buildings', null, async c => {
  const q = c.req.query('q');
  const SEL = `SELECT b.*, ch.pseudo owner, t.name type_name, p.map_id, p.coord_x, p.coord_y FROM buildings b LEFT JOIN characters ch ON ch.id=b.owner_id
    LEFT JOIN buildings t ON t.id=b.type_id LEFT JOIN positions p ON p.building_id=b.id`;
  const { rows } = q ? await pool.query(`${SEL} WHERE b.name ILIKE $1 ORDER BY b.name`, [`%${q}%`]) : await pool.query(`${SEL} ORDER BY b.name`);
  return rows;
});
def(buildingRoutes, 'post', '/admin/content/buildings', Building, async (c, b) => {
  if (b.activation) await checkActivation(pool, b.activation);
  if (b.activations) await checkActivations(pool, b.activations);
  const row = await safeInsert('buildings', b as any);
  await bumpContent(); await audit(c, 'building.create', 'building', row.id, null, b);
  return row;
});
def(buildingRoutes, 'get', '/admin/content/buildings/{id}', null, async c => {
  const id = P(c, 'id');
  return { ...(await requireRow('buildings', id)), ...(await extras('building', id)),
    position: (await pool.query('SELECT map_id,coord_x,coord_y FROM positions WHERE building_id=$1', [id])).rows[0] ?? null,
    respawn_blockers: await respawnBlockers(pool, await requireRow('buildings', id)),
    type: (await pool.query('SELECT t.* FROM buildings b JOIN buildings t ON t.id=b.type_id WHERE b.id=$1', [id])).rows[0] ?? null };
});
def(buildingRoutes, 'put', '/admin/content/buildings/{id}', Building.partial(), async (c, b) => {
  if (b.activation) await checkActivation(pool, b.activation);
  if (b.activations) await checkActivations(pool, b.activations);
  const cur = await requireRow('buildings', P(c, 'id'));
  const body = cur.type_id && !cur.is_type ? await instanceBody(pool, cur, b) : (({ inherit, ...o }) => o)(b as any);
  const row = await safeUpdate('buildings', P(c, 'id'), body);
  if (row.is_type) await propagate(pool, row.id, Object.keys(b));   // le type change : ses structures posées suivent (sauf valeurs individuelles)
  if (row?.kind === 'door') await syncGates(pool);   // monde / destination d'une porte changés
  await bumpContent(); await audit(c, 'building.update', 'building', P(c, 'id'), null, b);
  return row;
});
def(buildingRoutes, 'delete', '/admin/content/buildings/{id}', null, async c => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM positions WHERE building_id=$1', [id])).rowCount) fail(409, 'Bâtiment placé sur une carte : supprimez d\'abord sa position');
  await pool.query('DELETE FROM buildings WHERE id=$1', [id]);
  await bumpContent(); await audit(c, 'building.delete', 'building', id, null, null);
  return { ok: true };
});
/** Poser une structure d'un type (migration 50) : copie du type, nom propre, race (capitale) ; case libre d'abord. */
def(buildingRoutes, 'post', '/admin/structures/place', z.object({ typeId: z.number().int(), mapId: z.number().int(), x: z.number().int().min(0), y: z.number().int().min(0),
  name: z.string().trim().max(80).optional(), race: z.string().max(30).optional() }), async (c, b) => {
  const { rows: [m] } = await pool.query('SELECT width, height FROM maps WHERE id=$1', [b.mapId]); if (!m) fail(404, 'Monde inconnu');
  if (b.x >= m.width || b.y >= m.height) fail(400, 'Hors de la carte');
  if ((await pool.query('SELECT 1 FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3 AND item_id IS NULL', [b.mapId, b.x, b.y])).rowCount) fail(409, 'Case occupée');
  const row = await placeFromType(pool, b.typeId, b.mapId, b.x, b.y, b.name, b.race);
  if (row.kind === 'door') await syncGates(pool);
  await bumpContent(); await audit(c, 'building.place', 'building', row.id, null, b); return row;
});
/** Déplacer une structure posée (ou reposer une structure détruite) sur une case libre. */
def(buildingRoutes, 'put', '/admin/structures/{id}/position', z.object({ mapId: z.number().int(), x: z.number().int().min(0), y: z.number().int().min(0) }), async (c, b) => {
  const id = P(c, 'id'), cur = await requireRow('buildings', id); if (cur.is_type) fail(400, 'Un type n\'a pas de position');
  const { rows: [m] } = await pool.query('SELECT width, height FROM maps WHERE id=$1', [b.mapId]); if (!m) fail(404, 'Monde inconnu');
  if (b.x >= m.width || b.y >= m.height) fail(400, 'Hors de la carte');
  if ((await pool.query('SELECT 1 FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3 AND item_id IS NULL AND building_id IS DISTINCT FROM $4', [b.mapId, b.x, b.y, id])).rowCount) fail(409, 'Case occupée');
  const r = await pool.query('UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE building_id=$1', [id, b.mapId, b.x, b.y]);
  if (!r.rowCount) { await pool.query('INSERT INTO positions(map_id,coord_x,coord_y,building_id) VALUES ($2,$3,$4,$1)', [id, b.mapId, b.x, b.y]); await pool.query('UPDATE buildings SET destroyed_at=NULL, structure_current=NULL WHERE id=$1', [id]); }
  if (cur.kind === 'door') await syncGates(pool);
  await audit(c, 'building.move', 'building', id, null, b); return { ok: true };
});
/** Retirer une structure posée (position, sorts propres, ligne). */
def(buildingRoutes, 'delete', '/admin/structures/{id}', null, async c => {
  const id = P(c, 'id'), cur = await requireRow('buildings', id); if (cur.is_type) fail(400, 'C\'est un type : supprimez-le depuis la liste des types');
  await pool.query('DELETE FROM positions WHERE building_id=$1', [id]); await pool.query("DELETE FROM entity_spells WHERE kind='building' AND ref_id=$1", [id]);
  await pool.query('DELETE FROM buildings WHERE id=$1', [id]);
  if (cur.kind === 'door') await syncGates(pool);
  await bumpContent(); await audit(c, 'building.remove', 'building', id, null, null); return { ok: true };
});
/** Sorts liés à un bâtiment (entity_spells, lot 4) : actifs = lançables par le propriétaire à côté, passifs = appliqués chaque heure. */
def(buildingRoutes, 'get', '/admin/content/buildings/{id}/spells', null, async c => (await pool.query(
  "SELECT es.id, es.spell_id, es.mode, s.name, s.effects FROM entity_spells es JOIN spells s ON s.id=es.spell_id WHERE es.kind='building' AND es.ref_id=$1 ORDER BY s.name", [P(c, 'id')])).rows);
