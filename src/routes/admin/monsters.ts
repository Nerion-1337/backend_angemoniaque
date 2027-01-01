import { RarityKey, assertRarity } from '../../game/rarities.js';
import { def, router, z, P } from '../../lib/route.js'; import { pool, fail } from '../../lib/db.js';
import { audit } from '../../lib/audit.js'; import { bumpContent } from '../../game/content.js';
import { AiConfig, aiConfig } from '../../game/monsterAi.js';
import { Usable, checkUsable, safeInsert, safeUpdate, requireRow, extras } from './common.js'; import { RespawnLimit, attachDivine } from '../../game/respawn.js';
export const monsterRoutes = router();
export const Monster = z.object({
  name: z.string().max(80), hp_max: z.number().int().optional(), /* type : vie actuelle = PV max ; monstre posé : réglable */ hp_current: z.number().int().optional(),
  recovery: z.number().int().optional(), see: z.number().int().optional(),
  strength: z.number().int().optional(), agility: z.number().int().optional(),
  energy_max: z.number().int().optional(), energy_current: z.number().int().min(0).optional(),
  /** Migration 79 : énergie divine (réserve et maximum, régénérée par `recovery`) ; invocation unique (une seule à la fois dans le jeu). */
  divine_energy_max: z.number().int().min(0).max(1e6).optional(), divine_energy_current: z.number().int().min(0).max(1e6).optional(), summon_unique: z.boolean().optional(),
  /** Migration 80 : l'invocation de ce type gagne de l'XP (par heure, par coup à mains nues ; le reste comme un personnage) ; gardée à la mort ou non. */
  xp_enabled: z.boolean().optional(), xp_per_h: z.number().int().min(0).max(1e6).optional(), xp_unarmed: z.number().int().min(0).max(1e6).optional(), xp_keep: z.boolean().optional(),
  range: z.number().int().optional(), armor: z.number().int().optional(), magic_armor: z.number().int().min(0).optional(),
  gain_xp_hour: z.number().int().optional(), gold_current: z.number().optional(),
  guards_item: z.enum(['relique', 'arcane', 'artefact']).optional(), data: z.record(z.any()).optional(),
  /** Réapparition (migration 24) : recréé ou non, délai (h), conditions sur les éléments limités chez les joueurs. */
  respawn: z.boolean().optional(), reincarnate_delay_h: z.number().int().min(0).max(8760).optional(),
  respawn_limits: z.array(RespawnLimit).max(20).optional(),
  /** Rareté, déplacement (combinaison) ; `mountable` : invoqué, son propriétaire peut monter dessus (migration 43) ;
   *  `resummon_delay_h` : délai (h) avant de relancer le sort qui l'a invoqué quand l'invocation meurt. */
  /** Migration 9G : races qui peuvent l'invoquer, le monter et le contrôler ([] = toutes). */
  usable_by: Usable.optional(),
  rarity: RarityKey.optional(), locomotion: z.array(z.enum(['land', 'air', 'water'])).min(1).max(3).optional(),
  /** Modes d'attaque (migration 67), dans les deux sens, pour ce type, ses invocations et le cavalier de cette monture. */
  attack_modes: z.object({ melee: z.boolean(), ranged: z.boolean(), spell: z.boolean() }).optional(),
  /** Migration 76 : insensible aux dégâts des cases (brûlure du volcan, sorts passifs de case en malus). */
  ground_immune: z.boolean().optional(),
  /** Migration 78 : énergie pour décoller / se poser (type combinant le vol avec un autre déplacement), payée par la créature. */
  air_toggle_cost: z.number().int().min(0).max(1e4).optional(),
  mountable: z.boolean().optional(), resummon_delay_h: z.number().min(0).max(8760).optional(),
  /** Taille 1 à 3 (migration 34) : monté, terrestre ou aquatique, élève le cavalier de `size` niveaux (+1 vision / portée par niveau). */
  size: z.number().int().min(1).max(3).optional(),
  /** Migration 35 : XP donnée au tueur (ponctuelle), rang (écart de rang → bonus / malus d'XP), objet divin porté (famille). */
  xp_reward: z.number().int().min(0).max(1e9).optional(),
  /** XP gagnée par le joueur à chaque coup porté (touché) contre ce type (migration 46), pondérée par l'écart de rang. */
  xp_hit: z.number().int().min(0).max(1e6).optional(), rank: z.number().int().min(1).max(50).optional(),
  divine_family: z.string().max(30).nullable().optional(),
  /** Comportement (migration 74) : zones en cases autour du point d'attache et seuil de fuite (% de vie) ; null = valeur générale. */
  ai_aggro: z.number().int().min(0).max(50).nullable().optional(), ai_combat: z.number().int().min(0).max(50).nullable().optional(),
  ai_flee: z.number().int().min(0).max(50).nullable().optional(), ai_flee_hp: z.number().int().min(0).max(100).nullable().optional(),
  /** Migration 41 : design 3D (catalogue du front) et icône ; null = automatique. */
  model: z.string().regex(/^[a-z0-9_]{1,40}$/, 'design inconnu').nullable().optional(), icon: z.string().regex(/^[a-z0-9_]{1,40}$/, 'icône inconnue').nullable().optional()
});
/** Famille divine portée : doit exister ; le monstre vivant reçoit aussitôt son exemplaire (ou libère l'ancien). */
async function syncDivine(_id: number, b: any) {
  if (b.divine_family === undefined) return;
  if (b.divine_family && !(await pool.query('SELECT 1 FROM divine_families WHERE key=$1', [b.divine_family])).rowCount) fail(404, 'Famille divine inconnue');
}
/** `locomotion` est un TEXT[] : littéral Postgres (valeurs bornées par l'enum), pas du JSON (safeInsert/safeUpdate). */
const pgArr = (b: any) => (b.locomotion ? { ...b, locomotion: `{${b.locomotion.join(',')}}` } : b);
/** IA des monstres, valeurs générales (game_config.monster_ai, migration 74) : activation, cadence, zones et seuil de fuite par défaut. */
def(monsterRoutes, 'get', '/admin/content/monster-ai', null, async () => aiConfig());
def(monsterRoutes, 'put', '/admin/content/monster-ai', AiConfig, async (c, b) => {
  await pool.query("INSERT INTO game_config(key,value) VALUES ('monster_ai',$1) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", [JSON.stringify(b)]);
  await bumpContent(); await audit(c, 'config.monster_ai', 'config', undefined, null, b); return b;
});
def(monsterRoutes, 'get', '/admin/content/monsters', null, async c => {
  const q = c.req.query('q');
  const { rows } = q ? await pool.query('SELECT * FROM monsters WHERE level_of IS NULL AND name ILIKE $1 ORDER BY name', [`%${q}%`])
    : await pool.query('SELECT * FROM monsters WHERE level_of IS NULL ORDER BY name');   // niveaux (migration 81) : onglets du type
  return rows;
});
def(monsterRoutes, 'post', '/admin/content/monsters', Monster, async (c, b) => {
  await assertRarity(b.rarity);
  await syncDivine(0, b); await checkUsable(b.usable_by);
  const row = await safeInsert('monsters', pgArr({ ...b, hp_current: b.hp_max ?? b.hp_current, divine_energy_current: b.divine_energy_current ?? b.divine_energy_max }));
  await bumpContent(); await audit(c, 'monster.create', 'monster', row.id, null, b);
  return row;
});
def(monsterRoutes, 'get', '/admin/content/monsters/{id}', null, async c => {
  const id = P(c, 'id');
  return { ...(await requireRow('monsters', id)), ...(await extras('monster', id)) };
});
def(monsterRoutes, 'put', '/admin/content/monsters/{id}', Monster.partial(), async (c, b) => {
  await assertRarity(b.rarity);
  await syncDivine(P(c, 'id'), b); await checkUsable(b.usable_by);
  const row = await safeUpdate('monsters', P(c, 'id'), pgArr(b));
  if (b.divine_family !== undefined && row.hp_current > 0 && (await pool.query('SELECT 1 FROM positions WHERE monsters_id=$1', [row.id])).rowCount) await attachDivine(pool, row);
  await bumpContent(); await audit(c, 'monster.update', 'monster', P(c, 'id'), null, b);
  return row;
});
def(monsterRoutes, 'delete', '/admin/content/monsters/{id}', null, async c => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM positions WHERE monsters_id=$1', [id])).rowCount) fail(409, 'Ce monstre est placé sur une carte');
  if ((await pool.query('SELECT 1 FROM character_monster WHERE monster_id=$1', [id])).rowCount) fail(409, 'Des joueurs ont invoqué ce monstre');
  if ((await pool.query('SELECT 1 FROM divine_items WHERE guardian_monster_id=$1', [id])).rowCount) fail(409, 'Ce monstre est gardien d\'objets divins');
  await pool.query('DELETE FROM monsters WHERE id=$1', [id]);
  await bumpContent(); await audit(c, 'monster.delete', 'monster', id, null, null);
  return { ok: true };
});

// ── Tables de butin (Étape 2 phase 2) ─────────────────────────────────────────
export const Loot = z.object({
  itemId: z.number().int().optional(), divineId: z.number().int().optional(), resource: z.string().max(40).optional(),
  dropRate: z.number().min(0).max(100), qtyMin: z.number().int().min(1).default(1), qtyMax: z.number().int().min(1).default(1)
});
export async function checkLoot(b: z.infer<typeof Loot>) {
  if (!b.itemId && !b.divineId && !b.resource) fail(400, 'Choisir un objet, un objet divin ou une ressource');
  if (b.itemId && (await pool.query('SELECT 1 FROM items WHERE id=$1', [b.itemId])).rowCount === 0) fail(404, 'Objet inconnu');
  if (b.divineId && (await pool.query('SELECT 1 FROM divine_items WHERE id=$1', [b.divineId])).rowCount === 0) fail(404, 'Objet divin inconnu');
}
def(monsterRoutes, 'get', '/admin/content/monsters/{id}/loot', null, async c => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM monsters WHERE id=$1', [id])).rowCount === 0) fail(404, 'Monstre inconnu');
  const { rows } = await pool.query(`SELECT ml.*, i.name item_name, di.kind divine_kind, di.id divine_ref
    FROM monster_loot ml LEFT JOIN items i ON i.id=ml.item_id LEFT JOIN divine_items di ON di.id=ml.divine_id
    WHERE ml.monster_id=$1 ORDER BY ml.id`, [id]);
  return rows;
});
def(monsterRoutes, 'post', '/admin/content/monsters/{id}/loot', Loot, async (c, b) => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM monsters WHERE id=$1', [id])).rowCount === 0) fail(404, 'Monstre inconnu');
  await checkLoot(b);
  const { rows: [row] } = await pool.query(
    'INSERT INTO monster_loot(monster_id,item_id,divine_id,resource,drop_rate,qty_min,qty_max) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [id, b.itemId ?? null, b.divineId ?? null, b.resource ?? null, b.dropRate, b.qtyMin, b.qtyMax]);
  await bumpContent(); await audit(c, 'monster.loot', 'monster', id, null, b);
  return row;
});
def(monsterRoutes, 'delete', '/admin/content/monsters/{id}/loot/{lootId}', null, async c => {
  const id = P(c, 'id');
  const r = await pool.query('DELETE FROM monster_loot WHERE id=$1 AND monster_id=$2 RETURNING id', [P(c, 'lootId'), id]);
  if (!r.rowCount) fail(404, 'Entrée de butin inconnue');
  await bumpContent(); await audit(c, 'monster.loot.delete', 'monster', id, null, { lootId: P(c, 'lootId') });
  return { ok: true };
});

// ── Règles de spawn (Étape 2 phase 2) ─────────────────────────────────────────
const Spawn = z.object({
  mapId: z.number().int(), xMin: z.number().int(), yMin: z.number().int(), xMax: z.number().int(), yMax: z.number().int(),
  maxInstances: z.number().int().min(1).default(1), intervalH: z.number().int().min(0).default(1),
  probability: z.number().min(0).max(100).default(100), conditions: z.record(z.any()).optional(), active: z.boolean().default(true)
});
def(monsterRoutes, 'get', '/admin/content/monsters/{id}/spawns', null, async c => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM monsters WHERE id=$1', [id])).rowCount === 0) fail(404, 'Monstre inconnu');
  const { rows } = await pool.query(`SELECT sr.*, m.name_file map_name FROM spawn_rules sr JOIN maps m ON m.id=sr.map_id WHERE sr.monster_id=$1 ORDER BY sr.id`, [id]);
  return rows;
});
def(monsterRoutes, 'post', '/admin/content/monsters/{id}/spawns', Spawn, async (c, b) => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM monsters WHERE id=$1', [id])).rowCount === 0) fail(404, 'Monstre inconnu');
  if ((await pool.query('SELECT 1 FROM maps WHERE id=$1', [b.mapId])).rowCount === 0) fail(404, 'Carte inconnue');
  if (b.xMax < b.xMin || b.yMax < b.yMin) fail(400, 'Rectangle invalide');
  const { rows: [row] } = await pool.query(
    `INSERT INTO spawn_rules(monster_id,map_id,x_min,y_min,x_max,y_max,max_instances,interval_h,probability,conditions,active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [id, b.mapId, b.xMin, b.yMin, b.xMax, b.yMax, b.maxInstances, b.intervalH, b.probability, JSON.stringify(b.conditions ?? {}), b.active]);
  await bumpContent(); await audit(c, 'monster.spawn', 'monster', id, null, b);
  return row;
});
def(monsterRoutes, 'put', '/admin/content/monsters/{id}/spawns/{ruleId}', Spawn.partial(), async (c, b) => {
  const id = P(c, 'id');
  const { rows: [row] } = await pool.query(
    `UPDATE spawn_rules SET
       map_id=COALESCE($2,map_id), x_min=COALESCE($3,x_min), y_min=COALESCE($4,y_min), x_max=COALESCE($5,x_max), y_max=COALESCE($6,y_max),
       max_instances=COALESCE($7,max_instances), interval_h=COALESCE($8,interval_h), probability=COALESCE($9,probability),
       conditions=COALESCE($10,conditions), active=COALESCE($11,active)
     WHERE id=$1 AND monster_id=$12 RETURNING *`,
    [P(c, 'ruleId'), b.mapId, b.xMin, b.yMin, b.xMax, b.yMax, b.maxInstances, b.intervalH, b.probability, b.conditions ? JSON.stringify(b.conditions) : null, b.active, id]);
  if (!row) fail(404, 'Règle de spawn inconnue');
  await bumpContent(); await audit(c, 'monster.spawn.update', 'monster', id, null, b);
  return row;
});
def(monsterRoutes, 'delete', '/admin/content/monsters/{id}/spawns/{ruleId}', null, async c => {
  const id = P(c, 'id');
  const r = await pool.query('DELETE FROM spawn_rules WHERE id=$1 AND monster_id=$2 RETURNING id', [P(c, 'ruleId'), id]);
  if (!r.rowCount) fail(404, 'Règle de spawn inconnue');
  await bumpContent(); await audit(c, 'monster.spawn.delete', 'monster', id, null, { ruleId: P(c, 'ruleId') });
  return { ok: true };
});
