import { z } from '../lib/route.js';
import { applyDamage, raceDmg, structAttackedXp, type Target } from './combatlib.js'; import { applyArmor } from './rules.js';
/**
 * Moteur de sorts v2 (spells.effects, migrations 20 et 63). Un sort sans effets ({}) n'a aucun effet.
 * - target : single (une case à portée ; portée 0 = soi-même : le lanceur, ou la créature qu'il contrôle) | area (entités à `radius`).
 * - affects : enemies | allies | all — alliés selon les règles générales de la race du lanceur (races alliées, même guilde) ;
 *   ses invocations sont toujours alliées.
 * - durationH = 0 : `damage` / `heal` instantanés ; caractéristiques DÉFINITIVES.
 *   durationH > 0 : `damage` / `heal` PAR HEURE pendant la durée (tick, dégâts jamais mortels), `instantDamage` / `instantHeal` au
 *   lancer ; caractéristiques TEMPORAIRES (rétablies à l'échéance) ; invocation rappelée à l'échéance.
 * - stats : [{ stat, value }] ± ; capacités (*_max, force…, invocations, pactes) ; réserves (hp, energy, divine_energy) : la valeur
 *   actuelle est rendue / retirée, bornée à [0 (1 pour hp), max].
 * - summon : { kind, refId, qty } invoque un élément (game/spellSummon.ts).
 */
export const CAPS = ['strength', 'agility', 'armor', 'magic_armor', 'see', 'range', 'recovery', 'hp_max', 'energy_max', 'divine_energy_max', 'summon_cap', 'pact_cap'] as const;
export const POOLS: Record<string, [string, string]> = { hp: ['hp_current', 'hp_max'], energy: ['energy_current', 'energy_max'], divine_energy: ['divine_energy_current', 'divine_energy_max'] };
/** Capacité `stat` (liste fermée : CAPS / MONSTER_CAPS, vérifiée par l'appelant) + `delta`, jamais sous 0 ; si c'est le maximum d'une réserve
 *  (PV, énergie…), la réserve est ramenée sous le nouveau maximum, dans la même requête. */
export async function shiftCap(db: any, table: 'characters' | 'monsters', id: number, stat: string, delta: number) {
  const cur = Object.values(POOLS).find(([, max]) => max === stat)?.[0], next = `GREATEST(0, COALESCE(${stat}, 0)+$2)`;
  await db.query(`UPDATE ${table} SET ${stat}=${next}${cur ? `, ${cur}=LEAST(${cur}, ${next})` : ''} WHERE id=$1`, [id, delta]);
}
const STAT_KEYS = [...CAPS, ...Object.keys(POOLS)] as [string, ...string[]];
/** Capacités qu'un sort peut modifier sur un monstre (colonnes de monsters). */
export const MONSTER_CAPS = ['strength', 'agility', 'armor', 'magic_armor', 'range', 'hp_max', 'energy_max', 'divine_energy_max'] as const;
/** Bonus de sort échus des monstres : caractéristique rétablie, réserve ramenée sous son maximum (tick). */
export async function expireMonsterBuffs(db: any) {
  const { rows } = await db.query('DELETE FROM monster_buffs WHERE expires_at<=now() RETURNING monster_id, stat, delta');
  for (const r of rows) {
    if (!(MONSTER_CAPS as readonly string[]).includes(r.stat)) continue;
    await shiftCap(db, 'monsters', r.monster_id, r.stat, -r.delta);
  }
  return rows.length;
}
/** Effets v1 (« soi-même », `dot`, durée d'invocation) → v2 (même logique que la migration 63). Pure. */
export function normalizeFx(v: any) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const e: any = { ...v };
  if (e.target === 'self') { e.target = 'single'; e.range = 0; e.affects = 'all'; }
  if (e.dot && typeof e.dot === 'object') {
    e.instantDamage = Number(e.damage) || 0; e.damage = Number(e.dot.damage) || 0; e.instantHeal = Number(e.heal) || 0; e.heal = 0;
    e.durationH = Math.max(Number(e.durationH) || 0, Number(e.dot.hours) || 0);
  }   // (effets v2 avec durée : `damage` / `heal` sont PAR HEURE ; la base a été convertie par la migration 63)
  delete e.dot;
  if (e.summon && typeof e.summon === 'object' && e.summon.durationH !== undefined) {
    if ((Number(e.summon.durationH) || 0) > 0) e.durationH = Math.max(Number(e.durationH) || 0, Number(e.summon.durationH));
    const { durationH: _, ...s } = e.summon; e.summon = s;
  }
  return e;
}
const Base = z.object({
  target: z.enum(['single', 'area']).default('single'),
  range: z.number().int().min(0).max(30).default(4),
  radius: z.number().int().min(0).max(15).default(0),
  affects: z.enum(['enemies', 'allies', 'all']).default('enemies'),
  damage: z.number().int().min(0).max(1e6).default(0),
  heal: z.number().int().min(0).max(1e6).default(0),
  instantDamage: z.number().int().min(0).max(1e6).default(0),
  instantHeal: z.number().int().min(0).max(1e6).default(0),
  durationH: z.number().min(0).max(8760).default(0),
  stats: z.array(z.object({ stat: z.enum(STAT_KEYS), value: z.number().int().min(-1e6).max(1e6) })).max(16).default([]),
  /** Invocation : monstre (instance de combat ; montable : on peut monter dessus), objet (`qty` exemplaires), bâtiment (réglages de son type). */
  summon: z.object({ kind: z.enum(['monster', 'item', 'building']), refId: z.number().int(), qty: z.number().int().min(1).max(99).default(1) }).nullable().optional(),
  /** Bouclier (migration 66) : énergie max encaissée à la place de la cible, régénération par heure ; disparaît à la fin de la durée. */
  shield: z.object({ max: z.number().int().min(1).max(1e6), regen: z.number().int().min(0).max(1e6).default(0) }).nullable().optional(),
  /** Téléportation sur la carte (migration 98, game/teleport.ts) : distance maximale. Énergie : `spells.energy_cost` à cette distance, au prorata sinon. */
  teleport: z.object({ maxCells: z.number().int().min(1).max(300) }).nullable().optional(),
  /** Téléportation vers un autre monde, près d'une porte : mondes permis ; `energy` ne sert qu'avec `teleport` (seule : `spells.energy_cost`). */
  worldTeleport: z.object({ maps: z.array(z.number().int()).min(1).max(20), energy: z.number().int().min(0).max(1e6).default(0) }).nullable().optional()
});
export const Effects = z.preprocess(normalizeFx, Base);
export type EffectsT = z.infer<typeof Base>;
/** Le sort a-t-il des effets réglés ? */
export const hasEffects = (e: any) => !!e && Object.keys(e).length > 0;
/** Portée 0 en cible unique : le lanceur lui-même. */
export const isSelf = (e: EffectsT) => e.target === 'single' && e.range === 0;
/** Durée : dégâts / soin par heure et caractéristiques temporaires. */
export const timed = (e: EffectsT) => e.durationH > 0;
/** Hostile : il blesse (instantané ou par heure) ou retire quelque chose. */
export const isHarmful = (e: EffectsT) => e.damage > 0 || e.instantDamage > 0 || e.stats.some(s => s.value < 0);
/** Ce que fait le sort à une cible (hors invocation). */
export const affectsTargets = (e: EffectsT) => e.damage > 0 || e.heal > 0 || e.instantDamage > 0 || e.instantHeal > 0 || e.stats.length > 0 || !!e.shield;
/** Alliés d'une race (règles générales, migration 63) : races alliées et / ou même guilde. Défaut : sa race. */
export type AllyCfg = { races: string[]; guild: boolean };
export const isAlly = (caster: { id: number; race?: string; guild_id?: number | null }, t: { kind: string; id?: number; row: any }, cfg?: AllyCfg) => {
  if (t.kind === 'summon') return t.row.owner_id === caster.id;
  if (t.kind !== 'character') return false;
  if (t.id === caster.id) return true;
  const c = cfg ?? { races: caster.race ? [caster.race] : [], guild: false };
  return c.races.includes(t.row.race) || (c.guild && caster.guild_id != null && t.row.guild_id === caster.guild_id);
};
export const keepTarget = (affects: string, ally: boolean) => affects === 'all' || (affects === 'allies') === ally;
/** Règles d'alliance de toutes les races (une lecture par lancer). */
export async function allyCfgs(db: any): Promise<Record<string, AllyCfg>> {
  const { rows } = await db.query('SELECT key, allies FROM races');
  return Object.fromEntries(rows.map((r: any) => [r.key, { races: r.allies?.races ?? [r.key], guild: !!r.allies?.guild }]));
}
/** Nouvelle valeur d'une réserve après ±value, bornée à [min, max]. Pure. */
export const poolValue = (cur: number, max: number, value: number, min = 0) => Math.max(min, Math.min(max, cur + value));

/** Applique les effets à une cible ; renvoie un résumé lisible. */
export async function applyEffects(db: any, caster: any, spellId: number, e: EffectsT, t: Target) {
  const out: string[] = [], dur = timed(e), now = { dmg: dur ? e.instantDamage : e.damage, heal: dur ? e.instantHeal : e.heal };
  if (now.dmg > 0) { const dmg = await raceDmg(db, t, applyArmor(now.dmg, t.magicArmor), 'magic'), r = await applyDamage(db, t, dmg, caster.id); await structAttackedXp(db, t); out.push(`-${dmg} PV${r.killed ? ' (vaincu)' : ''}`); if (r.killed) return out.join(', '); }
  const tbl = { character: 'characters', monster: 'monsters', summon: 'summons' }[t.kind];
  if (!tbl) return out.join(', ') || 'aucun effet';
  if (now.heal > 0) { await db.query(`UPDATE ${tbl} SET hp_current=LEAST(hp_max, hp_current+$2) WHERE id=$1`, [t.id, now.heal]); out.push(`+${now.heal} PV`); }
  if (e.shield) { await (await import('./shields.js')).putShield(db, t.kind, t.id, spellId || null, e.shield.max, e.shield.regen, e.durationH); out.push(`bouclier ${e.shield.max}${e.shield.regen ? ` (+${e.shield.regen}/h)` : ''}`); }
  if (dur && (e.damage > 0 || e.heal > 0)) {   // par heure pendant la durée : dégâts réduits par l'armure magique au lancer (minimum 1/h)
    const dph = e.damage > 0 ? await raceDmg(db, t, applyArmor(e.damage, t.magicArmor), 'magic') : 0;
    await db.query("INSERT INTO spell_dots(target_kind,target_id,spell_id,caster_id,damage_per_h,heal_per_h,until) VALUES ($1,$2,$3,$4,$5,$6,now()+make_interval(secs => $7::numeric * 3600)) ON CONFLICT (target_kind, target_id, spell_id) WHERE spell_id IS NOT NULL DO UPDATE SET damage_per_h=EXCLUDED.damage_per_h, heal_per_h=EXCLUDED.heal_per_h, caster_id=EXCLUDED.caster_id, until=EXCLUDED.until",   // même sort : délai renouvelé, jamais additionné
      [t.kind, t.id, spellId, caster.id || null, dph, e.heal, e.durationH]);
    if (dph) out.push(`-${dph} PV/h pendant ${e.durationH} h`); if (e.heal) out.push(`+${e.heal} PV/h pendant ${e.durationH} h`);
  }
  for (const s of e.stats) {
    if (POOLS[s.stat]) {   // réserve : valeur actuelle rendue / retirée, jamais au-delà du max (PV min 1 : seuls les dégâts tuent)
      const [cur, max] = POOLS[s.stat];   // monstres et invocations : PV, énergie, énergie divine (migration 86)
      await db.query(`UPDATE ${tbl} SET ${cur}=GREATEST($3, LEAST(${max}, ${cur}+$2)) WHERE id=$1`, [t.id, s.value, s.stat === 'hp' ? 1 : 0]);
      out.push(`${s.value > 0 ? '+' : ''}${s.value} ${s.stat}`);
    } else if (t.kind === 'monster' && (MONSTER_CAPS as readonly string[]).includes(s.stat)) {   // monstre (migration 86) : comme un personnage, rétabli au tick (monster_buffs)
      await shiftCap(db, 'monsters', t.id, s.stat, s.value);
      if (dur) await db.query("INSERT INTO monster_buffs(monster_id,stat,delta,source,expires_at) VALUES ($1,$2,$3,$4,now()+make_interval(secs => $5::numeric * 3600))", [t.id, s.stat, s.value, `spell:${spellId}`, e.durationH]);
      out.push(`${s.value > 0 ? '+' : ''}${s.value} ${s.stat}${dur ? ` (${e.durationH} h)` : ''}`);
    } else if (t.kind === 'character') {   // capacité : définitive sans durée, temporaire avec (rétablie à l'échéance) ; la réserve suit à la baisse
      await shiftCap(db, 'characters', t.id, s.stat, s.value);
      if (dur) await db.query("INSERT INTO temp_buffs(character_id,stat,delta,source,expires_at) VALUES ($1,$2,$3,$4,now()+make_interval(secs => $5::numeric * 3600))", [t.id, s.stat, s.value, `spell:${spellId}`, e.durationH]);
      out.push(`${s.value > 0 ? '+' : ''}${s.value} ${s.stat}${dur ? ` (${e.durationH} h)` : ''}`);
    }
  }
  return out.join(', ') || 'aucun effet';
}

/** Cibles d'un sort à partir de la case visée (déjà validée à portée). `entities` = cibles chargées sur la zone.
 *  Soi-même (portée 0) : le lanceur, ou la créature contrôlée `selfSummonId`. `cfg` : alliés de la race du lanceur. */
export function pickTargets(e: EffectsT, caster: any, center: { x: number; y: number }, entities: Target[], selfSummonId?: number, cfg?: AllyCfg) {
  if (isSelf(e)) return entities.filter(t => (selfSummonId ? t.kind === 'summon' && t.id === selfSummonId : t.kind === 'character' && t.id === caster.id));
  const inRange = (t: Target) => Math.max(Math.abs(t.pos.coord_x - center.x), Math.abs(t.pos.coord_y - center.y)) <= (e.target === 'area' ? e.radius : 0);
  return entities.filter(t => inRange(t) && keepTarget(e.affects, isAlly(caster, t, cfg)));
}
