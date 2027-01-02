import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 80 : expérience des invocations (par heure, coups, sorts), amélioration avec leur XP, gardée ou non à la mort.
describe.skipIf(!process.env.DATABASE_URL)('XP des invocations', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const sm = async () => (await pool.query('SELECT * FROM summons WHERE owner_id=$1 AND monster_id=$2', [T.c, T.type])).rows[0];
  const summon = async () => { const r = await call('/spells/cast', { characterId: T.c, spellId: T.spell }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200); return sm(); };
  const kill = async (id: number) => { const lib = await import('../../src/game/combatlib'); const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE summon_id=$1', [id]);
    await lib.applyDamage(pool, (await lib.loadTarget(pool, p))!, 9999, T.b); };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; (await import('../../src/game/rules')).rng.roll = () => 0;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`xa${s}@x.fr`); T.c = (await call('/characters', { pseudo: `xa${s}`, race: 'human' }, T.tk)).j.id;
    T.btk = await login(`xb${s}@x.fr`); T.b = (await call('/characters', { pseudo: `xb${s}`, race: 'demon' }, T.btk)).j.id;
    for (let i = 0; i < 300 && !T.at; i++) { const x = 20 + ((s + i * 37) % 100), y = 20 + ((s * 3 + i * 19) % 100);
      if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 4, x + 4, y - 4, y + 4])).rowCount) T.at = { x, y }; }
    await call(`/admin/players/${T.c}/teleport`, { map: 3, x: T.at.x, y: T.at.y }, T.adm);
    await pool.query('UPDATE characters SET energy_current=100, energy_max=100, hp_max=500, hp_current=500, summon_cap=10 WHERE id = ANY($1)', [[T.c, T.b]]);
    T.type = (await call('/admin/content/monsters', { name: `Loupiot${s}`, hp_max: 50, energy_max: 50, strength: 4, agility: 10, locomotion: ['land'], xp_enabled: true, xp_per_h: 10, xp_unarmed: 3 }, T.adm)).j.id;
    T.spell = (await call('/admin/content/spells', { name: `Appel Loupiot${s}`, energyCost: 0, effects: { summon: { kind: 'monster', refId: T.type } } }, T.adm)).j.id;
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: T.spell }, T.adm);
  });
  afterAll(async () => { await pool.query('DELETE FROM character_spells WHERE character_id = ANY($1)', [[T.c]]); await call(`/admin/content/spells/${T.spell}`, undefined, T.adm, 'DELETE'); });

  test('réglages du type', async () => {
    expect((await call(`/admin/content/monsters/${T.type}`, undefined, T.adm)).j).toMatchObject({ xp_enabled: true, xp_per_h: 10, xp_unarmed: 3, xp_keep: false });
  });
  test('coup à mains nues de l\'invocation contrôlée : XP pour elle, pas pour le personnage ; XP par heure', async () => {
    const m = await summon(); const { rows: [p] } = await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE summon_id=$1', [m.id]);
    const free = (await pool.query('SELECT v.x, v.y FROM (VALUES ($1::int+1,$2::int),($1-1,$2),($1,$2+1),($1,$2-1)) v(x,y) WHERE NOT EXISTS (SELECT 1 FROM positions q WHERE q.map_id=3 AND q.coord_x=v.x AND q.coord_y=v.y) LIMIT 1', [p.x, p.y])).rows[0];   // le héros n'est pas forcément sur T.at
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.b, free.x, free.y]);
    expect((await call('/summons/control', { characterId: T.c, summonId: m.id }, T.tk)).status).toBe(200);
    const cxp = (await pool.query('SELECT xp FROM characters WHERE id=$1', [T.c])).rows[0].xp;
    const r = await call('/combat/attack', { characterId: T.c, targetCharacterId: T.b }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect(r.j.xp).toBeGreaterThanOrEqual(3); expect(Number((await sm()).xp)).toBe(r.j.xp);
    expect((await pool.query('SELECT xp FROM characters WHERE id=$1', [T.c])).rows[0].xp).toBe(cxp);
    await call('/summons/control', { characterId: T.c, summonId: null }, T.tk);
    const before = Number((await sm()).xp); expect((await call('/admin/tick', {}, T.adm)).status).toBe(200);
    expect(Number((await sm()).xp)).toBe(before + 10);
  });
  test('amélioration avec l\'XP de l\'invocation ; à sa mort elle repart de 0 (par défaut)', async () => {
    const m = await sm(); await pool.query('UPDATE summons SET xp=1000 WHERE id=$1', [m.id]);
    const u = await call(`/summons/${m.id}/upgrades/${T.c}`, undefined, T.tk); expect(u.status).toBe(200);
    const st = u.j.stats.find((x: any) => x.stat === 'strength'); expect(st).toMatchObject({ value: 4, count: 0 });
    expect((await call(`/summons/${m.id}/upgrade/strength`, { characterId: T.c }, T.tk)).status).toBe(200);
    const after = await sm(); expect(after).toMatchObject({ strength: 5, damage: m.damage + 1, upgrades: { strength: 1 } }); expect(Number(after.xp)).toBe(1000 - st.nextCost);
    await pool.query('UPDATE summons SET xp=0 WHERE id=$1', [m.id]);
    expect((await call(`/summons/${m.id}/upgrade/agility`, { characterId: T.c }, T.tk)).status).toBe(409);
    expect((await call(`/summons/${m.id}/upgrades/${T.b}`, undefined, T.btk)).status).toBe(404);
    await kill(m.id); const again = await summon(); expect(again).toMatchObject({ strength: 4 }); expect(Number(again.xp)).toBe(0);
  });
  test('gardée à la mort : la prochaine invocation reprend XP et améliorations', async () => {
    await call(`/admin/content/monsters/${T.type}`, { xp_keep: true }, T.adm, 'PUT');
    const m = await sm(); await pool.query('UPDATE summons SET xp=500 WHERE id=$1', [m.id]);
    expect((await call(`/summons/${m.id}/upgrade/hp_max`, { characterId: T.c }, T.tk)).status).toBe(200);
    const xp = Number((await sm()).xp); await kill(m.id);
    expect((await pool.query('SELECT xp FROM summon_progress WHERE owner_id=$1 AND monster_id=$2', [T.c, T.type])).rows[0].xp).toBe(String(xp));
    const again = await summon(); expect(again).toMatchObject({ hp_max: 51, hp_current: 51, upgrades: { hp_max: 1 } }); expect(Number(again.xp)).toBe(xp);
    expect((await pool.query('SELECT 1 FROM summon_progress WHERE owner_id=$1', [T.c])).rowCount).toBe(0);
  });
  test('type sans expérience : pas d\'amélioration', async () => {
    await call(`/admin/content/monsters/${T.type}`, { xp_enabled: false }, T.adm, 'PUT');
    expect((await call(`/summons/${(await sm()).id}/upgrades/${T.c}`, undefined, T.tk)).status).toBe(409);
  });
});
