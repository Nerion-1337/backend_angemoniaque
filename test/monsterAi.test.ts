import { describe, test, expect } from 'vitest';
import { decide, toEnemy, pickTarget, AiConfig, type Obs, type Enemy } from '../src/game/monsterAi';
// IA des monstres, partie 1 (migration 74) : décision pure à partir d'une observation.
const ring = (x: number, y: number) => [-1, 0, 1].flatMap(dx => [-1, 0, 1].map(dy => ({ x: x + dx, y: y + dy }))).filter(c => c.x !== x || c.y !== y);
const obs = (o: Partial<Obs['self']> = {}, enemies: Enemy[] = []): Obs => {
  const self = { id: 1, x: 10, y: 10, home: { x: 10, y: 10 }, hp: 100, hpMax: 100, energyMax: 50, strength: 5, agility: 5, armor: 0, magicArmor: 0,
    range: 1, rank: 1, attackCost: 5, energy: 50, zones: { aggro: 3, combat: 6, flee: 8 }, fleeHp: 20, ...o };
  return { self, enemies, moves: ring(self.x, self.y) };
};
const foe = (id: number, x: number, y: number, e: Partial<Enemy> = {}): Enemy => ({ id, x, y, rank: 1, health: 'En pleine forme', attackedMe: false, canHit: false, ...e });

describe('IA des monstres : décision', () => {
  test('personne : reste, ou rentre vers son point d\'attache', () => {
    expect(decide(obs())).toEqual({ kind: 'idle' });
    expect(decide(obs({ x: 14, y: 10 }))).toEqual({ kind: 'move', to: { x: 13, y: 10 }, why: 'return' });
  });
  test('zone d\'aggro : attaque tout ce qui y entre ; au-delà, ignore qui ne l\'a pas attaqué', () => {
    expect(decide(obs({}, [foe(7, 11, 10, { canHit: true })]))).toEqual({ kind: 'attack', target: 7 });
    expect(decide(obs({}, [foe(7, 15, 10)]))).toEqual({ kind: 'idle' });
  });
  test('zone de combat : poursuit son attaquant sans en sortir, l\'oublie au-delà', () => {
    const a = decide(obs({}, [foe(7, 15, 10, { attackedMe: true })]));
    expect(a).toMatchObject({ kind: 'move', why: 'chase', to: { x: 11 } });
    expect(decide(obs({ x: 16, y: 10 }, [foe(7, 18, 10, { attackedMe: true })]))).toMatchObject({ kind: 'move', why: 'return' });   // 18 > combat 6
    const edge = decide(obs({ x: 16, y: 10 }, [foe(7, 16, 13, { attackedMe: true })]));   // cible dans la zone, pas de pas hors zone (x ≤ 16)
    expect(edge.kind === 'move' && edge.to.x <= 16).toBe(true);
  });
  test('sans assez d\'énergie : n\'attaque pas (il reste, ou s\'approche)', () => {
    const o = obs({ energy: 4 }, [foe(7, 11, 10, { canHit: true })]); o.moves = o.moves.filter(c => c.x !== 11 || c.y !== 10);   // case de la cible occupée
    expect(decide(o)).toEqual({ kind: 'idle' });
    expect(decide(obs({ energy: 5 }, [foe(7, 11, 10, { canHit: true })]))).toEqual({ kind: 'attack', target: 7 });
  });
  test('plusieurs attaquants : vise le rang le plus faible, même plus loin', () => {
    const a = decide(obs({}, [foe(1, 11, 10, { rank: 5, canHit: true, attackedMe: true }), foe(2, 9, 9, { rank: 2, canHit: true, attackedMe: true }), foe(3, 11, 11, { rank: 3, canHit: true })]));
    expect(a).toEqual({ kind: 'attack', target: 2 });
    expect(pickTarget([foe(1, 11, 10, { health: 'Bon état' }), foe(2, 12, 10, { health: 'Souffrant' })], { x: 10, y: 10 }).id).toBe(2);   // même rang : le plus mal en point
  });
  test('cible prioritaire hors d\'atteinte et bloquée : frappe qui il peut', () => {
    const o = obs({}, [foe(1, 12, 10, { rank: 1 }), foe(2, 11, 10, { rank: 4, canHit: true })]); o.moves = [];
    expect(decide(o)).toEqual({ kind: 'attack', target: 2 });
  });
  test('vie basse : fuit en s\'éloignant, sans quitter la zone de fuite ; acculé, il se défend', () => {
    const a = decide(obs({ hp: 15 }, [foe(7, 11, 10, { canHit: true })]));
    expect(a).toMatchObject({ kind: 'move', why: 'flee', to: { x: 9 } });
    const edge = decide(obs({ hp: 15, x: 8, y: 10, zones: { aggro: 3, combat: 6, flee: 2 } }, [foe(7, 9, 10, { canHit: true })]));   // x 8 = bord de la zone de fuite
    expect(edge).toEqual({ kind: 'attack', target: 7 });
    const o = obs({ hp: 15 }, [foe(7, 11, 10, { canHit: true })]); o.moves = [];   // cerné
    expect(decide(o)).toEqual({ kind: 'attack', target: 7 });
    expect(decide(obs({ hp: 15, fleeHp: 0 }, [foe(7, 11, 10, { canHit: true })]))).toEqual({ kind: 'attack', target: 7 });   // 0 % = ne fuit jamais
  });
  test('l\'ennemi n\'est vu que par son état public : jamais ses PV (hauteur visible : monture, vol)', () => {
    const e = toEnemy({ id: 1, x: 0, y: 0, rank: 2, hp: 37, hpMax: 100, attackedMe: false, canHit: false });
    expect(e.health).toBe('Blessé'); expect(Object.keys(e).sort()).toEqual(['attackedMe', 'canHit', 'h', 'health', 'id', 'rank', 'x', 'y']);
    expect(JSON.stringify(e)).not.toMatch(/37/);
  });
  test('réglages généraux : aggro dans la zone de combat', () => {
    expect(AiConfig.safeParse({ intervalS: 10, aggro: 7, combat: 6, flee: 8, fleeHp: 20 }).success).toBe(false);
    expect(AiConfig.safeParse({ intervalS: 10, aggro: 3, combat: 6, flee: 8, fleeHp: 20 }).success).toBe(true);
  });
  // Sorts des monstres (migration 86)
  const zone = { id: 50, ready: true, range: 3, radius: 1, damage: 30, cost: 10 }, boost = { id: 51, ready: true, hp: 80, energy: 40, strength: 5, cost: 0 };
  test('sort de zone : sur un groupe d\'au moins 2 à portée, sur la case qui en touche le plus', () => {
    const r = decide(obs({ spells: { zone } } as any, [foe(7, 12, 10), foe(8, 13, 11), foe(9, 11, 9, { canHit: true })]));
    expect(r).toEqual({ kind: 'cast', spell: 50, at: { x: 12, y: 10 } });
    expect(decide(obs({ spells: { zone: { ...zone, ready: false } } } as any, [foe(7, 12, 10), foe(8, 13, 11)])).kind).not.toBe('cast');   // délai pas échu
    expect(decide(obs({ spells: { zone } } as any, [foe(7, 11, 10, { canHit: true })]))).toEqual({ kind: 'attack', target: 7 });   // seul : coup normal
  });
  test('sort de zone : sur l\'attaquant hors d\'atteinte (cavalier volant, tireur) quand rien d\'autre n\'est touchable', () => {
    const flyer = foe(7, 12, 12, { attackedMe: true, canHit: false, h: 6 });
    expect(decide(obs({ spells: { zone } } as any, [flyer]))).toEqual({ kind: 'cast', spell: 50, at: { x: 12, y: 12 } });
    expect(decide(obs({ spells: { zone } } as any, [flyer, foe(8, 11, 10, { canHit: true })]))).toEqual({ kind: 'attack', target: 8 });
  });
  test('regain : seulement en fin de vie (30 % ou le seuil de fuite), avant de fuir', () => {
    const f = [foe(7, 11, 10, { canHit: true })];
    expect(decide(obs({ spells: { boost }, hp: 60 } as any, f))).toEqual({ kind: 'attack', target: 7 });
    expect(decide(obs({ spells: { boost }, hp: 25 } as any, f))).toEqual({ kind: 'cast', spell: 51, at: { x: 10, y: 10 } });
    expect(decide(obs({ spells: { boost: { ...boost, ready: false } }, hp: 15 } as any, f)).kind).toBe('move');   // déjà utilisé : il fuit
  });
});
