import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Audit de sécurité, faille 2 (double dépense) : deux achats SIMULTANÉS du même personnage, avec de l'or pour un seul. ownChar verrouille
// le personnage (FOR UPDATE) : un seul achat passe, l'or ne devient jamais négatif (CHECK de la migration 88), la réserve non plus.
describe.skipIf(!process.env.DATABASE_URL)('Double dépense : achats simultanés', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = { items: [] };
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const item = async (price: number, stock: number) => { const it = await call('/admin/content/items', { name: `Lame ${s}-${T.items.length}`, rarity: 'commun', price, shop: true, shop_stock: stock, shop_races: ['human'] }, T.adm); expect(it.status, JSON.stringify(it.j)).toBe(200); T.items.push(it.j.id); return it.j.id; };
  const twice = (id: number) => Promise.all([0, 1].map(() => call('/shop/buy', { characterId: T.h, itemId: id }, T.hTk)));
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.hTk = await login(`ds${s}@x.fr`); T.h = (await call('/characters', { pseudo: `ds${s}`, race: 'human' }, T.hTk)).j.id;
    // Capitale humaine propre au test, sur une zone libre (en suite complète, les cases autour des vraies capitales sont occupées).
    const { rows: [z] } = await pool.query(`SELECT 1 m, x, y FROM generate_series(20, 280, 7) x, generate_series(20, 280, 7) y
      WHERE NOT EXISTS (SELECT 1 FROM positions p WHERE p.map_id=1 AND abs(p.coord_x-x)<=3 AND abs(p.coord_y-y)<=3) LIMIT 1`);
    T.cap = (await pool.query("INSERT INTO buildings(name, kind, data) VALUES ($1, 'capital', '{\"race\":\"human\"}') RETURNING id", [`Capitale ${s}`])).rows[0].id;
    await pool.query('INSERT INTO positions(map_id, coord_x, coord_y, building_id) VALUES ($1,$2,$3,$4)', [z.m, z.x, z.y, T.cap]);
    await pool.query('UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE character_id=$1', [T.h, z.m, z.x + 1, z.y]);
  });
  afterAll(async () => { await pool.query('DELETE FROM positions WHERE building_id=$1', [T.cap]); await pool.query('DELETE FROM buildings WHERE id=$1', [T.cap]);
    for (const id of T.items) { await pool.query('DELETE FROM character_items WHERE item_id=$1', [id]); await call(`/admin/content/items/${id}`, undefined, T.adm, 'DELETE'); } });

  test('or pour un seul achat : un seul passe, or jamais négatif', async () => {
    const id = await item(100, 5); await pool.query('UPDATE characters SET gold=150 WHERE id=$1', [T.h]);
    const r = await twice(id);
    expect(r.map(x => x.status).sort(), JSON.stringify(r.map(x => x.j))).toEqual([200, 409]);
    expect((await pool.query('SELECT gold FROM characters WHERE id=$1', [T.h])).rows[0].gold).toBe(50);
    expect((await pool.query('SELECT count(*)::int n FROM character_items WHERE character_id=$1 AND item_id=$2', [T.h, id])).rows[0].n).toBe(1);
  });
  test('une seule pièce en réserve : un seul acheteur la reçoit', async () => {
    const id = await item(1, 1); await pool.query('UPDATE characters SET gold=1000 WHERE id=$1', [T.h]);
    const r = await twice(id);
    expect(r.map(x => x.status).sort()).toEqual([200, 409]);
    expect((await pool.query('SELECT shop_stock FROM items WHERE id=$1', [id])).rows[0].shop_stock).toBe(0);
  });
  test('la base refuse un solde négatif (migration 88)', async () => {
    await expect(pool.query('UPDATE characters SET gold=-1 WHERE id=$1', [T.h])).rejects.toThrow(/characters_gold_nonneg/);
  });
});
