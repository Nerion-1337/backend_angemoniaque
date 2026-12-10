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
test('Spectre (#292929) : bonhomme de base + capuche évidée, sans yeux, contour pâle lisible', () => {
  const svg = raceSvg('spectre', '#292929');
  expect(svg).toContain('<circle cx="60" cy="50" r="20"'); expect(svg).toContain('fill-rule="evenodd"'); expect(svg).not.toMatch(/ellipse/);
  expect(svg).toContain('stroke="#8f97a6"'); expect(svg).not.toContain('stroke="#292929"');
});
