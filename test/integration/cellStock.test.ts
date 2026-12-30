import './_admin';
import './_harvest';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Stock par case du terrain naturel (migration 70) : illimité par défaut ; réglé en admin, la case s'épuise puis repousse à l'heure.
describe.skipIf(!process.env.DATABASE_URL)('Stock de ressources par case', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const gather = () => call('/actions/gather', { characterId: T.c }, T.tk);
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; const { terrain } = await import('../../src/game/terrain');
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`cs${s}@x.fr`); T.c = (await call('/characters', { pseudo: `cs${s}`, race: 'human' }, T.tk)).j.id;
    for (let i = 0; i < 4000 && !T.p; i++) {   // case libre à ressource naturelle, hors eau profonde et hors secteur
      const x = 10 + (s + i * 7) % 180, y = 10 + Math.floor((s + i * 13) / 7) % 180, t = terrain(x, y, 3);
      if (!t.resourceId || t.kind === 'deep') continue;
      if ((await pool.query('SELECT 1 FROM resource_deposits WHERE map_id=3 AND $1 BETWEEN x_min AND x_max AND $2 BETWEEN y_min AND y_max', [x, y])).rowCount) continue;
      try { await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.c, x, y]); T.p = { x, y, res: t.resourceId }; } catch { /* case prise (uq_cell) */ }
    }
    await pool.query('UPDATE characters SET energy_current=100, energy_max=100, resources=$2 WHERE id=$1', [T.c, '{}']);
    await pool.query('DELETE FROM cell_stocks WHERE map_id=3 AND x=$1 AND y=$2', [T.p.x, T.p.y]);
    T.before = (await pool.query('SELECT harvest FROM resource_rules WHERE resource=$1', [T.p.res])).rows[0]?.harvest;
    await pool.query("INSERT INTO resource_rules(resource,harvest) VALUES ($1,'{\"groups\":[]}') ON CONFLICT (resource) DO UPDATE SET harvest='{\"groups\":[]}'", [T.p.res]);   // récolte libre pour ce test
  });
  afterAll(async () => {
    await pool.query('UPDATE resource_rules SET cell_stock=NULL, cell_regen_per_h=0, harvest=COALESCE($2, harvest) WHERE resource=$1', [T.p.res, T.before ? JSON.stringify(T.before) : null]);
    await pool.query('DELETE FROM cell_stocks WHERE map_id=3 AND x=$1 AND y=$2', [T.p.x, T.p.y]);
  });

  test('par défaut illimité ; admin : validations ; 2 par case puis épuisée (409) ; +1 par heure', async () => {
    expect((await call(`/map/3/cell?x=${T.p.x}&y=${T.p.y}`, undefined, T.tk)).j.cellStock).toBeNull();
    expect((await call('/admin/content/resource-cell/inexistante', { cellStock: 2, regenPerH: 1 }, T.adm, 'PUT')).status).toBe(404);
    expect((await call(`/admin/content/resource-cell/${T.p.res}`, { cellStock: 0, regenPerH: 1 }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/content/resource-cell/${T.p.res}`, { cellStock: 2, regenPerH: 1 }, T.tk, 'PUT')).status).toBe(403);
    expect((await call(`/admin/content/resource-cell/${T.p.res}`, { cellStock: 2, regenPerH: 1 }, T.adm, 'PUT')).status).toBe(200);
    expect((await call(`/map/3/cell?x=${T.p.x}&y=${T.p.y}`, undefined, T.tk)).j.cellStock).toEqual({ left: 2, max: 2, regenPerH: 1 });
    let r = await gather(); expect(r.status, JSON.stringify(r.j)).toBe(200); expect(r.j.left).toBe(1);
    r = await gather(); expect(r.status, JSON.stringify(r.j)).toBe(200); expect(r.j.left).toBe(0);
    r = await gather(); expect(r.status).toBe(409); expect(r.j.error).toMatch(/Case épuisée/);
    await pool.query("UPDATE cell_stocks SET at=at - interval '61 minutes' WHERE map_id=3 AND x=$1 AND y=$2", [T.p.x, T.p.y]);
    expect((await call(`/map/3/cell?x=${T.p.x}&y=${T.p.y}`, undefined, T.tk)).j.cellStock.left).toBe(1);
    expect((await gather()).status).toBe(200);
    expect((await call(`/admin/content/resource-cell/${T.p.res}`, { cellStock: null, regenPerH: 0 }, T.adm, 'PUT')).status).toBe(200);
    expect((await gather()).status).toBe(200);   // de nouveau illimité
  });
});
