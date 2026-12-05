import { test, expect } from 'vitest'; import { repairCost, partialRepair } from '../src/game/structRepair';
// Migration 53 : coût d'une réparation au prorata des points manquants (réglage = réparation totale de 1 point au maximum).
test('réparation : proportionnelle aux points manquants, arrondie au supérieur', () => {
  expect(repairCost({ bois: 100, pierre: 10 }, 1, 1001)).toEqual({ bois: 100, pierre: 10 });   // de 1 au max : tout
  expect(repairCost({ bois: 100, pierre: 10 }, 501, 1001)).toEqual({ bois: 50, pierre: 5 });
  expect(repairCost({ bois: 100, pierre: 10 }, 1000, 1001)).toEqual({ bois: 1, pierre: 1 });   // au moins 1
  expect(repairCost({ bois: 100 }, 1001, 1001)).toEqual({});
  expect(repairCost({}, 1, 100)).toEqual({});
});
test('réparation partielle : au prorata de la ressource la plus juste, points arrondis à l\'inférieur', () => {
  const r = partialRepair([{ resource: 'bois', qty: 100, have: 40 }, { resource: 'pierre', qty: 10, have: 10 }], 50);
  expect(r.points).toBe(20); expect(r.spend.map(x => x.qty)).toEqual([40, 4]);
  expect(partialRepair([{ resource: 'bois', qty: 100, have: 1 }], 50).points).toBe(0);   // moins d'un point : rien
  const full = partialRepair([{ resource: 'bois', qty: 10, have: 99 }], 7); expect(full.points).toBe(7); expect(full.spend[0].qty).toBe(10);
});
