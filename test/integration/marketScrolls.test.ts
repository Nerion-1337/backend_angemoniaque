import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Lot du 2026-11-29 (2, migration 52) : un sort s'apprend, il ne se vend pas. Boutique : parchemins de sort ; marché : objets
// (parchemins compris) et ressources, jamais de sort.
describe.skipIf(!process.env.DATABASE_URL)('Marché et boutique : parchemins, objets, ressources', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const mk = async (n: string) => { const tk = await login(`${n}${s}@x.fr`), id = (await call('/characters', { pseudo: `${n}${s}`, race: 'human' }, tk)).j.id; return { tk, id }; };
  const toCapital = async (id: number) => {
    const { rows: [b] } = await pool.query("SELECT p.map_id m,p.coord_x x,p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.kind='capital' AND NOT b.is_type AND b.data->>'race'='human'");
    expect((await call(`/admin/players/${id}/teleport`, { map: b.m, x: b.x, y: b.y }, T.adm)).status).toBe(200);
  };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.a = await mk('ma'); T.b = await mk('mb');
    await toCapital(T.a.id); await toCapital(T.b.id);
  });

  test('boutique : plus aucun sort, mais leurs parchemins (même prix) qui apprennent le sort', async () => {
    expect((await pool.query("SELECT count(*)::int n FROM items WHERE data->>'kind'='spell_scroll'")).rows[0].n).toBeGreaterThan(0);   // reprise des sorts de la boutique
    const shop = (await call(`/shop?characterId=${T.a.id}`, undefined, T.a.tk)).j; expect(shop.spells).toBeUndefined();
    const sc = shop.items.find((i: any) => i.name.startsWith('Parchemin : ')); expect(sc).toBeTruthy(); expect(['sort', 'invocation']).toContain(sc.cat);
    const rec = (await pool.query("SELECT r.id, r.target_id, s.price FROM recipes r JOIN spells s ON s.id=r.target_id WHERE r.scroll_item_id=$1 AND r.target_kind='spell'", [sc.id])).rows[0];
    expect(rec.price).toBe(sc.price);
    await pool.query('UPDATE characters SET resources=(SELECT resources FROM recipes WHERE id=$2) WHERE id=$1', [T.a.id ?? T.a, rec.id]);   // ressources exigées par la recette (migration 9H)
    await pool.query('UPDATE characters SET gold=$2 WHERE id=$1', [T.a.id, sc.price + 100]);
    expect((await call('/shop/buy', { characterId: T.a.id, itemId: sc.id }, T.a.tk)).status).toBe(200);
    await pool.query('DELETE FROM character_spells WHERE character_id=$1 AND spell_id=$2', [T.a.id, rec.target_id]);
    const cr = await call('/craft', { characterId: T.a.id, recipeId: rec.id }, T.a.tk); expect(cr.status, JSON.stringify(cr.j)).toBe(200);
    expect((await pool.query('SELECT 1 FROM character_spells WHERE character_id=$1 AND spell_id=$2', [T.a.id, rec.target_id])).rowCount).toBe(1);
    expect((await call('/shop/learn', { characterId: T.a.id, spellId: rec.target_id }, T.a.tk)).status).toBe(404);   // route supprimée
  });

  test('marché : ressource vendue (quantité retirée du sac, ajoutée au sac de l’acheteur), objet vendu, sort refusé', async () => {
    const res = (await pool.query("SELECT resource FROM resource_rules LIMIT 1")).rows[0]?.resource ?? 'bois';
    await pool.query("UPDATE characters SET resources=jsonb_build_object($2::text, 30), gold=0 WHERE id=$1", [T.a.id, res]);
    await pool.query("UPDATE characters SET resources='{}', gold=1000 WHERE id=$1", [T.b.id]);
    expect((await call('/market/list', { characterId: T.a.id, kind: 'resource', resource: res, qty: 40, price: 10 }, T.a.tk)).status).toBe(404);
    expect((await call('/market/list', { characterId: T.a.id, kind: 'resource', resource: res, qty: 12, price: 60 }, T.a.tk)).status).toBe(200);
    expect((await pool.query('SELECT resources FROM characters WHERE id=$1', [T.a.id])).rows[0].resources[res]).toBe(18);
    expect((await call('/market/list', { characterId: T.a.id, kind: 'spell', refId: 1, price: 10 }, T.a.tk)).status).toBe(400);
    const it = (await pool.query('SELECT id FROM items ORDER BY id LIMIT 1')).rows[0].id;
    await pool.query('INSERT INTO character_items(character_id,item_id) VALUES ($1,$2)', [T.a.id, it]);
    const had = (await pool.query('SELECT count(*)::int n FROM character_items WHERE character_id=$1 AND item_id=$2', [T.b.id, it])).rows[0].n;
    expect((await call('/market/list', { characterId: T.a.id, kind: 'item', refId: it, price: 25 }, T.a.tk)).status).toBe(200);
    const offers = (await call(`/market/${T.b.id}`, undefined, T.b.tk)).j.filter((l: any) => l.seller_id === T.a.id);
    const ro = offers.find((l: any) => l.kind === 'resource'); expect(ro).toMatchObject({ qty: 12, cat: 'ressource', price: 60 }); expect(ro.name).toMatch(/×12$/);
    expect((await call(`/market/${ro.id}/buy`, { characterId: T.b.id }, T.b.tk)).status).toBe(200);
    const io = offers.find((l: any) => l.kind === 'item'); expect((await call(`/market/${io.id}/buy`, { characterId: T.b.id }, T.b.tk)).status).toBe(200);
    const b = (await pool.query('SELECT gold, resources FROM characters WHERE id=$1', [T.b.id])).rows[0]; expect([b.gold, b.resources[res]]).toEqual([915, 12]);
    expect((await pool.query('SELECT gold FROM characters WHERE id=$1', [T.a.id])).rows[0].gold).toBe(85);
    expect((await pool.query('SELECT count(*)::int n FROM character_items WHERE character_id=$1 AND item_id=$2', [T.b.id, it])).rows[0].n).toBe(had + 1);
  });
});
