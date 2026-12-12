import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });   // sorts offensifs : jamais esquivés ici
// Migration 61 : équipement propre aux invocations (sac du propriétaire → parties équipables du type), objets au sol à leur mort,
// coût en énergie des objets (utilisation ; arme : coût d'attaque).
describe.skipIf(!process.env.DATABASE_URL)('Équipement des invocations, objets au sol, coût en énergie des objets', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const item = async (b: any) => { const r = await call('/admin/content/items', { rarity: 'commun', ...b, name: `${b.name}${s}` }, T.adm); expect(r.status, JSON.stringify(r.j)).toBe(200); return r.j.id; };
  const bag = async () => (await pool.query('SELECT item_id, qty FROM character_items WHERE character_id=$1 AND equipped_slot IS NULL AND NOT in_chest', [T.c])).rows;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`sg${s}@x.fr`); T.c = (await call('/characters', { pseudo: `sg${s}`, race: 'human' }, T.tk)).j.id;
    T.tk2 = await login(`sh${s}@x.fr`); T.c2 = (await call('/characters', { pseudo: `sh${s}`, race: 'human' }, T.tk2)).j.id;
    await call(`/admin/players/${T.c}/teleport`, { map: 3, x: 30 + (s % 90), y: 30 + (s % 90) }, T.adm);
    await pool.query('UPDATE characters SET energy_current=100, energy_max=100, summon_cap=2 WHERE id=$1', [T.c]);
    T.mon = (await call('/admin/content/monsters', { name: `Ours${s}`, hp_max: 80, energy_max: 20, armor: 1, strength: 4, locomotion: ['land'] }, T.adm)).j.id;
    await pool.query("INSERT INTO monster_slots(monster_id, slot) VALUES ($1,'head'),($1,'weapon_main')", [T.mon]);
    const sp = (await call('/admin/content/spells', { name: `Hurlement${s}`, energyCost: 0, shop: false, effects: { summon: { kind: 'monster', refId: T.mon } } }, T.adm)).j.id;
    await call(`/admin/players/${T.c}/grant`, { kind: 'spell', refId: sp }, T.adm);
    expect((await call('/spells/cast', { characterId: T.c, spellId: sp }, T.tk)).status).toBe(200);
    T.sm = (await pool.query('SELECT id FROM summons WHERE owner_id=$1', [T.c])).rows[0].id;
    T.helm = await item({ name: 'Heaume', slot: 'head', armor: 3 }); T.ring = await item({ name: 'Anneau', slot: 'ring', agility_bonus: 1 });
    T.axe = await item({ name: 'Hache', slot: 'weapon', weapon_damage: 3, energy_cost: 2 });
    for (const id of [T.helm, T.ring, T.axe]) await call(`/admin/players/${T.c}/items`, { itemId: id }, T.adm);
  });

  test('équiper depuis le sac sur les parties de son type ; refus hors partie ; caractéristiques ; retirer → sac', async () => {
    const g0 = (await call(`/summons/${T.sm}/gear/${T.c}`, undefined, T.tk)).j;
    expect(g0.slots.sort()).toEqual(['head', 'weapon_main']);
    expect(g0.bag.find((i: any) => i.id === T.ring).fits).toEqual([]); expect(g0.bag.find((i: any) => i.id === T.helm).fits).toEqual(['head']);
    expect((await call(`/summons/${T.sm}/equip`, { characterId: T.c, itemId: T.ring, slot: 'ring_l' }, T.tk)).status).toBe(400);
    expect((await call(`/summons/${T.sm}/equip`, { characterId: T.c, itemId: T.helm, slot: 'head' }, T.tk)).status).toBe(200);
    expect((await call(`/summons/${T.sm}/equip`, { characterId: T.c, itemId: T.axe, slot: 'weapon_main' }, T.tk)).status).toBe(200);
    expect((await bag()).some((r: any) => r.item_id === T.helm)).toBe(false);
    const g = (await call(`/summons/${T.sm}/gear/${T.c}`, undefined, T.tk)).j;
    expect(g.summon).toMatchObject({ armor: 4, damage: 12, weapon: `Hache${s}` });   // 1 + 3 ; hache 3 × force 4
    expect(g.worn.map((w: any) => w.slot).sort()).toEqual(['head', 'weapon_main']);
    const { loadTarget } = await import('../../src/game/combatlib'); const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE summon_id=$1', [T.sm]);
    expect((await loadTarget(pool, p))!.armor).toBe(4);
    // verrou (règles générales, délai « monstre ») : 2 h → refus ; 0 → retrait permis ; délai « personnage » distinct
    const rules = (await call('/admin/content/rules', undefined, T.adm)).j, put = (v: any) => call('/admin/content/rules', { death_loss_pct: rules.death_loss_pct, gate_bonus: rules.gate_bonus, ...v }, T.adm, 'PUT');
    expect(rules).toMatchObject({ equip_lock_h: expect.any(Number), summon_equip_lock_h: expect.any(Number) });
    expect((await put({ summon_equip_lock_h: 2 })).status).toBe(200);
    expect((await call(`/summons/${T.sm}/gear/${T.c}`, undefined, T.tk)).j.worn.find((w: any) => w.slot === 'weapon_main').lock_seconds).toBeGreaterThan(7000);
    const lk = await call(`/summons/${T.sm}/unequip`, { characterId: T.c, slot: 'weapon_main' }, T.tk); expect(lk.status).toBe(409); expect(lk.j.error).toMatch(/verrouillé/);
    expect((await call(`/inventory/${T.c}`, undefined, T.tk)).j.lockHours).toBe(rules.equip_lock_h);
    expect((await put({ summon_equip_lock_h: 0 })).status).toBe(200);
    expect((await call(`/summons/${T.sm}/unequip`, { characterId: T.c, slot: 'weapon_main' }, T.tk)).status).toBe(200);
    await put({ summon_equip_lock_h: rules.summon_equip_lock_h });
    expect((await bag()).some((r: any) => r.item_id === T.axe)).toBe(true);
    // trop loin : refus
    await pool.query('UPDATE positions SET coord_x=coord_x+4 WHERE summon_id=$1', [T.sm]);
    expect((await call(`/summons/${T.sm}/equip`, { characterId: T.c, itemId: T.axe, slot: 'weapon_main' }, T.tk)).status).toBe(409);
    await pool.query('UPDATE positions SET coord_x=coord_x-4 WHERE summon_id=$1', [T.sm]);
  });

  test('coût en énergie : arme portée = coût d\'attaque ; objet utilisé = énergie dépensée', async () => {
    expect((await call(`/characters/${T.c}`, undefined, T.tk)).j.attack_cost).toBe(5);
    await pool.query("UPDATE character_items SET equipped_slot='weapon_main' WHERE ctid=(SELECT ctid FROM character_items WHERE character_id=$1 AND item_id=$2 LIMIT 1)", [T.c, T.axe]);
    expect((await call(`/characters/${T.c}`, undefined, T.tk)).j.attack_cost).toBe(2);
    const sc = await item({ name: 'Sacoche', slot: 'scroll', data: { kind: 'bag', add: 1, max: 99 }, energy_cost: 7 });
    await call(`/admin/players/${T.c}/items`, { itemId: sc }, T.adm);
    const e0 = (await pool.query('SELECT energy_current FROM characters WHERE id=$1', [T.c])).rows[0].energy_current;
    const r = await call('/inventory/use', { characterId: T.c, itemId: sc }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await pool.query('SELECT energy_current FROM characters WHERE id=$1', [T.c])).rows[0].energy_current).toBe(e0 - 7);
  });

  test('mort : son équipement tombe au sol, ramassable par un autre joueur à côté ; une invocation équipée n\'est pas oubliée au repos', async () => {
    const { forgetRested } = await import('../../src/game/spellSummon');
    await call(`/summons/${T.sm}/recall`, { characterId: T.c }, T.tk); await pool.query('UPDATE summons SET hp_current=hp_max, energy_current=energy_max WHERE id=$1', [T.sm]);
    await forgetRested(pool); expect((await pool.query('SELECT 1 FROM summons WHERE id=$1', [T.sm])).rowCount).toBe(1);   // casque porté : gardée
    await call(`/summons/${T.sm}/return`, { characterId: T.c }, T.tk);
    const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE summon_id=$1', [T.sm]);
    const { loadTarget, applyDamage } = await import('../../src/game/combatlib');
    expect((await applyDamage(pool, (await loadTarget(pool, p))!, 100000, T.c2)).killed).toBe(true);
    const cell = (await call(`/map/3/cell?x=${p.coord_x}&y=${p.coord_y}`, undefined, T.tk2)).j;
    expect(cell.ground).toEqual([expect.objectContaining({ item_id: T.helm, n: 1 })]);
    let nb: any = null;   // case voisine libre pour l'autre joueur
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!nb && !(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x=$1 AND coord_y=$2 AND item_id IS NULL', [p.coord_x + dx, p.coord_y + dy])).rowCount) nb = { x: p.coord_x + dx, y: p.coord_y + dy };
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.c2, nb.x, nb.y]);
    expect((await call('/actions/pickup', { characterId: T.c2, itemId: T.helm, x: nb.x + (nb.x - p.coord_x) * 3, y: nb.y + (nb.y - p.coord_y) * 3 }, T.tk2)).status).toBe(409);
    const r = await call('/actions/pickup', { characterId: T.c2, itemId: T.helm, x: p.coord_x, y: p.coord_y }, T.tk2); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await pool.query('SELECT 1 FROM character_items WHERE character_id=$1 AND item_id=$2', [T.c2, T.helm])).rowCount).toBe(1);
    expect((await call(`/map/3/cell?x=${p.coord_x}&y=${p.coord_y}`, undefined, T.tk2)).j.ground).toEqual([]);
  });
});
