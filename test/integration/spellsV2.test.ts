import './_admin'; import { quietSpot } from './_spot';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
beforeAll(async () => { (await import('../../src/game/rules')).rng.roll = () => 0; });   // sorts offensifs : jamais esquivés ici
// Migration 63 : sorts v2 (durée : par heure + instantané ; caractéristiques temporaires / définitives), conditions (prix du lanceur,
// aussi pour les objets), plafond (nombre / %), alliés par race (règles générales), parchemins réservés (races, rang), invocation
// rappelée à l'échéance, sorts historiques convertis.
describe.skipIf(!process.env.DATABASE_URL)('Sorts v2 : durée, conditions, plafond, alliés, parchemins', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const spell = async (b: any) => { const r = await call('/admin/content/spells', { energyCost: 0, ...b, name: `${b.name}${s}` }, T.adm); expect(r.status, JSON.stringify(r.j)).toBe(200); await call(`/admin/players/${T.a}/grant`, { kind: 'spell', refId: r.j.id }, T.adm); return r.j; };
  const ch = async (id: number) => (await pool.query('SELECT * FROM characters WHERE id=$1', [id])).rows[0];
  const near = async () => { const { rows: [p] } = await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE character_id=$1', [T.a]); return p; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.atk = await login(`v2${s}a@x.fr`); T.a = (await call('/characters', { pseudo: `v2a${s}`, race: 'human' }, T.atk)).j.id;
    T.btk = await login(`v2${s}b@x.fr`); T.b = (await call('/characters', { pseudo: `v2b${s}`, race: 'human' }, T.btk)).j.id;
    T.res = (await call('/admin/catalog', undefined, T.adm)).j.resources[0].id;
    await call(`/admin/players/${T.a}/teleport`, { map: 3, ...await quietSpot(pool, 3) }, T.adm);
    const p = await near(); let c: any = null;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) if (!c && !(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x=$1 AND coord_y=$2', [p.x + dx, p.y + dy])).rowCount) c = { x: p.x + dx, y: p.y + dy };
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.b, c.x, c.y]); T.bpos = c;
    await pool.query('UPDATE characters SET hp_current=200, hp_max=400, energy_current=300, energy_max=300, strength=10, summon_cap=1 WHERE id = ANY($1)', [[T.a, T.b]]);
    T.rules = (await call('/admin/content/rules', undefined, T.adm)).j;
  });
  afterAll(async () => {   // règles rétablies
    if (T.rules) await call('/admin/content/rules', { death_loss_pct: T.rules.death_loss_pct, gate_bonus: T.rules.gate_bonus, race_pvp: T.rules.race_pvp ?? {} }, T.adm, 'PUT');
  });

  test('sorts historiques convertis : effets précis, plus de genre', async () => {
    const { rows } = await pool.query("SELECT name, effects FROM spells WHERE name IN ('Trait de Lumière', 'Lien d’Invocateur', 'Fureur Céleste', 'Invocation : Golem d’Éther')");
    const by = Object.fromEntries(rows.map((r: any) => [r.name, r.effects]));
    if (!rows.length) return;
    expect(by['Trait de Lumière']).toMatchObject({ target: 'single', range: 4, damage: 45 });
    expect(by['Lien d’Invocateur']).toMatchObject({ range: 0, stats: [{ stat: 'summon_cap', value: 1 }] });
    expect(by['Fureur Céleste']).toMatchObject({ range: 0, durationH: 1 });
    expect(by['Invocation : Golem d’Éther'].summon).toMatchObject({ kind: 'monster' });
  });

  test('durée : dégâts instantanés au lancer + dégâts par heure ; sans durée : instantané ; caractéristiques temporaires / définitives', async () => {
    const dot = await spell({ name: 'Brûlure', effects: { target: 'single', range: 3, affects: 'all', damage: 6, instantDamage: 20, durationH: 2 } });
    const hp0 = (await ch(T.b)).hp_current;
    expect((await call('/spells/cast', { characterId: T.a, spellId: dot.id, ...T.bpos }, T.atk)).status).toBe(200);
    expect((await ch(T.b)).hp_current).toBe(hp0 - 20);   // instantané (armure magique 0)
    const { rows: [d] } = await pool.query("SELECT damage_per_h FROM spell_dots WHERE target_kind='character' AND target_id=$1 AND spell_id=$2", [T.b, dot.id]); expect(d.damage_per_h).toBe(6);
    const { hourlySpellEffects } = await import('../../src/game/spellTick'); await hourlySpellEffects();
    expect((await ch(T.b)).hp_current).toBe(hp0 - 26);
    const buff = await spell({ name: 'Vigueur', effects: { target: 'single', range: 0, stats: [{ stat: 'strength', value: 3 }], durationH: 1 } });
    const perm = await spell({ name: 'Éveil', effects: { target: 'single', range: 0, stats: [{ stat: 'pact_cap', value: 1 }, { stat: 'summon_cap', value: 1 }] } });
    expect((await call('/spells/cast', { characterId: T.a, spellId: buff.id }, T.atk)).status).toBe(200);
    expect((await call('/spells/cast', { characterId: T.a, spellId: perm.id }, T.atk)).status).toBe(200);
    const a = await ch(T.a); expect(a.strength).toBe(13); expect(a.pact_cap).toBe(1); expect(a.summon_cap).toBe(2);
    expect((await pool.query("SELECT count(*)::int n FROM temp_buffs WHERE character_id=$1 AND source=$2", [T.a, `spell:${buff.id}`])).rows[0].n).toBe(1);   // temporaire
    expect((await pool.query("SELECT count(*)::int n FROM temp_buffs WHERE character_id=$1 AND source=$2", [T.a, `spell:${perm.id}`])).rows[0].n).toBe(0);   // définitif
  });

  test('conditions : ressources consommées, objet porté, dégâts et perte de caractéristique (temporaire) ; refus détaillé', async () => {
    const it = (await call('/admin/content/items', { name: `Sceptre${s}`, slot: 'weapon', rarity: 'commun' }, T.adm)).j.id;
    const sp = await spell({ name: 'Rituel', effects: { target: 'single', range: 0, heal: 1 },
      conditions: { resources: [{ id: T.res, qty: 2, consume: true }], items: [{ itemId: it, mode: 'worn' }], instantDamage: 15, damage: 4, durationH: 2, stats: [{ stat: 'agility', value: 2 }] } });
    const no = await call('/spells/cast', { characterId: T.a, spellId: sp.id }, T.atk); expect(no.status).toBe(403); expect(no.j.error).toMatch(/il manque/);
    await call(`/admin/players/${T.a}`, { resources: { [T.res]: 5 } }, T.adm, 'PUT');
    await pool.query("INSERT INTO character_items(character_id,item_id,equipped_slot) VALUES ($1,$2,'weapon_main')", [T.a, it]);
    const a0 = await ch(T.a);
    const r = await call('/spells/cast', { characterId: T.a, spellId: sp.id }, T.atk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    const a1 = await ch(T.a);
    expect(a1.resources[T.res]).toBe(3); expect(a1.agility).toBe(a0.agility - 2); expect(a1.hp_current).toBe(a0.hp_current - 15 + 1);
    expect((await pool.query("SELECT damage_per_h FROM spell_dots WHERE target_kind='character' AND target_id=$1 AND spell_id=$2 AND caster_id=$1", [T.a, sp.id])).rows[0].damage_per_h).toBe(4);
    const dots = (await call(`/characters/${T.a}`, undefined, T.atk)).j.dots;   // affiché au joueur : montant, temps restant, origine
    expect(dots.find((x: any) => x.name === `Rituel${s}`)).toMatchObject({ damage_per_h: 4, heal_per_h: 0 });
    expect(dots.find((x: any) => x.name === `Rituel${s}`).left_s).toBeGreaterThan(7000);
    expect((await pool.query("SELECT delta FROM temp_buffs WHERE character_id=$1 AND source=$2", [T.a, `spell:${sp.id}`])).rows[0].delta).toBe(-2);
  });

  test('objet : conditions à l\'utilisation ; plafond (nombre de détenteurs) à l\'achat / la fabrication', async () => {
    const sc = (await call('/admin/content/items', { name: `Grimoire${s}`, slot: 'scroll', rarity: 'commun', data: { kind: 'bag', add: 1, max: 99 }, conditions: { resources: [{ id: T.res, qty: 1, consume: true }] } }, T.adm)).j.id;
    await call(`/admin/players/${T.a}/items`, { itemId: sc }, T.adm); await call(`/admin/players/${T.a}`, { resources: {} }, T.adm, 'PUT');
    expect((await call('/inventory/use', { characterId: T.a, itemId: sc }, T.atk)).status).toBe(403);
    await call(`/admin/players/${T.a}`, { resources: { [T.res]: 1 } }, T.adm, 'PUT');
    expect((await call('/inventory/use', { characterId: T.a, itemId: sc }, T.atk)).status).toBe(200);
    // plafond : 1 détenteur ; A le détient → B est refusé ; pourcentage : 0 % → personne de nouveau
    const rare = (await call('/admin/content/items', { name: `Relique${s}`, slot: 'amulet', rarity: 'rare', cap_mode: 'count', cap_value: 1 }, T.adm)).j.id;
    await call(`/admin/players/${T.a}/items`, { itemId: rare }, T.adm);
    const rc = await call('/admin/content/recipes', { newScrollName: `Plan relique ${s}`, targetKind: 'item', targetId: rare }, T.adm);
    await call(`/admin/players/${T.b}/items`, { itemId: rc.j.scroll_item_id }, T.adm);
    const r = await call('/craft', { characterId: T.b, recipeId: rc.j.id }, T.btk); expect(r.status).toBe(409); expect(r.j.error).toMatch(/plafond/);
    expect((await call('/craft', { characterId: T.a, recipeId: rc.j.id }, T.atk)).status).not.toBe(409);   // déjà détenteur : jamais bloqué (ici : pas de parchemin → 403)
    await call(`/admin/content/items/${rare}`, { cap_mode: 'percent', cap_value: 100 }, T.adm, 'PUT');
    expect((await call('/craft', { characterId: T.b, recipeId: rc.j.id }, T.btk)).status).toBe(200);
  });

  test('parchemin réservé : races et rang minimum', async () => {
    const target = await spell({ name: 'Savoir', effects: { target: 'single', range: 0, heal: 1 } });
    const rc = await call('/admin/content/recipes', { newScrollName: `Parchemin savoir ${s}`, targetKind: 'spell', targetId: target.id, races: ['demon'], minRank: null }, T.adm);
    expect(rc.status, JSON.stringify(rc.j)).toBe(200);
    await call(`/admin/players/${T.b}/items`, { itemId: rc.j.scroll_item_id }, T.adm);
    const no = await call('/craft', { characterId: T.b, recipeId: rc.j.id }, T.btk); expect(no.status).toBe(403); expect(no.j.error).toMatch(/Démons/);
    expect((await call(`/craft/${T.b}`, undefined, T.btk)).j.find((x: any) => x.id === rc.j.id).blocked).toMatch(/réservé/);
    await call(`/admin/content/recipes/${rc.j.id}`, { targetKind: 'spell', targetId: target.id, races: ['human'], minRank: 9 }, T.adm, 'PUT');
    expect((await call('/craft', { characterId: T.b, recipeId: rc.j.id }, T.btk)).j.error).toMatch(/rang 9/);
    await call(`/admin/content/recipes/${rc.j.id}`, { targetKind: 'spell', targetId: target.id, races: ['human'], minRank: 0 }, T.adm, 'PUT');
    expect((await call('/craft', { characterId: T.b, recipeId: rc.j.id }, T.btk)).status).toBe(200);
  });

  test('alliés et ennemis : la règle « Races qui peuvent s’attaquer » fait foi (l’ancien réglage « Alliés et ennemis » a disparu)', async () => {
    const heal = await spell({ name: 'Bénédiction', effects: { target: 'single', range: 3, affects: 'allies', heal: 10 } }), hurt = await spell({ name: 'Morsure', effects: { target: 'single', range: 3, affects: 'enemies', damage: 1 } });
    const cast = (id: number) => call('/spells/cast', { characterId: T.a, spellId: id, ...T.bpos }, T.atk), pvp = (l: string[]) => call('/admin/content/rules', { death_loss_pct: T.rules.death_loss_pct, gate_bonus: T.rules.gate_bonus, race_pvp: { ...T.rules.race_pvp, 3: l } }, T.adm, 'PUT');
    const race = async (r: string) => pool.query('UPDATE characters SET race=$2, specialization_id=(SELECT id FROM specializations WHERE race=$2 ORDER BY current_rank LIMIT 1) WHERE id=$1', [T.b, r]);
    expect(T.rules.races[0].allies).toBeUndefined();
    await pvp([]); expect((await cast(heal.id)).status).toBe(200); expect((await cast(hurt.id)).status).toBe(200);   // même race : soignable, et attaquable puisque rien ne l'interdit
    await pvp(['human|human']); const no = await cast(hurt.id); expect(no.status).toBe(403); expect(no.j.error).toMatch(/ne peuvent pas s'attaquer/); expect((await cast(heal.id)).status).toBe(200);
    await race('demon'); expect((await cast(heal.id)).status).toBe(409);   // autre race, attaquable : pas alliée
    await pvp(['demon|human']); expect((await cast(heal.id)).status).toBe(200); expect((await cast(hurt.id)).status).toBe(403);   // races en paix sur cette carte : alliées
    await race('human');
  });

  test('invocation à durée : rappelée (en réserve) à l\'échéance, pas supprimée', async () => {
    const mon = (await call('/admin/content/monsters', { name: `Lynx${s}`, hp_max: 30, energy_max: 10, locomotion: ['land'] }, T.adm)).j.id;
    const sp = await spell({ name: 'Appel bref', effects: { target: 'single', range: 1, summon: { kind: 'monster', refId: mon }, durationH: 3 } });
    await pool.query('DELETE FROM summons WHERE owner_id=$1', [T.a]);
    expect((await call('/spells/cast', { characterId: T.a, spellId: sp.id }, T.atk)).status).toBe(200);
    const { rows: [sm] } = await pool.query('SELECT id FROM summons WHERE owner_id=$1 AND monster_id=$2', [T.a, mon]);
    await pool.query("UPDATE spell_summons SET until=now()-interval '1 minute' WHERE ref_id=$1 AND kind='monster'", [sm.id]);
    const { expireSummons } = await import('../../src/game/spellSummon'); await expireSummons(pool);
    const { rows: [after] } = await pool.query('SELECT s.recalled_at, p.id pos FROM summons s LEFT JOIN positions p ON p.summon_id=s.id WHERE s.id=$1', [sm.id]);
    expect(after.recalled_at).not.toBeNull(); expect(after.pos).toBeNull();
  });
});
