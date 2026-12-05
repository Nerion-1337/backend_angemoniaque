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
/** Bouclier d'un sort EN CONTINU d'une structure, sur elle-même (2026-12-04) : posé s'il n'existe pas (jamais rechargé ici :
 *  sa régénération le fait) ; brisé sans régénération, il revient à l'heure suivante. */
export async function keepShield(db: any, buildingId: number, spellId: number, max: number, regen: number) {
  await db.query(`INSERT INTO shields(target_kind,target_id,spell_id,energy,energy_max,regen_per_h) VALUES ('building',$1,$2,$3,$3,$4)
    ON CONFLICT (target_kind, target_id, spell_id) WHERE spell_id IS NOT NULL DO NOTHING`, [buildingId, spellId, max, regen]);
}
/** Une structure peut-elle recevoir le bouclier d'un joueur ? « tous » : oui ; « alliés » : la sienne, celle de sa guilde, ou une
 *  structure de sa race (propriétaire de sa race, capitale de sa race) ; « ennemis » : jamais (un bouclier protège). Pure. */
export const shieldsBuilding = (affects: string, caster: { id: number; race?: string; guild_id?: number | null }, b: { owner_id?: number | null; orace?: string | null; oguild?: number | null; data?: any }) =>
  affects === 'all' || (affects === 'allies' && (b.owner_id === caster.id || (caster.guild_id != null && (b.oguild === caster.guild_id || Number(b.data?.guild_id) === caster.guild_id))
    || (b.owner_id != null ? b.orace === caster.race : b.data?.race === caster.race)));
/** Boucliers en cours d'une cible (nom du sort, énergie, max, régénération /h, `left_s` ; null = sans fin) : barre du haut, fenêtre de structure. */
export const shieldsOf = async (db: any, kind: string, id: number) => (await db.query(`SELECT COALESCE(s.name, 'Bouclier') name, sh.energy, sh.energy_max, sh.regen_per_h,
    CASE WHEN sh.until IS NULL THEN NULL ELSE GREATEST(0, EXTRACT(EPOCH FROM sh.until - now()))::int END left_s
  FROM shields sh LEFT JOIN spells s ON s.id=sh.spell_id WHERE sh.target_kind=$1 AND sh.target_id=$2 AND (sh.until IS NULL OR sh.until > now()) ORDER BY sh.until NULLS LAST, sh.id`, [kind, id])).rows;
