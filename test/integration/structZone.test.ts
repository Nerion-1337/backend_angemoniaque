import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Migration 61 : effets des structures par sorts liés, zone, portée choisie par le propriétaire, activation sur la zone, portails reliés.
describe.skipIf(!process.env.DATABASE_URL)('Zone et portée des structures, portails', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const put = (id: number, x: number, y: number) => pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [id, x, y]);
  const free = async (x: number, y: number) => !(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x=$1 AND coord_y=$2', [x, y])).rowCount;
  const spot = async (seed: number) => { for (let i = 0; i < 400; i++) { const x = 12 + ((seed + i * 7) % 120), y = 12 + ((seed * 3 + i * 11) % 120); let ok = true;
    for (let dx = -3; dx <= 3 && ok; dx++) for (let dy = -3; dy <= 3 && ok; dy++) ok = await free(x + dx, y + dy); if (ok) return { x, y }; } throw new Error('pas de place'); };
  const armor = async (id: number, tk: string) => (await call(`/characters/${id}`, undefined, tk)).j.breakdown.armor.final;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    for (const k of ['o', 'g', 'r', 'd']) { T[k + 'tk'] = await login(`sz${s}${k}@x.fr`); T[k] = (await call('/characters', { pseudo: `sz${k}${s}`, race: k === 'd' ? 'demon' : 'human' }, T[k + 'tk'])).j.id; }
    await pool.query('UPDATE characters SET hp_current=50, hp_max=500, energy_current=100, energy_max=100 WHERE id = ANY($1)', [[T.o, T.g, T.r, T.d]]);
    const { rows: [g] } = await pool.query("INSERT INTO guilds(name) VALUES ($1) RETURNING id", [`Garde${s}`]).catch(async () => pool.query("INSERT INTO guilds(name, race) VALUES ($1,'human') RETURNING id", [`Garde${s}`]));
    await pool.query('UPDATE characters SET guild_id=$2 WHERE id = ANY($1)', [[T.o, T.g], g.id]);
    T.c = await spot(s);
    T.ty = (await call('/admin/content/buildings', { name: `Bastide${s}`, kind: 'tower', is_type: true, structure: 100, armor: 3, magic_armor: 6, bonus_radius: 2, scope: 'guild', scope_choices: ['guild', 'race'] }, T.adm)).j.id;
    T.b = (await call('/admin/structures/place', { typeId: T.ty, mapId: 3, ...T.c }, T.adm)).j.id;
    expect((await call(`/admin/content/buildings/${T.b}`, { owner_id: T.o }, T.adm, 'PUT')).status).toBe(200);
    const aura = await call('/admin/content/spells', { name: `Égide${s}`, kind: 'buff', energyCost: 0, shop: false, effects: { target: 'area', stats: [{ stat: 'armor', value: 4 }] } }, T.adm);
    await call(`/admin/content/spells/${aura.j.id}/links`, { kind: 'building', refId: T.ty, mode: 'passive', affects: 'scope' }, T.adm);
    const burn = await call('/admin/content/spells', { name: `Braise${s}`, kind: 'engine', energyCost: 0, shop: false, effects: { target: 'area', damage: 7 } }, T.adm);
    await call(`/admin/content/spells/${burn.j.id}/links`, { kind: 'building', refId: T.ty, mode: 'passive', affects: 'others' }, T.adm);
    await put(T.o, T.c.x + 1, T.c.y); await put(T.g, T.c.x - 1, T.c.y); await put(T.r, T.c.x, T.c.y + 2); await put(T.d, T.c.x, T.c.y - 2);
  });

  test('sort continu : armure (aura) pour la portée (guilde), dégâts chaque heure pour les autres ; rien hors de la zone', async () => {
    const base = await armor(T.r, T.rtk);
    expect(await armor(T.o, T.otk) - (await armor(T.r, T.rtk))).toBeGreaterThanOrEqual(0);
    const og = await armor(T.g, T.gtk); await put(T.g, T.c.x + 3, T.c.y); expect(await armor(T.g, T.gtk)).toBe(og - 4); await put(T.g, T.c.x - 1, T.c.y);   // hors zone : plus d'aura
    expect(await armor(T.r, T.rtk)).toBe(base);   // même race, autre guilde : hors portée
    const hp0 = (await pool.query('SELECT id, hp_current FROM characters WHERE id = ANY($1)', [[T.o, T.g, T.r, T.d]])).rows;
    const { hourlySpellEffects } = await import('../../src/game/spellTick'); await hourlySpellEffects();
    const hp1 = Object.fromEntries((await pool.query('SELECT id, hp_current FROM characters WHERE id = ANY($1)', [[T.o, T.g, T.r, T.d]])).rows.map((r: any) => [r.id, r.hp_current]));
    const was = Object.fromEntries(hp0.map((r: any) => [r.id, r.hp_current]));
    expect(hp1[T.o]).toBe(was[T.o]); expect(hp1[T.g]).toBe(was[T.g]);   // portée : épargnés
    expect(hp1[T.r]).toBeLessThan(was[T.r]); expect(hp1[T.d]).toBeLessThan(was[T.d]);   // les autres : brûlés
  });

  test('portée réglée par le propriétaire parmi les choix de l\'admin ; la fenêtre montre caractéristiques et sorts', async () => {
    expect((await call(`/buildings/${T.b}/scope`, { characterId: T.r, scope: 'race' }, T.rtk, 'PUT')).status).toBe(403);
    expect((await call(`/buildings/${T.b}/scope`, { characterId: T.o, scope: 'all' }, T.otk, 'PUT')).status).toBe(400);
    const base = await armor(T.r, T.rtk);
    expect((await call(`/buildings/${T.b}/scope`, { characterId: T.o, scope: 'race' }, T.otk, 'PUT')).status).toBe(200);
    expect(await armor(T.r, T.rtk)).toBe(base + 4);   // même race : maintenant dans la portée
    const st = (await call(`/buildings/${T.b}/state/${T.o}`, undefined, T.otk)).j;
    expect(st).toMatchObject({ is_owner: true, scope: 'race', scope_choices: ['guild', 'race'], armor: 3, magic_armor: 6, zone: 2 });
    expect(st.spells.map((x: any) => [x.name, x.mode, x.affects])).toEqual(expect.arrayContaining([[`Égide${s}`, 'passive', 'scope'], [`Braise${s}`, 'passive', 'others']]));
    await call(`/buildings/${T.b}/scope`, { characterId: T.o, scope: 'guild' }, T.otk, 'PUT');
  });

  test('activation : réservée au propriétaire ; ses sorts « après activation » touchent les alliés dans la zone', async () => {
    const heal = await call('/admin/content/spells', { name: `Source${s}`, kind: 'engine', energyCost: 0, shop: false, effects: { target: 'single', heal: 40 } }, T.adm);
    await call(`/admin/content/spells/${heal.j.id}/links`, { kind: 'building', refId: T.b, mode: 'active', affects: 'scope' }, T.adm);
    await call(`/admin/content/buildings/${T.b}`, { activations: [{ kind: 'gold', qty: 1, hours: 1 }] }, T.adm, 'PUT');
    await pool.query('UPDATE characters SET gold=10, hp_current=50 WHERE id = ANY($1)', [[T.o, T.g, T.r, T.d]]);
    await put(T.r, T.c.x + 1, T.c.y + 1);
    expect((await call(`/buildings/${T.b}/activate`, { characterId: T.r, element: 0 }, T.rtk)).status).toBe(403);   // pas le propriétaire
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.g, T.c.x - 1, T.c.y]);
    expect((await call(`/buildings/${T.b}/activate`, { characterId: T.g, element: 0 }, T.gtk)).status).toBe(403);   // même guilde : non plus (propriétaire seul)
    expect((await call(`/buildings/${T.b}/state/${T.g}`, undefined, T.gtk)).status).toBe(403);   // fenêtre : propriétaire seul
    const r = await call(`/buildings/${T.b}/activate`, { characterId: T.o, element: 0 }, T.otk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    const hp = Object.fromEntries((await pool.query('SELECT id, hp_current FROM characters WHERE id = ANY($1)', [[T.o, T.g, T.r, T.d]])).rows.map((x: any) => [x.id, x.hp_current]));
    for (const k of ['o', 'g']) expect(hp[T[k]], k).toBe(90);   // alliés du propriétaire (sa guilde) dans la zone
    for (const k of ['r', 'd']) expect(hp[T[k]], k).toBe(50);   // les autres : non (sort lié aux alliés)
  });

  test('portails reliés (réciproque) : on traverse vers une case à côté de l\'autre ; structure : armure magique', async () => {
    const c2 = await spot(s + 97);
    const p1 = (await call('/admin/content/buildings', { name: `Arche A${s}`, kind: 'door', is_type: true }, T.adm)).j.id;
    const a = (await call('/admin/structures/place', { typeId: p1, mapId: 3, x: T.c.x + 2, y: T.c.y + 2 }, T.adm)).j.id, b = (await call('/admin/structures/place', { typeId: p1, mapId: 3, ...c2 }, T.adm)).j.id;
    expect((await call(`/admin/content/buildings/${a}`, { portal_to: b }, T.adm, 'PUT')).status).toBe(200);
    expect((await pool.query('SELECT portal_to FROM buildings WHERE id=$1', [b])).rows[0].portal_to).toBe(a);
    expect((await call(`/admin/content/buildings/${a}`, { portal_to: a }, T.adm, 'PUT')).status).toBe(400);
    await put(T.d, T.c.x + 3, T.c.y + 2);
    const r = await call(`/buildings/${a}/cross`, { characterId: T.d }, T.dtk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    const { rows: [p] } = await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE character_id=$1', [T.d]);
    expect(Math.max(Math.abs(p.x - c2.x), Math.abs(p.y - c2.y))).toBeGreaterThanOrEqual(1);
    expect(Math.max(Math.abs(p.x - c2.x), Math.abs(p.y - c2.y))).toBeLessThanOrEqual(3);   // case libre la plus proche (le rayon s'élargit si les voisines sont prises)
    const { loadTarget } = await import('../../src/game/combatlib'); const { rows: [bp] } = await pool.query('SELECT * FROM positions WHERE building_id=$1', [T.b]);
    expect((await loadTarget(pool, bp))!.magicArmor).toBe(6);
  });
});
