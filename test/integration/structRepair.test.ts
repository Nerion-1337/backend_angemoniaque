import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 53 : régénération horaire des points de structure ; réparation par un joueur contre des ressources, au prorata.
describe.skipIf(!process.env.DATABASE_URL)('Régénération et réparation des structures', () => {
  let app: any, pool: any, terrain: any; const s = Date.now() % 1e7; const T: any = { buildings: [] };
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const empty = async (x: number, y: number) => [0, 1, 2, 3, 4].every(d => !['shallow', 'deep', 'volcano'].includes(terrain(x + d, y, 3).kind)) && !(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1-2 AND $1+2 AND coord_y BETWEEN $2-2 AND $2+2', [x, y])).rowCount;
  const spot = async (seed: number) => { for (let i = 0; i < 400; i++) { const x = 15 + ((seed + i * 37) % 120), y = 15 + ((seed * 7 + i * 53) % 120); if (await empty(x, y)) return { x, y }; } throw new Error('aucune zone libre'); };
  const me = async () => (await pool.query('SELECT xp, xp_total, gold FROM characters WHERE id=$1', [T.c])).rows[0];
  const building = async (body: any) => {
    const c = await spot(s + T.buildings.length * 17), r = await call('/admin/content/buildings', { name: `SR${s}-${T.buildings.length}`, kind: 'totem', ...body }, T.adm);
    expect(r.status, JSON.stringify(r.j)).toBe(200); T.buildings.push(r.j.id);
    await pool.query('INSERT INTO positions(map_id,coord_x,coord_y,building_id) VALUES (3,$1,$2,$3)', [c.x, c.y, r.j.id]);
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.c, c.x + 1, c.y]); return { ...r.j, c };
  };
  const act = (id: number, body: any = {}) => call(`/buildings/${id}/repair`, { characterId: T.c, ...body }, T.tk);
  const state = async (id: number) => (await call(`/buildings/${id}/state/${T.c}`, undefined, T.tk)).j;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; terrain = (await import('../../src/game/terrain')).terrain;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.tk = await login(`sr${s}@x.fr`);
    T.c = (await call('/characters', { pseudo: `sr${s}`, race: 'human' }, T.tk)).j.id;
    T.item = (await pool.query('SELECT id FROM items ORDER BY id LIMIT 1')).rows[0].id; T.spell = (await pool.query('SELECT id FROM spells ORDER BY id LIMIT 1')).rows[0].id;
  });
  afterAll(async () => { for (const id of T.buildings) { await pool.query('DELETE FROM positions WHERE building_id=$1', [id]); await pool.query('DELETE FROM buildings WHERE id=$1', [id]); } });

  test('admin : réparation validée ; tick : régénération jusqu’au maximum', async () => {
    expect((await call('/admin/content/buildings', { name: `Bad${s}`, repair: [{ bois: 0 }] }, T.adm)).status).toBe(400);
    const B = await building({ structure: 100, recovery: 30, repair: [{ bois: 99 }] });
    await pool.query('UPDATE buildings SET structure_current=50 WHERE id=$1', [B.id]);
    const { regenStructures } = await import('../../src/game/structRepair');
    await regenStructures(pool); expect((await pool.query('SELECT structure_current FROM buildings WHERE id=$1', [B.id])).rows[0].structure_current).toBe(80);
    await regenStructures(pool); expect((await pool.query('SELECT structure_current FROM buildings WHERE id=$1', [B.id])).rows[0].structure_current).toBeNull();   // plein
  });

  test('réparation : combinaisons au choix, coût au prorata, ressources retirées, structure remise au maximum', async () => {
    const B = await building({ structure: 100, repair: [{ bois: 99 }, { pierre: 198, fer: 1 }] });
    expect((await act(B.id)).status).toBe(409);   // intacte
    await pool.query('UPDATE buildings SET structure_current=51 WHERE id=$1', [B.id]);   // 49 points manquants sur 99
    await pool.query(`UPDATE characters SET resources='{"bois": 10, "pierre": 100, "fer": 1}' WHERE id=$1`, [T.c]);
    const st = await state(B.id); expect(st).toMatchObject({ hp: 51, hp_max: 100, repairable: true });
    expect(st.repair_options.map((o: any) => o.cost.map((x: any) => [x.resource, x.qty]).sort())).toEqual([[['bois', 49]], [['fer', 1], ['pierre', 98]]]);
    // bois 10 / 49 : réparation partielle au prorata (⌊49 × 10/49⌋ = 10 points) ; combinaison 2 : complète
    expect(st.repair_options[0]).toMatchObject({ missing: null, points: 10 }); expect(st.repair_options[0].partial.map((x: any) => x.qty)).toEqual([10]);
    expect(st.repair_options[1]).toMatchObject({ missing: null, points: 49, partial: null });
    expect((await act(B.id, { option: 5 })).status).toBe(400);
    const p = await act(B.id, { option: 0 }); expect(p.status, JSON.stringify(p.j)).toBe(200); expect(p.j).toMatchObject({ hp: 61, points: 10, partial: true });
    expect((await state(B.id)).repair_options[0].missing).toMatch(/au moins : /);   // plus de bois : impossible
    expect((await act(B.id, { option: 0 })).status).toBe(403);
    const r = await act(B.id, { option: 1 }); expect(r.status, JSON.stringify(r.j)).toBe(200);   // 39 manquants : pierre ⌈198 × 39/99⌉ = 78, fer 1
    expect((await pool.query('SELECT resources FROM characters WHERE id=$1', [T.c])).rows[0].resources).toMatchObject({ bois: 0, pierre: 22, fer: 0 });
    expect((await pool.query('SELECT structure_current FROM buildings WHERE id=$1', [B.id])).rows[0].structure_current).toBeNull();
    const inter = await call(`/buildings/${B.id}/interact`, { characterId: T.c }, T.tk); expect(inter.j.activable).toBe(true);
  });
});
