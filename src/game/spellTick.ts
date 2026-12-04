import { pool } from '../lib/db.js'; import { Effects, POOLS, applyEffects, pickTargets, isHarmful } from './spellEffects.js'; import { attackAllowed, occupiableAt } from './buildingCell.js'; import { loadTarget } from './combatlib.js'; import { zoneAt } from './gates.js'; import { SPELLS_OF } from './structTypes.js';
/**
 * Tick horaire des sorts : (1) dégâts sur la durée (spell_dots) — jamais mortels (PV min 1), lignes expirées supprimées ;
 * (2) sorts PASSIFS liés à un objet équipé ou à la monture active : leurs effets instantanés sur soi (soin, réserves ±)
 * s'appliquent une fois par heure au porteur (les capacités et dégâts d'un sort passif sont ignorés).
 */
export async function hourlySpellEffects() {
  await hourlyBuildingSpells();
  await (await import('./shields.js')).shieldTick(pool);   // boucliers : régénération, échéance
  const TBL: Record<string, string> = { character: 'characters', monster: 'monsters', summon: 'summons' };
  const { rows: dots } = await pool.query('SELECT * FROM spell_dots WHERE until > now()');
  // dégâts (jamais mortels, PV min 1) et soin par heure (sorts à durée, conditions payées)
  for (const d of dots) await pool.query(`UPDATE ${TBL[d.target_kind]} SET hp_current=LEAST(hp_max, GREATEST(1, hp_current-$2) + $3) WHERE id=$1 AND hp_current > 0`, [d.target_id, d.damage_per_h ?? 0, d.heal_per_h ?? 0]);
  await pool.query('DELETE FROM spell_dots WHERE until <= now()');
  const { rows: passives } = await pool.query(`
    SELECT ci.character_id, s.id spell_id, s.effects FROM entity_spells es JOIN character_items ci ON ci.item_id=es.ref_id JOIN spells s ON s.id=es.spell_id
      WHERE es.kind='item' AND es.mode='passive' AND ci.equipped_slot IS NOT NULL`);
  for (const p of passives) {
    const e = Effects.safeParse(p.effects ?? {}); if (!e.success) continue;
    const heal = e.data.durationH > 0 ? e.data.instantHeal : e.data.heal;   // une fois par heure : soin (instantané) et réserves sur soi
    const self = { ...e.data, damage: 0, instantDamage: 0, heal, instantHeal: 0, durationH: 0, stats: e.data.stats.filter(s => POOLS[s.stat]) };
    if (!self.heal && !self.stats.length) continue;
    const { rows: [pos] } = await pool.query('SELECT * FROM positions WHERE character_id=$1', [p.character_id]);
    const t = pos && await loadTarget(pool, pos); if (!t) continue;
    await applyEffects(pool, { id: p.character_id }, p.spell_id, self, t);
  }
}

/** Sorts CONTINUS des structures (chaque heure) : zone et portée de la structure (game/structZone.ts) ; caractéristiques = auras. */
export async function hourlyBuildingSpells() { return (await import('./structZone.js')).hourlyZoneSpells(pool); }
