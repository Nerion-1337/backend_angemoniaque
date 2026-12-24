import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { teleportCost } from '../../src/game/teleport'; import { terrain, DEAD_CIRCLE } from '../../src/game/terrain';
test('coût de téléportation : prorata de la distance, arrondi au supérieur', () => {
  const t = { maxCells: 30 };
  expect([1, 15, 16, 30].map(d => teleportCost(t, 50, d))).toEqual([2, 25, 27, 50]);
  expect(teleportCost(t, 50, 0)).toBe(0); expect(teleportCost(t, 50, -5)).toBe(0); expect(teleportCost(null, 50, 10)).toBe(0);
});
test('le cercle du Monde des Morts : pierre, clairière, anneau d’arbres ouvert ; les autres cartes ne changent pas', () => {
  const { x, y } = DEAD_CIRCLE, k = (dx: number, dy: number, m = 3) => terrain(x + dx, y + dy, m).kind;
  expect([k(0, 0), k(1, 0), k(2, 0), k(3, 0), k(0, -3), k(2, 2), k(-2, 2), k(4, 0)]).toEqual(['mountain', 'plain', 'plain', 'forest', 'forest', 'plain', 'forest', 'plain']);
});
// Migration 98 : mort en un lieu → transformation ; races qui ne s'attaquent pas ; sorts de téléportation.
describe.skipIf(!process.env.DATABASE_URL)('Mort, races et téléportation', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const put = (id: number, m: number, x: number, y: number) => pool.query('UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE character_id=$1', [id, m, x, y]);
  const pos = async (id: number) => (await pool.query('SELECT map_id m, coord_x x, coord_y y FROM positions WHERE character_id=$1', [id])).rows[0];
  const energy = async () => (await pool.query('SELECT energy_current e FROM characters WHERE id=$1', [T.a])).rows[0].e;
  const refill = () => pool.query('UPDATE characters SET energy_current=1000, energy_max=1000, hp_current=400, hp_max=400 WHERE id = ANY($1)', [[T.a, T.b]]);
  const spell = async (name: string, effects: any, energyCost = 0) => { const r = await call('/admin/content/spells', { name: `${name}${s}`, energyCost, effects }, T.adm); expect(r.status, JSON.stringify(r.j)).toBe(200); await call(`/admin/players/${T.a}/grant`, { kind: 'spell', refId: r.j.id }, T.adm); return r.j.id; };
  /** Case praticable et libre à la distance exacte `d` de (cx, cy), et loin de toutes les portes si `far`. */
  const at = async (m: number, cx: number, cy: number, d: number, ok = (_: any) => true) => { const { rows: [w] } = await pool.query('SELECT width w, height h FROM maps WHERE id=$1', [m]);
    for (let i = -d; i <= d; i++) for (const [x, y] of [[cx + i, cy - d], [cx + i, cy + d], [cx - d, cy + i], [cx + d, cy + i]])
      if (x >= 0 && y >= 0 && x < w.w && y < w.h && terrain(x, y, m).kind === 'plain' && ok({ x, y }) && !(await pool.query('SELECT 1 FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3', [m, x, y])).rowCount) return { mapId: m, x, y };
    throw new Error('aucune case'); };
  const kill = async (id: number) => { const { tx } = await import('../../src/lib/db'), { die } = await import('../../src/game/divine'); await tx(async (db: any) => die(db, (await db.query('SELECT * FROM characters WHERE id=$1', [id])).rows[0], null)); };
  const evo = async () => (await call(`/characters/${T.b}/evolutions`, undefined, T.btk)).j.find((r: any) => r.key === 'spectre');
  beforeAll(async () => {
    (await import('../../src/game/rules')).rng.roll = () => 0;
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.atk = await login(`dt${s}a@x.fr`); T.a = (await call('/characters', { pseudo: `dta${s}`, race: 'human' }, T.atk)).j.id;
    T.btk = await login(`dt${s}b@x.fr`); T.b = (await call('/characters', { pseudo: `dtb${s}`, race: 'human' }, T.btk)).j.id;
    T.rules = (await call('/admin/content/rules', undefined, T.adm)).j; await refill();
  });
  afterAll(async () => { await call('/admin/content/rules', { death_loss_pct: T.rules.death_loss_pct, gate_bonus: T.rules.gate_bonus, race_pvp: T.rules.race_pvp }, T.adm, 'PUT'); });

  test('Spectre : seulement un Humain mort au cercle du Monde des Morts ; le lieu n’est pas donné au joueur ; la mort sert une fois', async () => {
    const access = (await pool.query("SELECT access FROM races WHERE key='spectre'")).rows[0].access; expect(access.groups[0]).toMatchObject({ races: ['human'], death: { mapId: 3, x: 21, y: 13, radius: 2 } });
    let e = await evo(); expect(e.ok).toBe(false); expect(e.options[0].missing).toEqual(['mourir dans le Monde des Morts, en un lieu précis']); expect(JSON.stringify(e)).not.toMatch(/21|13/);
    await put(T.b, 1, 21, 13); await kill(T.b); expect((await evo()).ok).toBe(false);   // mêmes coordonnées, autre monde
    await put(T.b, 3, 24, 13); await kill(T.b); expect((await evo()).ok).toBe(false);   // une case trop loin
    expect((await call(`/characters/${T.b}/evolve`, { race: 'spectre' }, T.btk)).status).toBe(403);
    await put(T.b, 3, 23, 12); await kill(T.b); expect((await evo()).ok).toBe(true);
    expect((await pos(T.b)).m).toBe(3);   // la mort suit son cours habituel
    expect((await pool.query("SELECT count(*)::int n FROM history_action WHERE character_id=$1 AND history_action::text LIKE '%Quelque chose de vous%'", [T.b])).rows[0].n).toBe(1);
    const r = await call(`/characters/${T.b}/evolve`, { race: 'spectre' }, T.btk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await pool.query('SELECT race FROM characters WHERE id=$1', [T.b])).rows[0].race).toBe('spectre');
    expect((await pool.query('SELECT 1 FROM character_deaths WHERE character_id=$1', [T.b])).rowCount).toBe(0);
  });

  test('admin : lieu de mort vérifié ; carte seule = n’importe où', async () => {
    const { rows: [r] } = await pool.query("SELECT id, name, access FROM races WHERE key='spectre'"), save = (death: any) => call(`/admin/content/races/${r.id}`, { name: r.name, access: { groups: [{ races: ['human'], death }] } }, T.adm, 'PUT');
    try {
      expect((await save({ mapId: 99 })).status).toBe(404); expect((await save({ mapId: 3, x: 5 })).status).toBe(400); expect((await save({ mapId: 3, x: 500, y: 5 })).status).toBe(400);
      expect((await save({ mapId: 2 })).status).toBe(200);
      const e = (await call(`/characters/${T.a}/evolutions`, undefined, T.atk)).j.find((x: any) => x.key === 'spectre'); expect(e.options[0].missing).toEqual(['mourir dans le Monde des Anges et des Démons']);
      await put(T.a, 2, 150, 150); await kill(T.a);
      expect((await call(`/characters/${T.a}/evolutions`, undefined, T.atk)).j.find((x: any) => x.key === 'spectre').ok).toBe(true);
    } finally { await pool.query('UPDATE races SET access=$2 WHERE id=$1', [r.id, JSON.stringify(r.access)]); }
  });

  test('races qui ne s’attaquent pas : par carte, dans les deux sens, attaque et sort ; les autres cartes et races ne changent pas', async () => {
    const rules = (race_pvp: any) => call('/admin/content/rules', { death_loss_pct: T.rules.death_loss_pct, gate_bonus: T.rules.gate_bonus, race_pvp }, T.adm, 'PUT');
    await refill(); const p = await at(3, 40, 110, 1), q = await at(3, p.x, p.y, 1); await put(T.a, 3, p.x, p.y); await put(T.b, 3, q.x, q.y);
    const hit = () => call('/combat/attack', { characterId: T.a, targetCharacterId: T.b }, T.atk), fx = await spell('Dard', { target: 'single', range: 3, affects: 'all', damage: 1 });
    const zap = () => call('/spells/cast', { characterId: T.a, spellId: fx, x: q.x, y: q.y }, T.atk);
    expect((await rules({ 3: ['spectre|human', 'nope|human'] })).status).toBe(200);
    expect((await call('/admin/content/rules', undefined, T.adm)).j.race_pvp).toEqual({ 3: ['human|spectre'] });   // paire rangée, race inconnue écartée
    const no = await hit(); expect(no.status).toBe(403); expect(no.j.error ?? JSON.stringify(no.j)).toMatch(/ne peuvent pas s'attaquer/); expect((await zap()).status).toBe(403);
    expect((await call('/combat/attack', { characterId: T.b, targetCharacterId: T.a }, T.btk)).status).toBe(403);
    expect((await call(`/combat/preview/${T.a}/${q.x}/${q.y}`, undefined, T.atk)).j.blocked).toMatch(/ne peuvent pas s'attaquer/);
    await rules({ 1: ['human|spectre'], 3: ['human|human'] }); expect((await hit()).status).toBe(200); expect((await zap()).status).toBe(200);
    await rules({});
  });

  test('téléportation sur la carte : distance, prorata du coût du sort, destination obligatoire et libre', async () => {
    await refill(); const id = await spell('Pas', { target: 'single', range: 0, teleport: { maxCells: 30 } }, 50), o = await at(3, 40, 110, 1); await put(T.a, 3, o.x, o.y);
    const cast = (teleport?: any) => call('/spells/cast', { characterId: T.a, spellId: id, teleport }, T.atk);
    expect((await cast()).status).toBe(400);
    expect((await cast({ mapId: 3, x: o.x + 31, y: o.y })).status).toBe(409); expect((await cast({ mapId: 1, x: 100, y: 100 })).status).toBe(409);
    await put(T.b, 3, (await at(3, o.x, o.y, 4)).x, (await at(3, o.x, o.y, 4)).y); expect((await cast({ mapId: 3, ...(({ x, y }) => ({ x, y }))(await pos(T.b)) })).status).toBe(409);   // occupée
    expect(await energy()).toBe(1000); expect(await pos(T.a)).toMatchObject({ x: o.x, y: o.y });   // refus : rien n'est payé
    const to = await at(3, o.x, o.y, 16), r = await cast(to); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect(await pos(T.a)).toEqual({ m: 3, x: to.x, y: to.y }); expect(await energy()).toBe(1000 - 27);
  });

  test('autre monde : près d’une porte (20 cases) ; les deux options : seule l’énergie du monde jusqu’à 20 cases, puis les cases en plus au prorata', async () => {
    const { rows: ds } = await pool.query("SELECT p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.kind='door' AND b.visible AND NOT b.is_type AND p.map_id=1"); expect(ds.length).toBeGreaterThan(0);
    const near = (c: any) => Math.min(...ds.map((d: any) => Math.max(Math.abs(d.x - c.x), Math.abs(d.y - c.y)))), pick = async (n: number) => { for (const d of ds) try { return await at(1, d.x, d.y, n, c => near(c) === n); } catch { /* porte suivante */ } throw new Error('aucune case'); };
    const c20 = await pick(20), c26 = await pick(26), o = await at(3, 40, 110, 1), back = () => put(T.a, 3, o.x, o.y);
    const world = await spell('Voile', { target: 'single', range: 0, worldTeleport: { maps: [1] } }, 80), both = await spell('Voile long', { target: 'single', range: 0, teleport: { maxCells: 10 }, worldTeleport: { maps: [1], energy: 60 } }, 25);
    const cast = (id: number, teleport: any) => call('/spells/cast', { characterId: T.a, spellId: id, teleport }, T.atk);
    const info = (await call(`/spells/${T.a}/teleport/${both}`, undefined, T.atk)).j; await back();
    expect(info).toMatchObject({ energyCost: 25, worldEnergy: 60, doorRadius: 20, teleport: { maxCells: 10 } });
    await refill(); expect((await cast(world, { mapId: 3, x: o.x + 1, y: o.y })).status).toBe(409); expect((await cast(world, { mapId: 2, x: 150, y: 150 })).status).toBe(409); expect((await cast(world, c26)).status).toBe(409);
    expect((await cast(world, c20)).status).toBe(200); expect((await pos(T.a)).m).toBe(1); expect(await energy()).toBe(920);
    await back(); await refill(); expect((await cast(both, c20)).status).toBe(200); expect(await energy()).toBe(1000 - 60);   // zone habituelle : le monde seul
    await back(); await refill(); expect((await cast(both, c26)).status).toBe(200); expect(await energy()).toBe(1000 - 60 - 15);   // 6 cases de plus : 25 × 6 / 10
    expect((await call(`/spells/${T.a}/teleport/${both}`, undefined, T.atk)).j.worlds).toEqual([]);   // déjà dans ce monde
    await back(); const w = (await call(`/spells/${T.a}/teleport/${both}`, undefined, T.atk)).j.worlds; expect(w).toHaveLength(1); expect(w[0].doors).toHaveLength(ds.length);
  });
});
