import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 9L : création aléatoire, groupes, monstres posés indépendants de leur type, « Appliquer aux monstres posés ».
describe.skipIf(!process.env.DATABASE_URL)('Monstres en nombre et groupes', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(T.adm ? { authorization: `Bearer ${T.adm}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const ok = async (path: string, body?: any, method?: string) => { const r = await call(path, body, method); expect(r.status, JSON.stringify(r.j)).toBe(200); return r.j; };
  const members = async (g: number) => (await pool.query('SELECT m.*, p.map_id, p.coord_x x, p.coord_y y FROM monsters m JOIN positions p ON p.monsters_id=m.id WHERE group_id=$1 ORDER BY m.id', [g])).rows;
  const groupOf = (g: number) => call(`/admin/bestiary/groups/${g}`);
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    const c = { email: process.env.ADMIN_EMAIL ?? 'admin@ange.local', password: 'Lune-Brisee-2026!' }; let r = await call('/auth/register', c); if (r.status !== 200) r = await call('/auth/login', c); T.adm = r.j.token;
    T.a = (await ok('/admin/content/monsters', { name: `Loup${s}`, hp_max: 100, strength: 5, ai_aggro: 4, recovery: 1 })).id; T.b = (await ok('/admin/content/monsters', { name: `Ours${s}`, hp_max: 300, strength: 9 })).id;
    T.item = (await ok('/admin/content/items', { name: `Croc${s}`, slot: 'ring' })).id; T.sp = (await ok('/admin/content/spells', { name: `Hurle${s}` })).id;
  });
  afterAll(async () => {
    const q = "SELECT id FROM monsters WHERE data->>'prototype' = ANY($1::text[])", ids = [String(T.a), String(T.b)];
    await pool.query(`DELETE FROM positions WHERE monsters_id IN (${q})`, [ids]); await pool.query("DELETE FROM monsters WHERE data->>'prototype' = ANY($1::text[])", [ids]); await pool.query('DELETE FROM monsters WHERE id=ANY($1)', [[T.a, T.b]]);
    await pool.query('DELETE FROM items WHERE id=$1', [T.item]); await pool.query('DELETE FROM spells WHERE id=$1', [T.sp]);
  });

  test('crée le nombre demandé dans les zones, sur des cases libres, dans un groupe', async () => {
    const zones = [{ mapId: 3, xMin: 0, yMin: 0, xMax: 70, yMax: 70 }, { mapId: 1, xMin: 100, yMin: 100, xMax: 199, yMax: 199 }];
    const r = await ok('/admin/bestiary/generate', { monsterIds: [T.a, T.b], count: 24, zones, groupName: `Meute ${s}`, reincarnateH: 6, ai: true }); T.g = r.group.id;
    expect(r.created).toBe(24); expect(Object.values(r.byType).reduce((a: any, b: any) => a + b, 0)).toBe(24);
    const ms = await members(T.g); expect(ms).toHaveLength(24); expect(ms.filter((m: any) => m.map_id === 3)).toHaveLength(12); expect(new Set(ms.map((m: any) => m.name)).size).toBe(24);
    for (const m of ms) { expect(m.reincarnate_delay_h).toBe(6); expect(m.ai_enabled).toBe(true); expect([m.ai_home_x, m.ai_home_y]).toEqual([m.x, m.y]); expect(m.hp_current).toBe(m.hp_max);
      const q = zones.find(z => z.mapId === m.map_id)!; expect(m.x >= q.xMin && m.x <= q.xMax && m.y >= q.yMin && m.y <= q.yMax).toBe(true); }
    expect((await call('/admin/bestiary/generate', { monsterIds: [T.a], count: 1, zones, groupName: `meute ${s}` })).status).toBe(409);   // nom déjà pris
    expect((await call('/admin/bestiary/generate', { monsterIds: [ms[0].id], count: 1, zones })).status).toBe(400);   // un monstre posé n'est pas un type
    const st = (await ok('/admin/bestiary/status')).instances.find((i: any) => i.id === ms[0].id); expect([st.group_id, st.group_name]).toEqual([T.g, `Meute ${s}`]);
  });
  test('numéros : un nouveau lot du même type continue la suite', async () => {
    const r = await ok('/admin/bestiary/generate', { monsterIds: [T.a], count: 3, zones: [{ mapId: 3 }], kinds: ['plain'] }); expect(r.group.name).toBe(`Groupe Loup${s} 1`);
    const n = (x: any[]) => x.map((m: any) => Number(m.name.split('#')[1])), one = n((await members(T.g)).filter((m: any) => m.data.prototype === T.a)), two = n(await members(r.group.id)); expect(two).toEqual([1, 2, 3].map(k => Math.max(0, ...one) + k));
    for (const m of await members(r.group.id)) await ok(`/admin/bestiary/place/${(await pool.query('SELECT id FROM positions WHERE monsters_id=$1', [m.id])).rows[0].id}`, undefined, 'DELETE');
    expect((await groupOf(r.group.id)).status).toBe(404);   // dernier monstre retiré : le groupe disparaît
  });
  test('quantité maximale du type respectée', async () => {
    await ok(`/admin/content/monsters/${T.b}/caps`, { scope: 'global', value: 1 });   // déjà au-dessus
    expect((await call('/admin/bestiary/generate', { monsterIds: [T.b], count: 3, zones: [{ mapId: 3 }] })).status).toBe(409);
    await ok(`/admin/content/monsters/${T.b}/caps/global`, undefined, 'DELETE');
  });
  test('réglage du groupe : tous les membres changent, et rien d’autre', async () => {
    const before = await members(T.g), one = before[0].id; await ok(`/admin/content/monsters/${one}`, { strength: 77 }, 'PUT');
    let g = (await groupOf(T.g)).j; expect(g.n).toBe(24); expect(g.common.reincarnate_delay_h).toBe(6); expect(g.mixed).toContain('strength');
    await ok(`/admin/bestiary/groups/${T.g}`, { settings: { reincarnate_delay_h: 12 } }, 'PUT');
    const after = await members(T.g); expect(after.every((m: any) => m.reincarnate_delay_h === 12)).toBe(true); expect(after.find((m: any) => m.id === one).strength).toBe(77);
    expect((await pool.query('SELECT reincarnate_delay_h h FROM monsters WHERE id=$1', [T.a])).rows[0].h).toBe(0);   // le type ne bouge pas
    await pool.query('UPDATE monsters SET hp_current=10 WHERE id=$1', [one]); await ok(`/admin/bestiary/groups/${T.g}`, { settings: { hp_max: 500, respawn_limits: [], ai_berserk_when: [], ai_aggro: null } }, 'PUT');
    for (const m of await members(T.g)) { expect(m.hp_max).toBe(500); expect(m.hp_current).toBe(m.id === one ? 10 : 500); expect(m.ai_aggro).toBeNull(); }   // blessé : garde sa vie ; plein : reste plein
    expect((await call(`/admin/bestiary/groups/${T.g}`, { settings: { name: 'x' } }, 'PUT')).status).toBe(400);
    g = (await groupOf(T.g)).j; expect(Object.values(g.types).reduce((a: any, b: any) => a + b, 0)).toBe(24);
  });
  test('butin et équipement du groupe', async () => {
    await ok(`/admin/bestiary/groups/${T.g}/loot`, { itemId: T.item, dropRate: 50, qtyMin: 1, qtyMax: 2 });
    let g = (await groupOf(T.g)).j; expect(g.loot).toHaveLength(1); expect(g.loot[0]).toMatchObject({ n: 24, item_name: `Croc${s}` });
    await ok(`/admin/bestiary/groups/${T.g}/loot/${g.loot[0].id}`, undefined, 'DELETE'); expect((await groupOf(T.g)).j.loot).toEqual([]);
    await ok(`/admin/content/monsters/${T.a}/slots`, { slot: 'ring_l' });
    expect((await call(`/admin/bestiary/groups/${T.g}/equips`, { itemId: T.item, slot: 'ring_l' })).status).toBe(400);   // l'Ours ne peut pas la porter : rien n'est posé
    expect((await groupOf(T.g)).j.equips).toEqual([]); await ok(`/admin/content/monsters/${T.b}/slots`, { slot: 'ring_l' });
    await ok(`/admin/bestiary/groups/${T.g}/equips`, { itemId: T.item, slot: 'ring_l' }); g = (await groupOf(T.g)).j; expect(g.equips).toMatchObject([{ slot: 'ring_l', n: 24 }]); expect(g.slots).toEqual(['ring_l']);
    await ok(`/admin/bestiary/groups/${T.g}/equips/ring_l`, undefined, 'DELETE');
  });
  test('attacher, détacher ; un groupe vidé disparaît, un groupe dissous garde ses monstres', async () => {
    const ms = await members(T.g), two = ms.slice(0, 2).map((m: any) => m.id), g2 = (await ok('/admin/bestiary/groups', { name: `Duo ${s}`, monsterIds: two })).id;
    expect(await members(T.g)).toHaveLength(22); expect(await members(g2)).toHaveLength(2);
    await ok('/admin/bestiary/detach', { monsterIds: [two[0]] }); await ok(`/admin/bestiary/groups/${T.g}/attach`, { monsterIds: [two[1]] });
    expect((await groupOf(g2)).status).toBe(404); expect(await members(T.g)).toHaveLength(23);
    expect((await call(`/admin/bestiary/groups/${T.g}/attach`, { monsterIds: [T.a] })).status).toBe(409);   // un type n'est pas un monstre posé
    const g3 = (await ok('/admin/bestiary/groups', { name: `Solo ${s}`, monsterIds: [two[0]] })).id; await ok(`/admin/bestiary/groups/${g3}`, undefined, 'DELETE');
    expect((await pool.query('SELECT group_id FROM monsters WHERE id=$1', [two[0]])).rows[0].group_id).toBeNull();
  });
  test('type et monstres posés indépendants, puis « Appliquer aux monstres posés »', async () => {
    const row = async (id: number) => (await pool.query('SELECT * FROM monsters WHERE id=$1', [id])).rows[0], loup = (await members(T.g)).find((m: any) => m.data.prototype === T.a);
    await ok(`/admin/content/monsters/${loup.id}`, { strength: 50, hp_max: 200 }, 'PUT'); expect((await row(T.a)).strength).toBe(5);   // posé → type : rien
    await ok(`/admin/content/monsters/${T.a}`, { strength: 8, hp_max: 150, locomotion: ['land', 'water'], ai_aggro: 9 }, 'PUT'); await ok(`/admin/content/monsters/${T.a}/spells`, { spellId: T.sp, mode: 'active' });
    let m = await row(loup.id); expect([m.strength, m.hp_max, m.locomotion]).toEqual([50, 200, ['land']]);   // type → posé : rien
    const d = await ok(`/admin/content/monsters/${T.a}/apply`); expect(d.diffs.map((x: any) => x.field)).toEqual(expect.arrayContaining(['strength', 'hp_max', 'locomotion', 'ai_aggro', 'spells'])); expect(d.diffs.some((x: any) => x.field === 'armor')).toBe(false);
    const r = await ok(`/admin/content/monsters/${T.a}/apply`, { fields: ['strength', 'locomotion', 'spells'] }); expect(r.n).toBe(d.total);
    m = await row(loup.id); expect([m.strength, m.hp_max, m.locomotion, m.reincarnate_delay_h]).toEqual([8, 200, ['land', 'water'], 12]);   // seulement ce qui est coché
    expect((await pool.query('SELECT spell_id FROM monster_spells WHERE monster_id=$1', [loup.id])).rows).toEqual([{ spell_id: T.sp }]);
    await ok(`/admin/content/monsters/${T.a}`, { strength: 30 }, 'PUT'); await ok(`/admin/content/monsters/${T.a}/apply`, { fields: ['strength'], monsterIds: [loup.id] });
    expect((await row(loup.id)).strength).toBe(30); expect((await pool.query("SELECT count(*)::int n FROM monsters WHERE data->>'prototype'=$1::text AND strength=30", [T.a])).rows[0].n).toBe(1);
  });
  test('gardiens d’origine : monstres posés à part entière, leur type n’est plus sur la carte', async () => {
    const { rows } = await pool.query("SELECT t.id FROM monsters t JOIN positions p ON p.monsters_id=t.id WHERE t.name IN ('Balrog','Minotaure','Léviathan')"); expect(rows).toEqual([]);
    const g = (await pool.query("SELECT i.*, p.map_id FROM monsters i JOIN monsters t ON t.id=(i.data->>'prototype')::int JOIN positions p ON p.monsters_id=i.id WHERE t.name='Balrog'")).rows; expect(g.length).toBeGreaterThan(0); expect(g[0].data.placed).toBe(true); expect(g[0].hp_max).toBe(3000);
  });
});
