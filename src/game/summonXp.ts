/** Expérience des invocations (migration 80) : progression gardée à la mort, amélioration des caractéristiques avec l'XP de l'invocation. */
import { fail } from '../lib/db.js'; import { statUpgradeCost, upgradeTier, multisOf } from './rules.js';
/** Caractéristiques améliorables d'une invocation (celles des personnages qu'elle possède). */
export const SUMMON_STATS = ['hp_max', 'energy_max', 'divine_energy_max', 'recovery', 'see', 'strength', 'agility', 'armor', 'magic_armor'];
const RESERVE: Record<string, string> = { hp_max: 'hp_current', energy_max: 'energy_current', divine_energy_max: 'divine_energy_current' };
/** Mort d'une invocation dont le type garde l'XP : sa progression est mise de côté pour la prochaine du même type et du même maître. */
export async function saveProgress(db: any, summonId: number) {
  await db.query(`INSERT INTO summon_progress(owner_id, monster_id, xp, upgrades)
    SELECT s.owner_id, s.monster_id, s.xp, s.upgrades FROM summons s JOIN monsters t ON t.id=s.monster_id WHERE s.id=$1 AND t.xp_enabled AND t.xp_keep
    ON CONFLICT (owner_id, monster_id) DO UPDATE SET xp=EXCLUDED.xp, upgrades=EXCLUDED.upgrades`, [summonId]);
}
/** Nouvelle invocation : reprend l'XP et les améliorations gardées (+1 par amélioration, réserves comprises). */
export async function restoreProgress(db: any, summonId: number, ownerId: number, monsterId: number) {
  const { rows: [p] } = await db.query('DELETE FROM summon_progress WHERE owner_id=$1 AND monster_id=$2 RETURNING *', [ownerId, monsterId]);
  if (!p) return;
  const sets = Object.entries(p.upgrades ?? {}).filter(([k, n]) => SUMMON_STATS.includes(k) && Number(n) > 0)
    .map(([k, n]) => `${k}=${k}+${Number(n)}${RESERVE[k] ? `, ${RESERVE[k]}=${RESERVE[k]}+${Number(n)}` : ''}${k === 'strength' ? `, damage=damage+${Number(n)}` : ''}`);
  await db.query(`UPDATE summons SET xp=$2, upgrades=$3${sets.length ? ', ' + sets.join(', ') : ''} WHERE id=$1`, [summonId, p.xp, p.upgrades]);
}
async function own(db: any, summonId: number, ownerId: number) {
  const { rows: [s] } = await db.query('SELECT s.*, COALESCE(t.xp_enabled, false) xp_enabled FROM summons s LEFT JOIN monsters t ON t.id=s.monster_id WHERE s.id=$1 AND s.owner_id=$2', [summonId, ownerId]);
  if (!s) fail(404, 'Invocation introuvable');
  if (!s.xp_enabled) fail(409, `${s.name} ne gagne pas d'expérience`);
  return s;
}
/** Paliers et coûts, comme l'onglet « Amélioration » du personnage. */
export async function summonUpgrades(db: any, summonId: number, ownerId: number) {
  const s = await own(db, summonId, ownerId), { rows } = await db.query('SELECT * FROM stat_cost_rules WHERE stat = ANY($1) ORDER BY base_xp_cost, stat', [SUMMON_STATS]);
  return { xp: Number(s.xp), stats: rows.map((r: any) => { const n = s.upgrades?.[r.stat] ?? 0;
    return { stat: r.stat, value: s[r.stat], count: n, tier: upgradeTier(r, n), tiers: multisOf(r).length, untilNextTier: r.numb_up - (n % r.numb_up), nextCost: statUpgradeCost(r, n) }; }) };
}
export async function upgradeSummon(db: any, summonId: number, ownerId: number, stat: string) {
  const s = await own(db, summonId, ownerId);
  if (!SUMMON_STATS.includes(stat)) fail(400, 'Statistique inconnue');
  const { rows: [r] } = await db.query('SELECT * FROM stat_cost_rules WHERE stat=$1', [stat]); if (!r) fail(400, 'Statistique inconnue');
  const n = s.upgrades?.[stat] ?? 0, cost = statUpgradeCost(r, n); if (Number(s.xp) < cost) fail(409, `XP de l'invocation insuffisante (${cost})`);
  const extra = (RESERVE[stat] ? `, ${RESERVE[stat]}=${RESERVE[stat]}+1` : '') + (stat === 'strength' ? ', damage=damage+1' : '');
  await db.query(`UPDATE summons SET xp=xp-$2, ${stat}=${stat}+1${extra}, upgrades=jsonb_set(upgrades,$3,$4::jsonb) WHERE id=$1`, [s.id, cost, `{${stat}}`, String(n + 1)]);
  return { ok: true, cost };
}
