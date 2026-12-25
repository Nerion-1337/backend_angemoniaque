import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });   // sorts offensifs : jamais esquivés ici
// Migration 56 : rappeler une invocation la met en réserve (vie, énergie, sorts gardés ; régénérée au tick) ; elle revient à côté du
// héros. Admin : invocations d'un joueur (caractéristiques, sorts individuels, équipement du type). Règle « map_players ».
describe.skipIf(!process.env.DATABASE_URL)('Invocations en réserve, admin des invocations, joueurs sur la carte', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const row = async (id: number) => (await pool.query('SELECT s.*, p.coord_x x, p.coord_y y FROM summons s LEFT JOIN positions p ON p.summon_id=s.id WHERE s.id=$1', [id])).rows[0];
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`rv${s}@x.fr`); T.c = (await call('/characters', { pseudo: `rv${s}`, race: 'human' }, T.tk)).j.id;
    await call(`/admin/players/${T.c}/teleport`, { map: 3, x: 50 + (s % 90), y: 60 + (s % 70) }, T.adm);
    await pool.query('UPDATE characters SET energy_current=100, energy_max=100, summon_cap=1 WHERE id=$1', [T.c]);
    T.type = (await call('/admin/content/monsters', { name: `Loup${s}`, hp_max: 60, energy_max: 40, recovery: 5, locomotion: ['land'] }, T.adm)).j.id;
    const { rows: [it] } = await pool.query("SELECT id, name FROM items WHERE slot='weapon' AND NOT COALESCE(two_handed,false) ORDER BY id LIMIT 1"); T.item = it;
    await pool.query("INSERT INTO monster_equips(monster_id,item_id,slot) VALUES ($1,$2,'weapon_main')", [T.type, it.id]);   // équipement du type
    const sp = await call('/admin/content/spells', { name: `Meute${s}`, energyCost: 0, shop: false, effects: { summon: { kind: 'monster', refId: T.type } } }, T.adm);
    T.spell = sp.j.id; await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: T.spell }, T.adm);
    T.bite = (await call('/admin/content/spells', { name: `Morsure${s}`, energyCost: 3, shop: false, effects: { target: 'self', heal: 1 } }, T.adm)).j.id;
    expect((await call('/spells/cast', { characterId: T.c, spellId: T.spell }, T.tk)).status).toBe(200);
    T.sm = (await pool.query('SELECT id FROM summons WHERE owner_id=$1', [T.c])).rows[0].id;
  });

  test('rappel : hors de la carte, état gardé, régénération au tick, retour à côté du héros ; toujours dans la limite', async () => {
    await pool.query('UPDATE summons SET hp_current=20, energy_current=10 WHERE id=$1', [T.sm]);
    await call('/summons/control', { characterId: T.c, summonId: T.sm }, T.tk);
    expect((await call(`/summons/${T.sm}/recall`, { characterId: T.c }, T.tk)).status).toBe(200);
    const r = await row(T.sm); expect(r.recalled_at).toBeTruthy(); expect(r.x).toBeNull();
    expect((await pool.query('SELECT controlled_summon_id FROM characters WHERE id=$1', [T.c])).rows[0].controlled_summon_id).toBeNull();
    expect((await call('/summons/control', { characterId: T.c, summonId: T.sm }, T.tk)).status).toBe(409);   // en réserve : pas contrôlable
    const list = (await call(`/summons/${T.c}`, undefined, T.tk)).j; expect(list.find((x: any) => x.id === T.sm).reserve).toBe(true);
    expect((await pool.query('SELECT count(*)::int n FROM summons WHERE owner_id=$1', [T.c])).rows[0].n).toBe(1);   // la réserve compte dans la limite (relancer la ramène : buildFromScroll.test)
    await pool.query('UPDATE summons SET hp_current=LEAST(hp_max,hp_current+recovery*2), energy_current=LEAST(energy_max,energy_current+recovery*2) WHERE id=$1', [T.sm]);   // 2 ticks
    expect((await call(`/summons/${T.sm}/return`, { characterId: T.c }, T.tk)).status).toBe(200);
    const b = await row(T.sm); expect(b.recalled_at).toBeNull(); expect(b.hp_current).toBe(30); expect(b.energy_current).toBe(20);
    const { rows: [h] } = await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE character_id=$1', [T.c]);
    expect(Math.max(Math.abs(b.x - h.x), Math.abs(b.y - h.y))).toBeLessThanOrEqual(1);
    expect((await call(`/summons/${T.sm}/return`, { characterId: T.c }, T.tk)).status).toBe(409);   // déjà là
  });

  test('admin : invocations du joueur, caractéristiques, sorts individuels (lançables quand contrôlée), équipement du type', async () => {
    const p = (await call(`/admin/players/${T.c}`, undefined, T.adm)).j; const x = p.summons.find((v: any) => v.id === T.sm);
    expect(x).toMatchObject({ type_name: `Loup${s}`, reserve: false }); expect(x.equips.map((e: any) => e.name)).toContain(T.item.name);
    expect((await call(`/admin/players/${T.c}/summons/${T.sm}`, { strength: 12, hp_max: 90, hp_current: 90 }, T.adm, 'PUT')).status).toBe(200);
    expect(await row(T.sm)).toMatchObject({ strength: 12, hp_max: 90, hp_current: 90 });
    expect((await call(`/admin/players/${T.c}/summons/${T.sm}`, { strength: -1 }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/players/${T.c}/summons/${T.sm}/spells`, { spellId: T.bite, mode: 'active' }, T.adm)).status).toBe(200);
    expect((await call(`/admin/players/${T.c}`, undefined, T.adm)).j.summons.find((v: any) => v.id === T.sm).spells.map((v: any) => v.spell_id)).toContain(T.bite);
    await call('/summons/control', { characterId: T.c, summonId: T.sm }, T.tk);
    expect((await call(`/spells/${T.c}`, undefined, T.tk)).j.spells.map((v: any) => v.id)).toContain(T.bite);
    await call('/summons/control', { characterId: T.c, summonId: null }, T.tk);
    expect((await call(`/spells/${T.c}`, undefined, T.tk)).j.spells.map((v: any) => v.id)).not.toContain(T.bite);
    expect((await call(`/admin/players/${T.c}/summons/${T.sm}/spells/${T.bite}`, undefined, T.adm, 'DELETE')).status).toBe(200);
    expect((await call(`/admin/players/999999/summons/${T.sm}`, { strength: 1 }, T.adm, 'PUT')).status).toBe(404);   // pas son invocation
  });

  test('règle map_players : seules les races choisies voient les autres joueurs', async () => {
    const rules = (await call('/admin/content/rules', undefined, T.adm)).j; expect(Array.isArray(rules.map_players)).toBe(true);
    expect(rules.races.map((r: any) => r.key)).toContain('human');
    const save = (mp: string[]) => call('/admin/content/rules', { death_loss_pct: rules.death_loss_pct, gate_bonus: rules.gate_bonus, map_players: mp }, T.adm, 'PUT');
    expect((await save(['demon'])).status).toBe(200);
    expect((await call(`/characters/${T.c}`, undefined, T.tk)).j.map_players).toBe(false);
    expect((await call(`/map/3/players?characterId=${T.c}`, undefined, T.tk)).status).toBe(403);
    expect((await save(['human', 'demon'])).status).toBe(200);
    expect((await call(`/characters/${T.c}`, undefined, T.tk)).j.map_players).toBe(true);
    const o = await login(`rw${s}@x.fr`), oc = (await call('/characters', { pseudo: `rw${s}`, race: 'human' }, o)).j.id;
    await call(`/admin/players/${oc}/teleport`, { map: 3, x: 20, y: 20 }, T.adm);
    const pl = await call(`/map/3/players?characterId=${T.c}`, undefined, T.tk); expect(pl.status).toBe(200);
    expect(pl.j.find((v: any) => v.pseudo === `rw${s}`)).toMatchObject({ race: 'human' }); expect(pl.j.find((v: any) => v.pseudo === `rv${s}`)).toBeUndefined();
    expect((await call(`/map/3/players?characterId=${oc}`, undefined, T.tk)).status).toBe(404);   // personnage d'autrui
    await save([]);
    expect((await call(`/summons/${T.sm}/dismiss`, { characterId: T.c }, T.tk)).status).toBe(404);   // plus de « libérer »
  });
});
