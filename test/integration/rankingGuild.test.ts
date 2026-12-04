import { describe, test, expect, beforeAll } from 'vitest';
// Classement filtré (race, palier, guilde) et présentation publique d'une guilde (nom cliquable, candidature).
describe.skipIf(!process.env.DATABASE_URL)('Classement filtré, présentation de guilde', () => {
  let app: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string) => {
    const r = await app.request(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app;
    T.a = await login(`rg${s}@x.fr`); T.ca = (await call('/characters', { pseudo: `rga${s}`, race: 'human' }, T.a)).j.id;
    T.g = `Lame${s}`; expect((await call('/guilds', { characterId: T.ca, name: T.g, tag: 'LAME' }, T.a)).status).toBe(200);
    T.b = await login(`rh${s}@x.fr`); T.cb = (await call('/characters', { pseudo: `rgb${s}`, race: 'human' }, T.b)).j.id;
  });
  test('filtres : guilde, race, sans guilde ; place générale gardée ; options proposées', async () => {
    const all = (await call('/ranking?size=100')).j; expect(all.filters.guilds).toContain(T.g); expect(all.filters.races.map((r: any) => r.key)).toContain('human');
    expect(all.filters.ranks.length).toBeGreaterThan(0);
    const g = (await call(`/ranking?size=100&guild=${encodeURIComponent(T.g)}`)).j; expect(g.total).toBe(1); expect(g.rows[0].pseudo).toBe(`rga${s}`);
    const posAll = (await call(`/ranking?size=100&around=rga${s}`)).j.position; expect(g.rows[0].pos).toBe(posAll);   // place générale
    const none = (await call('/ranking?size=100&guild=-&race=human')).j; expect(none.rows.every((r: any) => r.guild === null && r.race === 'human')).toBe(true);
    expect(none.rows.map((r: any) => r.pseudo)).toContain(`rgb${s}`);
    const rk = g.rows[0].current_rank;   // filtre de guilde : ne dépend pas du nombre de personnages en base
    expect((await call(`/ranking?size=100&rank=${rk}`)).j.rows.every((r: any) => r.current_rank === rk)).toBe(true);
    expect((await call('/ranking?size=100&race=zzz')).j.total).toBe(0);
    const two = (await call('/ranking?size=100&race=human,demon')).j; expect(two.rows.every((r: any) => ['human', 'demon'].includes(r.race))).toBe(true);
    expect(two.total).toBe((await call('/ranking?size=100&race=human')).j.total + (await call('/ranking?size=100&race=demon')).j.total);
    const rks = all.filters.ranks.map((r: any) => r.rank).slice(0, 2).join(',');
    expect((await call(`/ranking?size=100&rank=${rks}`)).j.rows.every((r: any) => rks.split(',').map(Number).includes(r.current_rank))).toBe(true);
  });
  test('présentation publique (sans compte) : membres ; candidature depuis la fenêtre', async () => {
    const r = await call(`/ranking/guild?name=${encodeURIComponent(T.g)}`); expect(r.status).toBe(200);
    expect(r.j).toMatchObject({ name: T.g, tag: 'LAME' }); expect(r.j.id).toBeUndefined();
    expect(r.j.members).toEqual([expect.objectContaining({ pseudo: `rga${s}`, leader: true, race: 'human' })]);
    expect((await call('/ranking/guild?name=inconnue-zzz')).status).toBe(404);
    expect((await call('/guilds/apply', { characterId: T.cb, name: T.g }, T.b)).status).toBe(200);
  });
});
