import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Modification groupée en admin : prix de plusieurs articles, réglages de plusieurs ressources (tout ou rien).
describe.skipIf(!process.env.DATABASE_URL)('Modification groupée', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const rules = async () => (await pool.query('SELECT resource, stack_max, cell_stock, cell_regen_per_h, harvest FROM resource_rules WHERE resource = ANY($1::text[]) ORDER BY resource', [T.r])).rows;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.tk = await login(`be${s}@x.fr`);
    T.r = (await call('/admin/catalog', undefined, T.adm)).j.resources.slice(0, 3).map((r: any) => r.id).sort(); T.old = await rules();
    await pool.query('DELETE FROM resource_rules WHERE resource = ANY($1::text[])', [T.r]);
    T.ids = []; for (const k of [1, 2, 3]) T.ids.push((await call('/admin/shop/cosmetics', { kind: 'look', race: 'human', name: `Lot${k}-${s}`, model: 'human_noble', price_cents: 100 * k }, T.adm)).j.id);
  });
  afterAll(async () => {
    await pool.query('DELETE FROM cosmetics WHERE id = ANY($1::int[])', [T.ids]); await pool.query('DELETE FROM resource_rules WHERE resource = ANY($1::text[])', [T.r]);
    for (const r of T.old) await pool.query('INSERT INTO resource_rules(resource,stack_max,cell_stock,cell_regen_per_h,harvest) VALUES ($1,$2,$3,$4,$5)', [r.resource, r.stack_max, r.cell_stock, r.cell_regen_per_h, JSON.stringify(r.harvest)]);
  });
  test('prix : seuls les articles choisis changent ; un article disparu annule tout ; admin seulement', async () => {
    const put = (b: any, tk = T.adm) => call('/admin/shop/prices', b, tk, 'PUT'), prices = async () => (await pool.query('SELECT price_cents p FROM cosmetics WHERE id = ANY($1::int[]) ORDER BY id', [T.ids])).rows.map((r: any) => r.p), [a, b] = T.ids;
    expect((await put({ ids: [a, b], price_cents: 499 }, T.tk)).status).toBe(403); expect((await put({ ids: [], price_cents: 499 })).status).toBe(400); expect((await put({ ids: [a], price_cents: -1 })).status).toBe(400);
    expect((await put({ ids: [a, 2147480000], price_cents: 499 })).status).toBe(404); expect(await prices()).toEqual([100, 200, 300]);
    expect((await put({ ids: [a, b, a], price_cents: 499 })).j).toEqual({ ok: true, n: 2 }); expect(await prices()).toEqual([499, 499, 300]);
  });
  test('ressources : seules les parties envoyées changent, pour les seules ressources choisies', async () => {
    const put = (b: any, tk = T.adm) => call('/admin/content/resources-bulk', b, tk, 'PUT'), [a, b] = T.r, two = [a, b], item = (await pool.query('SELECT id FROM items ORDER BY id LIMIT 1')).rows[0].id;
    expect((await put({ resources: two, stackMax: 50 }, T.tk)).status).toBe(403); expect((await put({ resources: two })).status).toBe(400); expect((await put({ resources: [a, 'inexistante'], stackMax: 50 })).status).toBe(404);
    expect((await put({ resources: two, harvest: { groups: [{ items: [{ itemId: 2147480000 }] }] } })).status).toBe(404); expect(await rules()).toEqual([]);
    expect((await put({ resources: two, stackMax: 50 })).j).toEqual({ ok: true, n: 2 });
    expect((await put({ resources: two, cell: { cellStock: 8, regenPerH: 2 } })).status).toBe(200);
    expect((await put({ resources: [a], harvest: { groups: [{ items: [{ itemId: item }] }] } })).status).toBe(200);
    const r = await rules(); expect(r.length).toBe(2); for (const x of r) expect(x).toMatchObject({ stack_max: 50, cell_stock: 8, cell_regen_per_h: 2 });
    expect(r[0].harvest.groups[0].items[0].itemId).toBe(item); expect(r[1].harvest?.groups ?? []).toEqual([]);
  });
});
