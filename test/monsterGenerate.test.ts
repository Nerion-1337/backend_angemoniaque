import { describe, test, expect } from 'vitest';
import { drawPlaces, suits } from '../src/game/monsterGenerate'; import { shownName, statSets } from '../src/game/monsterClone';
const land = { id: 1, locomotion: ['land'] }, fish = { id: 2, locomotion: ['water'] }, bird = { id: 3, locomotion: ['air'] };
const z = (xMin: number, xMax: number, mapId = 1) => ({ mapId, xMin, xMax, yMin: 0, yMax: 0 }), plain = () => 'plain';
describe('Création aléatoire de monstres : tirage des cases', () => {
  test('nombre demandé, cases distinctes, réparties à parts égales entre les zones', () => {
    const r = drawPlaces([land], [z(0, 9), z(20, 29)], 8, { taken: new Set(), kindAt: plain });
    expect(r).toHaveLength(8); expect(new Set(r.map(p => p.x)).size).toBe(8); expect(r.filter(p => p.x < 10)).toHaveLength(4);
  });
  test('cases prises évitées ; un volant passe au-dessus ; zone pleine → l’autre zone ; manque de place → moins', () => {
    const t = new Set(['1:0:0:0', '1:1:0:0']);
    expect(drawPlaces([land], [z(0, 1), z(5, 6)], 9, { taken: new Set(t), kindAt: plain }).map(p => p.x).sort()).toEqual([5, 6]);
    expect(drawPlaces([bird], [z(0, 1)], 9, { taken: new Set(t), kindAt: plain })).toHaveLength(2);
  });
  test('milieu : aquatique pur sur l’eau seulement, terrestre jamais ; volcan : volant ou insensible', () => {
    expect([suits('deep', fish), suits('plain', fish), suits('shallow', land), suits('volcano', land), suits('volcano', bird), suits('volcano', { ...land, ground_immune: true })]).toEqual([true, false, false, false, true, true]);
    const kindAt = (x: number) => (x < 5 ? 'deep' : 'forest'), r = drawPlaces([land, fish], [z(0, 9)], 10, { taken: new Set(), kindAt });
    expect(r).toHaveLength(10); for (const p of r) expect(p.type.id).toBe(p.x < 5 ? 2 : 1);
    expect(drawPlaces([land], [z(0, 9)], 10, { taken: new Set(), kindAt, kinds: ['plain'] })).toHaveLength(0);
  });
  test('plafond atteint : le type n’est plus tiré', () => {
    let n = 0; expect(drawPlaces([land], [z(0, 9)], 10, { taken: new Set(), kindAt: plain, room: () => n < 3, onPlace: () => { n++; } })).toHaveLength(3);
  });
  test('nom montré aux joueurs et réserve suivie', () => {
    expect(shownName('Loup #12')).toBe('Loup'); expect(shownName('Le #1 des loups')).toBe('Le #1 des loups');
    expect(statSets(['hp_max', 'see'], c => `t.${c}`)).toBe('hp_max=t.hp_max, hp_current=CASE WHEN m.hp_current > 0 AND m.hp_current >= m.hp_max THEN t.hp_max ELSE LEAST(m.hp_current, t.hp_max) END, see=t.see');
  });
});
