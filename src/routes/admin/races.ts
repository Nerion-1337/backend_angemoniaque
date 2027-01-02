import { combatDefaults } from '../../game/xp.js'; import { Activation, checkActivation } from '../../game/activation.js';
import { def, router, z, P } from '../../lib/route.js'; import { pool, tx, fail } from '../../lib/db.js';
import { audit } from '../../lib/audit.js'; import { Kit, checkKit } from '../../game/startKit.js'; import { Requirements, checkReq } from '../../game/rankUp.js'; import { bumpContent } from '../../game/content.js'; import { rankTable } from '../../game/xp.js'; import { placesOf } from '../../game/rankPlace.js'; import { RACE_HIDE, RANK_HIDE } from '../../game/raceGuide.js';
export const raceRoutes = router();
const Look = z.string().regex(/^[a-z0-9_]{1,40}$/, 'apparence inconnue');
const nInt = (max: number) => z.number().int().min(0).max(max).nullable().optional();
const Race = z.object({ key: z.string().max(40), name: z.string().max(80),
  /** Avatar par défaut de la race (image data URL, 200 Ko max ; null = avatar dessiné du jeu). */
  default_portrait: z.string().max(200_000).regex(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/, 'Image attendue').nullable().optional(), base_stats: z.record(z.number()).optional(), color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur attendue au format #rrggbb').optional(), active: z.boolean().optional(),
  /** Apparition des nouveaux personnages : monde + centre + rayon (null = capitale de la race). */
  spawn_map_id: nInt(1_000_000), spawn_x: nInt(10_000), spawn_y: nInt(10_000), spawn_radius: z.number().int().min(0).max(100).optional(),
  /** Limites : par compte (null = illimité) et population totale (null = illimité). Le compte admin est exempté. */
  max_per_account: nInt(1000), max_total: nInt(1_000_000),
  /** Migration 54 : proposée à la création ; conditions (combinaisons au choix) pour qu'un personnage évolue vers elle. */
  selectable: z.boolean().optional(), access: Activation.optional(),
  /** Migration 71 : apparence 3D par défaut (clé du catalogue des apparences du front ; null = apparence de la race). */
  look: Look.nullable().optional(),
  /** Migration 79 : sensibilité aux dégâts reçus, en % (100 = normale), arrondis au supérieur : physiques (corps à corps, distance) et magiques (sorts). */
  phys_pct: z.number().int().min(0).max(1000).optional(), magic_pct: z.number().int().min(0).max(1000).optional() });
const SPAWN_COLS = ['spawn_map_id', 'spawn_x', 'spawn_y', 'spawn_radius', 'max_per_account', 'max_total', 'selectable', 'access', 'look'] as const;
/** Zone d'apparition cohérente : carte existante et centre dans ses bornes. */
const checkSpawn = async (b: any) => {
  if (b.spawn_map_id == null) return;
  const { rows: [m] } = await pool.query('SELECT width w, height h FROM maps WHERE id=$1', [b.spawn_map_id]);
  if (!m) fail(404, `Monde n°${b.spawn_map_id} inconnu`);
  if (b.spawn_x == null || b.spawn_y == null) fail(400, 'Centre de la zone d’apparition (x, y) requis');
  if (b.spawn_x >= m.w || b.spawn_y >= m.h) fail(400, `Centre hors du monde (${m.w}×${m.h})`);
};
const setSpawn = async (id: number, b: any) => {
  const cols = SPAWN_COLS.filter(k => b[k] !== undefined);
  if (b.access) await checkActivation(pool, b.access);
  if (cols.length) await pool.query(`UPDATE races SET ${cols.map((k, i) => `${k}=$${i + 2}`).join(',')} WHERE id=$1`, [id, ...cols.map(k => (k === 'access' ? JSON.stringify(b[k]) : b[k]))]);
};
def(raceRoutes, 'get', '/admin/content/races', null, async () => {
  const { rows: races } = await pool.query('SELECT * FROM races ORDER BY key');
  const { rows: ranks } = await pool.query('SELECT * FROM specializations ORDER BY race, current_rank');
  const full = await placesOf(pool, ranks);
  return races.map((r: any) => ({ ...r, ranks: full.filter((s: any) => s.race === r.key) }));
});
def(raceRoutes, 'post', '/admin/content/races', Race, async (c, b) => {
  await checkSpawn(b);
  const { rows: [row] } = await pool.query(
    'INSERT INTO races(key,name,base_stats,color,active) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (key) DO NOTHING RETURNING *',
    [b.key, b.name, b.base_stats ?? {}, b.color ?? null, b.active ?? true]);
  if (!row) fail(409, 'Race déjà existante');
  await setSpawn(row.id, b);
  await bumpContent(); await audit(c, 'race.create', 'race', row.id, null, b);
  return row;
});
def(raceRoutes, 'put', '/admin/content/races/{id}', Race.partial(), async (c, b) => {
  await checkSpawn(b);
  const { rows: [row] } = await pool.query('UPDATE races SET name=$1,base_stats=COALESCE($2,base_stats),color=COALESCE($3,color),active=COALESCE($4,active),phys_pct=COALESCE($6,phys_pct),magic_pct=COALESCE($7,magic_pct) WHERE id=$5 RETURNING *',
    [b.name, b.base_stats ? JSON.stringify(b.base_stats) : null, b.color, b.active, P(c, 'id'), b.phys_pct ?? null, b.magic_pct ?? null]);
  if (!row) fail(404, 'Race inconnue');
  await setSpawn(P(c, 'id'), b);
  if (b.default_portrait !== undefined) await pool.query('UPDATE races SET default_portrait=$2 WHERE id=$1', [P(c, 'id'), b.default_portrait]);
  await bumpContent(); await audit(c, 'race.update', 'race', P(c, 'id'), null, b);
  return (await pool.query('SELECT * FROM races WHERE id=$1', [P(c, 'id')])).rows[0];
});
def(raceRoutes, 'delete', '/admin/content/races/{id}', null, async c => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM characters WHERE race=(SELECT key FROM races WHERE id=$1)', [id])).rowCount) fail(409, 'Des personnages utilisent cette race');
  if ((await pool.query('SELECT 1 FROM specializations WHERE race=(SELECT key FROM races WHERE id=$1)', [id])).rowCount) fail(409, 'Supprimez d\'abord ses rangs');
  const { rows: [cap] } = await pool.query('SELECT name FROM specializations WHERE (SELECT key FROM races WHERE id=$1)=ANY(max_population_races) LIMIT 1', [id]);
  if (cap) fail(409, `Cette race sert à calculer la capacité du rang « ${cap.name} » : retirez-la d'abord de ce rang`);
  await pool.query('DELETE FROM races WHERE id=$1', [id]);
  await bumpContent(); await audit(c, 'race.delete', 'race', id, null, null);
  return { ok: true };
});
// ---- Arbre des rangs (paliers d'évolution, prérequis, multiplicateurs par rang) ----
def(raceRoutes, 'get', '/admin/content/ranks', null, async c => {
  const race = c.req.query('race');
  const { rows } = race
    ? await pool.query('SELECT * FROM specializations WHERE race=$1 ORDER BY current_rank', [race])
    : await pool.query('SELECT * FROM specializations ORDER BY race, current_rank');
  return rows;
});
/** XP de combat et entraînement par rang (migration 46) : XP quand le joueur frappe un autre joueur, XP du défenseur qui esquive,
 *  coût en énergie et XP d'un entraînement (`POST /characters/{id}/train`, XP 0 = pas d'entraînement). */
const COMBAT_XP = { xp_hit_player: z.number().int().min(0).max(1e6).nullable().optional(), xp_dodge: z.number().int().min(0).max(1e6).nullable().optional(),
  train_energy: z.number().int().min(0).max(1e4).nullable().optional(), train_xp: z.number().int().min(0).max(1e6).nullable().optional() };   // null = valeur générale
/** Valeurs générales (game_config.combat_xp, migration 47) : appliquées à chaque race et chaque rang qui ne précise rien. */
const CombatDefaults = z.object({ xp_hit_player: z.number().int().min(0).max(1e6), xp_dodge: z.number().int().min(0).max(1e6), train_energy: z.number().int().min(0).max(1e4), train_xp: z.number().int().min(0).max(1e6) });
def(raceRoutes, 'get', '/admin/content/combat-xp', null, async () => combatDefaults());
def(raceRoutes, 'put', '/admin/content/combat-xp', CombatDefaults, async (c, b) => {
  await pool.query("INSERT INTO game_config(key,value) VALUES ('combat_xp',$1) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", [JSON.stringify(b)]);
  await bumpContent(); await audit(c, 'config.combat_xp', 'config', undefined, null, b); return b;
});
/** Places d'un rang : nombre fixe s'il est donné (9E), sinon % de tous les personnages ou des races listées (9R). */
const CAP = { max_population_percent: z.number().min(0).max(100), max_population_count: z.number().int().min(0).max(1e6).nullable().optional(), max_population_races: z.array(z.string().max(40)).min(1, 'choisissez au moins une race').max(50).nullable().optional() };
const checkCapRaces = async (l?: string[] | null) => { if (l && (await pool.query('SELECT 1 FROM races WHERE key=ANY($1)', [l])).rowCount !== new Set(l).size) fail(404, 'Capacité : race inconnue'); };
def(raceRoutes, 'post', '/admin/content/ranks', z.object({
  race: z.string().max(40), name: z.string().max(60), current_rank: z.number().int().positive(),
  max_population_percent: CAP.max_population_percent.default(100), max_population_count: CAP.max_population_count, max_population_races: CAP.max_population_races, gain_xp_hour: z.number().int().optional(),
  hp_max: z.number().int().optional(), recovery: z.number().int().optional(), see: z.number().int().optional(),
  strength: z.number().int().optional(), agility: z.number().int().optional(),
  energy_max: z.number().int().optional(), divine_energy_max: z.number().int().optional(),
  prereq_xp: z.number().int().optional(), multipliers: z.record(z.number()).optional(), evolution: z.string().max(300).optional(),
  ...COMBAT_XP
}), async (c, b) => {
  if ((await pool.query('SELECT 1 FROM races WHERE key=$1', [b.race])).rowCount !== 1) fail(400, 'Race inconnue');
  await checkCapRaces(b.max_population_races);
  const keys = Object.keys(b).filter(k => k !== 'race');
  const { rows: [row] } = await pool.query(
    `INSERT INTO specializations(race,${keys.join(',')}) VALUES ($1,${keys.map((_, i) => '$' + (i + 2)).join(',')}) RETURNING *`,
    [b.race, ...keys.map(k => b[k] ?? null)]);
  // Race dont tous les rangs proposent des pactes avec le même onglet (Anges, Démons) : le nouveau rang aussi (migration 9C).
  await pool.query(`UPDATE specializations SET pact_patron=true, pact_group_id=o.g FROM (SELECT min(pact_group_id) g FROM specializations WHERE race=$2 AND id<>$1
    HAVING count(*) > 0 AND bool_and(pact_patron) AND count(DISTINCT pact_group_id)=1) o WHERE id=$1`, [row.id, b.race]);
  await bumpContent(); await audit(c, 'rank.create', 'rank', row.id, null, b);
  return row;
});
def(raceRoutes, 'put', '/admin/content/ranks/{id}', z.record(z.any()), async (c, b) => {
  const ALLOWED = ['race', 'name', 'current_rank', 'max_population_percent', 'max_population_count', 'max_population_races', 'gain_xp_hour', 'hp_max', 'recovery', 'see', 'strength', 'agility', 'energy_max', 'divine_energy_max', 'prereq_xp', 'multipliers', 'evolution', 'look', ...Object.keys(COMBAT_XP)];
  if (b.look != null && !Look.safeParse(b.look).success) fail(400, 'Apparence inconnue');
  const bad = z.object({ ...COMBAT_XP, ...CAP, max_population_percent: CAP.max_population_percent.optional() }).safeParse(b); if (!bad.success) fail(400, `${bad.error.issues[0].path.join('.')} : ${bad.error.issues[0].message}`);
  const keys = Object.keys(b).filter(k => ALLOWED.includes(k) && b[k] !== undefined && (b[k] !== null || k in COMBAT_XP || k === 'look' || k === 'max_population_count' || k === 'max_population_races'));
  await checkCapRaces(b.max_population_races);
  if (!keys.length) fail(400, 'Aucun champ à modifier');
  if (b.race !== undefined && (await pool.query('SELECT 1 FROM races WHERE key=$1', [b.race])).rowCount !== 1) fail(400, 'Race inconnue');
  const { rows: [row] } = await pool.query(
    `UPDATE specializations SET ${keys.map((k, i) => `${k}=$${i + 1}`).join(',')} WHERE id=$${keys.length + 1} RETURNING *`,
    [...keys.map(k => (b[k] !== null && typeof b[k] === 'object' && k !== 'max_population_races' ? JSON.stringify(b[k]) : b[k])), P(c, 'id')]);
  if (!row) fail(404, 'Rang inconnu');
  await bumpContent(); await audit(c, 'rank.update', 'rank', P(c, 'id'), null, b);
  return row;
});
def(raceRoutes, 'delete', '/admin/content/ranks/{id}', null, async c => {
  const id = P(c, 'id');
  if ((await pool.query('SELECT 1 FROM characters WHERE specialization_id=$1', [id])).rowCount) fail(409, 'Des personnages sont à ce rang');
  await pool.query('DELETE FROM specializations WHERE id=$1', [id]);
  await bumpContent(); await audit(c, 'rank.delete', 'rank', id, null, null);
  return { ok: true };
});

/** Équipement de départ d'une race (rang, or, XP, ressources, objets sac/coffre, sorts, montures) : remplace le kit entier. */
def(raceRoutes, 'put', '/admin/content/races/{id}/start-kit', Kit, async (c, b) => {
  const id = P(c, 'id');
  const { rows: [r] } = await pool.query('SELECT key, start_kit FROM races WHERE id=$1', [id]);
  if (!r) fail(404, 'Race inconnue');
  await checkKit(pool, r.key, b);
  const { rows: [row] } = await pool.query('UPDATE races SET start_kit=$2 WHERE id=$1 RETURNING *', [id, JSON.stringify(b)]);
  await bumpContent(); await audit(c, 'race.start_kit', 'race', id, r.start_kit, b);
  return row;
});

/** Page publique « Races & rangs » (migration 9Q) : texte de la race, éléments masqués pour toute la race et rang par rang (rang absent : inchangé). */
const Guide = z.object({ text: z.string().trim().max(2000), hide: z.array(z.enum(RACE_HIDE)).max(10), ranks: z.record(z.string().regex(/^\d+$/), z.array(z.enum(RANK_HIDE)).max(10)).default({}) }).strict();
def(raceRoutes, 'put', '/admin/content/races/{id}/guide', Guide, (c, b) => tx(async db => {
  const id = P(c, 'id'), { rows: [r] } = await db.query('SELECT key, guide_text, guide_hide FROM races WHERE id=$1', [id]); if (!r) fail(404, 'Race inconnue');
  await db.query('UPDATE races SET guide_text=$2, guide_hide=$3 WHERE id=$1', [id, b.text, [...new Set(b.hide)]]);
  for (const [k, h] of Object.entries(b.ranks) as [string, string[]][])
    if (!(await db.query('UPDATE specializations SET guide_hide=$3 WHERE id=$1 AND race=$2', [Number(k), r.key, [...new Set(h)]])).rowCount) fail(404, `Rang n°${k} inconnu pour cette race`);
  await bumpContent(); await audit(c, 'race.guide', 'race', id, { text: r.guide_text, hide: r.guide_hide }, b);
  return { ok: true };
}));

/** Conditions de passage À ce rang : voie définitive et/ou temporaire (chacune : objets, ressources, énergie, consommation ; durée). {} = aucune. */
def(raceRoutes, 'put', '/admin/content/ranks/{id}/requirements', Requirements, async (c, b) => {
  const id = P(c, 'id');
  const { rows: [before] } = await pool.query('SELECT requirements FROM specializations WHERE id=$1', [id]);
  if (!before) fail(404, 'Rang inconnu');
  await checkReq(pool, b);
  const stored = b.permanent || b.temporary ? b : {};
  const { rows: [row] } = await pool.query('UPDATE specializations SET requirements=$2 WHERE id=$1 RETURNING *', [id, JSON.stringify(stored)]);
  await bumpContent(); await audit(c, 'rank.requirements', 'rank', id, before.requirements, b);
  return row;
});

/** Gain d'XP selon l'écart de rang (migration 35) : { "écart (rang de la cible − rang du personnage)": pourcentage }. */
const RankDiff = z.record(z.string().regex(/^[+-]?\d{1,2}$/, 'écart entier de -99 à 99'), z.number().int().min(0).max(1000))
  .refine(t => Object.keys(t).length >= 1 && Object.keys(t).length <= 41, 'De 1 à 41 lignes');
def(raceRoutes, 'get', '/admin/content/xp-rank', null, async () => ({ table: await rankTable() }));
def(raceRoutes, 'put', '/admin/content/xp-rank', z.object({ table: RankDiff }), async (c, b) => {
  const table = Object.fromEntries(Object.entries(b.table).map(([k, v]) => [String(Number(k)), v]));   // « +1 », « 01 » → « 1 »
  await pool.query("INSERT INTO game_config(key,value) VALUES ('xp_rank_diff',$1) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", [JSON.stringify(table)]);
  await bumpContent(); await audit(c, 'config.xp_rank_diff', 'config', undefined, null, { table });
  return { table };
});
