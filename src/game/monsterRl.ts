/**
 * IA apprise des monstres (partie 2, migration 85) : politique entraînée par renforcement (PPO) dans ml/ (simulateur Python).
 * Même observation que les règles (`Obs`), mêmes actions. Le modèle ne décide qu'en combat (ennemis légitimes) ; sinon, et pour
 * toute action impossible, ce sont les règles (`decide`). Encodage et actions identiques à ml/sim.py (test/fixtures/monsterRl.json).
 */
import { POLICY } from './monsterPolicy.weights.js';
import { decide, legitFoes, HEALTH_ORDER, type Obs, type Action, type Enemy } from './monsterAi.js';

type Cell = { x: number; y: number };
export const K = 4;
export const DIRS: [number, number][] = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];   // ordre de freeMoves
const cheb = (a: Cell, b: Cell) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const clip = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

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
  const fleeing = s.fleeHp > 0 && s.hp * 100 <= s.fleeHp * s.hpMax, gap = (c: Cell) => (foes.length ? Math.min(...foes.map(f => cheb(c, f))) : 0);
  return o.moves.filter(m => cheb(m, s.home) <= lim && (fleeing || gap(m) <= gap(s)));
}

export function encode(o: Obs): number[] {
  const s = o.self, z = s.zones, combat = Math.max(z.combat, z.aggro), r = Math.max(combat, 1), can = s.energy >= s.attackCost;
  const v = [s.hp / Math.max(s.hpMax, 1), s.energy / Math.max(s.energyMax, 1), +can, Math.min(1, s.attackCost / Math.max(s.energyMax, 1)),
    s.damage / (s.damage + 10), s.agility / (s.agility + 10), s.armor / (s.armor + 10), Math.min(s.range, 5) / 5,
    clip((s.home.x - s.x) / r, -2, 2), clip((s.home.y - s.y) / r, -2, 2), z.aggro / 10, combat / 10, +(s.fleeHp > 0 && s.hp * 100 <= s.fleeHp * s.hpMax)];
  const { sl, ok } = slots(o), me = { x: s.x, y: s.y };
  for (let i = 0; i < K; i++) {
    const e = sl[i];
    if (!e) { v.push(0, 0, 0, 0, 0, 0, 0, 0, 0); continue; }
    v.push(1, clip((e.x - s.x) / 5, -2, 2), clip((e.y - s.y) / 5, -2, 2), Math.min(cheb(e, me), 10) / 5, clip((e.rank - s.rank) / 3, -2, 2),
      HEALTH_ORDER.indexOf(e.health) / 3, +e.attackedMe, +(e.canHit && can), +ok.has(e.id));
  }
  const mv = new Set(legalMoves(o).map(m => `${m.x - s.x},${m.y - s.y}`));
  for (const [dx, dy] of DIRS) v.push(+mv.has(`${dx},${dy}`));
  return v;
}
/** Actions possibles : 0 rien, 1-8 un pas (DIRS), 9-12 attaquer l'ennemi de l'emplacement. */
export function mask(o: Obs): boolean[] {
  const s = o.self, m = [true, ...Array(8 + K).fill(false)], mv = new Set(legalMoves(o).map(c => `${c.x - s.x},${c.y - s.y}`));
  DIRS.forEach(([dx, dy], i) => { m[1 + i] = mv.has(`${dx},${dy}`); });
  const { sl, ok } = slots(o); sl.forEach((e, i) => { m[9 + i] = ok.has(e.id) && e.canHit && s.energy >= s.attackCost; });
  return m;
}
/** Réseau : deux couches tanh puis les logits (poids générés par ml/train.py). */
export function logits(x: number[]): number[] {
  POLICY.layers.forEach((l, i) => { x = l.w.map((row, j) => { let a = l.b[j]; for (let k = 0; k < row.length; k++) a += row[k] * x[k]; return i < POLICY.layers.length - 1 ? Math.tanh(a) : a; }); });
  return x;
}
/** Décision apprise (la plus probable parmi les actions possibles) ; hors combat : les règles. */
export function rlDecide(o: Obs): Action {
  if (!legitFoes(o).length) return decide(o);
  const m = mask(o), lg = logits(encode(o)); let best = 0;
  for (let i = 1; i < lg.length; i++) if (m[i] && lg[i] > lg[best]) best = i;
  const s = o.self;
  if (best === 0) return { kind: 'idle' };
  if (best <= 8) { const [dx, dy] = DIRS[best - 1], to = o.moves.find(c => c.x === s.x + dx && c.y === s.y + dy); return to ? { kind: 'move', to, why: 'chase' } : decide(o); }
  const t = slots(o).sl[best - 9]; return t ? { kind: 'attack', target: t.id } : decide(o);
}
