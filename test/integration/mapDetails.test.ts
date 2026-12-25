import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// « Plus d'informations » : état, équipement, propriétaire / maître (race, rang, guilde) ; zone d'action des structures sur la carte.
describe.skipIf(!process.env.DATABASE_URL)('Carte : fiche détaillée et zone des structures', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`md${s}@x.fr`); T.c = (await call('/characters', { pseudo: `md${s}`, race: 'demon' }, T.tk)).j.id;
    const { rows: [g] } = await pool.query('INSERT INTO guilds(name) VALUES ($1) RETURNING id', [`Cercle${s}`]); await pool.query('UPDATE characters SET guild_id=$2 WHERE id=$1', [T.c, g.id]);
    for (let i = 0; i < 300 && !T.at; i++) { const x = 15 + ((s + i * 23) % 115), y = 15 + ((s * 3 + i * 9) % 115);
      if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 3, x + 3, y - 3, y + 3])).rowCount) T.at = { x, y }; }
    const ty = (await call('/admin/content/buildings', { name: `Brasero${s}`, kind: 'tower', is_type: true, structure: 100, armor: 2, magic_armor: 3, bonus_radius: 2 }, T.adm)).j.id;
    T.b = (await call('/admin/structures/place', { typeId: ty, mapId: 3, ...T.at }, T.adm)).j.id;
    await call(`/admin/content/buildings/${T.b}`, { owner_id: T.c }, T.adm, 'PUT');
  });
  test('structure : propriétaire (race, rang, guilde), état, armures ; zone seulement avec un sort lié', async () => {
    let a = (await call(`/map/3/area?x=${T.at.x}&y=${T.at.y}&r=2`, undefined, T.tk)).j.find((e: any) => e.building_id === T.b);
    expect(a.zone).toBeNull();
    const sp = (await call('/admin/content/spells', { name: `Chaleur${s}`, energyCost: 0, effects: { target: 'area', heal: 1 } }, T.adm)).j.id;
    await call(`/admin/content/spells/${sp}/links`, { kind: 'building', refId: T.b, mode: 'passive' }, T.adm);
    a = (await call(`/map/3/area?x=${T.at.x}&y=${T.at.y}&r=2`, undefined, T.tk)).j.find((e: any) => e.building_id === T.b);
    expect(a).toMatchObject({ zone: 2, building_owner_race: 'demon' });
    const cell = (await call(`/map/3/cell?x=${T.at.x}&y=${T.at.y}&details=1`, undefined, T.tk)).j.entity;
    expect(cell).toMatchObject({ health: 'En pleine forme', barmor: 2, bmagic: 3, ownerInfo: { pseudo: `md${s}`, race: 'demon', guild: `Cercle${s}` } });
    expect(cell.ownerInfo.rank).toEqual(expect.any(Number));
  });
  test('interaction : propriétaire seul', async () => {
    const tk2 = await login(`me${s}@x.fr`), c2 = (await call('/characters', { pseudo: `me${s}`, race: 'demon' }, tk2)).j.id;
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id = ANY($1)', [[c2], T.at.x + 1, T.at.y]);
    expect((await call(`/buildings/${T.b}/interact`, { characterId: c2 }, tk2)).status).toBe(403);
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [c2, T.at.x + 3, T.at.y]);
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.c, T.at.x + 1, T.at.y]);
    expect((await call(`/buildings/${T.b}/interact`, { characterId: T.c }, T.tk)).status).toBe(200);
  });
});
