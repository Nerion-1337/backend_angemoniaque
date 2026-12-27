import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Lot 3 : passage de rang par conditions (objets, ressources, énergie, définitif / temporaire, consommation).
describe.skipIf(!process.env.DATABASE_URL)('Passage de rang par conditions', () => {
  let app: any, pool: any, revertTempRanks: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const ch = async () => (await pool.query('SELECT c.*, s.name rank_name FROM characters c JOIN specializations s ON s.id=c.specialization_id WHERE c.id=$1', [T.c])).rows[0];
  const key = `rk${s}`;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; revertTempRanks = (await import('../../src/game/rankUp')).revertTempRanks;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    await call('/admin/content/races', { key, name: 'Rangeur', base_stats: {} }, T.adm);
    T.r = {};
    for (const [n, name, hp] of [[1, 'Recrue', 100], [2, 'Vétéran', 200], [3, 'Champion', 400]] as const) {
      const r = await call('/admin/content/ranks', { race: key, name, current_rank: n, hp_max: hp, recovery: 5, see: 5, strength: 5 * n, agility: 5, energy_max: 60 }, T.adm);
      expect(r.status, JSON.stringify(r.j)).toBe(200); T.r[n] = r.j.id;
    }
    T.cat = (await call('/admin/catalog', undefined, T.adm)).j; T.item = T.cat.items[0].id; T.res = T.cat.resources[0].id;
    T.tk = await login(`rk${s}@x.fr`); T.c = (await call('/characters', { pseudo: `rk${s}`, race: key }, T.tk)).j.id;
  });

  test('admin : conditions validées (objet inconnu 404, ancien format 400), deux voies à la fois', async () => {
    expect((await call(`/admin/content/ranks/${T.r[2]}/requirements`, { permanent: { items: [{ itemId: 999999, qty: 1 }] } }, T.adm, 'PUT')).status).toBe(404);
    expect((await call(`/admin/content/ranks/${T.r[2]}/requirements`, { temporary: { resources: { inexistante: 1 } } }, T.adm, 'PUT')).status).toBe(404);
    expect((await call(`/admin/content/ranks/${T.r[2]}/requirements`, { items: [], mode: 'permanent' }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/characters/${T.c}/rank-up`, undefined, T.tk, 'POST')).status).toBe(409);   // aucune condition définie
    const ok = await call(`/admin/content/ranks/${T.r[2]}/requirements`, { permanent: { items: [{ itemId: T.item, qty: 2 }], resources: { [T.res]: 3 }, energyCost: 5, consume: true }, temporary: { items: [], resources: { [T.res]: 999 }, durationH: 1 } }, T.adm, 'PUT');
    expect(ok.status, JSON.stringify(ok.j)).toBe(200);
    expect((await call(`/admin/content/ranks/${T.r[3]}/requirements`, { temporary: { resources: { [T.res]: 1 }, durationH: 2, consume: false } }, T.adm, 'PUT')).status).toBe(200);
  });

  test('passage définitif : conditions manquantes → 409, puis objets/ressources/énergie consommés', async () => {
    const pre = (await call(`/characters/${T.c}/rank-up`, undefined, T.tk)).j;
    expect(pre.next).toMatchObject({ name: 'Vétéran', rank: 2 }); expect(pre.missing.permanent.length).toBeGreaterThan(0); expect(pre.missing.temporary.length).toBeGreaterThan(0);
    expect((await call(`/characters/${T.c}/rank-up`, undefined, T.tk, 'POST')).status).toBe(409);
    await call(`/admin/players/${T.c}/items`, { itemId: T.item, qty: 3, place: 'bag' }, T.adm);
    await pool.query('UPDATE characters SET resources=$2, energy_current=50 WHERE id=$1', [T.c, JSON.stringify({ [T.res]: 5 })]);
    const r = await call(`/characters/${T.c}/rank-up`, undefined, T.tk, 'POST'); expect(r.status, JSON.stringify(r.j)).toBe(200);
    const c = await ch();
    expect(c).toMatchObject({ rank_name: 'Vétéran', hp_max: 200, energy_current: 45, strength: 10 });
    expect(c.resources[T.res]).toBe(2);
    const left = (await pool.query('SELECT COALESCE(sum(qty),0)::int n FROM character_items WHERE character_id=$1 AND item_id=$2 AND NOT in_chest AND equipped_slot IS NULL', [T.c, T.item])).rows[0].n;
    expect(left).toBe(1);
  });

  test('passage temporaire sans consommation, puis retour au rang précédent à l’échéance', async () => {
    expect((await call(`/characters/${T.c}/rank-up`, { mode: 'permanent' }, T.tk)).status).toBe(409);   // pas de voie définitive vers Champion
    const r = await call(`/characters/${T.c}/rank-up`, { mode: 'temporary' }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect(r.j).toMatchObject({ rank: 'Champion', temporary: true, hours: 2 });
    let c = await ch(); expect(c).toMatchObject({ rank_name: 'Champion', hp_max: 400 }); expect(c.resources[T.res]).toBe(2);
    expect((await call(`/characters/${T.c}/rank-up`, { mode: 'temporary' }, T.tk)).status).toBe(409);   // rang temporaire en cours
    await pool.query("UPDATE characters SET temp_rank=jsonb_set(temp_rank, '{until}', to_jsonb(now() - interval '1 minute')) WHERE id=$1", [T.c]);
    await revertTempRanks(pool);
    c = await ch(); expect(c).toMatchObject({ rank_name: 'Vétéran', hp_max: 200, strength: 10, temp_rank: null }); expect(c.hp_current).toBeLessThanOrEqual(200);
  });

  test('changement de rang par l’admin : base du palier retirée / ajoutée, points achetés conservés, saisie explicite prioritaire', async () => {
    await pool.query('UPDATE characters SET strength=strength+3, hp_current=180, hp_max=210 WHERE id=$1', [T.c]);   // 3 points de force, 10 PV achetés ; 180/210
    let r = await call(`/admin/players/${T.c}`, { specialization_id: T.r[1] }, T.adm, 'PUT'); expect(r.status, JSON.stringify(r.j)).toBe(200);
    let c = await ch(); expect(c).toMatchObject({ rank_name: 'Recrue', strength: 8, hp_max: 110, hp_current: 80 });   // −100 au max ET aux PV actuels
    r = await call(`/admin/players/${T.c}`, { specialization_id: T.r[2] }, T.adm, 'PUT');
    c = await ch(); expect(c).toMatchObject({ rank_name: 'Vétéran', strength: 13, hp_max: 210, hp_current: 180 });   // et retour
    r = await call(`/admin/players/${T.c}`, { specialization_id: T.r[3], strength: 50 }, T.adm, 'PUT'); expect(r.status).toBe(200);
    c = await ch(); expect(c).toMatchObject({ rank_name: 'Champion', strength: 50, hp_max: 410, hp_current: 380 });
  });

  // Migration 9D : rang précédent facultatif, objets à posséder, sort lancé juste avant ; paliers non consécutifs ; pièces divines.
  test('paliers non consécutifs, rang précédent, objet à posséder, sort juste avant, pièces divines rendues', async () => {
    const tk = await login(`rs${s}@x.fr`), k2 = `rs${s}`, put = (n: number, b: any) => call(`/admin/content/ranks/${R[n]}/requirements`, b, T.adm, 'PUT'), R: any = {};
    await call('/admin/content/races', { key: k2, name: 'Sauteur', base_stats: {} }, T.adm);
    for (const n of [2, 4, 6]) { const r = await call('/admin/content/ranks', { race: k2, name: `P${n}`, current_rank: n, hp_max: 100 * n, recovery: 5, see: 5, strength: 5, agility: 5, energy_max: 60 }, T.adm); expect(r.status, JSON.stringify(r.j)).toBe(200); R[n] = r.j.id; }
    const sp = async (name: string) => (await call('/admin/content/spells', { name: `${name}${s}`, energyCost: 0, effects: { target: 'single', range: 0, heal: 1 } }, T.adm)).j.id;
    const A = await sp('Trépas'), B = await sp('Autre'), hold = T.cat.items[1].id;
    const mk = await call('/characters', { pseudo: `rs${s}`, race: k2 }, tk); expect(mk.status, JSON.stringify(mk.j)).toBe(200);
    const id = mk.j.id, get = async () => (await call(`/characters/${id}/rank-up`, undefined, tk)).j;
    const up = (b: any = {}) => call(`/characters/${id}/rank-up`, b, tk), cast = async (spellId: number) => { const r = await call('/spells/cast', { characterId: id, spellId }, tk); expect(r.status, JSON.stringify(r.j)).toBe(200); };
    for (const x of [A, B]) await call(`/admin/players/${id}/grant`, { kind: 'spell', refId: x }, T.adm);
    expect((await put(4, { permanent: { spellId: 999999 } })).status).toBe(404); expect((await put(4, { permanent: { holdItems: [{ itemId: 999999 }] } })).status).toBe(404);

    // 2 → 4 (aucun palier 3) ; le palier 6 exige le rang précédent : ni proposé, ni accessible
    expect((await put(4, { permanent: { holdItems: [{ itemId: hold, qty: 1 }], spellId: A } })).status).toBe(200);
    expect((await put(6, { permanent: {} })).status).toBe(200);
    let g = await get(); expect(g.next, JSON.stringify(g)).toMatchObject({ name: 'P4', rank: 4 }); expect(g.options).toHaveLength(1); expect(g.missing.permanent).toHaveLength(2);
    expect(g.names.spells[A]).toContain('Trépas'); expect((await up({ rankId: R[6] })).status).toBe(409); expect((await up({ rankId: 'x' })).status).toBe(400);
    // rang précédent non exigé : le palier 6 s'ouvre depuis le palier 2
    await put(6, { permanent: { previousRank: false, energyCost: 1 } }); g = await get(); expect(g.options.map((o: any) => o.next.name)).toEqual(['P4', 'P6']);
    // objet équipé : possédé ; au coffre : non
    await pool.query('INSERT INTO character_items(character_id,item_id,qty,in_chest) VALUES ($1,$2,1,true)', [id, hold]); expect((await get()).missing.permanent).toHaveLength(2);
    await pool.query("UPDATE character_items SET in_chest=false, equipped_slot='amulet' WHERE character_id=$1 AND item_id=$2", [id, hold]); expect((await get()).missing.permanent).toHaveLength(1);
    // sort : autre sort entre les deux, ou trop ancien → refus
    await cast(A); expect((await get()).missing.permanent).toEqual([]);
    await cast(B); expect((await up()).status).toBe(409);
    await cast(A); await pool.query("UPDATE characters SET last_spell_at=now() - interval '6 minutes' WHERE id=$1", [id]); expect((await up()).status).toBe(409);
    await cast(A); const r = await up(); expect(r.status, JSON.stringify(r.j)).toBe(200); expect(r.j.rank).toBe('P4');
    expect((await pool.query('SELECT qty FROM character_items WHERE character_id=$1 AND item_id=$2', [id, hold])).rows).toEqual([{ qty: 1 }]);   // jamais consommé
    expect((await pool.query('SELECT last_spell_id FROM characters WHERE id=$1', [id])).rows[0].last_spell_id).toBeNull();   // un lancer = un passage
    // suppression refusée tant qu'un passage l'exige
    expect((await call(`/admin/content/items/${hold}`, undefined, T.adm, 'DELETE')).status).toBe(409);
    const C = await sp('Libre'); await put(4, { permanent: { spellId: C } }); expect((await call(`/admin/content/spells/${C}`, undefined, T.adm, 'DELETE')).status).toBe(409);
    await put(4, {}); expect((await call(`/admin/content/spells/${C}`, undefined, T.adm, 'DELETE')).status).toBe(200);

    // même objet à donner et à posséder : il en faut un de plus ; la pièce divine détenue compte, puis est rendue
    const { rows: [dv] } = await pool.query("INSERT INTO divine_items(kind,item_id) SELECT kind, item_id FROM divine_items WHERE item_id IS NOT NULL LIMIT 1 RETURNING id, item_id");
    await put(6, { permanent: { items: [{ itemId: dv.item_id, qty: 1 }], holdItems: [{ itemId: dv.item_id, qty: 1 }] } });
    await pool.query('UPDATE divine_items SET holder_character_id=$2 WHERE id=$1', [dv.id, id]);
    expect((await get()).missing.permanent).toHaveLength(1);
    await put(6, { permanent: { items: [{ itemId: dv.item_id, qty: 1 }] } });
    expect((await up()).j).toMatchObject({ rank: 'P6' });
    expect((await pool.query('DELETE FROM divine_items WHERE id=$1 RETURNING holder_character_id h', [dv.id])).rows[0].h).toBeNull();
    expect((await get()).next).toBeNull();
  });
});
