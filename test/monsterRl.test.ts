import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { encode, mask, logits, rlDecide } from '../src/game/monsterRl';
import { decide } from '../src/game/monsterAi';
// IA apprise (migration 85) : le serveur doit voir et calculer exactement comme le simulateur d'entraînement (ml/sim.py, ml/train.py).
const cases = JSON.parse(readFileSync(new URL('./fixtures/monsterRl.json', import.meta.url), 'utf8'));

describe('IA apprise des monstres : parité avec le simulateur', () => {
  test('règles : le portage Python décide comme decide()', () => { for (const c of cases) expect(decide(c.obs)).toEqual(c.rules); });
  test('encodage, actions possibles et logits identiques', () => {
    for (const c of cases) {
      const f = encode(c.obs); expect(f).toHaveLength(c.features.length); f.forEach((v, i) => expect(v).toBeCloseTo(c.features[i], 9));
      expect(mask(c.obs)).toEqual(c.mask);
      logits(f).forEach((v, i) => expect(v).toBeCloseTo(c.logits[i], 4));
    }
  });
  test('décision : toujours une action possible ; hors combat, celle des règles', () => {
    for (const c of cases) {
      const a = rlDecide(c.obs);
      if (a.kind === 'move') expect(c.obs.moves).toContainEqual(a.to);
      if (a.kind === 'attack') expect(c.obs.enemies.find((e: any) => e.id === a.target)?.canHit).toBe(true);
      if (!c.obs.enemies.length) expect(a).toEqual(c.rules);
    }
  });
});
