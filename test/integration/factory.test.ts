import './_admin';
import './_harvest';
import { describe, test, expect, beforeAll } from 'vitest';
// Migration 65 : une usine récolte sur sa zone (quantité par case et par heure), dans son stockage (capacité) ; le propriétaire récupère.
describe.skipIf(!process.env.DATABASE_URL)('Usines : récolte sur la zone, stockage, récupération', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const stock = async () => (await pool.query('SELECT stock FROM buildings WHERE id=$1', [T.b])).rows[0].stock;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; T.F = await import('../../src/game/factory');
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`fa${s}@x.fr`); T.c = (await call('/characters', { pseudo: `fa${s}`, race: 'human' }, T.tk)).j.id;
    // un coin libre dont la zone (rayon 1) contient une ressource
    for (let i = 0; i < 400 && !T.res; i++) { const x = 15 + ((s + i * 29) % 115), y = 15 + ((s * 3 + i * 13) % 115);
      if ((await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 2, x + 2, y - 2, y + 2])).rowCount) continue;
      const z = await T.F.zoneResources(pool, 3, x, y, 1), best = Object.entries(z).sort((a: any, b: any) => b[1].length - a[1].length)[0] as any;
      if (best && !best[1].some((c: any) => c.dep)) { T.at = { x, y }; T.res = best[0]; T.cells = best[1].length; } }
    expect(T.res).toBeTruthy();
    const ty = (await call('/admin/content/buildings', { name: `Moulin${s}`, kind: 'factory', is_type: true, bonus_radius: 1, storage_cap: 10, data: { production: { [T.res]: 3 } } }, T.adm)).j.id;
    T.b = (await call('/admin/structures/place', { typeId: ty, mapId: 3, ...T.at }, T.adm)).j.id;
    await call(`/admin/content/buildings/${T.b}`, { owner_id: T.c }, T.adm, 'PUT');
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.c, T.at.x + 1, T.at.y]);
  });
  test('chaque heure : 3 par case de la ressource dans la zone, jusqu\'à la capacité ; puis plein', async () => {
    await T.F.factoryTick(pool);
    expect((await stock())[T.res]).toBe(Math.min(10, 3 * T.cells));
    await T.F.factoryTick(pool); await T.F.factoryTick(pool); await T.F.factoryTick(pool);
    expect((await stock())[T.res]).toBe(10);   // capacité atteinte
    const st = (await call(`/buildings/${T.b}/state/${T.c}`, undefined, T.tk)).j.factory;
    expect(st).toMatchObject({ storage_cap: 10, total: 10 }); expect(st.harvest[0]).toMatchObject({ resource: T.res, per_cell: 3, cells: T.cells });
  });
  test('un outil exigé pour récolter la ressource ne s\'applique pas à une structure (joueurs et monstres seulement)', async () => {
    const db = await pool.connect();
    try {   // transaction annulée : la règle de récolte ne touche pas les autres tests
      await db.query('BEGIN');
      await db.query(`INSERT INTO resource_rules(resource, harvest) VALUES ($1, $2) ON CONFLICT (resource) DO UPDATE SET harvest=EXCLUDED.harvest`, [T.res, JSON.stringify({ groups: [{ items: [{ itemId: 2147483000, qty: 1 }] }] })]);
      await db.query("UPDATE buildings SET stock='{}' WHERE id=$1", [T.b]);
      const { rows: [b] } = await db.query('SELECT b.*, p.map_id, p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.id=$1', [T.b]);
      expect((await T.F.harvestOnce(db, b))[T.res]).toBeGreaterThan(0);
    } finally { await db.query('ROLLBACK'); db.release(); }
  });
  test('le propriétaire récupère le stock dans son sac ; vide ensuite', async () => {
    await call(`/admin/players/${T.c}`, { resources: {} }, T.adm, 'PUT');
    const r = await call(`/buildings/${T.b}/collect`, { characterId: T.c }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await pool.query('SELECT resources FROM characters WHERE id=$1', [T.c])).rows[0].resources[T.res]).toBe(10);
    expect(await stock()).toEqual({});
    expect((await call(`/buildings/${T.b}/collect`, { characterId: T.c }, T.tk)).status).toBe(409);
  });
});
