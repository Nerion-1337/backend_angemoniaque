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
def(faithPactRoutes, 'get', '/admin/content/pact', null, async () => ({ ...(await pactCfg()), all: STATS, tiers: (await pool.query('SELECT * FROM pact_tiers ORDER BY sort, id')).rows }));
def(faithPactRoutes, 'put', '/admin/content/pact', PactCfg, async (c, b) => {
  await saveCfg('pact', { stats: [...new Set(b.stats)] }); await bumpContent(); await audit(c, 'config.pact', 'config', undefined, null, b); return b;
});

const Tier = z.object({
  name: z.string().trim().min(1).max(40), xp_hour: z.number().int().min(0).max(1e6), gold_hour: z.number().int().min(0).max(1e6),
  percent: z.number().int().min(1).max(100), duration_h: z.number().min(1).max(8760), cooldown_h: z.number().min(0).max(8760), sort: z.number().int().min(0).max(1000).optional(),
  /** Nombre maximal d'attributions de cette composition par Ange / Démon (null = illimité, migration 45). */
  max_assign: z.number().int().min(1).max(1000).nullable().optional(),
  /** Compositions des Anges / Démons (`ethereal`) ou des demi-dieux (`demigod`, migration 48). */
  realm: z.enum(['ethereal', 'demigod']).optional(),
});
const COLS = ['name', 'xp_hour', 'gold_hour', 'percent', 'duration_h', 'cooldown_h', 'sort', 'max_assign', 'realm'] as const;
const dup = (e: any) => { if (e?.code === '23505') fail(409, 'Une composition porte déjà ce nom'); throw e; };
def(faithPactRoutes, 'post', '/admin/content/pact-tiers', Tier, async (c, b) => {
  const { rows: [r] } = await pool.query(`INSERT INTO pact_tiers(${COLS.join(',')}) VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7,(SELECT COALESCE(max(sort),0)+1 FROM pact_tiers)),$8,COALESCE($9,'ethereal')) RETURNING *`,
    COLS.map(k => (b as any)[k] ?? null)).catch(dup);
  await audit(c, 'pact_tier.create', 'pact_tier', r.id, null, b); return r;
});
def(faithPactRoutes, 'put', '/admin/content/pact-tiers/{id}', Tier.partial(), async (c, b) => {
  const keys = COLS.filter(k => (b as any)[k] !== undefined); if (!keys.length) fail(400, 'Rien à modifier');
  const { rows: [r] } = await pool.query(`UPDATE pact_tiers SET ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} WHERE id=$1 RETURNING *`, [P(c, 'id'), ...keys.map(k => (b as any)[k])]).catch(dup);
  if (!r) fail(404, 'Composition inconnue'); await audit(c, 'pact_tier.update', 'pact_tier', P(c, 'id'), null, b); return r;
});
/** Supprimer une composition : les pactes qui l'utilisaient n'en ont plus (l'Ange / le Démon doit en choisir une autre). */
def(faithPactRoutes, 'delete', '/admin/content/pact-tiers/{id}', null, async c => {
  const r = await pool.query('DELETE FROM pact_tiers WHERE id=$1', [P(c, 'id')]); if (!r.rowCount) fail(404, 'Composition inconnue');
  await audit(c, 'pact_tier.delete', 'pact_tier', P(c, 'id'), null, null); return { ok: true };
});

/** Pactes simultanés par rang (toutes races) : valeur réglée ou règle par défaut (NULL). */
def(faithPactRoutes, 'get', '/admin/content/pact-limits', null, async () =>
  (await pool.query('SELECT id, race, name, current_rank, max_pacts, pact_patron FROM specializations ORDER BY race, current_rank')).rows
    .map((r: any) => ({ ...r, default_max: defaultMaxPacts(r.race, r.current_rank) })));
def(faithPactRoutes, 'put', '/admin/content/pact-limits/{id}', z.object({ maxPacts: z.number().int().min(0).max(1000).nullable().optional(), pactPatron: z.boolean().optional() }), async (c, b) => {
  /** pactPatron (migration 48) : rang humain autorisé à proposer des pactes aux Humains de rang inférieur (demi-dieu). */
  const r = await pool.query('UPDATE specializations SET max_pacts=CASE WHEN $3 THEN $2 ELSE max_pacts END, pact_patron=COALESCE($4, pact_patron) WHERE id=$1',
    [P(c, 'id'), b.maxPacts ?? null, b.maxPacts !== undefined, b.pactPatron ?? null]); if (!r.rowCount) fail(404, 'Rang inconnu');
  await audit(c, 'rank.max_pacts', 'rank', P(c, 'id'), null, b); return { ok: true };
});

/** Règles générales (migration 48) : perte à la mort (% de l'XP non dépensée et de l'or porté) et bonus des portes ouvertes par camp. */
const Rules = z.object({ death_loss_pct: z.number().min(0).max(100), gate_bonus: GateBonus, map_players: z.array(z.string().max(40)).max(20).optional(),
  equip_lock_h: z.number().min(0).max(720).optional(), summon_equip_lock_h: z.number().min(0).max(720).optional(),
  /** Alliés par race (migration 63) : races alliées (elle-même comprise si cochée) et membres de la même guilde. */
  allies: z.record(z.object({ races: z.array(z.string().max(40)).max(20), guild: z.boolean() })).optional(),
  /** Races qui ne s'attaquent pas, par carte (migration 98) : paires « race|race ». */
  race_pvp: z.record(z.string().regex(/^\d+$/), z.array(z.string().max(81)).max(500)).optional() });   // délais de changement d'équipement (h)
def(faithPactRoutes, 'get', '/admin/content/rules', null, async () => ({ death_loss_pct: Number((await cfgAll()).death_loss_pct ?? 25), gate_bonus: await gateBonus(), stats: STATS,
  map_players: (await cfgAll()).map_players ?? [], race_pvp: (await cfgAll()).race_pvp ?? {}, maps: (await pool.query('SELECT id FROM maps ORDER BY id')).rows.map((m: any) => m.id), equip_lock_h: await equipLockH('character'), summon_equip_lock_h: await equipLockH('summon'), races: (await pool.query('SELECT key, name, allies FROM races ORDER BY id')).rows }));
def(faithPactRoutes, 'put', '/admin/content/rules', Rules, async (c, b) => {
  await saveCfg('death_loss_pct', b.death_loss_pct); await saveCfg('gate_bonus', b.gate_bonus); if (b.map_players) await saveCfg('map_players', [...new Set(b.map_players)]);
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
