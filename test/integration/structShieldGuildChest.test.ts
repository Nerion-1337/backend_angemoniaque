import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });   // sorts offensifs : jamais esquivés ici
// 2026-12-04 (suite) : boucliers visibles par le joueur ; bouclier d'une structure (sort d'un joueur, sort en continu de la
// structure) ; coffre de la capitale de guilde distinct de celui de race ; annonces du marché réservées à la guilde.
describe.skipIf(!process.env.DATABASE_URL)('Boucliers de structure, coffre de guilde, marché de guilde', () => {
  let app: any, pool: any; const s = (Date.now() + 4242) % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null), r };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const spot = async (seed: number, r = 4) => { for (let i = 0; i < 300; i++) { const x = 15 + ((seed + i * 31) % 115), y = 15 + ((seed * 3 + i * 17) % 115);
    if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - r, x + r, y - r, y + r])).rowCount) return { x, y }; } throw new Error('pas de place'); };
  const put = (id: number, x: number, y: number) => pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [id, x, y]);
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`sg${s}@x.fr`); T.c = (await call('/characters', { pseudo: `sg${s}`, race: 'human' }, T.tk)).j.id;
    T.at = await spot(s); await put(T.c, T.at.x, T.at.y);
    await pool.query('UPDATE characters SET energy_current=300, energy_max=300, hp_current=200, hp_max=200, summon_cap=1 WHERE id=$1', [T.c]);
  });

  const shieldOf = async (kind: string, id: number) => (await pool.query('SELECT energy, energy_max, regen_per_h, until FROM shields WHERE target_kind=$1 AND target_id=$2', [kind, id])).rows;
  const tower = async (owner: number | null, x: number, y: number) => {
    const ty = (await call('/admin/content/buildings', { name: `Tour${s}${x}`, kind: 'tower', is_type: true, structure: 100 }, T.adm)).j.id;
    const b = (await call('/admin/structures/place', { typeId: ty, mapId: 3, x, y }, T.adm)).j.id;
    if (owner) expect((await call(`/admin/content/buildings/${b}`, { owner_id: owner }, T.adm, 'PUT')).status).toBe(200);
    return b;
  };

  test('le joueur voit son bouclier : énergie, régénération, temps restant', async () => {
    const sh = (await call('/admin/content/spells', { name: `Voile${s}`, energyCost: 0, effects: { target: 'single', range: 0, shield: { max: 40, regen: 4 }, durationH: 3 } }, T.adm)).j.id;
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: sh }, T.adm);
    expect((await call('/spells/cast', { characterId: T.c, spellId: sh }, T.tk)).status).toBe(200);
    const me = (await call(`/characters/${T.c}`, undefined, T.tk)).j;
    expect(me.shields).toHaveLength(1); expect(me.shields[0]).toMatchObject({ name: `Voile${s}`, energy: 40, energy_max: 40, regen_per_h: 4 });
    expect(me.shields[0].left_s).toBeGreaterThan(3 * 3600 - 120);
  });

  test('bouclier d\'un joueur sur SA structure ; jamais sur celle d\'un autre en « alliés »', async () => {
    const sh = (await call('/admin/content/spells', { name: `Rempart${s}`, energyCost: 0, effects: { target: 'single', range: 2, affects: 'allies', shield: { max: 30, regen: 0 }, durationH: 1 } }, T.adm)).j.id;
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: sh }, T.adm);
    const mine = await tower(T.c, T.at.x + 1, T.at.y);
    const r = await call('/spells/cast', { characterId: T.c, spellId: sh, x: T.at.x + 1, y: T.at.y }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await shieldOf('building', mine))[0]).toMatchObject({ energy: 30, energy_max: 30 });
    // sa fenêtre (propriétaire) : état, régénération, durée du bouclier
    const stt = (await call(`/buildings/${mine}/state/${T.c}`, undefined, T.tk)).j; expect(stt.shields?.[0], JSON.stringify(stt).slice(0, 200)).toMatchObject({ name: `Rempart${s}`, energy: 30, energy_max: 30, regen_per_h: 0 }); expect(stt.shields[0].left_s).toBeGreaterThan(3000);
    // la structure encaisse par son bouclier d'abord
    const { applyDamage, loadTarget } = await import('../../src/game/combatlib');
    const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE building_id=$1', [mine]);
    await applyDamage(pool, (await loadTarget(pool, p))!, 20, T.c);
    expect(Number((await pool.query('SELECT COALESCE(structure_current, structure) hp FROM buildings WHERE id=$1', [mine])).rows[0].hp)).toBe(100);
    expect((await shieldOf('building', mine))[0].energy).toBe(10);
    const xtk = await login(`sx${s}@x.fr`), X = (await call('/characters', { pseudo: `sx${s}`, race: 'demon' }, xtk)).j.id;
    const other = await tower(X, T.at.x - 1, T.at.y);
    expect((await call('/spells/cast', { characterId: T.c, spellId: sh, x: T.at.x - 1, y: T.at.y }, T.tk)).status).toBe(409);   // aucune cible valable
    expect(await shieldOf('building', other)).toHaveLength(0);
  });

  test('sort EN CONTINU d\'une structure avec un bouclier : posé sur elle au tick, pas rechargé ensuite', async () => {
    const at = await spot(s + 91, 3), b = await tower(null, at.x, at.y);
    const sh = (await call('/admin/content/spells', { name: `Égide de pierre${s}`, energyCost: 0, effects: { target: 'single', range: 0, shield: { max: 25, regen: 5 } } }, T.adm)).j.id;
    expect((await call(`/admin/content/spells/${sh}/links`, { kind: 'building', refId: b, mode: 'passive', affects: 'scope' }, T.adm)).status).toBe(200);
    const { hourlyZoneSpells } = await import('../../src/game/structZone');
    await hourlyZoneSpells(pool); expect((await shieldOf('building', b))[0]).toMatchObject({ energy: 25, regen_per_h: 5, until: null });
    await pool.query("UPDATE shields SET energy=3 WHERE target_kind='building' AND target_id=$1", [b]);
    await hourlyZoneSpells(pool); expect((await shieldOf('building', b))[0].energy).toBe(3);   // la régénération le recharge, pas le sort
  });

  test('coffre de guilde distinct du coffre de race ; annonce réservée à la guilde', async () => {
    const g = await call('/guilds', { characterId: T.c, name: `Clan${s}`.slice(0, 30) }, T.tk); expect(g.status, JSON.stringify(g.j)).toBe(200);
    const ty = (await call('/admin/content/buildings', { name: `Fort${s}`, kind: 'capital', is_type: true, data: { guildCapital: true } }, T.adm)).j.id;
    const at = await spot(s + 333, 3), b = (await call('/admin/structures/place', { typeId: ty, mapId: 3, ...at }, T.adm)).j.id;
    expect((await call(`/admin/content/buildings/${b}`, { owner_id: T.c }, T.adm, 'PUT')).status).toBe(200);
    await put(T.c, at.x + 1, at.y);
    await pool.query("UPDATE characters SET gold=100, chest_gold=7, guild_chest_gold=0 WHERE id=$1", [T.c]);
    const { rows: [it] } = await pool.query('SELECT id FROM items ORDER BY id LIMIT 1');
    await pool.query('INSERT INTO character_items(character_id,item_id,in_chest,chest_kind) VALUES ($1,$2,true,\'race\'),($1,$2,false,\'race\')', [T.c, it.id]);
    expect((await call(`/chest/${T.c}?place=race`, undefined, T.tk)).status).toBe(409);   // pas à la capitale de race
    let c = (await call(`/chest/${T.c}?place=guild`, undefined, T.tk)).j; expect(c).toMatchObject({ place: 'guild', gold: 0, items: [] });   // le coffre de race (7 or, 1 objet) n'y est pas
    expect((await call('/chest/gold', { characterId: T.c, amount: 20, place: 'guild' }, T.tk)).status).toBe(200);
    expect((await call('/chest/move', { characterId: T.c, itemId: it.id, to: 'chest', place: 'guild' }, T.tk)).status).toBe(200);
    c = (await call(`/chest/${T.c}?place=guild`, undefined, T.tk)).j; expect(c.gold).toBe(20); expect(c.items).toHaveLength(1);
    const { rows: [w] } = await pool.query("SELECT chest_gold, guild_chest_gold, (SELECT count(*)::int FROM character_items WHERE character_id=$1 AND in_chest AND chest_kind='race') nr FROM characters WHERE id=$1", [T.c]);
    expect([Number(w.chest_gold), Number(w.guild_chest_gold), w.nr]).toEqual([7, 20, 1]);
    // marché : une annonce réservée à la guilde ; un autre Humain hors guilde ne la voit pas à sa capitale de race
    await pool.query('INSERT INTO character_items(character_id,item_id) VALUES ($1,$2)', [T.c, it.id]);
    expect((await call('/market/list', { characterId: T.c, kind: 'item', refId: it.id, price: 50, place: 'guild', guildOnly: true }, T.tk)).status).toBe(200);
    const { rows: [l] } = await pool.query('SELECT id, guild_id FROM market_listings WHERE seller_id=$1 ORDER BY id DESC LIMIT 1', [T.c]); expect(l.guild_id).toBe(g.j.id);
    expect((await call(`/market/${T.c}?place=guild`, undefined, T.tk)).j.some((x: any) => x.id === l.id)).toBe(true);
    const htk = await login(`sh${s}@x.fr`), H = (await call('/characters', { pseudo: `sh${s}`, race: 'human' }, htk)).j.id;
    const { rows: [cap] } = await pool.query("SELECT p.map_id, p.coord_x, p.coord_y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.kind='capital' AND b.data->>'race'='human' AND NOT b.is_type LIMIT 1");
    let free: any = null;   // case libre à 2 cases au plus de la capitale (la base est partagée par les autres tests)
    if (cap) for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1], [0, 2], [2, 0], [0, -2], [-2, 0], [2, 2], [-2, -2]])
      if (!free && !(await pool.query('SELECT 1 FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3', [cap.map_id, cap.coord_x + dx, cap.coord_y + dy])).rowCount) free = { x: cap.coord_x + dx, y: cap.coord_y + dy };
    if (cap && free) { await pool.query('UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE character_id=$1', [H, cap.map_id, free.x, free.y]);
      const m = await call(`/market/${H}`, undefined, htk); expect(m.status, JSON.stringify(m.j)).toBe(200); expect(m.j.some((x: any) => x.id === l.id)).toBe(false);
      expect((await call(`/market/${l.id}/buy`, { characterId: H }, htk)).status).toBe(404); }
  });
});
