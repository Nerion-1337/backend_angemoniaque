/**
 * Simulation du temps (admin « +1 h », 2026-12-04) : avant le tick, toutes les échéances du jeu reculent d'une heure, comme si
 * l'heure s'était réellement écoulée — bonus temporaires, effets par heure, boucliers, invocations à durée, délais de relance,
 * activations, réapparitions, brûlure, pactes, rang temporaire, verrous d'équipement. Le tick horaire réel n'utilise pas ceci.
 */
const SHIFTS = [
  "UPDATE temp_buffs SET expires_at=expires_at-make_interval(hours=>$1) WHERE expires_at IS NOT NULL",
  "UPDATE spell_dots SET until=until-make_interval(hours=>$1)",
  "UPDATE shields SET until=until-make_interval(hours=>$1) WHERE until IS NOT NULL",
  "UPDATE spell_summons SET until=until-make_interval(hours=>$1)",
  "UPDATE spell_cooldowns SET ready_at=ready_at-make_interval(hours=>$1)",
  "UPDATE monster_spell_cooldowns SET ready_at=ready_at-make_interval(hours=>$1)",
  "UPDATE monster_buffs SET expires_at=expires_at-make_interval(hours=>$1)",
  "UPDATE buildings SET open_until=open_until-make_interval(hours=>$1) WHERE open_until IS NOT NULL AND open_until <> 'infinity'",
  "UPDATE monster_respawns SET due_at=due_at-make_interval(hours=>$1)",
  "UPDATE characters SET burn_until=burn_until-make_interval(hours=>$1) WHERE burn_until IS NOT NULL",
  "UPDATE pacts SET ready_at=ready_at-make_interval(hours=>$1) WHERE ready_at IS NOT NULL",
  "UPDATE characters SET temp_rank=jsonb_set(temp_rank, '{until}', to_jsonb((temp_rank->>'until')::timestamptz - make_interval(hours=>$1))) WHERE temp_rank ? 'until'",
  "UPDATE characters SET last_spell_at=last_spell_at-make_interval(hours=>$1) WHERE last_spell_at IS NOT NULL",
  "UPDATE character_items SET equipped_at=equipped_at-make_interval(hours=>$1) WHERE equipped_at IS NOT NULL",
  "UPDATE summon_items SET equipped_at=equipped_at-make_interval(hours=>$1)",
];
export async function shiftTime(db: any, hours = 1) {
  for (const q of SHIFTS) await db.query(q, [hours]).catch((e: any) => { if (e.code !== '42P01') throw e; });   // table absente (base plus ancienne) : ignorée
}
/** Même chose pour UN personnage seulement (tests : sans toucher aux autres). */
export async function shiftTimeFor(db: any, charId: number, hours = 1) {
  await db.query('UPDATE temp_buffs SET expires_at=expires_at-make_interval(hours=>$1) WHERE character_id=$2', [hours, charId]);
  await db.query("UPDATE spell_dots SET until=until-make_interval(hours=>$1) WHERE target_kind='character' AND target_id=$2", [hours, charId]);
  await db.query("UPDATE shields SET until=until-make_interval(hours=>$1) WHERE target_kind='character' AND target_id=$2 AND until IS NOT NULL", [hours, charId]);
  await db.query('UPDATE spell_summons SET until=until-make_interval(hours=>$1) WHERE caster_id=$2', [hours, charId]);
}
