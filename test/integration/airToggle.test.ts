import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
import { summonAndRide } from './_ride';
// Migration 78 : une créature qui combine le vol avec un autre déplacement décolle / se pose ; en vol, pas de corps à corps ;
// les modes d'attaque du type valent pour le cavalier, pas pour la créature elle-même.
describe.skipIf(!process.env.DATABASE_URL)('Vol / sol des créatures', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const air = async (col: string, id: number) => (await pool.query(`SELECT air FROM positions WHERE ${col}=$1`, [id])).rows[0].air;
  const NEAR = [[3, 2], [2, 3], [2, 2], [4, 2]];
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; (await import('../../src/game/rules')).rng.roll = () => 0;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`av${s}@x.fr`); T.c = (await call('/characters', { pseudo: `av${s}`, race: 'human' }, T.tk)).j.id;
    T.btk = await login(`aw${s}@x.fr`); T.b = (await call('/characters', { pseudo: `aw${s}`, race: 'demon' }, T.btk)).j.id;
    const { terrain } = await import('../../src/game/terrain');   // cases du héros, de B et voisines de B toutes sèches
    const land = (x: number, y: number) => !['shallow', 'deep', 'volcano'].includes(terrain(x, y, 3).kind), dry = (x: number, y: number) => land(x, y) && land(x + 3, y + 3) && NEAR.every(([dx, dy]) => land(x + dx, y + dy));
    for (let i = 0; i < 300 && !T.at; i++) { const x = 20 + ((s + i * 29) % 100), y = 20 + ((s * 5 + i * 13) % 100); if (!dry(x, y)) continue;
      if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 4, x + 4, y - 4, y + 4])).rowCount) T.at = { x, y }; }
    await call(`/admin/players/${T.c}/teleport`, { map: 3, x: T.at.x, y: T.at.y }, T.adm);
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.b, T.at.x + 3, T.at.y + 3]);
    await pool.query('UPDATE characters SET energy_current=100, energy_max=100, summon_cap=10 WHERE id = ANY($1)', [[T.c, T.b]]);
  });
  test('monture sol + air : décoller / se poser, coût du type payé par la monture, couche du cavalier', async () => {
    const { summon } = await summonAndRide(call, T.adm, T.c, T.tk, { name: `Griffon${s}`, locomotion: ['land', 'air'], air_toggle_cost: 3, energy_max: 50 });
    expect(await air('character_id', T.c)).toBe(true);   // défaut : en vol
    const r = await call(`/summons/${summon.id}/air`, { characterId: T.c, air: false }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect(await air('character_id', T.c)).toBe(false);
    expect((await pool.query('SELECT energy_current FROM summons WHERE id=$1', [summon.id])).rows[0].energy_current).toBe(summon.energy_current - 3);
    await pool.query('UPDATE summons SET energy_current=2 WHERE id=$1', [summon.id]);
    expect((await call(`/summons/${summon.id}/air`, { characterId: T.c, air: true }, T.tk)).status).toBe(409);   // énergie insuffisante
    await pool.query('UPDATE summons SET energy_current=50 WHERE id=$1', [summon.id]);
    expect((await call(`/summons/${summon.id}/air`, { characterId: T.c, air: true }, T.tk)).status).toBe(200);
    expect(await air('character_id', T.c)).toBe(true);
    const seen = async () => { const { rows: [p] } = await pool.query('SELECT map_id, coord_x x, coord_y y FROM positions WHERE summon_id=$1', [summon.id]);   // carte : couche réelle
      return (await call(`/map/${p.map_id}/area?x=${p.x}&y=${p.y}&r=1`, undefined, T.tk)).j.find((e: any) => e.summon_id === summon.id); };
    const me = async () => (await call(`/map/3/area?x=${T.at.x}&y=${T.at.y}&r=2`, undefined, T.tk)).j.find((e: any) => e.char_id === T.c);
    expect(await me()).toMatchObject({ flying: true, mount_flying: true });
    await call('/summons/dismount', { characterId: T.c }, T.tk);
    expect((await seen()).flying).toBe(true);   // descendu : la créature reste en vol à l'écran
    expect((await call(`/summons/${summon.id}/air`, { characterId: T.c, air: false }, T.tk)).status).toBe(200);
    expect((await seen()).flying).toBe(false);
  });
  test('type seulement terrestre (ou seulement volant) : pas de changement d\'état', async () => {
    const { summon } = await summonAndRide(call, T.adm, T.c, T.tk, { name: `Mulet${s}`, locomotion: ['land'] }, false);
    expect((await call(`/summons/${summon.id}/air`, { characterId: T.c, air: true }, T.tk)).status).toBe(409);
  });
  test('monstre posé sol + air : en vol par défaut, posé en admin ; en vol il ne reçoit pas de corps à corps, au sol oui ; ses modes de type ne le protègent pas', async () => {
    const ty = (await call('/admin/content/monsters', { name: `Harpie${s}`, hp_max: 500, hp_current: 500, locomotion: ['land', 'air'], attack_modes: { melee: false, ranged: true, spell: true } }, T.adm)).j.id;
    // case libre voisine de B (T.at + 3,3), sèche par construction : une monture des tests précédents peut occuper l'une d'elles
    const taken = (await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $1+4 AND coord_y BETWEEN $2 AND $2+4', [T.at.x, T.at.y])).rows;
    const c = NEAR.map(([dx, dy]) => ({ x: T.at.x + dx, y: T.at.y + dy })).find(q => !taken.some((o: any) => o.x === q.x && o.y === q.y))!;
    const pl = await call('/admin/bestiary/place', { monsterId: ty, mapId: 3, ...c }, T.adm); expect(pl.status, JSON.stringify(pl.j)).toBe(200); const m = pl.j.id;
    expect(await air('monsters_id', m)).toBe(true);
    const hit = () => call('/combat/attack', { characterId: T.b, targetMonsterId: m }, T.btk);
    const r1 = await hit(); expect(r1.status).toBe(403); expect(r1.j.error).toMatch(/En vol/);
    const home = { enabled: false, homeX: c.x, homeY: c.y, aggro: null, combat: null, flee: null, fleeHp: null };
    expect((await call(`/admin/bestiary/ai/${m}`, { ...home, airborne: false }, T.adm, 'PUT')).status).toBe(200);
    expect(await air('monsters_id', m)).toBe(false);
    expect((await hit()).status).toBe(200);   // au sol : corps à corps permis, même si son type interdit le corps à corps (règle du cavalier)
  });
});
