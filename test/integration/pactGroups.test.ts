import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 9C : « propose des pactes » et onglet de compositions réglés pour chaque rang de chaque race.
describe.skipIf(!process.env.DATABASE_URL)('Pactes : onglets de compositions et droit de proposer par rang', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const mk = async (n: string, race: string) => { const tk = await login(`${n}${s}@x.fr`), id = (await call('/characters', { pseudo: `${n}${s}`, race }, tk)).j.id; return { tk, id, pseudo: `${n}${s}` }; };
  const lim = (id: number, b: any) => call(`/admin/content/pact-limits/${id}`, b, T.adm, 'PUT');
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.hum = await mk('gh', 'human'); T.sp = await mk('gs', 'human'); T.ang = await mk('ga', 'angel');
    T.rank = (await pool.query("SELECT * FROM specializations WHERE race='spectre' ORDER BY current_rank LIMIT 1")).rows[0];
    await pool.query("UPDATE characters SET race='spectre', specialization_id=$2 WHERE id=$1", [T.sp.id, T.rank.id]);
  });
  afterAll(async () => {
    await pool.query('UPDATE specializations SET pact_patron=$2, pact_group_id=$3, max_pacts=$4 WHERE id=$1', [T.rank.id, T.rank.pact_patron, T.rank.pact_group_id, T.rank.max_pacts]);
    if (T.g) await pool.query('DELETE FROM pact_groups WHERE id=$1', [T.g.id]);
  });
  test('état de départ : tous les rangs Ange / Démon proposent, un nouveau rang aussi ; Spectres et Néphilims non', async () => {
    const l = (await call('/admin/content/pact-limits', undefined, T.adm)).j;
    for (const r of l) if (['angel', 'demon'].includes(r.race)) { expect(r.pact_patron, r.name).toBe(true); expect(r.pact_group_id).toBeTruthy(); } else if (r.race !== 'human') expect(r.pact_patron, r.name).toBe(false);
    for (const [race, on] of [['angel', true], ['human', false]] as const) {
      const n = (await call('/admin/content/ranks', { race, name: `R${s}`, current_rank: 9 }, T.adm)).j;
      expect((await call('/admin/content/pact-limits', undefined, T.adm)).j.find((x: any) => x.id === n.id).pact_patron).toBe(on);
      expect((await call(`/admin/content/ranks/${n.id}`, undefined, T.adm, 'DELETE')).status).toBe(200);
    }
  });
  test('un Spectre propose un pacte une fois son rang réglé, avec les compositions de son onglet seulement', async () => {
    const ask = () => call('/pacts/request', { characterId: T.sp.id, targetPseudo: T.hum.pseudo }, T.sp.tk);
    let r = await ask(); expect(r.status).toBe(400); expect(r.j.error).toMatch(/ne peut pas proposer/);
    T.g = (await call('/admin/content/pact-groups', { name: `Ombres${s}` }, T.adm)).j; expect(T.g.id).toBeTruthy();
    expect((await call('/admin/content/pact-groups', { name: `Ombres${s}` }, T.adm)).status).toBe(409);
    const body = { name: 'Faible', xp_hour: 1, gold_hour: 1, percent: 50, duration_h: 1, cooldown_h: 0 };   // même nom que dans un autre onglet : permis
    expect((await call('/admin/content/pact-tiers', { ...body, group_id: 999999 }, T.adm)).status).toBe(400);
    const t = await call('/admin/content/pact-tiers', { ...body, group_id: T.g.id }, T.adm); expect(t.status, JSON.stringify(t.j)).toBe(200);
    expect((await call('/admin/content/pact-tiers', { ...body, group_id: T.g.id }, T.adm)).status).toBe(409);
    expect((await lim(T.rank.id, { pactPatron: true })).status).toBe(400);   // sans onglet
    expect((await lim(T.rank.id, { pactPatron: true, pactGroupId: T.g.id })).j).toMatchObject({ pact_patron: true, pact_group_id: T.g.id, default_max: 0, default_gives: 3 });
    r = await ask(); expect(r.status, JSON.stringify(r.j)).toBe(200);
    const v = (await call(`/pacts/${T.sp.id}`, undefined, T.sp.tk)).j;
    expect(v).toMatchObject({ patron: true, limit: { max: 3, used: 0 } }); expect(v.tiers.map((x: any) => x.id)).toEqual([t.j.id]);
    // rang décoché avant la réponse : refus ; recoché : conclu
    await lim(T.rank.id, { pactPatron: false }); const yes = () => call(`/pacts/${r.j.id}/answer`, { characterId: T.hum.id, accept: true }, T.hum.tk);
    expect((await yes()).status).toBe(409); await lim(T.rank.id, { pactPatron: true }); expect((await yes()).status).toBe(200);
    const a = await call(`/pacts/${r.j.id}/activate`, { characterId: T.hum.id }, T.hum.tk); expect(a.status, JSON.stringify(a.j)).toBe(200);   // aucune porte pour les Spectres
    const del = await call(`/admin/content/pact-groups/${T.g.id}`, undefined, T.adm, 'DELETE'); expect(del.status).toBe(409); expect(del.j.error).toMatch(/Spectre/);
    await lim(T.rank.id, { pactPatron: false, pactGroupId: null });
    expect((await call(`/admin/content/pact-groups/${T.g.id}`, { name: `Voiles${s}` }, T.adm, 'PUT')).j.name).toBe(`Voiles${s}`);
    expect((await call(`/admin/content/pact-groups/${T.g.id}`, undefined, T.adm, 'DELETE')).status).toBe(200);
    expect((await call(`/pacts/${T.hum.id}`, undefined, T.hum.tk)).j.active[0]).toMatchObject({ id: r.j.id, tier_id: null });   // le pacte reste, sans composition
  });
});
