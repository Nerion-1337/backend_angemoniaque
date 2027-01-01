import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });
// Migration 9G : objets, sorts, parchemins, boutique et monstres réservés à des races ; un Humain y accède par son pacte, jusqu'à sa rupture.
// Migration 9H : premier équipement, sorts et outils — le parcours d'un nouveau joueur.
describe.skipIf(!process.env.DATABASE_URL)('Réservé par race, pactes, premier équipement', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const mk = async (n: string, race: string) => { const tk = await login(`${n}${s}@x.fr`), id = (await call('/characters', { pseudo: `${n}${s}`, race }, tk)).j.id; return { tk, id }; };
  const id = async (t: string, name: string) => (await pool.query(`SELECT id FROM ${t} WHERE name=$1`, [name])).rows[0].id;
  const give = (c: number, i: number) => pool.query('INSERT INTO character_items(character_id,item_id) VALUES ($1,$2)', [c, i]), learn = (c: number, i: number) => pool.query('INSERT INTO character_spells(character_id,spell_id) VALUES ($1,$2)', [c, i]);
  const equip = (itemId: number, slot: string) => call('/inventory/equip', { characterId: T.h.id, itemId, slot }, T.h.tk), cast = (spellId: number, o: any = {}) => call('/spells/cast', { characterId: T.h.id, spellId, ...o }, T.h.tk);
  const pact = async (on: boolean) => { if (on) T.pact = (await pool.query("INSERT INTO pacts(human_id,ethereal_id,requested_by,active,status) VALUES ($1,$2,$1,true,'active') RETURNING id", [T.h.id, T.a.id])).rows[0].id; else expect((await call(`/pacts/${T.pact}/${T.h.id}`, undefined, T.h.tk, 'DELETE')).status).toBe(200); };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.h = await mk('rh', 'human'); T.a = await mk('ra', 'angel'); await pool.query('UPDATE characters SET energy_current=500, energy_max=500, gold=1000, bag_size=60 WHERE id=$1', [T.h.id]);
  });
  afterAll(async () => { if (T.mon) { await pool.query('DELETE FROM summons WHERE monster_id=$1', [T.mon]); await pool.query('DELETE FROM character_spells WHERE spell_id=$1', [T.call]); await pool.query('DELETE FROM spells WHERE id=$1', [T.call]); await pool.query('DELETE FROM monsters WHERE id=$1', [T.mon]); } });

  test('objet et sort d’Ange : refusés à un Humain, permis avec un pacte, perdus à sa rupture (équipement remis au sac, même verrouillé)', async () => {
    const helm = await id('items', 'Diadème de l’aube'), sp = await id('spells', 'Plumes légères'); await give(T.h.id, helm); await learn(T.h.id, sp);
    const no = await equip(helm, 'head'); expect(no.status).toBe(403); expect(no.j.error).toMatch(/Réservé : Ange/);
    expect((await cast(sp)).status).toBe(403);
    expect((await call(`/inventory/${T.h.id}`, undefined, T.h.tk)).j.items.find((i: any) => i.id === helm).reserved).toBe(true);
    expect((await call(`/spells/${T.h.id}`, undefined, T.h.tk)).j.spells.find((x: any) => x.id === sp).reserved).toBe(true);
    await pact(true); const see = async () => (await pool.query('SELECT see, agility FROM characters WHERE id=$1', [T.h.id])).rows[0], before = await see();
    expect((await equip(helm, 'head')).status).toBe(200); expect((await see()).see).toBe(before.see + 1);
    const { rows: [p] } = await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE character_id=$1', [T.h.id]);
    const ok = await cast(sp, p); expect(ok.status, JSON.stringify(ok.j)).toBe(200); expect(ok.j.xp).toBe(1); expect((await see()).agility).toBe(before.agility + 2);
    await pact(false); expect((await see()).see).toBe(before.see);
    expect((await pool.query('SELECT equipped_slot FROM character_items WHERE character_id=$1 AND item_id=$2', [T.h.id, helm])).rows[0].equipped_slot).toBeNull();
    await pool.query('DELETE FROM spell_cooldowns WHERE character_id=$1', [T.h.id]); expect((await cast(sp, p)).status).toBe(403); expect((await equip(helm, 'head')).status).toBe(403);
  });
  test('monstre réservé : invocation refusée, permise avec le pacte, rappelée en réserve à sa rupture', async () => {
    T.mon = (await call('/admin/content/monsters', { name: `Pégase${s}`, hp_max: 40, energy_max: 10, locomotion: ['land'], usable_by: ['angel'] }, T.adm)).j.id;
    expect((await pool.query('SELECT hp_current FROM monsters WHERE id=$1', [T.mon])).rows[0].hp_current).toBe(40);   // un nouveau type est à ses PV max
    T.call = (await call('/admin/content/spells', { name: `Appel${s}`, energyCost: 0, effects: { target: 'single', range: 1, summon: { kind: 'monster', refId: T.mon, qty: 1 } } }, T.adm)).j.id;
    await learn(T.h.id, T.call); await pool.query('UPDATE characters SET summon_cap=2 WHERE id=$1', [T.h.id]);
    const no = await cast(T.call); expect(no.status).toBe(403); expect(no.j.error).toMatch(/Réservé : Ange/);
    await pact(true); const ok = await cast(T.call); expect(ok.status, JSON.stringify(ok.j)).toBe(200);
    const sm = async () => (await pool.query('SELECT id, recalled_at FROM summons WHERE owner_id=$1', [T.h.id])).rows[0], { id: sid } = await sm();
    expect((await call('/summons/control', { characterId: T.h.id, summonId: sid }, T.h.tk)).status).toBe(200);
    await pact(false); expect((await sm()).recalled_at).not.toBeNull(); expect((await pool.query('SELECT controlled_summon_id c FROM characters WHERE id=$1', [T.h.id])).rows[0].c).toBeNull();
    expect((await call(`/summons/${sid}/return`, { characterId: T.h.id }, T.h.tk)).status).toBe(403);
  });
  test('boutique et parchemins : ceux de sa race ; ceux des Anges en plus avec un pacte', async () => {
    const names = async () => (await call(`/shop?characterId=${T.h.id}`, undefined, T.h.tk)).j.items.map((i: any) => i.name), scroll = await id('items', 'Parchemin : Grâce apaisante');
    const { rows: [rc] } = await pool.query('SELECT id, resources FROM recipes WHERE scroll_item_id=$1', [scroll]); await give(T.h.id, scroll); await pool.query('UPDATE characters SET resources=$2 WHERE id=$1', [T.h.id, JSON.stringify(rc.resources)]);
    let n = await names(); expect(n).toContain('Épée du milicien'); expect(n).toContain('Hache de bûcheron'); expect(n).not.toContain('Lance de l’aube');
    expect((await call('/craft', { characterId: T.h.id, recipeId: rc.id }, T.h.tk)).status).toBe(403);
    await pact(true); n = await names(); expect(n).toContain('Lance de l’aube'); expect(n).not.toContain('Hachette de braise');
    const ok = await call('/craft', { characterId: T.h.id, recipeId: rc.id }, T.h.tk); expect(ok.status, JSON.stringify(ok.j)).toBe(200); await pact(false);
  });
  test('ensemble de départ : neuf pièces par race, armes à 1 XP ; six sorts par race, chacun avec son parchemin et des ressources communes', async () => {
    const { RESOURCES } = await import('../../src/game/resources'), { RESOURCES2 } = await import('../../src/game/resources2'), all: any[] = [...RESOURCES, ...RESOURCES2];
    for (const race of ['human', 'angel', 'demon']) {
      const { rows } = await pool.query("SELECT * FROM items WHERE usable_by=jsonb_build_array($1::text) AND rarity='commun' AND shop AND slot<>'scroll'", [race]), sets = new Set(rows.map((r: any) => r.slot));
      for (const k of ['weapon', 'shield', 'head', 'chest', 'foot', 'amulet', 'ring', 'bracelet']) expect(sets.has(k), `${race} ${k}`).toBe(true);
      for (const w of rows.filter((r: any) => r.slot === 'weapon')) expect(w.xp_use, w.name).toBe(1);
      const { rows: sps } = await pool.query("SELECT s.*, r.resources, r.races FROM spells s JOIN recipes r ON r.target_kind='spell' AND r.target_id=s.id WHERE s.usable_by=jsonb_build_array($1::text) AND s.xp_use=1", [race]); expect(sps.length, race).toBe(6);
      const { Effects } = await import('../../src/game/spellEffects');
      for (const x of sps) { expect(Effects.safeParse(x.effects).success, x.name).toBe(true); expect(x.races).toEqual([race]);
        for (const [k, q] of Object.entries(x.resources) as [string, number][]) { expect(all.find(r => r.id === k)?.rarity, `${x.name} ${k}`).toBe('commun'); expect(q).toBeLessThanOrEqual(5); } }
    }
  });
  test('outils : exigés pour récolter chaque ressource, équipables, avec stock par case et repousse', async () => {
    const { rows } = await pool.query("SELECT r.*, i.name, i.slot FROM resource_rules r LEFT JOIN items i ON i.id=(r.harvest->'groups'->0->'items'->0->>'itemId')::int"); expect(rows.length).toBeGreaterThanOrEqual(63);
    for (const r of rows.filter((x: any) => x.slot === 'tool')) { expect(r.cell_stock, r.resource).toBeGreaterThan(0); expect(r.cell_regen_per_h, r.resource).toBeGreaterThan(0); }
    expect(new Set(rows.filter((x: any) => x.slot === 'tool').map((r: any) => r.name)).size).toBe(5);
    const axe = await id('items', 'Hache de bûcheron'); await give(T.h.id, axe); expect((await equip(axe, 'special_1')).status).toBe(200);
    const { harvestMissing } = await import('../../src/game/harvest'), ch = (await pool.query('SELECT * FROM characters WHERE id=$1', [T.h.id])).rows[0];
    expect(await harvestMissing(pool, ch, 'lorien')).toEqual([]); expect(await harvestMissing(pool, ch, 'mithril')).toEqual(['Pioche de mineur ×1']);
  });
  test('usure (9K) : une récolte use l’outil équipé d’abord ; à zéro il se brise ; l’usure suit le marché', async () => {
    const { checkHarvest, harvestMissing } = await import('../../src/game/harvest'), axe = await id('items', 'Hache de bûcheron'), ch = { ...(await pool.query('SELECT * FROM characters WHERE id=$1', [T.h.id])).rows[0] };
    const { rows: tools } = await pool.query("SELECT price, durability FROM items WHERE slot='tool' AND level_of IS NULL AND name IN ('Hache de bûcheron','Pioche de mineur','Faucille d’herboriste','Pelle de fouille','Gaffe de pêcheur')"); expect(tools).toEqual(Array(5).fill({ price: 20, durability: 50 }));
    const lines = async () => (await pool.query('SELECT qty, uses_left, equipped_slot FROM character_items WHERE character_id=$1 AND item_id=$2 ORDER BY equipped_slot NULLS LAST', [T.h.id, axe])).rows;
    await pool.query('DELETE FROM character_items WHERE character_id=$1 AND item_id=$2', [T.h.id, axe]); await give(T.h.id, axe); expect((await equip(axe, 'special_1')).status).toBe(200); await pool.query('INSERT INTO character_items(character_id,item_id,qty) VALUES ($1,$2,2)', [T.h.id, axe]);
    expect(await checkHarvest(pool, ch, 'lorien')).toEqual([{ name: 'Hache de bûcheron', left: 49, max: 50, broken: false }]);
    expect(await lines()).toEqual([{ qty: 1, uses_left: 49, equipped_slot: 'special_1' }, { qty: 2, uses_left: null, equipped_slot: null }]);
    expect((await call(`/inventory/${T.h.id}`, undefined, T.h.tk)).j.items.find((i: any) => i.id === axe && i.equipped_slot)).toMatchObject({ durability: 50, uses_left: 49 });
    await pool.query("UPDATE character_items SET uses_left=1 WHERE character_id=$1 AND item_id=$2 AND equipped_slot='special_1'", [T.h.id, axe]);
    expect((await checkHarvest(pool, ch, 'lorien'))[0]).toMatchObject({ left: 0, broken: true }); expect(await lines()).toEqual([{ qty: 2, uses_left: null, equipped_slot: null }]);   // brisée : retirée de l'emplacement
    await pool.query('UPDATE character_items SET uses_left=1 WHERE character_id=$1 AND item_id=$2', [T.h.id, axe]); await checkHarvest(pool, ch, 'lorien'); expect(await lines()).toEqual([{ qty: 1, uses_left: null, equipped_slot: null }]);   // pile : une pièce de moins
    for (let n = 0; n < 50; n++) await checkHarvest(pool, ch, 'lorien');
    expect(await lines()).toEqual([]); expect(await harvestMissing(pool, ch, 'lorien')).toEqual(['Hache de bûcheron ×1']); await expect(checkHarvest(pool, ch, 'lorien')).rejects.toThrow(/Hache de bûcheron/);
    await pool.query('INSERT INTO character_items(character_id,item_id,uses_left) VALUES ($1,$2,7)', [T.h.id, axe]);
    const cap = (await pool.query("SELECT p.map_id, p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.kind='capital' AND b.data->>'race'='human' LIMIT 1")).rows[0], at = { x: cap.x + 1, y: cap.y }; await pool.query('DELETE FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3 AND character_id<>$4', [cap.map_id, at.x, at.y, T.h.id]);   // case prise par un personnage d'une autre suite (apparition au hasard près de la capitale)
    await pool.query('UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE character_id=$1', [T.h.id, cap.map_id, at.x, at.y]);
    expect((await call('/market/list', { characterId: T.h.id, kind: 'item', refId: axe, price: 5 }, T.h.tk)).status).toBe(200);
    const l = (await call(`/market/${T.h.id}`, undefined, T.h.tk)).j.find((x: any) => x.ref_id === axe && x.seller_id === T.h.id); expect(l).toMatchObject({ uses_left: 7, durability: 50 });
    expect((await call(`/market/${l.id}/buy`, { characterId: T.h.id }, T.h.tk)).status).toBe(200); expect(await lines()).toEqual([{ qty: 1, uses_left: 7, equipped_slot: null }]);
  });
  test('prix (9K) : équipement humain doublé, ange et démon triplé, parchemins inchangés', async () => {
    const price = async (n: string) => (await pool.query('SELECT price FROM items WHERE name=$1', [n])).rows[0].price;
    expect(await price('Épée du milicien')).toBe(40); expect(await price('Lance de l’aube')).toBe(66); expect(await price('Cuirasse de braise')).toBe(54); expect(await price('Parchemin : Trait d’acier')).toBe(15);
  });
  test('parchemins : absents de « Objets », prix et vente réglés dans leur fiche, supprimés avec leur objet', async () => {
    const list = async (k: string) => (await call(`/admin/content/items?scrolls=${k}`, undefined, T.adm)).j.map((i: any) => i.name);
    const none = await list('none'); expect(none).toContain('Épée du milicien'); expect(none.some((n: string) => n.startsWith('Parchemin : '))).toBe(false); expect((await list('only')).includes('Parchemin : Trait d’acier')).toBe(false);
    const sp = await id('spells', 'Trait d’acier'), mk = await call('/admin/content/recipes', { newScrollName: `Rouleau${s}`, targetKind: 'spell', targetId: sp, races: ['spectre'], scroll: { price: 33, shop: true, shop_stock: 5, shop_races: ['spectre'], rarity: 'rare' } }, T.adm);
    expect(mk.status, JSON.stringify(mk.j)).toBe(200); const row = async () => (await call('/admin/content/recipes', undefined, T.adm)).j.find((r: any) => r.id === mk.j.id), item = async () => (await pool.query('SELECT * FROM items WHERE id=$1', [mk.j.scroll_item_id])).rows[0];
    expect(await row()).toMatchObject({ price: 33, shop: true, rarity: 'rare', shop_races: ['spectre'] }); expect((await item()).usable_by).toEqual(['spectre']);
    const up = await call(`/admin/content/recipes/${mk.j.id}`, { targetKind: 'spell', targetId: sp, races: [], scroll: { name: `Codex${s}`, price: 44 } }, T.adm, 'PUT'); expect(up.status, JSON.stringify(up.j)).toBe(200);
    expect(await item()).toMatchObject({ name: `Codex${s}`, price: 44, usable_by: [], shop: true });
    expect((await call(`/admin/content/items/${mk.j.scroll_item_id}`, undefined, T.adm, 'DELETE')).status).toBe(409);   // plus de suppression par erreur depuis « Objets »
    await give(T.h.id, mk.j.scroll_item_id); expect((await call(`/admin/content/recipes/${mk.j.id}`, undefined, T.adm, 'DELETE')).status).toBe(409);
    await pool.query('DELETE FROM character_items WHERE item_id=$1', [mk.j.scroll_item_id]); expect((await call(`/admin/content/recipes/${mk.j.id}`, undefined, T.adm, 'DELETE')).status).toBe(200); expect(await item()).toBeUndefined();
  });
});
