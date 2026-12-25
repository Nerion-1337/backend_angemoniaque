/**
 * Sorts des monstres (migration 86) : ses sorts ACTIFS (monster_spells, le sien ou celui de son type) sont lancés par l'IA (règles ou apprise).
 * Deux familles comprises par l'IA : « zone » (zone, hostile : dégâts autour d'une case à portée) et « regain » (sur soi : PV, énergie,
 * caractéristiques). Mêmes règles qu'un joueur : énergie payée, délai `cooldown_h` (par monstre), portée en cases au sol (la hauteur ne
 * compte pas : un sort atteint un cavalier volant), esquive par l'agilité, armure magique, sensibilité de race, zones de paix.
 * Cibles d'un sort de zone d'un monstre : personnages et invocations (jamais les autres monstres).
 */
import { log } from '../lib/db.js'; import { Effects, isHarmful, isSelf, applyEffects, type EffectsT } from './spellEffects.js';
import { loadTarget, type Target } from './combatlib.js'; import { hitChanceOn, rng } from './rules.js'; import { zoneAt } from './gates.js';
import { broadcast } from '../realtime/ws.js'; import { combatEvent } from '../lib/events.js';

export type ZoneSpell = { id: number; ready: boolean; range: number; radius: number; damage: number; cost: number };
export type BoostSpell = { id: number; ready: boolean; hp: number; energy: number; strength: number; cost: number };
export type MonsterSpells = { zone?: ZoneSpell; boost?: BoostSpell };

/** Famille d'un sort pour l'IA (pure) : zone hostile, regain sur soi, ou aucune (ignoré). */
export function spellFamily(e: EffectsT): 'zone' | 'boost' | null {
  if (e.summon) return null;
  if (e.target === 'area' && isHarmful(e) && e.affects !== 'allies') return 'zone';
  if (isSelf(e) && !isHarmful(e) && (e.heal > 0 || e.instantHeal > 0 || e.stats.some(s => s.value > 0))) return 'boost';
  return null;
}
const statGain = (e: EffectsT, k: string) => e.stats.filter(s => s.stat === k).reduce((a, s) => a + s.value, 0);

/** Sorts actifs du monstre (le sien, puis celui de son type) : le premier de chaque famille ; prêt = délai échu et énergie suffisante. */
export async function monsterSpells(db: any, m: any): Promise<{ spells: MonsterSpells; rows: Map<number, { sp: any; e: EffectsT }> }> {
  const { rows } = await db.query(`SELECT DISTINCT ON (s.id) s.*, COALESCE(cd.ready_at > now(), false) cooling FROM monster_spells ms JOIN spells s ON s.id=ms.spell_id
    LEFT JOIN monster_spell_cooldowns cd ON cd.monster_id=$1 AND cd.spell_id=s.id
    WHERE ms.mode='active' AND ms.monster_id = ANY($2::int[]) ORDER BY s.id`, [m.id, [m.id, Number(m.data?.prototype) || -1]]);
  const spells: MonsterSpells = {}, map = new Map<number, { sp: any; e: EffectsT }>();
  for (const sp of rows) {
    const p = Effects.safeParse(sp.effects ?? {}); if (!p.success) continue;
    const e = p.data, fam = spellFamily(e); if (!fam || spells[fam]) continue;
    const cost = sp.energy_cost ?? 0, ready = !sp.cooling && (m.energy_current ?? 0) >= cost && (m.divine_energy_current ?? 0) >= (sp.divine_energy_cost ?? 0);
    map.set(sp.id, { sp, e });
    if (fam === 'zone') spells.zone = { id: sp.id, ready, range: e.range, radius: e.radius, damage: e.durationH > 0 ? e.instantDamage + e.damage : e.damage, cost };
    else spells.boost = { id: sp.id, ready, hp: (e.durationH > 0 ? e.instantHeal : e.heal) + statGain(e, 'hp'), energy: statGain(e, 'energy'), strength: statGain(e, 'strength'), cost };
  }
  return { spells, rows: map };
}

/** Lance un sort du monstre sur la case `at` (regain : sur lui-même). Renvoie le nombre de cibles touchées. */
export async function castMonsterSpell(db: any, m: any, self: Target, s: { sp: any; e: EffectsT }, at: { x: number; y: number }) {
  const { sp, e } = s, cheb = Math.max(Math.abs(at.x - m.coord_x), Math.abs(at.y - m.coord_y));
  let targets: Target[] = [];
  if (isSelf(e)) targets = [self];
  else {
    if (cheb > e.range) return 0;
    if (await zoneAt(db, 'peace_radius', m.map_id, m.coord_x, m.coord_y)) return 0;   // en zone de paix : pas de sort hostile
    const r = e.target === 'area' ? e.radius : 0;
    const { rows: ps } = await db.query('SELECT * FROM positions WHERE map_id=$1 AND coord_x BETWEEN $2 AND $3 AND coord_y BETWEEN $4 AND $5 AND item_id IS NULL AND (character_id IS NOT NULL OR summon_id IS NOT NULL)',
      [m.map_id, at.x - r, at.x + r, at.y - r, at.y + r]);
    for (const p of ps) {
      const t = await loadTarget(db, p); if (!t || (t.kind === 'character' && (t.row.blocked || t.row.hp_current <= 0))) continue;
      if (!(await zoneAt(db, 'peace_radius', m.map_id, p.coord_x, p.coord_y))) targets.push(t);
    }
    if (!targets.length) return 0;
  }
  await db.query('UPDATE monsters SET energy_current=GREATEST(0, energy_current-$2), divine_energy_current=GREATEST(0, divine_energy_current-$3) WHERE id=$1', [m.id, sp.energy_cost ?? 0, sp.divine_energy_cost ?? 0]);
  if (Number(sp.cooldown_h) > 0) await db.query(`INSERT INTO monster_spell_cooldowns(monster_id,spell_id,ready_at) VALUES ($1,$2,now()+make_interval(secs => $3::numeric * 3600))
    ON CONFLICT (monster_id,spell_id) DO UPDATE SET ready_at=EXCLUDED.ready_at`, [m.id, sp.id, sp.cooldown_h]);
  const caster = { id: null, pseudo: m.name };
  for (const t of targets) {
    const other = t !== self, hit = isHarmful(e) && other ? hitChanceOn(m.agility ?? 0, t) : 100;
    if (hit < 100 && rng.roll() >= hit) { if (t.kind === 'character') await log(db, t.id, `Esquive le sort ${sp.name} de ${m.name}`); continue; }
    const fx = await applyEffects(db, caster, sp.id, e, t);
    if (t.kind === 'character') await log(db, t.id, `${sp.name} de ${m.name} : ${fx}`.slice(0, 300));
    if (other) broadcast(m.map_id, combatEvent(t.id, /vaincu/.test(fx)));
  }
  broadcast(m.map_id, { type: 'spell' });
  return targets.length;
}
