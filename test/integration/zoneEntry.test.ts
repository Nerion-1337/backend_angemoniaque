import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Migration 64 : un même sort ne s'additionne pas (délai renouvelé) ; entrer dans la zone d'une structure applique l'instantané de ses
// sorts continus, s'y déplacer non, en sortir puis revenir de nouveau ; tant qu'on y reste, le délai des dégâts par heure est renouvelé.
describe.skipIf(!process.env.DATABASE_URL)('Zone des structures : entrée, présence, dégâts par heure renouvelés', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const free = async (x: number, y: number) => !(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x=$1 AND coord_y=$2', [x, y])).rowCount;
  const spot = async (seed: number) => { for (let i = 0; i < 400; i++) { const x = 12 + ((seed + i * 13) % 120), y = 12 + ((seed * 7 + i * 5) % 120); let ok = true;
    for (let dx = -5; dx <= 5 && ok; dx++) for (let dy = -5; dy <= 5 && ok; dy++) ok = await free(x + dx, y + dy); if (ok) return { x, y }; } throw new Error('pas de place'); };
  const hp = async () => (await pool.query('SELECT hp_current FROM characters WHERE id=$1', [T.c])).rows[0].hp_current;
  const dots = async () => (await pool.query("SELECT damage_per_h, EXTRACT(EPOCH FROM until-now())::int left_s FROM spell_dots WHERE target_kind='character' AND target_id=$1 AND spell_id=$2", [T.c, T.sp])).rows;
  const goTo = async (dx: number) => { await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.c, T.at.x + dx, T.at.y]); return T.Z.zoneEntry(pool, 'character', T.c); };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; T.Z = await import('../../src/game/structZone');
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`ze${s}@x.fr`); T.c = (await call('/characters', { pseudo: `ze${s}`, race: 'human' }, T.tk)).j.id;
    await pool.query('UPDATE characters SET hp_current=300, hp_max=300 WHERE id=$1', [T.c]);
    T.at = await spot(s);
    const ty = (await call('/admin/content/buildings', { name: `Fournaise${s}`, kind: 'tower', is_type: true, bonus_radius: 2, scope: 'all' }, T.adm)).j.id;
    T.b = (await call('/admin/structures/place', { typeId: ty, mapId: 3, ...T.at }, T.adm)).j.id;
    T.sp = (await call('/admin/content/spells', { name: `Cendres${s}`, energyCost: 0, effects: { target: 'area', damage: 5, instantDamage: 20, durationH: 3 } }, T.adm)).j.id;
    expect((await call(`/admin/content/spells/${T.sp}/links`, { kind: 'building', refId: T.b, mode: 'passive', affects: 'scope' }, T.adm)).status).toBe(200);
    await goTo(4);   // hors de la zone (rayon 2)
  });

  test('entrer : instantané + délai de 3 h ; se déplacer dans la zone : rien ; chaque heure : 5 dégâts, délai renouvelé, jamais additionné', async () => {
    const h0 = await hp();
    expect((await goTo(2)).length).toBe(1); expect(await hp()).toBe(h0 - 20);
    let d = await dots(); expect(d).toHaveLength(1); expect(d[0].damage_per_h).toBe(5); expect(d[0].left_s).toBeGreaterThan(10700);
    expect(await goTo(1)).toEqual([]); expect(await hp()).toBe(h0 - 20);   // déplacement dans la zone
    await pool.query("UPDATE spell_dots SET until=until-interval '2 hours' WHERE target_id=$1 AND spell_id=$2", [T.c, T.sp]);
    const { hourlySpellEffects } = await import('../../src/game/spellTick'); await hourlySpellEffects(); await hourlySpellEffects();
    d = await dots(); expect(d).toHaveLength(1); expect(d[0].left_s).toBeGreaterThan(10700);   // renouvelé (3 h) tant qu'on y est
    expect(await hp()).toBe(h0 - 20 - 10);   // 5 / heure, une seule fois par heure
  });

  test('sortir : le décompte commence ; revenir : l\'instantané de nouveau', async () => {
    expect(await goTo(5)).toEqual([]);
    expect((await pool.query('SELECT 1 FROM zone_presence WHERE target_kind=$1 AND target_id=$2', ['character', T.c])).rowCount).toBe(0);
    const h = await hp(); expect((await goTo(2)).length).toBe(1); expect(await hp()).toBe(h - 20);
  });

  test('un même sort lancé deux fois sur une cible : délai renouvelé, pas deux lignes', async () => {
    const { applyEffects, Effects } = await import('../../src/game/spellEffects'); const { loadTarget } = await import('../../src/game/combatlib');
    const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE character_id=$1', [T.c]);
    const other = (await call('/admin/content/spells', { name: `Venin${s}`, energyCost: 0, effects: { damage: 2, durationH: 1 } }, T.adm)).j.id;   // sort à part (la zone renouvelle le sien)
    const e = Effects.parse({ damage: 2, durationH: 1 });
    await applyEffects(pool, { id: 0 }, other, e, (await loadTarget(pool, p))!); await applyEffects(pool, { id: 0 }, other, e, (await loadTarget(pool, p))!);
    const d = (await pool.query("SELECT damage_per_h, EXTRACT(EPOCH FROM until-now())::int left_s FROM spell_dots WHERE target_kind='character' AND target_id=$1 AND spell_id=$2", [T.c, other])).rows; expect(d).toHaveLength(1); expect(d[0].damage_per_h).toBe(2); expect(d[0].left_s).toBeLessThanOrEqual(3600);
  });
});
