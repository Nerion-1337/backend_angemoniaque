/**
 * Boucliers (migration 66) : posés par un sort (`effects.shield = { max, regen }`) sur sa cible ; ils encaissent les dégâts
 * physiques et magiques À LA PLACE de la cible (le plus proche de son échéance d'abord) ; le reste touche ses PV. Régénération
 * par heure (tick) ; disparus à l'échéance du sort (durée), quelle que soit leur énergie. Un même sort : bouclier renouvelé.
 */
export async function putShield(db: any, kind: string, id: number, spellId: number | null, max: number, regen: number, durationH: number) {
  await db.query(`INSERT INTO shields(target_kind,target_id,spell_id,energy,energy_max,regen_per_h,until) VALUES ($1,$2,$3,$4,$4,$5, CASE WHEN $6::numeric > 0 THEN now()+make_interval(secs => $6::numeric * 3600) END)
    ON CONFLICT (target_kind, target_id, spell_id) WHERE spell_id IS NOT NULL DO UPDATE SET energy=EXCLUDED.energy, energy_max=EXCLUDED.energy_max, regen_per_h=EXCLUDED.regen_per_h, until=EXCLUDED.until`,
    [kind, id, spellId, max, regen, durationH]);
}
/** Dégâts encaissés par les boucliers ; renvoie le reste (pour les PV) et ce qui a été absorbé. */
export async function absorb(db: any, kind: string, id: number, dmg: number) {
  let left = dmg; const { rows } = await db.query('SELECT id, energy FROM shields WHERE target_kind=$1 AND target_id=$2 AND energy > 0 AND (until IS NULL OR until > now()) ORDER BY until NULLS LAST, id FOR UPDATE', [kind, id]);
  for (const s of rows) { if (left <= 0) break; const take = Math.min(left, s.energy); left -= take; await db.query('UPDATE shields SET energy=energy-$2 WHERE id=$1', [s.id, take]); }
  return { left, absorbed: dmg - left };
}
/** Tick : régénération, puis échus retirés ; épuisés sans régénération retirés aussi. */
export async function shieldTick(db: any) {
  await db.query('DELETE FROM shields WHERE until IS NOT NULL AND until <= now()');
  await db.query('UPDATE shields SET energy=LEAST(energy_max, energy+regen_per_h) WHERE regen_per_h > 0');
  await db.query('DELETE FROM shields WHERE energy <= 0 AND regen_per_h = 0');
}
/** État public d'un bouclier (comme l'état de santé). Pure. */
export const shieldState = (e: number, m: number) => (!m ? null : e <= 0 ? 'Brisé' : e / m >= 0.75 ? 'Intact' : e / m >= 0.5 ? 'Entamé' : e / m >= 0.25 ? 'Fissuré' : 'Presque brisé');
