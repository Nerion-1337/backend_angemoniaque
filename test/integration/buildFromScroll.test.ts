import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });   // sorts offensifs : jamais esquivés ici
// Construction par parchemin ou par sort : la structure prend les réglages de son TYPE (rattachée à lui) ; coût de la recette exigé ;
// case du personnage seulement si la structure est occupable ; une invocation se pose sur la case choisie (portée du sort).
describe.skipIf(!process.env.DATABASE_URL)('Structures bâties depuis un parchemin ou un sort, case ciblée', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const at = async (x: number, y: number) => (await pool.query('SELECT b.* FROM buildings b JOIN positions p ON p.building_id=b.id WHERE p.map_id=3 AND p.coord_x=$1 AND p.coord_y=$2', [x, y])).rows[0];
  const me = async () => (await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE character_id=$1', [T.c])).rows[0];
  const freeAround = async (h: any) => { for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x = h.x + dx, y = h.y + dy;
    if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x=$1 AND coord_y=$2', [x, y])).rowCount) return { x, y }; } throw new Error('aucune case libre'); };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`bs${s}@x.fr`); T.c = (await call('/characters', { pseudo: `bs${s}`, race: 'human' }, T.tk)).j.id;
    let spot = { x: 40, y: 40 };   // coin vide (rayon 4) : les autres fichiers posent aussi sur le monde 3
    for (let i = 0; i < 300; i++) { const x = 15 + ((s + i * 19) % 115), y = 15 + ((s * 5 + i * 11) % 115);
      if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 4, x + 4, y - 4, y + 4])).rowCount) { spot = { x, y }; break; } }
    await call(`/admin/players/${T.c}/teleport`, { map: 3, ...spot }, T.adm);
    await pool.query("UPDATE characters SET energy_current=200, energy_max=200, summon_cap=1 WHERE id=$1", [T.c]);
    T.res = (await call('/admin/catalog', undefined, T.adm)).j.resources[0].id;
    T.ty = (await call('/admin/content/buildings', { name: `Vigie${s}`, kind: 'tower', is_type: true, structure: 450, armor: 7, model: 'tour_angel_2', icon: 'tour_mage', magic_armor: 2, rarity: 'rare' }, T.adm)).j.id;
    T.occ = (await call('/admin/content/buildings', { name: `Abri${s}`, kind: 'tower', is_type: true, structure: 50, occupiable: true }, T.adm)).j.id;
    const r1 = await call('/admin/content/recipes', { newScrollName: `Plan vigie ${s}`, targetKind: 'building', targetId: T.ty, resources: { [T.res]: 2 }, energyCost: 3 }, T.adm);
    expect(r1.status, JSON.stringify(r1.j)).toBe(200); T.r1 = r1.j;
    T.r2 = (await call('/admin/content/recipes', { newScrollName: `Plan abri ${s}`, targetKind: 'building', targetId: T.occ }, T.adm)).j;
    for (const r of [T.r1, T.r2]) await call(`/admin/players/${T.c}/items`, { itemId: r.scroll_item_id, qty: 2 }, T.adm);
  });

  test('recette exigée (ressources), puis structure rattachée à son type avec ses réglages', async () => {
    const h = await me(), c = await freeAround(h);
    const lack = await call('/craft', { characterId: T.c, recipeId: T.r1.id, ...c }, T.tk); expect(lack.status).toBe(409); expect(lack.j.error).toMatch(/Ressources manquantes/);
    await call(`/admin/players/${T.c}`, { resources: { [T.res]: 5 } }, T.adm, 'PUT');
    const ok = await call('/craft', { characterId: T.c, recipeId: T.r1.id, ...c }, T.tk); expect(ok.status, JSON.stringify(ok.j)).toBe(200);
    expect(await at(c.x, c.y)).toMatchObject({ type_id: T.ty, owner_id: T.c, name: `Vigie${s}`, structure: 450, armor: 7, model: 'tour_angel_2', icon: 'tour_mage', magic_armor: 2, rarity: 'rare', is_type: false });
    expect((await pool.query('SELECT resources FROM characters WHERE id=$1', [T.c])).rows[0].resources[T.res]).toBe(3);
    await call(`/admin/content/buildings/${T.ty}`, { armor: 9 }, T.adm, 'PUT');   // le type change : la structure bâtie suit
    expect((await at(c.x, c.y)).armor).toBe(9);
  });

  test('case du personnage : refusée si la structure n\'est pas occupable, acceptée sinon', async () => {
    const list = (await call(`/craft/${T.c}`, undefined, T.tk)).j;
    expect(list.find((r: any) => r.id === T.r1.id).occupiable).toBe(false); expect(list.find((r: any) => r.id === T.r2.id).occupiable).toBe(true);
    const h = await me();
    const no = await call('/craft', { characterId: T.c, recipeId: T.r1.id, ...h }, T.tk); expect(no.status).toBe(409); expect(no.j.error).toMatch(/occupable/);
    const yes = await call('/craft', { characterId: T.c, recipeId: T.r2.id, ...h }, T.tk); expect(yes.status, JSON.stringify(yes.j)).toBe(200);
    expect(await at(h.x, h.y)).toMatchObject({ type_id: T.occ, occupiable: true });
  });

  test('parchemin de construction historique (mur, tour…) : réglages du type de ce genre', async () => {
    const { rows: [sc] } = await pool.query("SELECT id FROM items WHERE slot='scroll' AND data->>'kind'='tower' LIMIT 1"); if (!sc) return;
    await call(`/admin/players/${T.c}/items`, { itemId: sc.id }, T.adm);
    const c = await freeAround(await me()), r = await call('/buildings/place', { characterId: T.c, kind: 'tower', ...c }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    const b = await at(c.x, c.y); expect(b.type_id).not.toBeNull(); expect(b.kind).toBe('tower'); expect(b.owner_id).toBe(T.c);
  });

  test('invocation : posée sur la case choisie (dans la portée du sort), refusée hors de portée ou sur une case occupée', async () => {
    T.mon = (await call('/admin/content/monsters', { name: `Chat${s}`, hp_max: 40, energy_max: 20, recovery: 5, locomotion: ['land'] }, T.adm)).j.id;
    T.sp = (await call('/admin/content/spells', { name: `Appel${s}`, energyCost: 0, shop: false, effects: { range: 2, summon: { kind: 'monster', refId: T.mon } } }, T.adm)).j.id;
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: T.sp }, T.adm);
    const h = await me();
    expect((await call('/spells/cast', { characterId: T.c, spellId: T.sp, x: h.x + 3, y: h.y }, T.tk)).status).toBe(409);   // hors de portée
    let c = { x: h.x + 2, y: h.y }; if ((await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x=$1 AND coord_y=$2', [c.x, c.y])).rowCount) c = { x: h.x - 2, y: h.y };
    const r = await call('/spells/cast', { characterId: T.c, spellId: T.sp, ...c }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    const { rows: [p] } = await pool.query('SELECT p.coord_x x, p.coord_y y FROM summons s JOIN positions p ON p.summon_id=s.id WHERE s.owner_id=$1', [T.c]);
    expect(p).toEqual(c);
  });

  test('invocation rappelée : relancer le sort la ramène telle quelle (pas une nouvelle) ; « libérer » n\'existe plus', async () => {
    const { rows: [sm] } = await pool.query('SELECT id FROM summons WHERE owner_id=$1', [T.c]);
    await pool.query('UPDATE summons SET hp_current=20, energy_current=10 WHERE id=$1', [sm.id]);
    expect((await call(`/summons/${sm.id}/recall`, { characterId: T.c }, T.tk)).status).toBe(200);
    await pool.query('UPDATE summons SET hp_current=LEAST(hp_max,hp_current+recovery*3), energy_current=LEAST(energy_max,energy_current+recovery*3) WHERE id=$1', [sm.id]);   // 3 h
    expect((await call('/spells/cast', { characterId: T.c, spellId: T.sp }, T.tk)).status).toBe(200);
    const all = (await pool.query('SELECT id, hp_current, energy_current, recalled_at FROM summons WHERE owner_id=$1', [T.c])).rows;
    expect(all).toEqual([{ id: sm.id, hp_current: 35, energy_current: 20, recalled_at: null }]);
    expect((await call(`/summons/${sm.id}/dismiss`, { characterId: T.c }, T.tk)).status).toBe(404);
  });

  test('tick : une invocation en réserve SANS équipement, revenue au maximum, est oubliée ; avec équipement, gardée', async () => {
    const { rows: [sm] } = await pool.query('SELECT id FROM summons WHERE owner_id=$1', [T.c]);
    expect((await call(`/summons/${sm.id}/recall`, { characterId: T.c }, T.tk)).status).toBe(200);
    await pool.query('UPDATE summons SET hp_current=hp_max, energy_current=energy_max WHERE id=$1', [sm.id]);
    const { forgetRested } = await import('../../src/game/spellSummon');
    const { rows: [it] } = await pool.query("SELECT id FROM items WHERE slot='weapon' ORDER BY id LIMIT 1");
    await pool.query("INSERT INTO monster_equips(monster_id,item_id,slot) VALUES ($1,$2,'weapon_main')", [T.mon, it.id]);
    await forgetRested(pool); expect((await pool.query('SELECT 1 FROM summons WHERE id=$1', [sm.id])).rowCount).toBe(1);
    await pool.query('DELETE FROM monster_equips WHERE monster_id=$1', [T.mon]);
    await forgetRested(pool); expect((await pool.query('SELECT 1 FROM summons WHERE id=$1', [sm.id])).rowCount).toBe(0);
  });
});
