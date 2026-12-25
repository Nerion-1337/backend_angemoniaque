import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// IA des monstres, partie 1 (migration 74) : zones d'aggro / de combat / de fuite, attaque par défaut, réglages admin.
describe.skipIf(!process.env.DATABASE_URL)('IA des monstres', () => {
  let app: any, pool: any, ai: any, rules: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const put = (id: number, dx: number, dy: number) => pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [id, T.at.x + dx, T.at.y + dy]);
  const hp = async (id: number) => (await pool.query('SELECT hp_current FROM characters WHERE id=$1', [id])).rows[0].hp_current;
  const mpos = async () => (await pool.query('SELECT coord_x x, coord_y y FROM positions WHERE monsters_id=$1', [T.m])).rows[0];
  const tick = () => ai.monsterAiTick([T.m]);
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; ai = await import('../../src/game/monsterAi'); rules = await import('../../src/game/rules');
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.atk = await login(`ia${s}@x.fr`); T.a = (await call('/characters', { pseudo: `ia${s}`, race: 'human' }, T.atk)).j.id;
    T.btk = await login(`ib${s}@x.fr`); T.b = (await call('/characters', { pseudo: `ib${s}`, race: 'demon' }, T.btk)).j.id;
    T.type = (await call('/admin/content/monsters', { name: `Loup${s}`, hp_max: 100, hp_current: 100, energy_max: 100, recovery: 0, strength: 3, agility: 10, range: 1, ai_aggro: 2, ai_combat: 4, ai_flee: 5, ai_flee_hp: 30 }, T.adm)).j;
    for (let i = 0; i < 300 && !T.m; i++) {   // zone libre de 13×13 sur le Monde des Morts, case de pose praticable
      const x = 20 + ((s + i * 37) % 100), y = 20 + ((s * 3 + i * 11) % 100);
      if ((await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 6, x + 6, y - 6, y + 6])).rowCount) continue;
      const r = await call('/admin/bestiary/place', { monsterId: T.type.id, mapId: 3, x, y }, T.adm); if (r.status === 200) { T.m = r.j.id; T.at = { x, y }; }
    }
    await put(T.a, 6, 6); await put(T.b, -6, -6);
    await pool.query('UPDATE characters SET energy_current=100, hp_current=hp_max WHERE id = ANY($1)', [[T.a, T.b]]);
    rules.rng.roll = () => 0;   // toujours touché
  });
  afterAll(async () => { rules.rng.roll = () => Math.random() * 100; await pool.query('DELETE FROM positions WHERE monsters_id=$1', [T.m]); });

  test('réglages : valeurs générales (aggro ⊂ combat) et zones par type, vide = valeur générale', async () => {
    const g = (await call('/admin/content/monster-ai', undefined, T.adm)).j; expect(g).toMatchObject({ intervalS: expect.any(Number), aggro: expect.any(Number) });
    expect((await call('/admin/content/monster-ai', { ...g, aggro: 9, combat: 3 }, T.adm, 'PUT')).status).toBe(400);
    expect((await call('/admin/content/monster-ai', g, T.adm, 'PUT')).status).toBe(200);
    expect((await call('/admin/content/monster-ai', undefined, T.atk)).status).toBe(403);
    expect(T.type).toMatchObject({ ai_aggro: 2, ai_combat: 4, ai_flee: 5, ai_flee_hp: 30 });
    expect((await call(`/admin/content/monsters/${T.type.id}`, { ai_flee: null }, T.adm, 'PUT')).j.ai_flee).toBeNull();
    await call(`/admin/content/monsters/${T.type.id}`, { ai_flee: 5 }, T.adm, 'PUT');
  });
  test('personne près de lui : il ne fait rien', async () => {
    expect(await tick()).toBe(0); expect(await mpos()).toEqual(T.at);
  });
  test('zone d\'aggro : attaque le personnage qui y entre (attaque par défaut = sa Force)', async () => {
    await put(T.a, 1, 0); const before = await hp(T.a);
    const en = async () => (await pool.query('SELECT energy_current e FROM monsters WHERE id=$1', [T.m])).rows[0].e;
    expect(await tick()).toBe(1); expect(await hp(T.a)).toBe(before - 3); expect(await en()).toBe(95);   // attaque à mains nues : 5 d'énergie
    await pool.query('UPDATE monsters SET energy_current=4 WHERE id=$1', [T.m]);
    await tick(); expect(await hp(T.a)).toBe(before - 3); expect(await en()).toBe(4);   // plus assez d'énergie : il n'attaque pas
    await pool.query('UPDATE monsters SET energy_current=100 WHERE id=$1', [T.m]);
    expect((await pool.query('SELECT action FROM history_action WHERE character_id=$1 ORDER BY id DESC LIMIT 1', [T.a])).rows[0].action).toMatch(/Attaqué par Loup.* -3 PV/);
    await put(T.a, 6, 6);
  });
  test('hors aggro sans l\'avoir attaqué : ignoré ; attaquant : poursuivi dans la zone de combat, oublié au-delà', async () => {
    await put(T.b, 3, 0); await tick(); expect(await mpos()).toEqual(T.at);   // 3 > aggro 2
    await put(T.b, 1, 0); expect((await call('/combat/attack', { characterId: T.b, targetMonsterId: T.m }, T.btk)).status).toBe(200);
    const e0 = (await pool.query('SELECT energy_current e FROM monsters WHERE id=$1', [T.m])).rows[0].e;
    await put(T.b, 4, 0); await tick(); expect(await mpos()).toEqual({ x: T.at.x + 1, y: T.at.y });   // poursuite
    expect((await pool.query('SELECT energy_current e FROM monsters WHERE id=$1', [T.m])).rows[0].e).toBeLessThan(e0);   // le pas coûte de l'énergie, comme pour un joueur
    await put(T.b, 6, 0); await tick();   // sorti de la zone de combat (4) : menace oubliée, retour
    expect((await pool.query('SELECT 1 FROM monster_threats WHERE monster_id=$1', [T.m])).rowCount).toBe(0);
    expect(await mpos()).toEqual(T.at);
  });
  test('vie sous le seuil : fuit l\'attaquant sans quitter la zone de fuite', async () => {
    await put(T.b, 1, 0); await ai.noteThreat(pool, T.m, T.b);
    await pool.query('UPDATE monsters SET hp_current=20 WHERE id=$1', [T.m]); const before = await hp(T.b);
    for (let i = 0; i < 8; i++) await tick();
    const p = await mpos(); expect(p.x).toBeLessThan(T.at.x); expect(Math.max(Math.abs(p.x - T.at.x), Math.abs(p.y - T.at.y))).toBeLessThanOrEqual(5);
    expect(await hp(T.b)).toBe(before);   // il ne s'est pas battu en fuyant
    await pool.query('UPDATE monsters SET hp_current=100 WHERE id=$1', [T.m]);
  });
  test('cases au sol : le volcan brûle un monstre au sol, pas un type insensible ni un volant ; brûlure horaire jamais mortelle', async () => {
    const { terrain } = await import('../../src/game/terrain'); let v: any = null;
    for (let x = 0; x < 400 && !v; x++) for (let y = 0; y < 400 && !v; y++) if (terrain(x, y, 1).kind === 'volcano') v = { x, y };
    expect(v).toBeTruthy();
    const burn = async () => (await pool.query('SELECT burn_until > now() b FROM monsters WHERE id=$1', [T.m])).rows[0].b;
    await ai.stepEffects(pool, { id: T.m, map_id: 1, air: true, immune: false }, v); expect(await burn()).toBeNull();
    await ai.stepEffects(pool, { id: T.m, map_id: 1, air: false, immune: true }, v); expect(await burn()).toBeNull();
    await ai.stepEffects(pool, { id: T.m, map_id: 1, air: false, immune: false }, v); expect(await burn()).toBe(true);
    await pool.query('UPDATE monsters SET hp_current=5 WHERE id=$1', [T.m]);
    expect((await call('/admin/tick', {}, T.adm)).status).toBe(200);
    expect((await pool.query('SELECT hp_current FROM monsters WHERE id=$1', [T.m])).rows[0].hp_current).toBe(1);   // 5 − 10, jamais mortel
    await pool.query('UPDATE monsters SET hp_current=100, burn_until=NULL WHERE id=$1', [T.m]);
    expect((await call(`/admin/content/monsters/${T.type.id}`, { ground_immune: true }, T.adm, 'PUT')).j.ground_immune).toBe(true);
  });
  test('IA apprise (migration 85) : réglée en admin ; en combat une action permise, hors combat retour comme les règles', async () => {
    const body = { enabled: false, homeX: T.at.x, homeY: T.at.y, aggro: null, combat: null, flee: null, fleeHp: null };
    expect((await call(`/admin/bestiary/ai/${T.m}`, { ...body, mode: 'bof' }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/bestiary/ai/${T.m}`, { ...body, mode: 'learned' }, T.adm, 'PUT')).status).toBe(200);
    expect((await call('/admin/bestiary/status', undefined, T.adm)).j.instances.find((i: any) => i.id === T.m).ai_mode).toBe('learned');
    await put(T.a, 6, 6); await put(T.b, -6, -6);   // point de départ propre : monstre sur son ancrage, plein d'énergie
    await pool.query('UPDATE positions SET coord_x=$2, coord_y=$3 WHERE monsters_id=$1', [T.m, T.at.x, T.at.y]);
    await pool.query('UPDATE monsters SET energy_current=100, hp_current=hp_max WHERE id=$1', [T.m]); await pool.query('DELETE FROM monster_threats WHERE monster_id=$1', [T.m]);
    await put(T.a, 1, 0); const before = await hp(T.a);
    expect(await tick()).toBeLessThanOrEqual(1);
    const p = await mpos(), d = Math.max(Math.abs(p.x - T.at.x), Math.abs(p.y - T.at.y));
    expect(d <= 1 && (d === 1 || (await hp(T.a)) <= before)).toBe(true);   // un pas, un coup, ou rien
    await put(T.a, 6, 6); await tick(); expect(await mpos()).toEqual(T.at);   // plus d'ennemi : retour au point d'attache
    await call(`/admin/bestiary/ai/${T.m}`, { ...body, mode: 'rules' }, T.adm, 'PUT');
    await pool.query('UPDATE monsters SET energy_current=100, hp_current=hp_max WHERE id=$1', [T.m]);
  });
  test('sorts (migration 86) : zone sur deux joueurs groupés puis délai ; regain en fin de vie, force rétablie à l\'échéance', async () => {
    const id = async (n: string) => (await pool.query('SELECT id FROM spells WHERE name=$1', [n])).rows[0].id, zone = await id('Onde de choc'), boost = await id('Second souffle');
    for (const sp of [zone, boost]) await pool.query("INSERT INTO monster_spells(monster_id, spell_id, mode) VALUES ($1,$2,'active') ON CONFLICT DO NOTHING", [T.type.id, sp]);
    await pool.query('UPDATE positions SET coord_x=$2, coord_y=$3 WHERE monsters_id=$1', [T.m, T.at.x, T.at.y]);
    await pool.query('UPDATE monsters SET energy_current=100, hp_current=hp_max, strength=3 WHERE id=$1', [T.m]);
    await put(T.a, 1, 0); await put(T.b, 1, 1); const a0 = await hp(T.a), b0 = await hp(T.b);
    expect(await tick()).toBe(1);
    expect([a0 - await hp(T.a), b0 - await hp(T.b)]).toEqual([30, 30]);   // 30 de dégâts magiques chacun (toujours touché)
    expect((await pool.query('SELECT ready_at > now() + interval \'23 hours\' r FROM monster_spell_cooldowns WHERE monster_id=$1 AND spell_id=$2', [T.m, zone])).rows[0].r).toBe(true);
    expect((await pool.query('SELECT energy_current e FROM monsters WHERE id=$1', [T.m])).rows[0].e).toBe(90);
    await tick(); expect(a0 + b0 - 60 - (await hp(T.a)) - (await hp(T.b))).toBe(3);   // délai : coup normal (Force 3) sur l'un d'eux
    await pool.query('UPDATE monsters SET hp_current=20, energy_current=10 WHERE id=$1', [T.m]);
    await tick();
    expect((await pool.query('SELECT hp_current, energy_current, strength FROM monsters WHERE id=$1', [T.m])).rows[0]).toEqual({ hp_current: 100, energy_current: 50, strength: 8 });
    await pool.query('UPDATE monster_buffs SET expires_at=now() WHERE monster_id=$1', [T.m]);
    await (await import('../../src/game/spellEffects')).expireMonsterBuffs(pool);
    expect((await pool.query('SELECT strength FROM monsters WHERE id=$1', [T.m])).rows[0].strength).toBe(3);
    await pool.query('DELETE FROM monster_spells WHERE monster_id=$1 AND spell_id = ANY($2)', [T.type.id, [zone, boost]]);
    await put(T.a, 6, 6); await put(T.b, -6, -6); await pool.query('UPDATE characters SET hp_current=hp_max WHERE id = ANY($1)', [[T.a, T.b]]);
    await pool.query('UPDATE monsters SET energy_current=100, hp_current=hp_max WHERE id=$1', [T.m]);
  });
  test('berserker (migration 87) : réglé en admin, automatique selon les exemplaires chez les joueurs ; lui seul voit vie, énergie et équipement', async () => {
    const body = { enabled: false, homeX: T.at.x, homeY: T.at.y, aggro: null, combat: null, flee: null, fleeHp: null };
    const it = (await call('/admin/content/items', { name: `Arcane${s}`, slot: 'weapon', weapon_damage: 2 }, T.adm)).j.id;
    const when = [{ kind: 'item', ref: it, min: 2 }];
    expect((await call(`/admin/bestiary/ai/${T.m}`, { ...body, mode: 'learned', berserkWhen: [{ kind: 'item', ref: it, min: 0 }] }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/bestiary/ai/${T.m}`, { ...body, mode: 'learned', berserkWhen: when }, T.adm, 'PUT')).status).toBe(200);
    const row = async () => (await pool.query('SELECT * FROM monsters WHERE id=$1', [T.m])).rows[0];
    expect((await row()).ai_berserk_when).toEqual(when);
    expect(await ai.aiModeOf(pool, await row())).toBe('learned');
    for (const c of [T.a, T.b]) await call(`/admin/players/${c}/grant`, { kind: 'item', refId: it }, T.adm);
    expect(await ai.aiModeOf(pool, await row())).toBe('berserker');   // 2 exemplaires chez les joueurs
    await put(T.a, 1, 0);
    const m1 = (await pool.query(`SELECT m.*, p.id pos_id, p.map_id, p.coord_x, p.coord_y, p.air, mp.width map_w, mp.height map_h, m.ai_home_x hx, m.ai_home_y hy,
      2 z_aggro, 4 z_combat, 5 z_flee, 30 flee_hp, m.locomotion loco, false immune FROM monsters m JOIN positions p ON p.monsters_id=m.id JOIN maps mp ON mp.id=p.map_id WHERE m.id=$1`, [T.m])).rows[0];
    expect((await ai.perceive(pool, m1, false)).obs.enemies.find((e: any) => e.id === T.a).intel).toBeUndefined();   // appris / règles : jamais
    const ch = (await pool.query('SELECT hp_current, hp_max, energy_current FROM characters WHERE id=$1', [T.a])).rows[0];
    expect((await ai.perceive(pool, m1, true)).obs.enemies.find((e: any) => e.id === T.a).intel).toMatchObject({ hp: ch.hp_current, hpMax: ch.hp_max, energy: ch.energy_current });
    expect(await tick()).toBeLessThanOrEqual(1);   // la boucle tourne en berserker sans erreur
    await call(`/admin/bestiary/ai/${T.m}`, { ...body, mode: 'rules', berserkWhen: [] }, T.adm, 'PUT');
    await pool.query('DELETE FROM character_items WHERE item_id=$1', [it]); await put(T.a, 6, 6);
    await pool.query('UPDATE monsters SET energy_current=100, hp_current=hp_max WHERE id=$1', [T.m]);
  });
  test('IA attribuée par monstre : sans elle, la boucle ne le fait pas agir', async () => {
    await put(T.b, -6, -6); await put(T.a, 1, 1); const before = await hp(T.a);
    await ai.monsterAiTick(); expect(await hp(T.a)).toBe(before);   // ai_enabled faux (défaut)
  });
  test('ancrage réglé en admin : centre des zones et case de réapparition', async () => {
    const { terrain } = await import('../../src/game/terrain');   // ancrage : une case praticable voisine (la carte 3 a de l'eau)
    const dx = [2, -2, 3, -3].find(d => !['shallow', 'deep'].includes(terrain(T.at.x + d, T.at.y, 3).kind))!;
    const body = { enabled: false, homeX: T.at.x + dx, homeY: T.at.y, aggro: 1, combat: null, flee: null, fleeHp: null };
    expect((await call(`/admin/bestiary/ai/${T.m}`, { ...body, homeX: -1 }, T.adm, 'PUT')).status).toBe(400);
    const put1 = await call(`/admin/bestiary/ai/${T.m}`, body, T.adm, 'PUT'); expect(put1.status, JSON.stringify(put1.j)).toBe(200);
    const st = (await call('/admin/bestiary/status', undefined, T.adm)).j.instances.find((i: any) => i.id === T.m);
    expect(st).toMatchObject({ ai_enabled: false, ai_home_x: T.at.x + dx, ai_home_y: T.at.y });
    await put(T.a, 6, 6); await put(T.b, dx > 0 ? -1 : 1, 0); await pool.query('UPDATE monsters SET hp_current=1, ground_immune=false WHERE id=$1', [T.m]);
    const r = await call('/combat/attack', { characterId: T.b, targetMonsterId: T.m }, T.btk); expect(r.j.killed).toBe(true);
    expect(await mpos()).toEqual({ x: T.at.x + dx, y: T.at.y });   // réapparu (régénération immédiate) sur son ancrage
  });
  test('monstre lié à un personnage : n\'agit pas', async () => {
    await pool.query('INSERT INTO character_monster(character_id,monster_id) VALUES ($1,$2)', [T.a, T.m]);
    await put(T.b, -6, -6); await put(T.a, 3, 1); expect(await tick()).toBe(0);
    await pool.query('DELETE FROM character_monster WHERE monster_id=$1', [T.m]);
  });
});
