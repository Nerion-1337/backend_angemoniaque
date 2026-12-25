import { describe, test, expect } from 'vitest';
import { effAir, canToggleAir, landable } from '../src/game/layers';
// Migration 78 : vol effectif d'une créature selon ses déplacements et son état.
describe('Vol / sol', () => {
  test('seulement volant : toujours en vol ; combiné : selon son état (défaut en vol) ; sans vol : jamais', () => {
    expect(effAir(['air'], false)).toBe(true); expect(effAir(['land', 'air'], false)).toBe(false);
    expect(effAir(['land', 'air'], null)).toBe(true); expect(effAir(['land'], true)).toBe(false); expect(effAir(null, true)).toBe(false);
  });
  test('changement d\'état seulement si le vol est combiné ; se poser : eau = aquatique, terre = terrestre', () => {
    expect(canToggleAir(['air'])).toBe(false); expect(canToggleAir(['water', 'air'])).toBe(true); expect(canToggleAir(['land'])).toBe(false);
    expect(landable('deep', ['water', 'air'])).toBe(true); expect(landable('plain', ['water', 'air'])).toBe(false); expect(landable('volcano', ['land', 'air'])).toBe(true);
  });
});
