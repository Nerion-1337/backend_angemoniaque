// Lot 2 : moteur de sorts paramétrable — fonctions pures.
import { test, expect } from 'vitest';
import { Effects, isHarmful, isAlly, isOwn, keepTarget, poolValue, pickTargets, hasEffects } from '../src/game/spellEffects';
const t = (kind: string, id: number, x: number, y: number, row: any = {}) => ({ kind, id, pos: { coord_x: x, coord_y: y }, row, name: `${kind}${id}`, armor: 0, magicArmor: 0, agility: 0 }) as any;
test('valeurs par défaut : cible unique, portée 4, ennemis, aucun effet ; {} = aucun effet', () => {
  expect(Effects.parse({})).toMatchObject({ target: 'single', range: 4, radius: 0, affects: 'enemies', damage: 0, heal: 0, instantDamage: 0, instantHeal: 0, stats: [], durationH: 0 });
  // v1 → v2 : soi-même = portée 0 ; dot = dégâts par heure + durée, dégâts d'origine instantanés ; durée d'invocation = durée du sort
  expect(Effects.parse({ target: 'self', heal: 3 })).toMatchObject({ target: 'single', range: 0, affects: 'all', heal: 3 });
  expect(Effects.parse({ damage: 10, dot: { damage: 2, hours: 3 } })).toMatchObject({ instantDamage: 10, damage: 2, durationH: 3 });
  expect(Effects.parse({ summon: { kind: 'monster', refId: 1, durationH: 5 } })).toMatchObject({ durationH: 5, summon: { kind: 'monster', refId: 1, qty: 1 } });
  expect(hasEffects({})).toBe(false); expect(hasEffects({ damage: 3 })).toBe(true);
  expect(() => Effects.parse({ stats: [{ stat: 'gold', value: 5 }] })).toThrow();
});
test('hostile = dégâts, dégâts sur la durée ou caractéristique négative', () => {
  expect(isHarmful(Effects.parse({ heal: 5 }))).toBe(false);
  expect(isHarmful(Effects.parse({ stats: [{ stat: 'energy', value: -3 }] }))).toBe(true);
  expect(isHarmful(Effects.parse({ dot: { damage: 2, hours: 3 } }))).toBe(true); expect(isHarmful(Effects.parse({ instantDamage: 4, durationH: 2 }))).toBe(true);
});
test('camps : alliés = soi, ses invocations, sa race, races qu’on ne peut pas attaquer ici ; ennemis = tous sauf soi et ses invocations', () => {
  const h = { id: 1, race: 'human' }, man = { kind: 'character', id: 2, row: { race: 'human' } }, demon = { kind: 'character', id: 3, row: { race: 'demon' } }, me = { kind: 'character', id: 1, row: { race: 'human' } };
  expect(isAlly(h, man)).toBe(true); expect(isAlly(h, demon)).toBe(false); expect(isAlly(h, demon, ['demon'])).toBe(true);
  expect(isAlly(h, { kind: 'summon', row: { owner_id: 1 } })).toBe(true); expect(isAlly(h, { kind: 'summon', row: { owner_id: 2 } })).toBe(false); expect(isAlly(h, { kind: 'monster', row: {} })).toBe(false);
  expect(isOwn(h, me)).toBe(true); expect(isOwn(h, man)).toBe(false);
  expect(keepTarget('all', h, demon)).toBe(true); expect(keepTarget('allies', h, demon)).toBe(false);
  expect(keepTarget('enemies', h, man)).toBe(true); expect(keepTarget('enemies', h, me)).toBe(false);   // même race : attaquable si la règle « Races qui peuvent s'attaquer » le permet
});
test('réserves bornées : jamais au-delà du max ni sous le min', () => {
  expect(poolValue(40, 50, 30)).toBe(50); expect(poolValue(5, 50, -30)).toBe(0); expect(poolValue(5, 50, -30, 1)).toBe(1);
});
test('ciblage : soi / case unique / zone filtrée par camp', () => {
  const me = { id: 1, race: 'human' };
  const ents = [t('character', 1, 0, 0, { race: 'human' }), t('character', 2, 1, 0, { race: 'human' }), t('character', 3, 2, 0, { race: 'demon' }), t('monster', 9, 1, 1)];
  expect(pickTargets(Effects.parse({ target: 'self' }), me, { x: 0, y: 0 }, ents).map(x => x.id)).toEqual([1]);
  expect(pickTargets(Effects.parse({ target: 'single' }), me, { x: 2, y: 0 }, ents).map(x => x.id)).toEqual([3]);
  expect(pickTargets(Effects.parse({ target: 'area', radius: 1, affects: 'allies' }), me, { x: 1, y: 0 }, ents).map(x => x.id)).toEqual([1, 2]);
  expect(pickTargets(Effects.parse({ target: 'area', radius: 1, affects: 'enemies' }), me, { x: 1, y: 0 }, ents).map(x => x.id)).toEqual([2, 3, 9]);
});
