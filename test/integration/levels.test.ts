import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 81 : niveaux des objets, sorts, structures et monstres ; le joueur monte de niveau avec son XP.
describe.skipIf(!process.env.DATABASE_URL)('Niveaux', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = { spells: [] };
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const up = (kind: string, id: number) => call('/levels/up', { characterId: T.c, kind, id }, T.tk);
  const xp = (n: number) => pool.query('UPDATE characters SET xp=$2 WHERE id=$1', [T.c, n]);
  const myXp = async () => Number((await pool.query('SELECT xp FROM characters WHERE id=$1', [T.c])).rows[0].xp);
  const level2 = async (kind: string, id: number, xpCost: number) => {
    const r = await call(`/admin/levels/${kind}/${id}`, {}, T.adm); expect(r.status, JSON.stringify(r.j)).toBe(200); expect(r.j.level).toBe(2);
    expect((await call(`/admin/levels/${kind}/${r.j.id}`, { xpCost }, T.adm, 'PUT')).status).toBe(200); return r.j.id;
  };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`nv${s}@x.fr`); T.c = (await call('/characters', { pseudo: `nv${s}`, race: 'human' }, T.tk)).j.id;
    await pool.query('UPDATE characters SET summon_cap=10 WHERE id=$1', [T.c]);
  });
  afterAll(async () => { await pool.query('DELETE FROM character_spells WHERE character_id = ANY($1)', [[T.c]]); for (const id of T.spells) await call(`/admin/content/spells/${id}`, undefined, T.adm, 'DELETE'); });

  test('objet : onglet niveau 2 (copie complète), caché de la liste, monté depuis le sac avec l\'XP du joueur', async () => {
    const it = (await call('/admin/content/items', { name: `Lame${s}`, slot: 'weapon', armor: 1, weapon_damage: 2 }, T.adm)).j; expect(it.id).toBeTruthy();
    const l2 = await level2('item', it.id, 30);
    expect((await call(`/admin/content/items/${l2}`, { armor: 5 }, T.adm, 'PUT')).status).toBe(200);
    const lv = (await call(`/admin/levels/item/${l2}`, undefined, T.adm)).j;
    expect(lv.base).toBe(it.id); expect(lv.levels.map((x: any) => [x.level, x.xp_cost])).toEqual([[1, 0], [2, 30]]);
    expect((await call(`/admin/content/items/${l2}`, undefined, T.adm)).j).toMatchObject({ weapon_damage: 2, armor: 5, level: 2, level_of: it.id });
    expect((await call(`/admin/content/items?q=Lame${s}`, undefined, T.adm)).j.map((x: any) => x.id)).toEqual([it.id]);
    await call(`/admin/players/${T.c}/grant`, { kind: 'item', refId: it.id }, T.adm);
    expect((await call(`/inventory/${T.c}`, undefined, T.tk)).j.items.find((x: any) => x.id === it.id)).toMatchObject({ level: 1, next_level: { level: 2, xp: 30 } });
    await xp(10); expect((await up('item', it.id)).status).toBe(409);
    await xp(100); const r = await up('item', it.id); expect(r.status, JSON.stringify(r.j)).toBe(200); expect(await myXp()).toBe(70);
    const now = (await call(`/inventory/${T.c}`, undefined, T.tk)).j.items.find((x: any) => x.id === l2); expect(now).toMatchObject({ armor: 5, level: 2, next_level: null });
    expect((await up('item', l2)).status).toBe(409);   // niveau maximal
    expect((await call(`/admin/levels/item/${l2}`, undefined, T.adm, 'DELETE')).status).toBe(409);   // détenu
  });
  test('sort appris : monté au niveau suivant', async () => {
    const sp = (await call('/admin/content/spells', { name: `Bénir${s}`, energyCost: 1 }, T.adm)).j.id; T.spells.push(sp);
    const l2 = await level2('spell', sp, 0); T.spells.push(l2);
    await call(`/admin/content/spells/${l2}`, { energyCost: 4 }, T.adm, 'PUT');
    expect((await call(`/admin/content/spells/${l2}`, undefined, T.adm)).j).toMatchObject({ energy_cost: 4, level: 2, level_of: sp, shop: false });
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: sp }, T.adm);
    expect((await call(`/spells/${T.c}`, undefined, T.tk)).j.spells.find((x: any) => x.id === sp)).toMatchObject({ learned: true, next_level: { level: 2, xp: 0 } });
    expect((await up('spell', sp)).status).toBe(200);
    expect((await pool.query('SELECT spell_id FROM character_spells WHERE character_id=$1 AND spell_id = ANY($2)', [T.c, [sp, l2]])).rows).toEqual([{ spell_id: l2 }]);
  });
  test('invocation : ses caractéristiques gagnent l\'écart entre les niveaux de son type', async () => {
    const ty = (await call('/admin/content/monsters', { name: `Ourson${s}`, hp_max: 50, energy_max: 20, strength: 4, locomotion: ['land'] }, T.adm)).j.id;
    const l2 = await level2('monster', ty, 5); await call(`/admin/content/monsters/${l2}`, { hp_max: 60, strength: 9 }, T.adm, 'PUT');
    expect((await call('/admin/content/monsters', undefined, T.adm)).j.some((x: any) => x.id === l2)).toBe(false);
    const sp = (await call('/admin/content/spells', { name: `Appel Ourson${s}`, energyCost: 0, effects: { summon: { kind: 'monster', refId: ty } } }, T.adm)).j.id; T.spells.push(sp);
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: sp }, T.adm);
    expect((await call('/spells/cast', { characterId: T.c, spellId: sp }, T.tk)).status).toBe(200);
    const sm0 = (await pool.query('SELECT * FROM summons WHERE owner_id=$1 AND monster_id=$2', [T.c, ty])).rows[0];
    await xp(5); expect((await up('summon', sm0.id)).status).toBe(200);
    expect((await pool.query('SELECT level, hp_max, hp_current, strength, damage FROM summons WHERE id=$1', [sm0.id])).rows[0])
      .toEqual({ level: 2, hp_max: 60, hp_current: 60, strength: 9, damage: sm0.damage + 5 });
    expect((await up('summon', sm0.id)).status).toBe(409);
  });
  test('structure du joueur : rattachée au type du niveau suivant, réglages recopiés', async () => {
    const ty = (await call('/admin/content/buildings', { name: `Tourelle${s}`, is_type: true, armor: 2, structure: 50 }, T.adm)).j.id;
    const l2 = await level2('building', ty, 0); await call(`/admin/content/buildings/${l2}`, { armor: 7 }, T.adm, 'PUT');
    const { rows: [b] } = await pool.query("INSERT INTO buildings(name, kind, type_id, owner_id, armor, structure, overrides) VALUES ($1,'tower',$2,$3,2,50,'{}') RETURNING id", [`Tourelle de nv${s}`, ty, T.c]);
    expect((await up('building', b.id)).status).toBe(200);
    expect((await pool.query('SELECT type_id, armor, level FROM buildings WHERE id=$1', [b.id])).rows[0]).toEqual({ type_id: l2, armor: 7, level: 2 });
    expect((await call(`/admin/levels/building/${b.id}`, {}, T.adm)).status).toBe(409);   // niveaux : sur un type seulement
  });
});
