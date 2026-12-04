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
