import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Lot du 2026-11-28 (3, migration 50) : types de structures (réglages globaux) et structures posées individualisables, apparence,
// or du coffre de la capitale (plafond par emplacement, coût d'un emplacement), attaque avec identifiants nuls.
describe.skipIf(!process.env.DATABASE_URL)('Types de structures, coffre en or', () => {
  let app: any, pool: any, terrain: any; const s = Date.now() % 1e7; const T: any = { ids: [] };
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const free = async (x: number, y: number) => !['shallow', 'deep', 'volcano'].includes(terrain(x, y, 3).kind) && !(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1-1 AND $1+1 AND coord_y BETWEEN $2-1 AND $2+1', [x, y])).rowCount;
  const spot = async (seed: number) => { for (let i = 0; i < 400; i++) { const x = 15 + ((seed + i * 37) % 120), y = 15 + ((seed * 7 + i * 53) % 120); if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 5, x + 5, y - 5, y + 5])).rowCount) return { x, y }; } throw new Error('aucune case'); };   // coin vide (les autres fichiers posent aussi sur le monde 3)
  const get = async (id: number) => (await call(`/admin/content/buildings/${id}`, undefined, T.adm)).j;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; terrain = (await import('../../src/game/terrain')).terrain;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
  });
  afterAll(async () => { for (const id of T.ids.reverse()) { await pool.query('DELETE FROM positions WHERE building_id=$1', [id]); await pool.query('DELETE FROM buildings WHERE id=$1', [id]); } });

  test('reprise : types Capitale et Porte ; chaque capitale / porte s’y rattache avec ce qui diffère en individuel', async () => {
    const types = (await pool.query("SELECT id, name, kind FROM buildings WHERE is_type AND name IN ('Capitale', 'Porte') ORDER BY name")).rows;
    expect(types.map((t: any) => t.kind)).toEqual(['capital', 'door']);
    const hv = (await pool.query("SELECT type_id, own_data, data->>'race' race FROM buildings WHERE name='Hôtel de ville'")).rows[0];
    expect(hv.type_id).toBe(types[0].id); expect(hv.own_data).toMatchObject({ race: 'human' });
    const seuil = (await pool.query("SELECT overrides FROM buildings WHERE name='Le Seuil des Deux Voiles'")).rows[0].overrides;
    expect(seuil).toEqual(expect.arrayContaining(['realm', 'leads_to', 'activations']));
  });

  test('type → structures posées (sauf valeurs individuelles) ; posée : valeur envoyée = individuelle, « inherit » la remet sur le type', async () => {
    const ty = await call('/admin/content/buildings', { name: `Tour${s}`, kind: 'tower', is_type: true, structure: 100, armor: 2, data: { production: { bois: 1 } } }, T.adm);
    expect(ty.status, JSON.stringify(ty.j)).toBe(200); T.ids.push(ty.j.id);
    const c1 = await spot(s), c2 = await spot(s + 7);
    const a = await call('/admin/structures/place', { typeId: ty.j.id, mapId: 3, ...c1, name: `TourA${s}` }, T.adm); expect(a.status, JSON.stringify(a.j)).toBe(200); T.ids.push(a.j.id);
    const b = await call('/admin/structures/place', { typeId: ty.j.id, mapId: 3, ...c2 }, T.adm); expect(b.status).toBe(200); T.ids.push(b.j.id);
    expect(b.j).toMatchObject({ name: `Tour${s}`, structure: 100, type_id: ty.j.id });
    expect((await call('/admin/structures/place', { typeId: ty.j.id, mapId: 3, ...c1 }, T.adm)).status).toBe(409);   // case occupée
    expect((await call(`/admin/content/buildings/${a.j.id}`, { armor: 9, model: 'capital_demon', data: { production: { bois: 1 }, race: 'demon' } }, T.adm, 'PUT')).status).toBe(200);
    let A = await get(a.j.id); expect(A.overrides.sort()).toEqual(['armor', 'model']); expect(A.own_data).toEqual({ race: 'demon' }); expect(A.type.id).toBe(ty.j.id);
    expect((await call(`/admin/content/buildings/${ty.j.id}`, { armor: 5, structure: 300, icon: 'tour', data: { production: { bois: 4 } } }, T.adm, 'PUT')).status).toBe(200);
    expect((await call(`/admin/content/buildings/${ty.j.id}`, { icon: 'Tour !' }, T.adm, 'PUT')).status).toBe(400);   // icône : clé [a-z0-9_]
    A = await get(a.j.id); const B = await get(b.j.id); expect([A.icon, B.icon]).toEqual(['tour', 'tour']);   // icône héritée du type
    expect([A.armor, A.structure, B.armor, B.structure]).toEqual([9, 300, 5, 300]);
    expect(A.data).toEqual({ production: { bois: 4 }, race: 'demon' }); expect(B.data).toEqual({ production: { bois: 4 } });
    expect((await call(`/admin/content/buildings/${a.j.id}`, { inherit: ['armor', 'data'] }, T.adm, 'PUT')).status).toBe(200);
    A = await get(a.j.id); expect([A.armor, A.overrides, A.own_data, A.data]).toEqual([5, ['model'], {}, { production: { bois: 4 } }]);
    const cell = (await call(`/map/3/cell?x=${c1.x}&y=${c1.y}`, undefined, T.adm)).j; expect(cell.entity.building_model).toBe('capital_demon'); expect(cell.entity.building_icon).toBe('tour');
    const c3 = await spot(s + 23);
    expect((await call(`/admin/structures/${b.j.id}/position`, { mapId: 3, ...c1 }, T.adm, 'PUT')).status).toBe(409);   // case de A
    expect((await call(`/admin/structures/${b.j.id}/position`, { mapId: 3, ...c3 }, T.adm, 'PUT')).status).toBe(200);
    expect((await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE building_id=$1', [b.j.id])).rows[0]).toEqual(c3);
    expect((await call(`/admin/structures/${b.j.id}`, undefined, T.adm, 'DELETE')).status).toBe(200);
    expect((await pool.query('SELECT 1 FROM buildings WHERE id=$1', [b.j.id])).rowCount).toBe(0);
  });

  test('coffre : or déposé / retiré, plafond = emplacements × or par emplacement, coût d’un emplacement réglé par capitale', async () => {
    const tk = await login(`ct${s}@x.fr`), id = (await call('/characters', { pseudo: `ct${s}`, race: 'human' }, tk)).j.id;
    const hv = (await pool.query("SELECT b.id, b.data, p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.name='Hôtel de ville'")).rows[0];
    const data0 = hv.data;
    await call(`/admin/content/buildings/${hv.id}`, { data: { ...data0, goldPerSlot: 100, slotCost: 7, slotStep: 1, slotMultis: [1, 3] } }, T.adm, 'PUT');
    const near = [-2, -1, 0, 1, 2].flatMap(dx => [-2, -1, 0, 1, 2].map(dy => [dx, dy])).filter(([dx, dy]) => dx || dy);   // toute la zone de la capitale : d'autres fichiers y posent aussi des personnages
    for (const [dx, dy] of near) { try { await pool.query('UPDATE positions SET map_id=1, coord_x=$2, coord_y=$3 WHERE character_id=$1', [id, hv.x + dx, hv.y + dy]); break; } catch { /* case prise */ } }
    await pool.query('UPDATE characters SET gold=5000, chest_size=10 WHERE id=$1', [id]);
    let ch = (await call(`/chest/${id}`, undefined, tk)).j; expect(ch).toMatchObject({ gold: 0, goldCap: 1000, nextCost: 7 });   // coût réglé, sans × emplacements
    expect((await call('/chest/gold', { characterId: id, amount: 1200 }, tk)).status).toBe(409);   // plafond 10 × 100
    expect((await call('/chest/gold', { characterId: id, amount: 800 }, tk)).j).toMatchObject({ gold: 4200, chest_gold: 800 });
    expect((await call('/chest/gold', { characterId: id, amount: -900 }, tk)).status).toBe(409);
    expect((await call('/chest/gold', { characterId: id, amount: -300 }, tk)).j).toMatchObject({ gold: 4500, chest_gold: 500 });
    expect((await call('/chest/expand', { characterId: id }, tk)).j).toMatchObject({ size: 11, cost: 7 });
    ch = (await call(`/chest/${id}`, undefined, tk)).j; expect(ch).toMatchObject({ goldCap: 1100, nextCost: 21 });   // palier 2 (×3) après 1 emplacement acheté
    expect((await call('/chest/expand', { characterId: id }, tk)).j.cost).toBe(21); expect((await call(`/chest/${id}`, undefined, tk)).j.nextCost).toBe(21);   // dernier palier : vaut ensuite
    await call(`/admin/content/buildings/${hv.id}`, { data: data0 }, T.adm, 'PUT');
    expect((await pool.query("SELECT own_data FROM buildings WHERE id=$1", [hv.id])).rows[0].own_data).toEqual({ race: 'human' });
  });

  test('zone de la structure : vue et armure d’un sort continu de son type pour tout personnage à portée, pas au-delà', async () => {
    const tk = await login(`rb${s}@x.fr`), id = (await call('/characters', { pseudo: `rb${s}`, race: 'human' }, tk)).j.id, c = await spot(s + 41);
    const ty = await call('/admin/content/buildings', { name: `Phare${s}`, kind: 'tower', is_type: true, bonus_radius: 2, scope: 'all' }, T.adm); T.ids.push(ty.j.id);
    const sp = await call('/admin/content/spells', { name: `Lueur${s}`, kind: 'buff', energyCost: 0, shop: false, effects: { target: 'area', stats: [{ stat: 'see', value: 2 }, { stat: 'armor', value: 3 }] } }, T.adm);
    expect((await call(`/admin/content/spells/${sp.j.id}/links`, { kind: 'building', refId: ty.j.id, mode: 'passive', affects: 'scope' }, T.adm)).status).toBe(200);   // sort du TYPE : ses structures posées l'ont
    const st = await call('/admin/structures/place', { typeId: ty.j.id, mapId: 3, ...c }, T.adm); expect(st.status, JSON.stringify(st.j)).toBe(200); T.ids.push(st.j.id);
    const see = async (dx: number) => { await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [id, c.x + dx, c.y]); return (await call(`/characters/${id}`, undefined, tk)).j; };
    const flat = (j: any) => j.breakdown.see.final - j.breakdown.see.parts.filter((p: any) => p.kind === 'height').reduce((n: number, p: any) => n + p.value, 0);   // case tirée au hasard : sans la hauteur du terrain
    const near = await see(2), base = flat(await see(4));
    expect(flat(near)).toBe(base + 2); expect(near.breakdown.see.parts).toContainEqual({ label: `Phare${s} (Lueur${s})`, value: 2, kind: 'building' });
    const { structureBonus } = await import('../../src/game/buildingCell');
    expect((await structureBonus(pool, 3, c.x + 2, c.y)).armor).toBe(3); expect((await structureBonus(pool, 3, c.x + 3, c.y)).armor).toBe(0);
  });

  test('attaque : identifiants de cible nuls acceptés (le jeu envoie null pour les autres types)', async () => {
    const r = await call('/combat/attack', { characterId: 0, targetCharacterId: null, targetMonsterId: null, targetSummonId: null, targetBuildingId: null }, T.adm);
    expect(r.status).not.toBe(400);
  });
});
