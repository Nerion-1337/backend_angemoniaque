import { test, expect } from 'vitest';
import { raceSvg } from '../src/game/avatars.js';
// Avatar dessiné des Hommes : la couronne est centrée sur la tête (cercle en x = 60).
test('couronne centrée sur la tête', () => {
  const svg = raceSvg('human'), head = Number(svg.match(/<circle cx="(\d+)"/)![1]);
  const [, x0, rel] = svg.match(/<path d="M(\d+) 30 ((?:l?-?\d+ -?\d+ ?)+) z"/)!;
  const nums = rel.replace('l', '').trim().split(/\s+/).map(Number); let x = Number(x0), max = x;
  for (let i = 0; i < nums.length; i += 2) { x += nums[i]; max = Math.max(max, x); }
  expect((Number(x0) + max) / 2).toBe(head);
});
test('Spectre (#292929) : capuche dessinée DERRIÈRE la tête (un seul contour, pas de second trait autour de la tête), sans yeux, contour pâle', () => {
  const svg = raceSvg('spectre', '#292929'), hood = svg.indexOf('M30 104'), head = svg.indexOf('<circle cx="60" cy="50" r="20"');
  expect(hood).toBeGreaterThan(0); expect(head).toBeGreaterThan(hood);                 // tête par-dessus la capuche
  expect(svg).not.toContain('fill-rule="evenodd"'); expect(svg).not.toMatch(/ellipse/); // plus d'ouverture évidée qui doublait le trait
  expect(svg).toContain('stroke="#8f97a6"'); expect(svg).not.toContain('stroke="#292929"');
});
test('Spectre : fond en dégradé depuis la couleur du contour (pas un fond noir uni), comme les autres races', () => {
  expect(raceSvg('spectre', '#292929')).toContain('<stop offset="0" stop-color="#8f97a6"');
  expect(raceSvg('demon')).toContain('<stop offset="0" stop-color="#ec623c"');
});
