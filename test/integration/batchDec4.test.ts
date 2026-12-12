import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });   // sorts offensifs : jamais esquivés ici
// 2026-12-04 : « +1 h » fait passer le temps (bonus temporaires échus → invocation / pacte en trop retirés) ; boucliers ; pas de pas
// sur la case visée quand on est déjà à portée ; avatars (image, défaut de la race, dessiné) ; capitale de guilde (propriété et
// coffre au Chef quand le propriétaire quitte la guilde ou en est exclu).
describe.skipIf(!process.env.DATABASE_URL)('Temps simulé, plafonds, boucliers, avatars, capitale de guilde', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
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
    T.tk = await login(`b4${s}@x.fr`); T.c = (await call('/characters', { pseudo: `b4${s}`, race: 'human' }, T.tk)).j.id;
    T.at = await spot(s); await put(T.c, T.at.x, T.at.y);
    await pool.query('UPDATE characters SET energy_current=300, energy_max=300, hp_current=200, hp_max=200, summon_cap=1 WHERE id=$1', [T.c]);
  });

  test('« +1 h » : bonus « invocations max » de 2 h échu → la dernière invocation disparaît', async () => {
    const mon = (await call('/admin/content/monsters', { name: `Chouette${s}`, hp_max: 20, locomotion: ['land'] }, T.adm)).j.id;
    const cap = (await call('/admin/content/spells', { name: `Appel élargi${s}`, energyCost: 0, effects: { target: 'single', range: 0, stats: [{ stat: 'summon_cap', value: 1 }], durationH: 2 } }, T.adm)).j.id;
    const sum = (await call('/admin/content/spells', { name: `Appel chouette${s}`, energyCost: 0, effects: { target: 'single', range: 1, summon: { kind: 'monster', refId: mon } } }, T.adm)).j.id;
    for (const id of [cap, sum]) await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: id }, T.adm);
    expect((await call('/spells/cast', { characterId: T.c, spellId: cap }, T.tk)).status).toBe(200);
    for (let i = 0; i < 2; i++) expect((await call('/spells/cast', { characterId: T.c, spellId: sum }, T.tk)).status).toBe(200);
    const ids = (await pool.query('SELECT id FROM summons WHERE owner_id=$1 ORDER BY id', [T.c])).rows.map((r: any) => r.id); expect(ids).toHaveLength(2);
    // « +1 h » ×3 pour CE personnage (la route admin décale tout le monde : elle gênerait les autres fichiers de test en parallèle)
    const { shiftTimeFor } = await import('../../src/game/timeShift'); const { expireBuffs } = await import('../../src/game/faithPact');
    for (let i = 0; i < 3; i++) { await shiftTimeFor(pool, T.c, 1); await expireBuffs(pool, 'expires_at<=now() AND character_id=$1', [T.c]); }
    expect((await pool.query('SELECT summon_cap FROM characters WHERE id=$1', [T.c])).rows[0].summon_cap).toBe(1);
    expect((await pool.query('SELECT id FROM summons WHERE owner_id=$1', [T.c])).rows.map((r: any) => r.id)).toEqual([ids[0]]);   // la dernière a disparu
  });

  test('bouclier : encaisse à la place de la cible (50 sur 60, 10 sur les PV), visible ; disparu à la fin de la durée', async () => {
    const sh = (await call('/admin/content/spells', { name: `Égide${s}`, energyCost: 0, effects: { target: 'single', range: 0, shield: { max: 50, regen: 0 }, durationH: 2 } }, T.adm)).j.id;
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: sh }, T.adm);
    expect((await call('/spells/cast', { characterId: T.c, spellId: sh }, T.tk)).status).toBe(200);
    const area = (await call(`/map/3/area?x=${T.at.x}&y=${T.at.y}&r=1`, undefined, T.tk)).j.find((e: any) => e.char_id === T.c);
    expect(area).toMatchObject({ shield: 'Intact', shield_pct: 100 });
    const { loadTarget, applyDamage } = await import('../../src/game/combatlib'); const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE character_id=$1', [T.c]);
    const hp0 = (await pool.query('SELECT hp_current FROM characters WHERE id=$1', [T.c])).rows[0].hp_current;
    await applyDamage(pool, (await loadTarget(pool, p))!, 60, 0);
    expect((await pool.query('SELECT hp_current FROM characters WHERE id=$1', [T.c])).rows[0].hp_current).toBe(hp0 - 10);
    expect((await pool.query("SELECT energy FROM shields WHERE target_kind='character' AND target_id=$1", [T.c])).rows[0].energy).toBe(0);
    await call('/spells/cast', { characterId: T.c, spellId: sh }, T.tk);   // relancé : renouvelé (une seule ligne)
    expect((await pool.query("SELECT count(*)::int n, max(energy) e FROM shields WHERE target_kind='character' AND target_id=$1", [T.c])).rows[0]).toEqual({ n: 1, e: 50 });
    const { shiftTimeFor } = await import('../../src/game/timeShift'); const { shieldTick } = await import('../../src/game/shields');
    for (let i = 0; i < 3; i++) { await shiftTimeFor(pool, T.c, 1); await shieldTick(pool); }
    expect((await pool.query("SELECT count(*)::int n FROM shields WHERE target_kind='character' AND target_id=$1", [T.c])).rows[0].n).toBe(0);
  });

  test('construire à côté : le personnage ne marche pas sur la case de la structure', async () => {
    const { rows: [sc] } = await pool.query("SELECT id FROM items WHERE slot='scroll' AND data->>'kind'='wall' LIMIT 1"); if (!sc) return;
    await call(`/admin/players/${T.c}/items`, { itemId: sc.id }, T.adm);
    const { terrain } = await import('../../src/game/terrain'); let nb: any = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) if (!nb && !['shallow', 'deep', 'volcano'].includes(terrain(T.at.x + dx, T.at.y + dy, 3).kind) && !(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x=$1 AND coord_y=$2', [T.at.x + dx, T.at.y + dy])).rowCount) nb = { x: T.at.x + dx, y: T.at.y + dy };
    const r = await call('/buildings/place', { characterId: T.c, kind: 'wall', ...nb }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE character_id=$1', [T.c])).rows[0]).toEqual(T.at);
  });

  test('avatars : dessiné de la race sans image ; image par défaut de la race réglée en admin', async () => {
    let r = await call(`/ranking/portrait/b4${s}`); expect(r.status).toBe(200); expect(r.r.headers.get('content-type')).toMatch(/svg/);
    const { rows: [race] } = await pool.query("SELECT id, default_portrait FROM races WHERE key='human'"); T.racePortrait = race.default_portrait;
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    expect((await call(`/admin/content/races/${race.id}`, { name: 'Humains', default_portrait: png }, T.adm, 'PUT')).status).toBe(200);
    r = await call(`/ranking/portrait/b4${s}`); expect(r.r.headers.get('content-type')).toBe('image/png');
    expect((await call(`/admin/content/races/${race.id}`, { name: 'Humains', default_portrait: 'javascript:alert(1)' }, T.adm, 'PUT')).status).toBe(400);
    await call(`/admin/content/races/${race.id}`, { name: 'Humains', default_portrait: T.racePortrait ?? null }, T.adm, 'PUT');
  });

  test('capitale de guilde : membres seulement ; le propriétaire quitte la guilde → au Chef, avec son coffre', async () => {
    const ltk = await login(`gl${s}@x.fr`), L = (await call('/characters', { pseudo: `gl${s}`, race: 'human' }, ltk)).j.id;
    const g = await call('/guilds', { characterId: L, name: `Ordre${s}`.slice(0, 30) }, ltk); expect(g.status, JSON.stringify(g.j)).toBe(200);
    const { rows: [rk] } = await pool.query('SELECT id FROM guild_ranks WHERE guild_id=$1 AND NOT is_leader ORDER BY id LIMIT 1', [g.j.id]);
    await pool.query('UPDATE characters SET guild_id=$2, guild_rank_id=$3 WHERE id=$1', [T.c, g.j.id, rk.id]);
    const ty = (await call('/admin/content/buildings', { name: `Fort${s}`, kind: 'capital', is_type: true, data: { guildCapital: true } }, T.adm)).j.id;
    const at = await spot(s + 77, 3), b = (await call('/admin/structures/place', { typeId: ty, mapId: 3, ...at }, T.adm)).j.id;
    expect((await call(`/admin/content/buildings/${b}`, { owner_id: T.c }, T.adm, 'PUT')).status).toBe(200);
    expect((await pool.query('SELECT data FROM buildings WHERE id=$1', [b])).rows[0].data.guild_id).toBe(g.j.id);
    // un membre (le Chef) a l'interface de capitale à côté ; un étranger non
    await put(L, at.x + 1, at.y); expect((await call(`/chest/${L}`, undefined, ltk)).status).toBe(200);
    expect((await call(`/buildings/${b}/interact`, { characterId: L }, ltk)).status).toBe(200);
    const xtk = await login(`gx${s}@x.fr`), X = (await call('/characters', { pseudo: `gx${s}`, race: 'human' }, xtk)).j.id; await put(X, at.x - 1, at.y);
    expect((await call(`/buildings/${b}/interact`, { characterId: X }, xtk)).status).toBe(403);
    // coffre du propriétaire : 2 objets, 30 or ; il quitte → Chef propriétaire, coffre versé
    const { rows: [it] } = await pool.query('SELECT id FROM items ORDER BY id LIMIT 1');
    // coffre DE GUILDE (migration 68) ; son coffre de race (5 or) n'est pas touché
    await pool.query("INSERT INTO character_items(character_id,item_id,in_chest,chest_kind) VALUES ($1,$2,true,'guild'),($1,$2,true,'guild')", [T.c, it.id]);
    await pool.query("UPDATE characters SET guild_chest_gold=30, guild_chest_resources='{}', chest_gold=5 WHERE id=$1", [T.c]); await pool.query('UPDATE characters SET guild_chest_gold=0, guild_chest_size=10 WHERE id=$1', [L]);
    expect((await call('/guilds/leave', { characterId: T.c }, T.tk)).status).toBe(200);
    expect((await pool.query('SELECT owner_id FROM buildings WHERE id=$1', [b])).rows[0].owner_id).toBe(L);
    expect((await pool.query("SELECT count(*)::int n FROM character_items WHERE character_id=$1 AND in_chest AND chest_kind='guild'", [L])).rows[0].n).toBe(2);
    expect(Number((await pool.query('SELECT guild_chest_gold FROM characters WHERE id=$1', [L])).rows[0].guild_chest_gold)).toBe(30);
    expect((await pool.query("SELECT count(*)::int n FROM character_items WHERE character_id=$1 AND in_chest AND chest_kind='guild'", [T.c])).rows[0]).toMatchObject({ n: 0 });
    expect(Number((await pool.query('SELECT chest_gold FROM characters WHERE id=$1', [T.c])).rows[0].chest_gold)).toBe(5);
  });
});
