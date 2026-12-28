import { dethroneOn } from '../../game/rankPlace.js';
import { def, router, z, P } from '../../lib/route.js'; import { pool, fail } from '../../lib/db.js'; import { equipLockH } from '../../game/content.js';
import { audit } from '../../lib/audit.js'; import { bumpContent, cfgAll } from '../../game/content.js'; import { tx } from '../../lib/db.js'; import { GateBonus, gateBonus, syncGates } from '../../game/gates.js';
import { pairKey } from '../../game/racePvp.js'; import { Rarities, rarities } from '../../game/rarities.js';
import { FaithCfg, PactCfg, faithCfg, pactCfg, defaultMaxPacts, STATS, expireBuffs } from '../../game/faithPact.js';
/**
 * Sections admin « Foi » et « Pacte » (migration 44) : réglages de la foi (gains du dieu, prières, bénédictions par
 * caractéristique), caractéristiques transférées par les pactes, compositions de pacte, nombre de pactes par rang.
 */
export const faithPactRoutes = router();
const saveCfg = async (key: string, value: any) =>
  pool.query('INSERT INTO game_config(key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()', [key, JSON.stringify(value)]);

/** Raretés (Règles générales) : liste complète remplacée ; les objets, sorts et monstres d'une rareté supprimée repassent en « commun ». */
def(faithPactRoutes, 'get', '/admin/content/rarities', null, async () => rarities());
def(faithPactRoutes, 'put', '/admin/content/rarities', Rarities, (c, b) => tx(async db => {
  const gone = (await rarities()).map(r => r.key).filter(k => !b.some(r => r.key === k));
  let reset = 0;
  if (gone.length) for (const t of ['items', 'spells', 'monsters']) reset += (await db.query(`UPDATE ${t} SET rarity='commun' WHERE rarity=ANY($1)`, [gone])).rowCount ?? 0;
  await db.query('INSERT INTO game_config(key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()', ['rarities', JSON.stringify(b)]);
  await bumpContent(); await audit(c, 'config.rarities', 'config', undefined, null, { list: b, gone });
  return { ok: true, list: b, reset };
}));
def(faithPactRoutes, 'get', '/admin/content/faith', null, async () => ({ ...(await faithCfg()), stats: STATS }));
def(faithPactRoutes, 'put', '/admin/content/faith', FaithCfg, async (c, b) => {
  await saveCfg('faith', b); await bumpContent(); await audit(c, 'config.faith', 'config', undefined, null, b); return b;
});
def(faithPactRoutes, 'get', '/admin/content/pact', null, async () => ({ ...(await pactCfg()), all: STATS, tiers: (await pool.query('SELECT * FROM pact_tiers ORDER BY sort, id')).rows,
  groups: (await pool.query('SELECT * FROM pact_groups ORDER BY sort, id')).rows }));
def(faithPactRoutes, 'put', '/admin/content/pact', PactCfg, async (c, b) => {
  await saveCfg('pact', { stats: [...new Set(b.stats)] }); await bumpContent(); await audit(c, 'config.pact', 'config', undefined, null, b); return b;
});

const Tier = z.object({
  name: z.string().trim().min(1).max(40), xp_hour: z.number().int().min(0).max(1e6), gold_hour: z.number().int().min(0).max(1e6),
  percent: z.number().int().min(1).max(100), duration_h: z.number().min(1).max(8760), cooldown_h: z.number().min(0).max(8760), sort: z.number().int().min(0).max(1000).optional(),
  /** Nombre maximal d'attributions de cette composition par Ange / Démon (null = illimité, migration 45). */
  max_assign: z.number().int().min(1).max(1000).nullable().optional(),
  /** Onglet de la composition (`pact_groups`, migration 9C). */
  group_id: z.number().int(),
});
const COLS = ['name', 'xp_hour', 'gold_hour', 'percent', 'duration_h', 'cooldown_h', 'sort', 'max_assign', 'group_id'] as const;
const dup = (e: any) => { if (e?.code === '23505') fail(409, 'Une composition porte déjà ce nom dans cet onglet'); throw e; };
const checkGroup = async (id?: number | null) => { if (id != null && !(await pool.query('SELECT 1 FROM pact_groups WHERE id=$1', [id])).rowCount) fail(400, 'Onglet de compositions inconnu'); };
/** Onglets de compositions (migration 9C) : créer, renommer, supprimer (avec ses compositions ; refusé si un rang s'en sert). */
const Group = z.object({ name: z.string().trim().min(1).max(40) });
const dupGroup = (e: any) => { if (e?.code === '23505') fail(409, 'Un onglet porte déjà ce nom'); throw e; };
def(faithPactRoutes, 'post', '/admin/content/pact-groups', Group, async (c, b) => {
  const { rows: [r] } = await pool.query('INSERT INTO pact_groups(name, sort) VALUES ($1, (SELECT COALESCE(max(sort),0)+1 FROM pact_groups)) RETURNING *', [b.name]).catch(dupGroup);
  await audit(c, 'pact_group.create', 'pact_group', r.id, null, b); return r;
});
def(faithPactRoutes, 'put', '/admin/content/pact-groups/{id}', Group, async (c, b) => {
  const { rows: [r] } = await pool.query('UPDATE pact_groups SET name=$2 WHERE id=$1 RETURNING *', [P(c, 'id'), b.name]).catch(dupGroup);
  if (!r) fail(404, 'Onglet inconnu'); await audit(c, 'pact_group.update', 'pact_group', P(c, 'id'), null, b); return r;
});
def(faithPactRoutes, 'delete', '/admin/content/pact-groups/{id}', null, async c => {
  const id = P(c, 'id'), old = await tx(async db => {
    const { rows: [g] } = await db.query('SELECT * FROM pact_groups WHERE id=$1 FOR UPDATE', [id]); if (!g) fail(404, 'Onglet inconnu');
    const { rows } = await db.query('SELECT r.name race, s.name FROM specializations s JOIN races r ON r.key=s.race WHERE s.pact_group_id=$1 AND s.pact_patron ORDER BY s.race, s.current_rank', [id]);
    if (rows.length) fail(409, `Onglet attribué à : ${rows.map((x: any) => `${x.race} ${x.name}`).join(', ')}. Donnez-leur d'abord un autre onglet`);
    await db.query('UPDATE specializations SET pact_group_id=NULL WHERE pact_group_id=$1', [id]); await db.query('DELETE FROM pact_groups WHERE id=$1', [id]); return g;
  });
  await audit(c, 'pact_group.delete', 'pact_group', id, old, null); return { ok: true };
});
def(faithPactRoutes, 'post', '/admin/content/pact-tiers', Tier, async (c, b) => {
  await checkGroup(b.group_id);
  const { rows: [r] } = await pool.query(`INSERT INTO pact_tiers(${COLS.join(',')}) VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7,(SELECT COALESCE(max(sort),0)+1 FROM pact_tiers)),$8,$9) RETURNING *`,
    COLS.map(k => (b as any)[k] ?? null)).catch(dup);
  await audit(c, 'pact_tier.create', 'pact_tier', r.id, null, b); return r;
});
def(faithPactRoutes, 'put', '/admin/content/pact-tiers/{id}', Tier.partial(), async (c, b) => {
  const keys = COLS.filter(k => (b as any)[k] !== undefined); if (!keys.length) fail(400, 'Rien à modifier'); await checkGroup(b.group_id);
  const { rows: [r] } = await pool.query(`UPDATE pact_tiers SET ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} WHERE id=$1 RETURNING *`, [P(c, 'id'), ...keys.map(k => (b as any)[k])]).catch(dup);
  if (!r) fail(404, 'Composition inconnue'); await audit(c, 'pact_tier.update', 'pact_tier', P(c, 'id'), null, b); return r;
});
/** Supprimer une composition : les pactes qui l'utilisaient n'en ont plus (l'Ange / le Démon doit en choisir une autre). */
def(faithPactRoutes, 'delete', '/admin/content/pact-tiers/{id}', null, async c => {
  const r = await pool.query('DELETE FROM pact_tiers WHERE id=$1', [P(c, 'id')]); if (!r.rowCount) fail(404, 'Composition inconnue');
  await audit(c, 'pact_tier.delete', 'pact_tier', P(c, 'id'), null, null); return { ok: true };
});

/** Pactes par rang (toutes races) : nombre maximal (NULL = règle par défaut), « propose des pactes » et onglet de compositions attribué.
 *  `default_max` : défaut d'un rang qui ne propose pas (Humain : pactes reçus) ; `default_gives` : défaut s'il propose. */
const LIM = 'SELECT id, race, name, current_rank, max_pacts, pact_patron, pact_group_id FROM specializations';
const withDef = (r: any) => ({ ...r, default_max: defaultMaxPacts(r.race, r.current_rank), default_gives: defaultMaxPacts(r.race, r.current_rank, true) });
def(faithPactRoutes, 'get', '/admin/content/pact-limits', null, async () =>
  (await pool.query(`${LIM} ORDER BY race, current_rank`)).rows.map(withDef));
def(faithPactRoutes, 'put', '/admin/content/pact-limits/{id}', z.object({ maxPacts: z.number().int().min(0).max(1000).nullable().optional(), pactPatron: z.boolean().optional(), pactGroupId: z.number().int().nullable().optional() }), async (c, b) => {
  const id = P(c, 'id'), { rows: [old] } = await pool.query(`${LIM} WHERE id=$1`, [id]); if (!old) fail(404, 'Rang inconnu');
  const v = { max: b.maxPacts !== undefined ? b.maxPacts : old.max_pacts, patron: b.pactPatron ?? old.pact_patron, group: b.pactGroupId !== undefined ? b.pactGroupId : old.pact_group_id };
  await checkGroup(b.pactGroupId); if (v.patron && v.group == null) fail(400, 'Choisissez l\'onglet de compositions de ce rang');
  await pool.query('UPDATE specializations SET max_pacts=$2, pact_patron=$3, pact_group_id=$4 WHERE id=$1', [id, v.max, v.patron, v.group]);
  await audit(c, 'rank.pacts', 'rank', id, old, b); return withDef((await pool.query(`${LIM} WHERE id=$1`, [id])).rows[0]);
});

/** Règles générales (migration 48) : perte à la mort (% de l'XP non dépensée et de l'or porté) et bonus des portes ouvertes par camp. */
const Rules = z.object({ death_loss_pct: z.number().min(0).max(100), rank_dethrone: z.boolean().optional(),   // rang complet : place prise à un détenteur au Monde des Morts (migration 9E)
  gate_bonus: GateBonus, map_players: z.array(z.string().max(40)).max(20).optional(),
  equip_lock_h: z.number().min(0).max(720).optional(), summon_equip_lock_h: z.number().min(0).max(720).optional(),
  /** Alliés par race (migration 63) : races alliées (elle-même comprise si cochée) et membres de la même guilde. */
  allies: z.record(z.object({ races: z.array(z.string().max(40)).max(20), guild: z.boolean() })).optional(),
  /** Races qui ne s'attaquent pas, par carte (migration 98) : paires « race|race ». */
  race_pvp: z.record(z.string().regex(/^\d+$/), z.array(z.string().max(81)).max(500)).optional() });   // délais de changement d'équipement (h)
def(faithPactRoutes, 'get', '/admin/content/rules', null, async () => ({ death_loss_pct: Number((await cfgAll()).death_loss_pct ?? 25), rank_dethrone: await dethroneOn(), gate_bonus: await gateBonus(), stats: STATS,
  map_players: (await cfgAll()).map_players ?? [], race_pvp: (await cfgAll()).race_pvp ?? {}, maps: (await pool.query('SELECT id FROM maps ORDER BY id')).rows.map((m: any) => m.id), equip_lock_h: await equipLockH('character'), summon_equip_lock_h: await equipLockH('summon'), races: (await pool.query('SELECT key, name, allies FROM races ORDER BY id')).rows }));
def(faithPactRoutes, 'put', '/admin/content/rules', Rules, async (c, b) => {
  await saveCfg('death_loss_pct', b.death_loss_pct); await saveCfg('gate_bonus', b.gate_bonus); if (b.rank_dethrone !== undefined) await saveCfg('rank_dethrone', b.rank_dethrone); if (b.map_players) await saveCfg('map_players', [...new Set(b.map_players)]);
  for (const k of ['equip_lock_h', 'summon_equip_lock_h'] as const) if (b[k] !== undefined) await saveCfg(k, b[k]);
  if (b.allies) { const keys = (await pool.query('SELECT key FROM races')).rows.map((r: any) => r.key);
    for (const [k, v] of Object.entries(b.allies) as [string, { races: string[]; guild: boolean }][]) { if (!keys.includes(k) || v.races.some(r => !keys.includes(r))) fail(400, `Race inconnue : ${k}`);
      await pool.query('UPDATE races SET allies=$2 WHERE key=$1', [k, JSON.stringify({ races: [...new Set(v.races)], guild: v.guild })]); } }
  if (b.race_pvp) { const keys = (await pool.query('SELECT key FROM races')).rows.map((r: any) => r.key);
    await saveCfg('race_pvp', Object.fromEntries(Object.entries(b.race_pvp).map(([m, l]) => [m, [...new Set((l as string[]).map(p => p.split('|')).filter(p => p.length === 2 && p.every(k => keys.includes(k))).map(p => pairKey(p[0], p[1])))]]))); }
  await bumpContent();
  await tx(async db => { await expireBuffs(db, "source LIKE 'gate:%'"); await syncGates(db); });   // nouveaux bonus appliqués aussitôt
  await audit(c, 'config.rules', 'config', undefined, null, b); return b;
});
