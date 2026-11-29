import { test, expect } from 'vitest'; import { repairCost } from '../src/game/structRepair';
// Migration 53 : coût d'une réparation au prorata des points manquants (réglage = réparation totale de 1 point au maximum).
test('réparation : proportionnelle aux points manquants, arrondie au supérieur', () => {
  expect(repairCost({ bois: 100, pierre: 10 }, 1, 1001)).toEqual({ bois: 100, pierre: 10 });   // de 1 au max : tout
  expect(repairCost({ bois: 100, pierre: 10 }, 501, 1001)).toEqual({ bois: 50, pierre: 5 });
  expect(repairCost({ bois: 100, pierre: 10 }, 1000, 1001)).toEqual({ bois: 1, pierre: 1 });   // au moins 1
  expect(repairCost({ bois: 100 }, 1001, 1001)).toEqual({});
  expect(repairCost({}, 1, 100)).toEqual({});
});
