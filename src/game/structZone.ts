import { Effects, POOLS, applyEffects, isHarmful, affectsTargets } from './spellEffects.js'; import { fail } from '../lib/db.js';
import { loadTarget, type Target } from './combatlib.js'; import { zoneAt } from './gates.js'; import { SPELLS_OF } from './structTypes.js';
/**
 * Zone d'une structure (2026-12-04, migration 61) : tout effet d'une structure passe par ses sorts liés (plus de bonus généraux).
 * - Zone = `bonus_radius` cases autour de la structure (0 = sa case seule : l'occupant d'une structure occupable).
 * - Portée (`scope`, choisie par le propriétaire parmi `scope_choices` réglés en admin) = bénéficiaires : sa race, lui seul, sa
 *   guilde, ou tous. Le propriétaire et ses invocations en font toujours partie ; un monstre jamais. Structure sans propriétaire :
 *   la race de `data.race` (capitale), sinon tous.
 * - Chaque sort lié touche dans la zone : la portée (`affects = scope`) ou les autres (`others`). Interaction : propriétaire seul.
 * - Sort EN CONTINU (`passive`) : ses caractéristiques (armure, armure magique, vue, portée, force, agilité) valent tant qu'on est
 *   dans la zone (aura, `auras`) ; soins, dégâts, réserves, dégâts sur la durée : chaque heure (`hourlyZoneSpells`).
 * - Sort APRÈS ACTIVATION (`active`) : tous ses effets, à l'activation, sur la zone (au moins les cases voisines, où se tient
 *   l'activateur) (`zoneCast`).
 */
export const SCOPES = ['race', 'guild', 'race_guild', 'self', 'all'] as const;
export const AFFECTS = ['scope', 'others'] as const;
export type Aud = { ownerId: number | null; race: string | null; guild: number | null; scope: string };
export const AURA_STATS = ['armor', 'magic_armor', 'see', 'range', 'strength', 'agility'] as const;
/** Bénéficiaires d'une structure (pure) : la cible fait-elle partie de sa portée ? */
export function inScope(aud: Aud, t: { kind: string; id: number; row: any }) {
  if (t.kind === 'monster' || t.kind === 'building') return false;
  if (t.kind === 'summon') return aud.scope === 'all' || (aud.ownerId != null && t.row.owner_id === aud.ownerId);
  if (aud.ownerId != null && t.id === aud.ownerId) return true;
  if (aud.scope === 'all') return true;
  if (aud.scope === 'self') return false;
  const guild = aud.guild != null && t.row.guild_id === aud.guild;
  if (aud.scope === 'guild') return guild;
  if (aud.scope === 'race_guild') return guild || aud.race == null || t.row.race === aud.race;
  return aud.race == null || t.row.race === aud.race;   // race (structure sans propriétaire ni race : tous)
}
/** Le sort lié touche-t-il cette cible ? (pure) */
export const affected = (affects: string, scoped: boolean) => (affects === 'others' ? !scoped : scoped);
/** Bénéficiaires d'une ligne (structure + propriétaire joint : orace, oguild). */
export const audOf = (r: any): Aud => ({ ownerId: r.owner_id ?? null, race: r.owner_id ? r.orace ?? null : r.data?.race ?? r.brace ?? null, guild: r.oguild ?? null, scope: r.owner_id ? r.scope ?? 'race' : r.data?.race || r.brace ? 'race' : 'all' });
/** Libellés (interface, journal). */
export const SCOPE_LABEL: Record<string, string> = { race: 'sa race', guild: 'sa guilde', race_guild: 'sa race et sa guilde', self: 'lui seul', all: 'tout le monde' };
export const AFFECTS_LABEL: Record<string, string> = { scope: 'les alliés du propriétaire', others: 'tous les autres' };

const LINKS = (mode: string, where: string) => `SELECT b.id, b.name, b.owner_id, b.scope, b.data->>'race' brace, b.bonus_radius, oc.race orace, oc.guild_id oguild,
    p.map_id, p.coord_x x, p.coord_y y, es.affects, s.id spell_id, s.name spell_name, s.effects
  FROM buildings b JOIN positions p ON p.building_id=b.id JOIN entity_spells es ON es.kind='building' AND ${SPELLS_OF} AND es.mode='${mode}'
  JOIN spells s ON s.id=es.spell_id LEFT JOIN characters oc ON oc.id=b.owner_id
  WHERE NOT b.is_type AND b.destroyed_at IS NULL AND (jsonb_array_length(COALESCE(b.activations,'[]')) = 0 OR b.open_until > now()) ${where}`;
/**
 * Auras d'une case pour un personnage (`who` = ligne characters ; absent = personne de la portée) : sommes des caractéristiques des
 * sorts continus des structures dont la zone couvre la case, et le détail par structure (même forme que l'ancien structureBonus).
 */
export async function auras(db: any, mapId: number, x: number, y: number, who?: any) {
  const { rows } = await db.query(LINKS('passive', 'AND p.map_id=$1 AND GREATEST(abs(p.coord_x-$2), abs(p.coord_y-$3)) <= GREATEST(b.bonus_radius, 0)'), [mapId, x, y]);
  const sums: Record<string, number> = Object.fromEntries(AURA_STATS.map(k => [k, 0])), parts: Record<string, { label: string; value: number; kind: string }[]> = {};
  for (const r of rows) {
    const e = Effects.safeParse(r.effects ?? {}); if (!e.success) continue;
    const w = who ?? { id: -1, race: null, guild_id: null };   // sans personnage : un inconnu (dans la portée seulement si elle couvre tout le monde)
    const scoped = inScope(audOf(r), { kind: 'character', id: w.id, row: w });
    if (!affected(r.affects, scoped)) continue;
    for (const s of e.data.stats) if ((AURA_STATS as readonly string[]).includes(s.stat) && s.value) {
      sums[s.stat] += s.value; (parts[s.stat] ??= []).push({ label: `${r.name} (${r.spell_name})`, value: s.value, kind: 'building' });
    }
  }
  return { armor: sums.armor, magicArmor: sums.magic_armor, see: sums.see, range: sums.range, strength: sums.strength, agility: sums.agility,
    parts: (k: string) => parts[k.replace(/^bonus_/, '')] ?? [] };
}
/** Entités dans la zone d'une structure (sa case + `bonus_radius`), filtrées par le sort lié (portée / autres / tous). */
async function zoneTargets(db: any, r: any, min = 0): Promise<Target[]> {
  const rad = Math.max(min, Number(r.bonus_radius) || 0), aud = audOf(r);
  const { rows: ps } = await db.query('SELECT * FROM positions WHERE map_id=$1 AND coord_x BETWEEN $2 AND $3 AND coord_y BETWEEN $4 AND $5 AND item_id IS NULL AND (character_id IS NOT NULL OR monsters_id IS NOT NULL OR summon_id IS NOT NULL)',
    [r.map_id, r.x - rad, r.x + rad, r.y - rad, r.y + rad]);
  const all = (await Promise.all(ps.map((p: any) => loadTarget(db, p)))).filter(Boolean) as Target[];
  return all.filter(t => affected(r.affects, inScope(aud, t)));
}
/** Hostile : jamais en zone de paix d'une structure, ni sur un occupant protégé contre les sorts. */
async function spared(db: any, e: any, t: Target) {
  if (!isHarmful(e)) return false;
  if (await zoneAt(db, 'peace_radius', t.pos.map_id, t.pos.coord_x, t.pos.coord_y)) return true;
  return !!(await (await import('./attackModes.js')).modeBlock(db, null, t, 'spell'));   // modes d'attaque de la cible (structure occupée, type de monstre, monture)
}
/**
 * Sort continu d'une structure sur une cible de sa zone (hors auras) :
 * - à l'ENTRÉE dans la zone (`entry`) : l'instantané (`instantDamage` / `instantHeal` d'un sort à durée ; dégâts / soin d'un sort
 *   sans durée) et, avec une durée, le délai des dégâts / soin par heure (re)démarre ;
 * - chaque HEURE tant qu'on y reste : sort à durée → délai renouvelé (le tick des effets par heure applique les dégâts : jamais
 *   additionnés) ; sort sans durée → ses dégâts / soin ; réserves dans les deux cas. En sortant, le décompte de la durée commence.
 */
const zoneFx = (e: any, entry: boolean) => ({ ...e, stats: e.stats.filter((s: any) => POOLS[s.stat]), summon: null, shield: null,   // bouclier : pour la structure elle-même
  ...(e.durationH > 0 && !entry ? { instantDamage: 0, instantHeal: 0 } : {}) });
const acts = (e: any) => e.damage || e.heal || e.instantDamage || e.instantHeal || e.stats.length;
/** Tick : sorts continus des structures sur leur zone ; présences mises à jour (sans effet d'entrée). */
export async function hourlyZoneSpells(db: any) {
  const { rows } = await db.query(LINKS('passive', ''));
  let n = 0; const seen = new Set<string>();
  for (const r of rows) {
    const p = Effects.safeParse(r.effects ?? {}); if (!p.success) continue;
    if (p.data.shield) await (await import('./shields.js')).keepShield(db, r.id, r.spell_id, p.data.shield.max, p.data.shield.regen);   // bouclier de la structure (en continu)
    const e = zoneFx(p.data, false), caster = { id: r.owner_id ?? 0, race: r.orace ?? r.brace ?? '' };
    for (const t of await zoneTargets(db, r)) {
      if (t.kind === 'character' || t.kind === 'summon') { seen.add(`${r.id}:${t.kind}:${t.id}`); await db.query('INSERT INTO zone_presence(building_id,target_kind,target_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [r.id, t.kind, t.id]); }
      if (!acts(e) || await spared(db, e, t)) continue;
      try { await applyEffects(db, caster, r.spell_id, e, t); n++; } catch (err: any) { console.error('sort de structure :', err.message); }
    }
  }
  // présences périmées (sorti sans déplacement suivi : téléporté, mort…) : retirées, l'entrée suivante comptera de nouveau
  const { rows: pres } = await db.query('SELECT building_id, target_kind, target_id FROM zone_presence');
  for (const x of pres) if (!seen.has(`${x.building_id}:${x.target_kind}:${x.target_id}`)) await db.query('DELETE FROM zone_presence WHERE building_id=$1 AND target_kind=$2 AND target_id=$3', [x.building_id, x.target_kind, x.target_id]);
  return n;
}
/**
 * Après un déplacement d'un personnage ou d'une invocation : zones de structures (à sorts continus) où il ENTRE → instantané de
 * leurs sorts (zoneFx entry) ; zones quittées → présence retirée. Se déplacer à l'intérieur d'une zone ne déclenche rien.
 */
export async function zoneEntry(db: any, kind: 'character' | 'summon' | 'monster', id: number) {   // monstre : IA (migration 75)
  const { rows: [pos] } = await db.query(`SELECT * FROM positions WHERE ${{ summon: 'summon_id', monster: 'monsters_id', character: 'character_id' }[kind]}=$1`, [id]);
  const now = new Set<number>(), out: string[] = [];
  if (pos) {
    const { rows } = await db.query(LINKS('passive', 'AND p.map_id=$1 AND GREATEST(abs(p.coord_x-$2), abs(p.coord_y-$3)) <= GREATEST(b.bonus_radius, 0)'), [pos.map_id, pos.coord_x, pos.coord_y]);
    const t = await loadTarget(db, pos);
    const { rows: had } = await db.query('SELECT building_id FROM zone_presence WHERE target_kind=$1 AND target_id=$2', [kind, id]);
    const before = new Set(had.map((h: any) => h.building_id));
    for (const r of rows) {
      now.add(r.id); if (before.has(r.id) || !t) continue;   // déjà dans cette zone : rien
      const p = Effects.safeParse(r.effects ?? {}); if (!p.success) continue;
      const e = zoneFx(p.data, true);
      if (!acts(e) || !affected(r.affects, inScope(audOf(r), t)) || await spared(db, e, t)) continue;
      out.push(`${r.spell_name} : ${await applyEffects(db, { id: r.owner_id ?? 0, race: r.orace ?? r.brace ?? '' }, r.spell_id, e, t)}`);
    }
    for (const b of now) if (!before.has(b)) await db.query('INSERT INTO zone_presence(building_id,target_kind,target_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [b, kind, id]);
  }
  await db.query('DELETE FROM zone_presence WHERE target_kind=$1 AND target_id=$2 AND NOT (building_id = ANY($3::int[]))', [kind, id, [...now]]);
  return out;
}
/** Activation : sorts « après activation » d'une structure, tous leurs effets sur sa zone ; renvoie [{ spell, target, effect }] et les invocations à faire. */
export async function zoneCast(db: any, buildingId: number, activator: any) {
  const { rows } = await db.query(LINKS('active', 'AND b.id=$1').replace("AND (jsonb_array_length(COALESCE(b.activations,'[]')) = 0 OR b.open_until > now())", ''), [buildingId]);
  const results: { spell: string; target: string; effect: string }[] = [], summons: { spell: string; summon: any }[] = [];
  for (const r of rows) {
    const p = Effects.safeParse(r.effects ?? {}); if (!p.success || !Object.keys(r.effects ?? {}).length) continue;
    if (p.data.shield) { await (await import('./shields.js')).putShield(db, 'building', r.id, r.spell_id, p.data.shield.max, p.data.shield.regen, p.data.durationH); results.push({ spell: r.spell_name, target: r.name, effect: `bouclier ${p.data.shield.max}${p.data.shield.regen ? ` (+${p.data.shield.regen}/h)` : ''}` }); }   // bouclier : sur la structure
    const fx = { ...p.data, shield: null };
    if (affectsTargets(fx))
      // au moins les cases voisines : l'activateur y est
      for (const t of await zoneTargets(db, r, 1)) if (!(await spared(db, fx, t))) results.push({ spell: r.spell_name, target: t.name, effect: await applyEffects(db, activator, r.spell_id, fx, t) });
    if (p.data.summon) summons.push({ spell: r.spell_name, summon: { ...p.data.summon, durationH: p.data.durationH } });   // durée du sort : rappelée à l'échéance
  }
  return { results, summons };
}
/** Interagir avec une structure (fenêtre, activer, traverser, réparer) : son PROPRIÉTAIRE seul ; sans propriétaire (capitales, portes) : tous.
 *  La portée ne règle que les effets de ses sorts. */
export async function canInteract(_db: any, bd: any, me: any) {
  if (bd.kind === 'capital' && bd.data?.guildCapital) return !!me.guild_id && Number(bd.data.guild_id) === Number(me.guild_id);   // capitale de guilde : ses membres
  return !bd.owner_id || bd.owner_id === me.id;
}
export const ownerOnly = async (db: any, bd: any, me: any) => { if (!(await canInteract(db, bd, me))) fail(403, `Seul son propriétaire peut interagir avec ${bd.name}`); };
