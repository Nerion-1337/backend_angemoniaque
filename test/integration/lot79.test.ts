import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 79 : invocation unique, énergie divine des invocations, sensibilité de race, XP de structure attaquée, entretien des sorts.
describe.skipIf(!process.env.DATABASE_URL)('Lot 79', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const summonSpell = async (name: string, monster: Record<string, any>, extra: Record<string, any> = {}) => {
    const type = (await call('/admin/content/monsters', { name, hp_max: 50, energy_max: 50, locomotion: ['land'], ...monster }, T.adm)).j.id;
    const spell = (await call('/admin/content/spells', { name: `Appel ${name}`, energyCost: 0, effects: { summon: { kind: 'monster', refId: type } }, ...extra }, T.adm)).j.id;
    T.spells.push(spell); return { type, spell };
  };
  const learn = (charId: number, spell: number) => call(`/admin/players/${charId}/grant`, { kind: 'spell', refId: spell }, T.adm);
  const cast = (charId: number, tk: string, spell: number) => call('/spells/cast', { characterId: charId, spellId: spell }, tk);
  const energy = async (id: number) => (await pool.query('SELECT energy_current e FROM characters WHERE id=$1', [id])).rows[0].e;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; (await import('../../src/game/rules')).rng.roll = () => 0;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.spells = [];
    T.tk = await login(`la${s}@x.fr`); T.c = (await call('/characters', { pseudo: `la${s}`, race: 'human' }, T.tk)).j.id;
    T.btk = await login(`lb${s}@x.fr`); T.b = (await call('/characters', { pseudo: `lb${s}`, race: 'demon' }, T.btk)).j.id;
    for (let i = 0; i < 300 && !T.at; i++) { const x = 20 + ((s + i * 31) % 100), y = 20 + ((s * 7 + i * 17) % 100);
      if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 4, x + 4, y - 4, y + 4])).rowCount) T.at = { x, y }; }
    await call(`/admin/players/${T.c}/teleport`, { map: 3, x: T.at.x, y: T.at.y }, T.adm);
    await call(`/admin/players/${T.b}/teleport`, { map: 3, x: T.at.x + 1, y: T.at.y }, T.adm);
    await pool.query('UPDATE characters SET energy_current=100, energy_max=100, hp_max=500, hp_current=500, summon_cap=10 WHERE id = ANY($1)', [[T.c, T.b]]);
    ({ id: T.demon, name: T.demonName } = (await pool.query("SELECT id, name FROM races WHERE key='demon'")).rows[0]);
  });
  afterAll(async () => { await pool.query('DELETE FROM character_spells WHERE character_id = ANY($1)', [[T.c, T.b]]);
    await pool.query('UPDATE races SET phys_pct=100, magic_pct=100 WHERE id=$1', [T.demon]);
    for (const id of T.spells) await call(`/admin/content/spells/${id}`, undefined, T.adm, 'DELETE');   // features.test compte les sorts
  });

  test('invocation unique : une seule dans le jeu, la sienne en réserve revient ; énergie divine copiée du type', async () => {
    const { type, spell } = await summonSpell(`Phenix${s}`, { summon_unique: true, divine_energy_max: 7 });
    expect((await call(`/admin/content/monsters/${type}`, undefined, T.adm)).j).toMatchObject({ summon_unique: true, divine_energy_max: 7, divine_energy_current: 7 });
    await learn(T.c, spell); await learn(T.b, spell);
    expect((await cast(T.c, T.tk, spell)).status).toBe(200);
    const sm = (await call(`/summons/${T.c}`, undefined, T.tk)).j.find((x: any) => x.monster_id === type);
    expect(sm).toMatchObject({ divine_energy_max: 7, divine_energy_current: 7 });
    const other = await cast(T.b, T.btk, spell); expect(other.status).toBe(409); expect(other.j.error ?? other.j.message).toMatch(/unique/);
    expect((await call(`/summons/${sm.id}/recall`, { characterId: T.c }, T.tk)).status).toBe(200);
    expect((await cast(T.b, T.btk, spell)).status).toBe(409);   // en réserve : il existe toujours
    expect((await cast(T.c, T.tk, spell)).status).toBe(200);   // le sien revient
  });
  test('sensibilité de race : dégâts × % de la race du personnage touché, arrondis au supérieur', async () => {
    expect((await call(`/admin/content/races/${T.demon}`, { name: T.demonName, phys_pct: 150, magic_pct: 50 }, T.adm, 'PUT')).j).toMatchObject({ phys_pct: 150, magic_pct: 50, name: T.demonName });
    const { raceDmg } = await import('../../src/game/combatlib');
    expect(await raceDmg(pool, { kind: 'character', row: { race: 'demon' } }, 5, 'phys')).toBe(8);    // 7,5 → 8
    expect(await raceDmg(pool, { kind: 'character', row: { race: 'demon' } }, 3, 'magic')).toBe(2);   // 1,5 → 2
    expect(await raceDmg(pool, { kind: 'character', row: { race: 'human' } }, 5, 'phys')).toBe(5);
    expect(await raceDmg(pool, { kind: 'monster', row: {} }, 3, 'magic')).toBe(3);
    await pool.query('UPDATE races SET phys_pct=100, magic_pct=100 WHERE id=$1', [T.demon]);
  });
  test('structure touchée : son propriétaire gagne l\'XP réglée', async () => {
    const { structAttackedXp } = await import('../../src/game/combatlib'); const xp0 = (await pool.query('SELECT xp FROM characters WHERE id=$1', [T.b])).rows[0].xp;
    await structAttackedXp(pool, { kind: 'building', row: { owner_id: T.b, xp_attacked: 7 }, name: 'Tour' });
    expect(Number((await pool.query('SELECT xp FROM characters WHERE id=$1', [T.b])).rows[0].xp)).toBe(Number(xp0) + 7);
  });
  test('entretien : énergie par heure du lanceur ; à court d\'énergie, l\'invocation est rappelée ; arrêté à la mort', async () => {
    const { type, spell } = await summonSpell(`Golem${s}`, {}, { upkeepPerH: 5 });
    expect((await call(`/admin/content/spells/${spell}`, { upkeepPerH: 6 }, T.adm, 'PUT')).j.upkeep_per_h).toBe(6);
    await learn(T.c, spell); expect((await cast(T.c, T.tk, spell)).status).toBe(200);
    const sm = (await call(`/summons/${T.c}`, undefined, T.tk)).j.find((x: any) => x.monster_id === type);
    const u = (await pool.query('SELECT * FROM spell_upkeeps WHERE caster_id=$1 AND spell_id=$2', [T.c, spell])).rows;
    expect(u).toHaveLength(1); expect(u[0]).toMatchObject({ per_h: 6, summon_id: sm.id, until: null });
    const up = await import('../../src/game/upkeep'); const e0 = await energy(T.c);
    await up.chargeUpkeeps(pool); expect(await energy(T.c)).toBe(e0 - 6);
    await pool.query('UPDATE characters SET energy_current=2 WHERE id=$1', [T.c]); await up.chargeUpkeeps(pool);
    expect(await energy(T.c)).toBe(2);
    expect((await pool.query('SELECT recalled_at IS NOT NULL r FROM summons WHERE id=$1', [sm.id])).rows[0].r).toBe(true);
    expect((await pool.query('SELECT 1 FROM spell_upkeeps WHERE summon_id=$1', [sm.id])).rowCount).toBe(0);
    await up.startUpkeep(pool, T.c, { id: spell, upkeep_per_h: 4 }, 2, null);   // durée des effets : échéance posée
    expect((await pool.query('SELECT until > now() f FROM spell_upkeeps WHERE caster_id=$1 AND summon_id IS NULL', [T.c])).rows[0].f).toBe(true);
    await up.startUpkeep(pool, T.c, { id: spell, upkeep_per_h: 4 }, 0, null);   // sans durée : jusqu'à la mort (relancé : remplacé)
    expect((await pool.query('SELECT until FROM spell_upkeeps WHERE caster_id=$1 AND summon_id IS NULL', [T.c])).rows).toEqual([{ until: null }]);
    await up.endUpkeepsAtDeath(pool, T.c); expect((await pool.query('SELECT 1 FROM spell_upkeeps WHERE caster_id=$1', [T.c])).rowCount).toBe(0);
  });
});
