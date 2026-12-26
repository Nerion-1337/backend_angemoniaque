import { purgeLogins } from '../lib/logins.js'; import { purgeEmails } from '../lib/inbox.js';
import { pool } from '../db/pool.js'; import { BURN_DAMAGE } from '../game/terrain.js'; import { cfgNum } from '../game/content.js'; import { hourlySpawns, reincarnateDue } from '../game/spawn.js'; import { applyTileSpells } from '../game/tileTypes.js'; import { forgetRested } from '../game/spellSummon.js';
import { expireSummons } from '../game/spellSummon.js'; import { hourlySpellEffects } from '../game/spellTick.js'; import { revertTempRanks } from '../game/rankUp.js'; import { regenDeposits } from '../game/deposits.js'; import { faithCfg, expireBuffs } from '../game/faithPact.js'; import { syncGates, realmsOff, realmSql, realmStatus, doors } from '../game/gates.js'; import { respawnStructures } from '../game/spawn.js'; import { regenStructures } from '../game/structRepair.js';
/** Tick horaire : XP/or (× multiplicateur global), régénération PV/énergie, production des bâtiments, expiration des buffs. */
export async function hourlyTick() {
  await purgeEmails();   // journal des emails automatiques : 12 mois (migration 9A)
  await purgeLogins();   // connexions des comptes : 12 mois après leur dernier usage (migration 95)
  const xpRate = await cfgNum('xp_rate', 1);
  // Une seule statistique de régénération (recovery) restaure Vie, Énergie ET Énergie divine : héros, montures, invocations, monstres.
  // Le bonus pactes/fidèles est une sous-requête corrélée dans le SET (un LATERAL ne peut pas référencer la table cible :
  // la version précédente échouait silencieusement — le tick horaire était en échec permanent).
  // Gains réglés en admin (migration 44) : composition de chaque pacte actif (Ange / Démon) ; dieu : par tranche de fidèles.
  const fc = await faithCfg(), tranche = `floor((SELECT count(*) FROM faiths f WHERE f.god_id=c.id AND f.status='accepted') / $2::numeric)`;
  // Portes (migration 48) : bonus remis d'accord avec les portes ; pas de gain pour les pactes d'un camp suspendu.
  const off = realmsOff(await syncGates(pool));
  const pact = (col: string) => `(SELECT COALESCE(sum(t.${col}),0) FROM pacts p JOIN pact_tiers t ON t.id=p.tier_id WHERE p.active AND p.ethereal_id=c.id AND ${realmSql('c.race')} <> ALL($5::text[]))`;
  await pool.query(`UPDATE characters c SET
    xp=c.xp+ROUND((s.gain_xp_hour+${pact('xp_hour')}+${tranche}*$3)*$1),
    gold=c.gold+s.gain_xp_hour+${pact('gold_hour')}+${tranche}*$4,
    hp_current=LEAST(c.hp_max,c.hp_current+c.recovery),
    energy_current=LEAST(c.energy_max,c.energy_current+c.recovery),
    divine_energy_current=LEAST(c.divine_energy_max,c.divine_energy_current+c.recovery)
    FROM specializations s WHERE s.id=c.specialization_id AND NOT c.blocked`, [xpRate, fc.followersStep, fc.xpHour, fc.goldHour, off]);
  await pool.query('UPDATE summons s SET xp=s.xp+t.xp_per_h FROM monsters t WHERE t.id=s.monster_id AND t.xp_enabled AND t.xp_per_h > 0');   // XP par heure des invocations (migration 80)
  await pool.query('UPDATE summons SET hp_current=LEAST(hp_max,hp_current+recovery), energy_current=LEAST(energy_max,energy_current+recovery), divine_energy_current=LEAST(divine_energy_max,divine_energy_current+recovery)');
  await forgetRested(pool);   // réserve : invocation sans équipement revenue au maximum → oubliée
  // Les monstres en attente de réincarnation (mort + délai) ne régénèrent pas avant l'échéance.
  await pool.query('UPDATE monsters m SET hp_current=LEAST(m.hp_max,m.hp_current+m.recovery), energy_current=LEAST(m.energy_max,m.energy_current+m.recovery), divine_energy_current=LEAST(m.divine_energy_max,m.divine_energy_current+m.recovery) WHERE m.id NOT IN (SELECT monster_id FROM monster_respawns)');
  await regenStructures(pool);   // structures : points de structure rendus chaque heure (migration 53)
  await applyBuildingProduction();
  await hourlySpawns(pool);   // bestiaire (Étape 2) : spawn_rules → instances sur case libre, caps + probabilité + fréquence
  if (await respawnStructures(pool)) await syncGates(pool);   // structures détruites reconstruites (migration 48)
  await reincarnateDue(pool); // bestiaire (Étape 2 phase 3) : réincarnation différée des monstres tués avec délai
  // Brûlure du volcan : BURN_DAMAGE par heure tant que burn_until est dans le futur (jamais mortelle : PV min. 1)
  await pool.query('UPDATE characters SET hp_current=GREATEST(1,hp_current-$1) WHERE burn_until>now() AND NOT blocked', [BURN_DAMAGE]);
  await pool.query('UPDATE monsters SET hp_current=GREATEST(1,hp_current-$1) WHERE burn_until>now() AND hp_current > 0', [BURN_DAMAGE]);   // monstres au sol (migration 76)
  await applyTileSpells();   // sorts passifs des types de case (admin « Cases ») : bonus/malus de PV par heure passée sur la case
  await expireBuffs(pool, 'expires_at<=now()');   // toute capacité modifiée temporairement (buff de sort, pacte, portes) est rétablie
  await (await import('../game/spellEffects.js')).expireMonsterBuffs(pool);   // bonus de sort des monstres (migration 86)
  await expireSummons(pool);      // invocations temporaires échues (lot D)
  await regenDeposits();          // gisements : stock régénéré jusqu'au maximum (lot 5)
  await revertTempRanks(pool);   // fin des rangs temporaires (lot 3)
  await hourlySpellEffects();   // dégâts sur la durée + sorts passifs des objets équipés / montures actives
  await (await import('../game/upkeep.js')).chargeUpkeeps(pool);   // entretien des sorts (migration 79)
}
/**
 * Gains horaires d'un personnage (affichage, mêmes formules que le tick) : XP (× xp_rate) et or, avec leur détail :
 * rang (gain_xp_hour, qui donne aussi l'or), pactes actifs (camp non suspendu), fidèles (dieu : par tranche).
 */
export async function hourlyGains(db: any, charId: number) {
  const xpRate = await cfgNum('xp_rate', 1), fc = await faithCfg(), off = realmsOff(realmStatus(await doors(db)));
  const pk = (col: string) => `(SELECT COALESCE(sum(t.${col}),0) FROM pacts p JOIN pact_tiers t ON t.id=p.tier_id WHERE p.active AND p.ethereal_id=c.id AND ${realmSql('c.race')} <> ALL($2::text[]))`;
  const { rows: [r] } = await db.query(`SELECT c.blocked, s.gain_xp_hour rank, ${pk('xp_hour')} pxp, ${pk('gold_hour')} pgold,
    floor((SELECT count(*) FROM faiths f WHERE f.god_id=c.id AND f.status='accepted') / $1::numeric) tr
    FROM characters c JOIN specializations s ON s.id=c.specialization_id WHERE c.id=$3`, [fc.followersStep, off, charId]);
  if (!r || r.blocked) return { xp: 0, gold: 0, parts: [] };
  const n = (v: any) => Number(v) || 0, tr = n(r.tr), parts = [
    { label: 'Rang', xp: Math.round(n(r.rank) * xpRate), gold: n(r.rank) },
    { label: 'Pactes', xp: Math.round(n(r.pxp) * xpRate), gold: n(r.pgold) },
    { label: `Fidèles (${tr} tranche${tr > 1 ? 's' : ''})`, xp: Math.round(tr * fc.xpHour * xpRate), gold: tr * fc.goldHour }].filter(x => x.xp || x.gold);
  return { xp: Math.round((n(r.rank) + n(r.pxp) + tr * fc.xpHour) * xpRate), gold: n(r.rank) + n(r.pgold) + tr * fc.goldHour, parts };
}
/** Gain horaire d'un bâtiment : data JSONB { production: {ressource: rendement/h}, collection: {ressource: rendement/h} }. */
export const buildingGains = (data: any): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const src of [data?.collection, data?.production]) for (const [res, rate] of Object.entries(src ?? {})) out[res] = (out[res] ?? 0) + Number(rate);
  return out;
};
/** Usines (migration 65) : récolte horaire sur la zone, dans le stockage de la structure (game/factory.ts). L'ancienne production
 *  directe vers le propriétaire n'existe plus. */
export const applyBuildingProduction = async () => (await import('../game/factory.js')).factoryTick(pool);
export const legacyBuildingProduction = async () => {
  const { rows } = await pool.query(
    "SELECT b.owner_id o, b.data FROM buildings b WHERE b.owner_id IS NOT NULL AND (b.data->'production' IS NOT NULL OR b.data->'collection' IS NOT NULL)");
  for (const b of rows) {
    const gains = buildingGains(b.data); if (!Object.keys(gains).length) continue;
    const { rows: [own] } = await pool.query('SELECT resources FROM characters WHERE id=$1', [b.o]);
    const res: Record<string, number> = { ...(own?.resources ?? {}) };
    for (const [k, add] of Object.entries(gains)) {
      const cap = b.data?.storage ? Number(b.data.storage[k]) : null;   // plafond de stock global de la ressource
      res[k] = Math.min(Number(res[k] ?? 0) + add, cap ?? Infinity);
    }
    await pool.query('UPDATE characters SET resources=$2 WHERE id=$1', [b.o, JSON.stringify(res)]);
  }
};
