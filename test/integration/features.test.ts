import './_admin';
import './_harvest';
import { describe, test, expect, beforeAll } from 'vitest'; import { summonAndRide } from './_ride';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });   // sorts offensifs : jamais esquivés ici
describe.skipIf(!process.env.DATABASE_URL)('Fonctionnalités du dépôt', () => {
  let app: any, pool: any; const s = Date.now(); const T: any = {};
  beforeAll(async () => { app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; });
  const call = async (path: string, body?: any, tk?: string, method?: string) => { const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, j: await r.json().catch(() => null) }; };
  const mk = async (n: string, race: string) => { const e = `${n}${s}@x.fr`, r = await call('/auth/register', { email: e, password: 'Lune-Brisee-2026!' }); const c = await call('/characters', { pseudo: `${n}${s}`.slice(0, 20), race }, r.j.token); if (c.status !== 200) throw new Error(JSON.stringify(c.j)); return { tk: r.j.token, id: c.j.id, pseudo: `${n}${s}`.slice(0, 20) }; };
  beforeAll(async () => { T.a = await mk('fa', 'human'); T.b = await mk('fb', 'angel');
    const ae = process.env.ADMIN_EMAIL ?? 'admin@ange.local'; let r = await call('/auth/register', { email: ae, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email: ae, password: 'Lune-Brisee-2026!' }); T.adm = r.j.token; });
  test('kit de départ + stats d\'équipement (armure, dégâts = arme × (Force − requis))', async () => {
    const me = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j; expect(me.gold).toBe(150); expect(me.stats.damage).toBe(1);
    const inv = (await call(`/inventory/${T.a.id}`, undefined, T.a.tk)).j; const id = (n: string) => inv.items.find((i: any) => i.name === n).id;
    for (const [n, slot] of [['Épée Sanctifiée', 'weapon_main'], ['Écu de la Garde', 'weapon_off'], ['Casque de Fer Forgé', 'head'], ['Plastron du Lion', 'chest']]) expect((await call('/inventory/equip', { characterId: T.a.id, itemId: id(n), slot }, T.a.tk)).status).toBe(200);
    const st = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j.stats; expect(st.armor).toBe(20); expect(st.reqStrength).toBe(6); expect(st.damage).toBe(3 * (5 - 6 < 0 ? 0 : 5 - 6) || 1);
  });
  test('équipement : armure physique/magique, verrou de 12 h par pièce', async () => {
    const inv = (await call(`/inventory/${T.a.id}`, undefined, T.a.tk)).j, st = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j.stats;
    expect(st.magicArmor).toBe(0); expect(st.weaponDamage).toBe(3); expect(inv.lockHours).toBe(12);
    const helm = inv.items.find((i: any) => i.name === 'Casque de Fer Forgé'); expect(helm.lock_seconds).toBeGreaterThan(11 * 3600);
    const r = await call('/inventory/equip', { characterId: T.a.id, itemId: helm.id, slot: null }, T.a.tk); expect(r.status).toBe(409); expect(r.j.error).toContain('verrouillé');
    await pool.query("UPDATE character_items SET equipped_at = now() - interval '13 hours' WHERE character_id=$1", [T.a.id]);
    expect((await call('/inventory/equip', { characterId: T.a.id, itemId: helm.id, slot: null }, T.a.tk)).status).toBe(200);
    expect((await call('/inventory/equip', { characterId: T.a.id, itemId: helm.id, slot: 'head' }, T.a.tk)).status).toBe(200);          // remis : de nouveau verrouillé
    const again = (await call(`/inventory/${T.a.id}`, undefined, T.a.tk)).j.items.find((i: any) => i.id === helm.id); expect(again.lock_seconds).toBeGreaterThan(11 * 3600);
    await pool.query('INSERT INTO character_items(character_id,item_id) SELECT $1,id FROM items WHERE name=\'Robe de Lumière\'', [T.a.id]);
    expect((await call(`/inventory/${T.a.id}`, undefined, T.a.tk)).j.items.find((i: any) => i.name === 'Robe de Lumière').magic_armor).toBe(8);
  });
  test('sorts : invocation, limite, prise de contrôle, retour au héros', async () => {
    expect((await call(`/spells/${T.a.id}`, undefined, T.a.tk)).j.spells).toHaveLength(0);                                    // aucun sort appris au départ : catégorie vide
    // les 4 sorts d'origine (convertis en effets précis, migration 63) ; d'autres fichiers de test en créent en parallèle
    await pool.query("INSERT INTO character_spells(character_id,spell_id) SELECT $1,id FROM spells WHERE name IN ('Invocation : Golem d’Éther','Lien d’Invocateur','Fureur Céleste','Trait de Lumière')", [T.a.id]);
    const me = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j, sp = (await call(`/spells/${T.a.id}`, undefined, T.a.tk)).j; expect(sp.spells).toHaveLength(4);
    const golem = sp.spells.find((x: any) => x.effects?.summon?.kind === 'monster'), cast = (x: number, y: number) => call('/spells/cast', { characterId: T.a.id, spellId: golem.id, x, y }, T.a.tk);
    let r = { status: 0 }; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) { r = await cast(me.pos.x + dx, me.pos.y + dy); if (r.status === 200) break; } expect(r.status).toBe(200);
    expect((await cast(me.pos.x, me.pos.y)).status).toBe(409);                                    // case adjacente obligatoire / limite d'invocations
    const sm = (await call(`/summons/${T.a.id}`, undefined, T.a.tk)).j[0]; expect(sm.name).toContain('Golem');
    expect((await call('/summons/control', { characterId: T.a.id, summonId: sm.id }, T.a.tk)).status).toBe(200);
    const c = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j; expect(c.actor.kind).toBe('summon'); expect(c.actor.pos.x).toBe(sm.x);
    expect((await call('/summons/control', { characterId: T.a.id, summonId: null }, T.a.tk)).status).toBe(200); expect((await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j.actor.kind).toBe('hero');
  });
  test('invocation montée : énergie séparée (seuls les déplacements paient l\'invocation montée)', async () => {
    await pool.query('DELETE FROM summons WHERE owner_id=$1', [T.a.id]);   // invocations des tests précédents (limite)
    const r = await summonAndRide(call, T.adm, T.a.id, T.a.tk, { name: `Destrier${s}`, energy_max: 90, size: 1 });
    let me = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j; expect(me.actor.energy_max).toBe(me.energy_max); expect(me.mount.energy_max).toBe(90); expect(me.mount.summon_id).toBe(r.summon.id);
    const e0 = me.energy_current, m0 = me.mount.energy_current; let moved = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) { if ((await call('/actions/move', { characterId: T.a.id, x: me.pos.x + dx, y: me.pos.y + dy }, T.a.tk)).status === 200) { moved = true; break; } }
    me = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j; if (moved) { expect(me.mount.energy_current).toBeLessThan(m0); expect(me.energy_current).toBe(e0); }
    expect((await call('/actions/gather', { characterId: T.a.id }, T.a.tk)).status).toBe(200);                                 // l'action utilise l'énergie du personnage
    me = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j; expect(me.energy_current).toBe(e0 - 4);
    expect((await call('/summons/dismount', { characterId: T.a.id }, T.a.tk)).status).toBe(200);
  });
  test('parchemins : aucun au départ ; plus de navire (c\'était une monture)', async () => {
    expect((await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j.scrolls).toEqual({});
    expect((await call('/buildings/place', { characterId: T.a.id, kind: 'ship' }, T.a.tk)).status).toBe(400);
    expect((await pool.query("SELECT 1 FROM items WHERE name='Parchemin de navire'")).rowCount).toBe(0);
  });
  test('confidentialité : état de forme sans PV exacts', async () => {
    const pa = (await call(`/characters/${T.a.id}`, undefined, T.a.tk)).j.pos; const cell = (await call(`/map/${pa.map_id}/cell?x=${pa.x}&y=${pa.y}&details=1`, undefined, T.b.tk)).j.entity;
    expect(cell.health).toBe('En pleine forme'); expect(cell.hp_current).toBeUndefined(); expect(cell.chp).toBeUndefined(); expect(cell.visibleGear).toBeDefined();
  });
  test('guilde : rangs, droits, postulants, forum filtré par rang', async () => {
    const g = await call('/guilds', { characterId: T.a.id, name: `Aube${s}`, tag: 'AUBE' }, T.a.tk); expect(g.status).toBe(200);
    expect((await call('/guilds/apply', { characterId: T.b.id, name: `Aube${s}` }, T.b.tk)).status).toBe(200);
    let st = (await call(`/guilds/${T.a.id}`, undefined, T.a.tk)).j; expect(st.me.leader).toBe(true); expect(st.applicants).toHaveLength(1); expect(st.ranks.map((r: any) => r.name)).toEqual(['Chef', 'Officier', 'Membre']);
    expect((await call(`/guilds/applicants/${st.applicants[0].id}/answer`, { characterId: T.a.id, accept: true }, T.a.tk)).status).toBe(200);
    expect((await call('/guilds/folders', { characterId: T.a.id, name: 'Secret', visibleRanks: ['Chef'] }, T.a.tk)).status).toBe(200);
    expect((await call('/guilds/folders', { characterId: T.a.id, name: 'Public', visibleRanks: ['Chef', 'Membre'] }, T.a.tk)).status).toBe(200);
    const vb = (await call(`/guilds/${T.b.id}`, undefined, T.b.tk)).j; expect(vb.me.rank).toBe('Membre'); expect(vb.folders.map((f: any) => f.name)).toEqual(['Public']); expect(vb.applicants).toEqual([]);
    expect((await call('/guilds/invite', { characterId: T.b.id, pseudo: 'x' }, T.b.tk)).status).toBe(403);                 // droit manquant
    expect((await call('/guilds/presentation', { characterId: T.b.id, mantra: 'non' }, T.b.tk)).status).toBe(403);           // réservé au Chef
    expect((await call('/guilds/presentation', { characterId: T.a.id, mantra: 'x'.repeat(121) }, T.a.tk)).status).toBe(400);  // 120 caractères max
    expect((await call('/guilds/presentation', { characterId: T.a.id, mantra: 'Pour l’aube', description: 'mot '.repeat(1001) }, T.a.tk)).status).toBe(400);
    expect((await call('/guilds/ranks', { characterId: T.a.id, name: 'Sénéchal', permissions: { send_invites: true } }, T.a.tk)).status).toBe(200);
  });
  test('boutique : réserve de la faction + mail avec objet', async () => {
    const shop = (await call('/shop', undefined, T.a.tk)).j; expect(shop.items[0].stock).toBeGreaterThan(0); expect(shop.spells).toBeUndefined();   // sorts vendus par leur parchemin (migration 52)
    expect((await call('/messages', { characterId: T.a.id, channel: 'mail', to: T.b.pseudo, subject: 'Salut', body: 'Hello' }, T.a.tk)).status).toBe(200);
    expect((await call(`/messages/${T.b.id}/mail`, undefined, T.b.tk)).j[0].subject).toBe('Salut');
  });
  test('améliorations par paliers', async () => { const u = (await call(`/characters/${T.a.id}/upgrades`, undefined, T.a.tk)).j; const f = u.find((x: any) => x.stat === 'strength'); expect(f.nextCost).toBe(50); expect(f.tier).toBe(1); });
});
