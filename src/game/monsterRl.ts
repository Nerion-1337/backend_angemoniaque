/**
 * IA apprise des monstres (migrations 85-86) : politique entraînée par renforcement (PPO) dans ml/ (simulateur Python).
 * Même observation que les règles (`Obs`), mêmes actions, plus ses sorts : zone (sur la case d'un ennemi à portée) et regain (sur soi).
 * Le modèle ne décide qu'en combat (ennemis légitimes) ; sinon, et pour toute action impossible, ce sont les règles (`decide`).
 * Deux modèles : « appris » (ce qu'un joueur voit de ses adversaires) et « berserker » (migration 87 : + vie, énergie et équipement de
 * chaque ennemi, `Enemy.intel`). Encodage et actions identiques à ml/sim.py (test/fixtures/monsterRl*.json).
 */
import { POLICY } from './monsterPolicy.weights.js'; import { POLICY as POLICY_B } from './monsterPolicyBerserker.weights.js';
import { decide, legitFoes, HEALTH_ORDER, type Obs, type Action, type Enemy, type Intel } from './monsterAi.js';

type Cell = { x: number; y: number };
export const K = 4, FLY = 6, N_SELF = 21, N_ENEMY = 12, N_INTEL = 10;
export const nObs = (intel: boolean) => N_SELF + (N_ENEMY + (intel ? N_INTEL : 0)) * K + 8;
/** Vie (%) sous laquelle le modèle peut lancer son regain (les règles : BOOST_HP). */
export const BOOST_MAX = 50;
export const A = { idle: 0, move: 1, attack: 9, zone: 9 + K, boost: 9 + 2 * K };   // 0 rien, 1-8 pas, attaque ×K, zone ×K, regain
export const N_ACT = A.boost + 1;
export const DIRS: [number, number][] = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];   // ordre de freeMoves
const cheb = (a: Cell, b: Cell) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const clip = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const fleeing = (s: Obs['self']) => s.fleeHp > 0 && s.hp * 100 <= s.fleeHp * s.hpMax;

/** K ennemis vus : légitimes d'abord, puis les plus proches, puis l'id. */
export function slots(o: Obs): { sl: Enemy[]; ok: Set<number> } {
  const me = { x: o.self.x, y: o.self.y }, ok = new Set(legitFoes(o).map(e => e.id));
  const sl = [...o.enemies].sort((a, b) => Number(!ok.has(a.id)) - Number(!ok.has(b.id)) || cheb(a, me) - cheb(b, me) || a.id - b.id).slice(0, K);
  return { sl, ok };
}
/** Pas permis au modèle : ceux des règles, sans quitter la plus grande de ses zones (combat, fuite) ; au-dessus du seuil de fuite,
 *  sans s'éloigner de ses ennemis légitimes (crédible : il ne recule que pour fuir). */
export function legalMoves(o: Obs) {
  const s = o.self, z = s.zones, lim = Math.max(z.combat, z.aggro, z.flee), foes = legitFoes(o);
  const gap = (c: Cell) => (foes.length ? Math.min(...foes.map(f => cheb(c, f))) : 0);
  return o.moves.filter(m => cheb(m, s.home) <= lim && (fleeing(s) || gap(m) <= gap(s)));
}

/** Coups pour tuer cet ennemi : ses PV / (mes dégâts − son armure, au moins 1). */
export const killHits = (s: Obs['self'], n: Intel) => Math.max(1, Math.ceil(n.hp / Math.max(1, s.damage - n.armor)));
/** Ce que cet ennemi me fait par coup : ses dégâts − mon armure (au moins 1). */
export const harm = (s: Obs['self'], n: Intel) => Math.max(1, n.damage - s.armor);
/** intel (berserker) : par ennemi, + vie, énergie, armure, armure magique, dégâts de son arme, portée de son arme, arme à distance,
 *  puis le calcul de cible : 1 / coups pour le tuer, ce qu'il me fait par coup, rentabilité (ce qu'il me fait / coups pour le tuer). */
export function encode(o: Obs, intel = false): number[] {
  const s = o.self, z = s.zones, combat = Math.max(z.combat, z.aggro), r = Math.max(combat, 1), can = s.energy >= s.attackCost;
  const zs = s.spells?.zone, bs = s.spells?.boost;
  const v = [s.hp / Math.max(s.hpMax, 1), s.energy / Math.max(s.energyMax, 1), +can, Math.min(1, s.attackCost / Math.max(s.energyMax, 1)),
    s.damage / (s.damage + 10), s.agility / (s.agility + 10), s.armor / (s.armor + 10), Math.min(s.range, 8) / 8,
    clip((s.home.x - s.x) / r, -2, 2), clip((s.home.y - s.y) / r, -2, 2), z.aggro / 10, combat / 10, +fleeing(s), Math.min(s.h ?? 0, FLY) / FLY,
    +!!zs, +!!zs?.ready, zs ? zs.damage / (zs.damage + 20) : 0,
    +!!bs, +!!bs?.ready, bs ? Math.min(1, bs.hp / Math.max(s.hpMax, 1)) : 0, bs ? Math.min(1, bs.energy / Math.max(s.energyMax, 1)) : 0];
  const { sl, ok } = slots(o), me = { x: s.x, y: s.y }, foes = o.enemies.filter(e => ok.has(e.id));
  for (let i = 0; i < K; i++) {
    const e = sl[i];
    if (!e) { v.push(...Array(N_ENEMY + (intel ? N_INTEL : 0)).fill(0)); continue; }
    v.push(1, clip((e.x - s.x) / 5, -2, 2), clip((e.y - s.y) / 5, -2, 2), Math.min(cheb(e, me), 10) / 5, clip((e.rank - s.rank) / 3, -2, 2),
      HEALTH_ORDER.indexOf(e.health) / 3, +e.attackedMe, +(e.canHit && can), +ok.has(e.id), Math.min(e.h ?? 0, FLY) / FLY,
      +!!(zs?.ready && cheb(e, me) <= zs.range), zs ? Math.min(foes.filter(g => cheb(g, e) <= zs.radius).length, 4) / 4 : 0);
    if (intel) { const n = e.intel!; v.push(n.hp / Math.max(n.hpMax, 1), n.energy / Math.max(n.energyMax, 1), n.armor / (n.armor + 10), n.magicArmor / (n.magicArmor + 10),
      n.damage / (n.damage + 10), Math.min(n.reach, 10) / 10, +n.ranged);
      const k = killHits(s, n), d = harm(s, n); v.push(1 / k, d / (d + 10), (d / k) / (d / k + 5)); }
  }
  const mv = new Set(legalMoves(o).map(m => `${m.x - s.x},${m.y - s.y}`));
  for (const [dx, dy] of DIRS) v.push(+mv.has(`${dx},${dy}`));
  return v;
}
/** Actions possibles (voir `A`). */
export function mask(o: Obs): boolean[] {
  const s = o.self, m: boolean[] = [true, ...Array(N_ACT - 1).fill(false)], mv = new Set(legalMoves(o).map(c => `${c.x - s.x},${c.y - s.y}`));
  const zs = s.spells?.zone, bs = s.spells?.boost, me = { x: s.x, y: s.y };
  DIRS.forEach(([dx, dy], i) => { m[A.move + i] = mv.has(`${dx},${dy}`); });
  const { sl, ok } = slots(o), foes = o.enemies.filter(e => ok.has(e.id)), hits = (e: Enemy) => e.canHit && s.energy >= s.attackCost;
  sl.forEach((e, i) => {
    m[A.attack + i] = ok.has(e.id) && hits(e);
    m[A.zone + i] = !!(zs?.ready && ok.has(e.id) && cheb(e, me) <= zs.range   // zone (délai 24 h) : sur un groupe d'au moins 2, ou un attaquant qu'il ne peut pas toucher
      && (foes.filter(g => cheb(g, e) <= zs.radius).length >= 2 || (e.attackedMe && !hits(e))));
  });
  m[A.boost] = !!bs?.ready && s.hp * 100 <= BOOST_MAX * s.hpMax;   // regain (délai 96 h) : en seconde moitié de vie
  return m;
}
type Policy = { obs: number; act: number; layers: { w: number[][]; b: number[] }[] };
/** Réseau : couches cachées tanh puis les logits (poids générés par ml/train.py). */
export function logits(x: number[], P: Policy = POLICY): number[] {
  P.layers.forEach((l, i) => { x = l.w.map((row, j) => { let a = l.b[j]; for (let k = 0; k < row.length; k++) a += row[k] * x[k]; return i < P.layers.length - 1 ? Math.tanh(a) : a; }); });
  return x;
}
/** Poids utilisables (même taille que l'encodage et les actions de cette version). */
export const usable = (P: Policy, intel: boolean) => P.act === N_ACT && P.obs === nObs(intel) && P.layers.length > 0;
/** Décision apprise (la plus probable parmi les actions possibles) ; hors combat : les règles. Berserker sans poids utilisables ou sans
 *  `intel` : le modèle appris ; poids d'une autre version : les règles. */
export function rlDecide(o: Obs, berserk = false): Action {
  if (!legitFoes(o).length) return decide(o);
  const b = berserk && usable(POLICY_B, true) && o.enemies.every(e => e.intel), P = b ? POLICY_B : POLICY;
  if (!usable(P, b)) return decide(o);
  const m = mask(o), lg = logits(encode(o, b), P); let best = 0;
  for (let i = 1; i < lg.length; i++) if (m[i] && lg[i] > lg[best]) best = i;
  const s = o.self, { sl } = slots(o);
  if (best === A.idle) return { kind: 'idle' };
  if (best < A.attack) { const [dx, dy] = DIRS[best - A.move], to = o.moves.find(c => c.x === s.x + dx && c.y === s.y + dy); return to ? { kind: 'move', to, why: 'chase' } : decide(o); }
  if (best < A.zone) { const t = sl[best - A.attack]; return t ? { kind: 'attack', target: t.id } : decide(o); }
  if (best < A.boost) { const t = sl[best - A.zone]; return t && s.spells?.zone ? { kind: 'cast', spell: s.spells.zone.id, at: { x: t.x, y: t.y } } : decide(o); }
  return s.spells?.boost ? { kind: 'cast', spell: s.spells.boost.id, at: { x: s.x, y: s.y } } : decide(o);
}
