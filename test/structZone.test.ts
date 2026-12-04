import { test, expect } from 'vitest';
import { inScope, affected, audOf } from '../src/game/structZone';
// Portée d'une structure (migration 61) : bénéficiaires selon le choix du propriétaire ; chaque sort lié touche la portée, les autres ou tous.
const ch = (id: number, race: string, guild_id: number | null = null) => ({ kind: 'character', id, row: { race, guild_id } });
test('portée : race, lui seul, guilde, tous ; propriétaire toujours dedans ; monstre jamais', () => {
  const A = { ownerId: 1, race: 'human', guild: 7, scope: 'race' };
  expect(inScope(A, ch(2, 'human'))).toBe(true); expect(inScope(A, ch(3, 'demon'))).toBe(false);
  expect(inScope({ ...A, scope: 'self' }, ch(2, 'human'))).toBe(false); expect(inScope({ ...A, scope: 'self' }, ch(1, 'human'))).toBe(true);
  expect(inScope({ ...A, scope: 'guild' }, ch(4, 'demon', 7))).toBe(true); expect(inScope({ ...A, scope: 'guild' }, ch(2, 'human', 8))).toBe(false);
  expect(inScope({ ...A, scope: 'all' }, ch(3, 'demon'))).toBe(true);
  expect(inScope({ ...A, scope: 'race_guild' }, ch(4, 'demon', 7))).toBe(true); expect(inScope({ ...A, scope: 'race_guild' }, ch(2, 'human', 8))).toBe(true); expect(inScope({ ...A, scope: 'race_guild' }, ch(3, 'demon', 9))).toBe(false);
  expect(inScope({ ...A, scope: 'all' }, { kind: 'monster', id: 9, row: {} })).toBe(false);
  expect(inScope({ ...A, scope: 'self' }, { kind: 'summon', id: 5, row: { owner_id: 1 } })).toBe(true);   // ses invocations
});
test('sort lié : alliés du propriétaire / tous les autres ; structure sans propriétaire : sa race (capitale), sinon tous', () => {
  expect([affected('scope', true), affected('scope', false), affected('others', true), affected('others', false)]).toEqual([true, false, false, true]);   // deux choix : alliés du propriétaire, ou tous les autres
  expect(audOf({ owner_id: null, data: { race: 'angel' } })).toMatchObject({ race: 'angel', scope: 'race' });
  expect(audOf({ owner_id: null, data: {} }).scope).toBe('all');
  expect(audOf({ owner_id: 3, scope: 'guild', orace: 'demon', oguild: 4 })).toEqual({ ownerId: 3, race: 'demon', guild: 4, scope: 'guild' });
});
