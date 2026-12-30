import { maxSummons } from './stats.js'; import { log } from '../lib/db.js';
/**
 * Plafonds d'invocations et de pactes (2026-12-04) : quand un bonus temporaire « invocations max » / « pactes max » prend fin (ou
 * qu'un plafond baisse), les DERNIÈRES invocations / les derniers pactes au-delà du maximum disparaissent.
 */
export async function enforceCaps(db: any, charId: number) {
  const { rows: [ch] } = await db.query('SELECT * FROM characters WHERE id=$1', [charId]); if (!ch) return;
  const max = await maxSummons(db, ch), { rows: sms } = await db.query('SELECT id, name FROM summons WHERE owner_id=$1 ORDER BY id DESC', [charId]);
  for (const s of sms.slice(0, Math.max(0, sms.length - max))) {
    await db.query('UPDATE characters SET controlled_summon_id=NULL WHERE controlled_summon_id=$1', [s.id]); await db.query('UPDATE characters SET riding_summon_id=NULL WHERE riding_summon_id=$1', [s.id]);
    await (await import('./summonGear.js')).dropSummonGear(db, s.id); await db.query('DELETE FROM summons WHERE id=$1', [s.id]);
    await log(db, charId, `${s.name} disparaît (limite d'invocations)`);
  }
  const { maxPactsFor } = await import('../routes/pacts.js'), role = ch.race === 'human' ? 'human_id' : 'ethereal_id', pmax = await maxPactsFor(db, ch);
  const { rows: ps } = await db.query(`SELECT id FROM pacts WHERE active AND ${role}=$1 ORDER BY id DESC`, [charId]);
  for (const p of ps.slice(0, Math.max(0, ps.length - pmax))) {
    await (await import('./faithPact.js')).expireBuffs(db, 'source=$1', [`pact:${p.id}`]); const { rows: [gone] } = await db.query('DELETE FROM pacts WHERE id=$1 RETURNING human_id', [p.id]);
    await (await import('./raceAccess.js')).dropReserved(db, gone?.human_id ?? null);
    await log(db, charId, 'Un pacte prend fin (limite de pactes)');
  }
}
