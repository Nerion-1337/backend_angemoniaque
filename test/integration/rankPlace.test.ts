import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 9E : capacité d'un rang (% ou quantité fixe) ; rang complet → place prise au détenteur au Monde des Morts depuis le plus longtemps.
describe.skipIf(!process.env.DATABASE_URL)('Places des rangs', () => {
  let app: any, pool: any; const s = Date.now() % 1e7, key = `pl${s}`, R: any = {}, T: any = {}, tk: any = {}, id: any = {};
  const call = async (path: string, body?: any, t?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const rank = async (n: string) => (await pool.query('SELECT s.current_rank r FROM characters c JOIN specializations s ON s.id=c.specialization_id WHERE c.id=$1', [id[n]])).rows[0].r;
  const ranks = async () => Object.fromEntries(await Promise.all(Object.keys(id).map(async n => [n, await rank(n)])));
  const set = async (v: Record<string, number>) => { for (const [n, r] of Object.entries(v)) await pool.query('UPDATE characters SET specialization_id=$2, hp_max=$3, temp_rank=NULL WHERE id=$1', [id[n], R[r], 100 * r]); };
  const go = (n: string, map: number) => pool.query('UPDATE positions SET map_id=$2 WHERE character_id=$1', [id[n], map]);
  const cap = (r: number, b: any) => call(`/admin/content/ranks/${R[r]}`, b, T.adm, 'PUT');
  const need = (r: number, previousRank: boolean) => call(`/admin/content/ranks/${R[r]}/requirements`, { permanent: { previousRank }, temporary: { previousRank, durationH: 2 } }, T.adm, 'PUT');
  const up = (n: string, r: number, mode = 'permanent') => call(`/characters/${id[n]}/rank-up`, { mode, rankId: R[r] }, tk[n]);
  const place = async (n: string, r: number) => (await call(`/characters/${id[n]}/rank-up`, undefined, tk[n])).j.options.find((o: any) => o.next.id === R[r])?.place;
  const dethrone = async (on: boolean) => { const r = (await call('/admin/content/rules', undefined, T.adm)).j; expect((await call('/admin/content/rules', { death_loss_pct: r.death_loss_pct, gate_bonus: r.gate_bonus, rank_dethrone: on }, T.adm, 'PUT')).status).toBe(200); };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    await call('/admin/content/races', { key, name: 'Placeur', base_stats: {} }, T.adm);
    for (const r of [1, 2, 3]) { const x = await call('/admin/content/ranks', { race: key, name: `Pl${r}`, current_rank: r, hp_max: 100 * r, recovery: 5, see: 5, strength: 5, agility: 5, energy_max: 60 }, T.adm); expect(x.status, JSON.stringify(x.j)).toBe(200); R[r] = x.j.id; }
    for (const n of ['a', 'b', 'c']) { tk[n] = await login(`pl${s}${n}@x.fr`); const r = await call('/characters', { pseudo: `pl${s}${n}`, race: key }, tk[n]); expect(r.status, JSON.stringify(r.j)).toBe(200); id[n] = r.j.id; await pool.query('UPDATE positions SET map_id=1 WHERE character_id=$1', [id[n]]).catch(() => {}); }
  });
  afterAll(() => dethrone(true));

  test('capacité : quantité fixe, retour au %, valeurs refusées', async () => {
    expect((await cap(3, { max_population_count: 1 })).j.max_population_count).toBe(1);
    expect((await cap(3, { max_population_count: null, max_population_percent: 50 })).j.max_population_count).toBeNull();
    expect((await cap(3, { max_population_count: -1 })).status).toBe(400); expect((await cap(3, { max_population_percent: 120 })).status).toBe(400);
    await cap(3, { max_population_count: 1 }); await need(3, true); await need(2, true);
  });
  test('rang complet : fermé sans détenteur mort ; rang précédent exigé → échange des places', async () => {
    await set({ a: 3, b: 2, c: 2 }); await cap(2, { max_population_count: 2 });
    expect(await place('b', 3)).toBe('full'); expect((await up('b', 3)).status).toBe(409); expect(await rank('b')).toBe(2);
    await go('a', 3); expect(await place('b', 3)).toBe('dethrone');
    await dethrone(false); expect(await place('b', 3)).toBe('full'); expect((await up('b', 3)).status).toBe(409); await dethrone(true);
    const r = await up('b', 3); expect(r.status, JSON.stringify(r.j)).toBe(200); expect(r.j.replaced).toBe(`pl${s}a`);
    expect(await ranks()).toEqual({ a: 2, b: 3, c: 2 });
    expect((await pool.query('SELECT hp_max FROM characters WHERE id=$1', [id.a])).rows[0].hp_max).toBe(200);
    expect((await pool.query('SELECT action FROM history_action WHERE character_id=$1 ORDER BY id DESC LIMIT 1', [id.a])).rows[0].action).toContain('vous devenez Pl2');
  });
  test('rang précédent non exigé : premier rang inférieur libre, au pire le minimum ; le plus ancien au Monde des Morts', async () => {
    await need(3, false); await cap(3, { max_population_count: 2 }); await cap(2, { max_population_count: 0 }); await cap(1, { max_population_count: 0 });
    await set({ a: 3, b: 3, c: 1 }); await go('a', 1); await go('b', 1); await go('b', 3); await go('a', 3);   // b y est entré avant a
    expect((await up('c', 3)).j.replaced).toBe(`pl${s}b`); expect(await ranks()).toEqual({ a: 3, b: 1, c: 3 });   // rang 2 plein, rang 1 plein : minimum
    await cap(2, { max_population_count: 1 }); await set({ a: 3, b: 1, c: 3 });
    expect((await up('b', 3)).j.replaced).toBe(`pl${s}a`); expect(await ranks()).toEqual({ a: 2, b: 3, c: 3 });   // place libre au rang 2
  });
  test('détenteur temporaire détrôné : retrouve son vrai rang, plus de retour programmé', async () => {
    await cap(3, { max_population_count: 1 }); await set({ a: 1, b: 2, c: 1 }); await go('a', 1);
    expect((await up('a', 3, 'temporary')).status).toBe(200); await go('a', 3);
    expect((await up('b', 3)).j.replaced).toBe(`pl${s}a`); expect(await ranks()).toEqual({ a: 1, b: 3, c: 1 });
    expect((await pool.query('SELECT temp_rank FROM characters WHERE id=$1', [id.a])).rows[0].temp_rank).toBeNull();
  });
  test('deux passages en même temps : une seule place donnée', async () => {
    await cap(3, { max_population_count: 1 }); await set({ a: 2, b: 2, c: 1 }); for (const n of ['a', 'b']) await go(n, 1);
    expect((await Promise.all([up('a', 3), up('b', 3)])).map(r => r.status).sort()).toEqual([200, 409]);
  });
  test('% par race(s), premier rang complet : ni transformation ni création, même conditions remplies ; rien n’est consommé', async () => {
    const k2 = `pr${s}`, rid = (await call('/admin/content/races', { key: k2, name: 'Reflet', selectable: false, access: { groups: [{ races: [key], gold: 10, consume: true }] } }, T.adm)).j.id;
    const r1 = (await call('/admin/content/ranks', { race: k2, name: 'Éclos', current_rank: 3, hp_max: 50, max_population_percent: 34, max_population_races: [key] }, T.adm)).j; expect(r1.max_population_races).toEqual([key]);
    const put = (b: any) => call(`/admin/content/ranks/${r1.id}`, b, T.adm, 'PUT'), evo = async (n: string) => (await call(`/characters/${id[n]}/evolutions`, undefined, tk[n])).j.find((e: any) => e.key === k2), go2 = (n: string) => call(`/characters/${id[n]}/evolve`, { race: k2 }, tk[n]);
    const adm = async () => (await call('/admin/content/races', undefined, T.adm)).j.find((r: any) => r.key === k2).ranks[0];
    expect((await put({ max_population_races: ['nope'] })).status).toBe(404); expect((await put({ max_population_races: [] })).status).toBe(400);
    await pool.query('UPDATE characters SET gold=10, temp_rank=NULL WHERE race=$1', [key]);
    expect(await adm()).toMatchObject({ places: 2, places_used: 0 });   // 34 % de 3 personnages, arrondi au supérieur
    await put({ max_population_percent: 33 }); expect(await adm()).toMatchObject({ places: 1 });
    expect(await evo('a')).toMatchObject({ ok: true, full: false }); const r = await go2('a'); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect(await evo('b')).toMatchObject({ ok: false, full: true, rank: 'Éclos', options: [{ missing: [] }] }); await go('a', 3);   // pas de détrônement à l'entrée d'une race
    const no = await go2('b'); expect(no.status).toBe(409); expect(no.j.error).toMatch(/Éclos est complet/);
    expect((await pool.query('SELECT race, gold::int FROM characters WHERE id=$1', [id.b])).rows[0]).toEqual({ race: key, gold: 10 });
    await put({ max_population_races: [key, k2], max_population_percent: 60 }); expect(await adm()).toMatchObject({ places: 2, places_used: 1 });   // combinaison : 60 % de 2 + 1
    expect((await call('/ranking/guide')).j.races.find((x: any) => x.key === k2).ranks[0].cap).toEqual({ percent: 60, races: ['Placeur', 'Reflet'] });
    expect((await Promise.all([go2('b'), go2('c')])).map(x => x.status).sort()).toEqual([200, 409]);   // dernière place demandée deux fois
    await put({ max_population_races: [k2], max_population_percent: 100 });   // % de la race elle-même : l'arrivant compte
    expect((await evo((await evo('b')) ? 'b' : 'c')).full).toBe(false);
    await put({ max_population_races: [key], max_population_percent: 1 });
    expect((await call(`/admin/content/races/${(await pool.query('SELECT id FROM races WHERE key=$1', [key])).rows[0].id}`, undefined, T.adm, 'DELETE')).status).toBe(409);
    await call(`/admin/content/races/${rid}`, { name: 'Reflet', selectable: true }, T.adm, 'PUT'); const nt = await login(`pl${s}n@x.fr`), races = async () => (await call('/characters/races', undefined, nt)).j.races.find((x: any) => x.key === k2);
    expect(await races()).toMatchObject({ allowed: false, reason: 'Rang de départ complet' }); expect((await call('/characters', { pseudo: `pl${s}n`, race: k2 }, nt)).status).toBe(409);
    await put({ max_population_races: null, max_population_percent: 100 }); expect((await races()).allowed).toBe(true); expect((await call('/characters', { pseudo: `pl${s}n`, race: k2 }, nt)).status).toBe(200);
    await pool.query('UPDATE characters SET race=$2, specialization_id=$3 WHERE race=$1', [k2, key, R[1]]); await pool.query('DELETE FROM specializations WHERE race=$1', [k2]); await pool.query('DELETE FROM races WHERE key=$1', [k2]);
  });
  test('rang dont une caractéristique est vide : celle du personnage ne change pas', async () => {
    await cap(3, { max_population_count: null, max_population_percent: 100 }); await set({ c: 2 }); await pool.query('UPDATE specializations SET strength=NULL WHERE id=$1', [R[3]]);
    const f = async () => (await pool.query('SELECT strength FROM characters WHERE id=$1', [id.c])).rows[0].strength, before = await f(); expect(before).toBeGreaterThan(0);
    expect((await up('c', 3)).status).toBe(200); expect(await f()).toBe(before);
  });
});
