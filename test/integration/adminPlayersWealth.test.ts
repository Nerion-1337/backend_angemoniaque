import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Fiche joueur admin, onglet « Ressources & or » : or (sur soi / coffre), ressources (sac / coffre), parchemins repérés.
describe.skipIf(!process.env.DATABASE_URL)('Admin : ressources, parchemins et or d\'un personnage', () => {
  let app: any, pool: any; const s = Date.now(); const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.p = await login(`rs${s}@x.fr`);
    T.cid = (await call('/characters', { pseudo: `rs${s}`.slice(0, 20), race: 'human' }, T.p)).j.id;
    T.res = (await call('/admin/catalog', undefined, T.adm)).j.resources[0].id;
  });
  afterAll(async () => { if (T.cid) await pool.query('DELETE FROM characters WHERE id=$1', [T.cid]).catch(() => {}); });

  test('or sur soi et au coffre, ressources du sac et du coffre (quantité 0 = retirée)', async () => {
    const r = await call(`/admin/players/${T.cid}`, { gold: 120, chest_gold: 4500, resources: { [T.res]: 7 }, chest_resources: { [T.res]: 30 } }, T.adm, 'PUT');
    expect(r.status, JSON.stringify(r.j)).toBe(200);
    const ch = (await call(`/admin/players/${T.cid}`, undefined, T.adm)).j.character;
    expect(ch).toMatchObject({ gold: 120, resources: { [T.res]: 7 }, chest_resources: { [T.res]: 30 } });
    expect(Number(ch.chest_gold)).toBe(4500);
    await call(`/admin/players/${T.cid}`, { chest_resources: { [T.res]: 0 } }, T.adm, 'PUT');
    expect((await call(`/admin/players/${T.cid}`, undefined, T.adm)).j.character.chest_resources).toEqual({});
    expect((await call(`/admin/players/${T.cid}`, { resources: { inconnue_zz: 3 } }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/players/${T.cid}`, { resources: { [T.res]: -1 } }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/players/${T.cid}`, { chest_gold: 5 }, T.p, 'PUT')).status).toBe(403);
  });

  test('les parchemins (objets d\'une recette) sont repérés dans le catalogue et la fiche', async () => {
    const { rows: [rc] } = await pool.query('SELECT scroll_item_id id FROM recipes LIMIT 1');
    if (!rc) return;
    const cat = (await call('/admin/catalog', undefined, T.adm)).j.items;
    expect(cat.find((i: any) => i.id === rc.id).scroll).toBe(true);
    expect((await call(`/admin/players/${T.cid}/items`, { itemId: rc.id, qty: 2, place: 'chest' }, T.adm)).status).toBe(200);
    const it = (await call(`/admin/players/${T.cid}`, undefined, T.adm)).j.items.find((i: any) => i.item_id === rc.id);
    expect(it).toMatchObject({ place: 'chest', qty: 2, scroll: true });
  });
});
