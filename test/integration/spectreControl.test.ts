import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// 2026-12-10 : créature contrôlée = seulement ses sorts ; race Spectre (migration 82), transformation des humains.
describe.skipIf(!process.env.DATABASE_URL)('Contrôle et Spectre', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = { spells: [] };
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const spell = async (name: string, extra: any = {}) => { const id = (await call('/admin/content/spells', { name, energyCost: 0, ...extra }, T.adm)).j.id; T.spells.push(id); return id; };
  const castable = async () => (await call(`/spells/${T.c}`, undefined, T.tk)).j.spells.map((x: any) => x.id);
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`sc${s}@x.fr`); T.c = (await call('/characters', { pseudo: `sc${s}`, race: 'human' }, T.tk)).j.id;
    await pool.query('UPDATE characters SET summon_cap=10 WHERE id=$1', [T.c]);
  });
  afterAll(async () => { await pool.query('DELETE FROM character_spells WHERE character_id = ANY($1)', [[T.c]]); for (const id of T.spells) await call(`/admin/content/spells/${id}`, undefined, T.adm, 'DELETE'); });

  test('créature contrôlée : seulement ses capacités, plus les sorts du joueur', async () => {
    const ty = (await call('/admin/content/monsters', { name: `Feu${s}`, hp_max: 30, energy_max: 30, locomotion: ['land'] }, T.adm)).j.id;
    const own = await spell(`Souffle${s}`), mine = await spell(`Prière${s}`), call_ = await spell(`Appel Feu${s}`, { effects: { summon: { kind: 'monster', refId: ty } } });
    expect((await call(`/admin/content/monsters/${ty}/spells`, { spellId: own, mode: 'active' }, T.adm)).status).toBe(200);
    for (const sp of [mine, call_]) await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: sp }, T.adm);
    expect((await call('/spells/cast', { characterId: T.c, spellId: call_ }, T.tk)).status).toBe(200);
    const sm = (await pool.query('SELECT id FROM summons WHERE owner_id=$1 AND monster_id=$2', [T.c, ty])).rows[0].id;
    expect(await castable()).toEqual(expect.arrayContaining([mine, call_])); expect(await castable()).not.toContain(own);
    expect((await call('/summons/control', { characterId: T.c, summonId: sm }, T.tk)).status).toBe(200);
    expect(await castable()).toEqual([own]);
    expect((await call('/spells/cast', { characterId: T.c, spellId: mine }, T.tk)).status).toBeGreaterThanOrEqual(400);
    await call('/summons/control', { characterId: T.c, summonId: null }, T.tk);
    expect(await castable()).toContain(mine);
  });
  test('race Spectre : transformation des humains, 50 % physique / 150 % magique, rangs repris', async () => {
    const r = (await pool.query("SELECT selectable, phys_pct, magic_pct, access FROM races WHERE key='spectre'")).rows[0];
    expect(r).toMatchObject({ selectable: false, phys_pct: 50, magic_pct: 150, access: { groups: [{ races: ['human'] }] } });
    expect((await pool.query("SELECT count(*)::int n FROM specializations WHERE race='spectre'")).rows[0].n).toBeGreaterThan(0);
    const ev = (await call(`/characters/${T.c}/evolutions`, undefined, T.tk)).j; expect(JSON.stringify(ev)).toMatch(/spectre/);
    const { raceDmg } = await import('../../src/game/combatlib');
    expect(await raceDmg(pool, { kind: 'character', row: { race: 'spectre' } }, 9, 'phys')).toBe(5);
    expect(await raceDmg(pool, { kind: 'character', row: { race: 'spectre' } }, 9, 'magic')).toBe(14);
  });
});
