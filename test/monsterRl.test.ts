import { describe, test, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { encode, mask, logits, rlDecide, usable } from '../src/game/monsterRl';
import { POLICY } from '../src/game/monsterPolicy.weights';
import { POLICY as POLICY_B } from '../src/game/monsterPolicyBerserker.weights';
import { decide, aiModeOf } from '../src/game/monsterAi';
// IA apprise (migrations 85-87) : le serveur doit voir et calculer exactement comme le simulateur d'entraînement (ml/sim.py, ml/train.py),
// pour le modèle « appris » et pour le « berserker » (+ vie, énergie, équipement des ennemis).
const load = (f: string) => { const u = new URL(`./fixtures/${f}`, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : []; };

for (const [name, file, P, intel] of [['appris', 'monsterRl.json', POLICY, false], ['berserker', 'monsterRlBerserker.json', POLICY_B, true]] as const) {
  describe(`IA ${name} : parité avec le simulateur`, () => {
    const cases = load(file);
    test('poids exportés utilisables et fixtures présentes', () => { expect(usable(P as any, intel)).toBe(true); expect(cases.length).toBeGreaterThan(0); });
    test('règles : le portage Python décide comme decide()', () => { for (const c of cases) expect(decide(c.obs)).toEqual(c.rules); });
    test('encodage, actions possibles et logits identiques', () => {
      for (const c of cases) {
        const f = encode(c.obs, intel); expect(f).toHaveLength(c.features.length); f.forEach((v, i) => expect(v).toBeCloseTo(c.features[i], 9));
        expect(mask(c.obs)).toEqual(c.mask);
        logits(f, P as any).forEach((v, i) => expect(v).toBeCloseTo(c.logits[i], 4));
      }
    });
    test('décision : toujours une action possible ; sans ennemi, celle des règles', () => {
      for (const c of cases) {
        const a = rlDecide(c.obs, intel);
        if (a.kind === 'move') expect(c.obs.moves).toContainEqual(a.to);
        if (a.kind === 'attack') expect(c.obs.enemies.find((e: any) => e.id === a.target)?.canHit).toBe(true);
        if (!c.obs.enemies.length) expect(a).toEqual(c.rules);
      }
    });
  });
}

describe('mode effectif (migration 87)', () => {
  const db = (n: number) => ({ query: async () => ({ rows: [{ n }] }) });
  const when = [{ kind: 'item', ref: 12, min: 3 }];
  test('berserker choisi : toujours ; sans condition : le mode choisi', async () => {
    expect(await aiModeOf(db(0), { ai_mode: 'berserker' })).toBe('berserker');
    expect(await aiModeOf(db(99), { ai_mode: 'learned', ai_berserk_when: [] })).toBe('learned');
  });
  test('automatique : berserker dès que les exemplaires chez les joueurs atteignent le seuil', async () => {
    expect(await aiModeOf(db(2), { ai_mode: 'rules', ai_berserk_when: when })).toBe('rules');
    expect(await aiModeOf(db(3), { ai_mode: 'rules', ai_berserk_when: when })).toBe('berserker');
    expect(await aiModeOf(db(3), { ai_mode: 'learned', ai_berserk_when: [...when, { kind: 'spell', ref: 4, min: 5 }] })).toBe('learned');   // toutes les conditions
  });
  test('berserker sans fiche des ennemis : le modèle appris décide (jamais d\'erreur)', () => {
    const c = load('monsterRl.json').find((x: any) => x.obs.enemies.length);
    const blind = { ...c.obs, enemies: c.obs.enemies.map(({ intel: _i, ...e }: any) => e) };   // fixtures : le simulateur fournit toujours la fiche
    expect(rlDecide(blind, true)).toEqual(rlDecide(blind, false));
  });
});
