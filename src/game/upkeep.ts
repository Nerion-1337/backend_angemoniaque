/** Entretien des sorts (migration 79) : énergie par heure payée par le lanceur, en plus du coût du lancer.
 *  Durée : celle des effets (`until`) ; sans durée, jusqu'à la mort du lanceur ; sort d'invocation, jusqu'au rappel ou à la mort de l'invocation.
 *  Au tick, un lanceur qui ne peut plus payer perd l'entretien : son invocation est rappelée, ses effets par heure de ce sort cessent. */
import { log } from '../lib/db.js';
export async function startUpkeep(db: any, casterId: number, sp: { id: number; upkeep_per_h?: number }, durationH: number, summonId: number | null) {
  if (!(sp.upkeep_per_h! > 0)) return;
  await db.query('DELETE FROM spell_upkeeps WHERE caster_id=$1 AND spell_id=$2 AND summon_id IS NOT DISTINCT FROM $3', [casterId, sp.id, summonId]);   // relancé : renouvelé, pas cumulé
  await db.query(`INSERT INTO spell_upkeeps(caster_id,spell_id,per_h,until,summon_id)
    VALUES ($1,$2,$3,CASE WHEN $5::int IS NULL AND $4::numeric > 0 THEN now()+make_interval(secs => $4::numeric * 3600) END,$5)`, [casterId, sp.id, sp.upkeep_per_h, durationH || 0, summonId]);
}
/** Mort du lanceur : les entretiens « jusqu'à sa mort » s'arrêtent. */
export const endUpkeepsAtDeath = (db: any, casterId: number) => db.query('DELETE FROM spell_upkeeps WHERE caster_id=$1 AND until IS NULL AND summon_id IS NULL', [casterId]);
export async function recallSummon(db: any, id: number) {
  await db.query('UPDATE characters SET controlled_summon_id=NULL WHERE controlled_summon_id=$1', [id]); await db.query('UPDATE characters SET riding_summon_id=NULL WHERE riding_summon_id=$1', [id]);
  await db.query('DELETE FROM positions WHERE summon_id=$1', [id]); await db.query('UPDATE summons SET recalled_at=now() WHERE id=$1', [id]);
}
export async function chargeUpkeeps(db: any) {
  await db.query(`DELETE FROM spell_upkeeps u WHERE (u.until IS NOT NULL AND u.until <= now())
    OR EXISTS (SELECT 1 FROM summons s WHERE s.id=u.summon_id AND s.recalled_at IS NOT NULL)`);
  const { rows } = await db.query('SELECT u.*, s.name spell FROM spell_upkeeps u LEFT JOIN spells s ON s.id=u.spell_id ORDER BY u.id');
  for (const u of rows) {
    if ((await db.query('UPDATE characters SET energy_current=energy_current-$2 WHERE id=$1 AND energy_current >= $2', [u.caster_id, u.per_h])).rowCount) continue;
    await db.query('DELETE FROM spell_upkeeps WHERE id=$1', [u.id]);
    if (u.summon_id) await recallSummon(db, u.summon_id);
    await db.query('DELETE FROM spell_dots WHERE caster_id=$1 AND spell_id=$2', [u.caster_id, u.spell_id]);
    await log(db, u.caster_id, `${u.spell ?? 'Sort'} : énergie insuffisante pour l'entretien (${u.per_h}/h), effet arrêté`);
  }
}
