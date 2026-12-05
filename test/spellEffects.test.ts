// Lot 2 : moteur de sorts paramétrable — fonctions pures.
import { test, expect } from 'vitest';
import { Effects, isHarmful, isAlly, keepTarget, poolValue, pickTargets, hasEffects } from '../src/game/spellEffects';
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
test('camps : alliés de la race (défaut : sa race ; règles : races et / ou guilde), invocation du lanceur, monstre = ennemi', () => {
  const h = { id: 1, race: 'human', guild_id: 7 };
  expect(isAlly(h, { kind: 'character', id: 2, row: { race: 'human' } })).toBe(true);
  expect(isAlly(h, { kind: 'character', id: 3, row: { race: 'demon' } })).toBe(false);
  expect(isAlly(h, { kind: 'summon', row: { owner_id: 1 } })).toBe(true);
  expect(isAlly(h, { kind: 'monster', row: {} })).toBe(false);
  const guildOnly = { races: [], guild: true };   // ex. les Hommes : seulement leur guilde
  expect(isAlly(h, { kind: 'character', id: 2, row: { race: 'human', guild_id: 8 } }, guildOnly)).toBe(false);
  expect(isAlly(h, { kind: 'character', id: 3, row: { race: 'demon', guild_id: 7 } }, guildOnly)).toBe(true);
  expect(isAlly(h, { kind: 'character', id: 1, row: { race: 'human' } }, guildOnly)).toBe(true);   // soi
  expect(keepTarget('all', false)).toBe(true); expect(keepTarget('allies', false)).toBe(false); expect(keepTarget('enemies', false)).toBe(true);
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
  expect(pickTargets(Effects.parse({ target: 'area', radius: 1, affects: 'enemies' }), me, { x: 1, y: 0 }, ents).map(x => x.id)).toEqual([3, 9]);
});
