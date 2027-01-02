import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 9Q : page publique « Races & rangs » — suit les modifications de l'admin ; ce qui est masqué n'est jamais envoyé.
describe.skipIf(!process.env.DATABASE_URL)('Page Races & rangs', () => {
  let app: any, pool: any, adm: string, id: number; const s = Date.now() % 1e7, key = `gui${s}`, R: number[] = [];
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const mine = async () => (await call('/ranking/guide')).j.races.find((r: any) => r.key === key), guide = (b: any) => call(`/admin/content/races/${id}/guide`, b, adm, 'PUT');
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    const email = process.env.ADMIN_EMAIL ?? 'admin@ange.local', password = 'Lune-Brisee-2026!'; let r = await call('/auth/register', { email, password }); if (r.status !== 200) r = await call('/auth/login', { email, password }); adm = r.j.token;
    id = (await call('/admin/content/races', { key, name: 'Golem', selectable: false, phys_pct: 50, access: { groups: [{ races: ['human'], gold: 30, death: { mapId: 3, x: 21, y: 13, radius: 2 }, consume: true }] } }, adm)).j.id;
    for (const [name, n] of [['Argile', 1], ['Granit', 2]] as const) R.push((await call('/admin/content/ranks', { race: key, name, current_rank: n, hp_max: 100 * n, strength: 7, prereq_xp: n === 2 ? 40 : 0 }, adm)).j.id);
  });
  afterAll(async () => { await pool.query('DELETE FROM specializations WHERE race=$1', [key]); await pool.query('DELETE FROM races WHERE key=$1', [key]); });
  test('publique : races de départ, rangs, caractéristiques et conditions en clair ; le lieu exact d’une mort n’est pas donné', async () => {
    const { status, j } = await call('/ranking/guide'); expect(status).toBe(200);
    const h = j.races.find((r: any) => r.key === 'human'); expect(h.text).toMatch(/Artefacts/); expect(h.selectable).toBe(true); expect(h.ranks[0].first).toBe(true); expect(h.ranks[0].paths).toBeUndefined();
    expect(h.ranks[1].divine).toEqual({ kind: 'artefact', count: 2 });
    const g = await mine(); expect(g.ranks.map((r: any) => r.name)).toEqual(['Argile', 'Granit']); expect(g.ranks[1].stats.hp_max).toBe(200);
    expect(g.access[0].consume).toBe(true); expect(g.access[0].need.join()).toMatch(/30 or.*être Humain.*mourir dans le Monde des Morts, en un lieu précis/); expect(JSON.stringify(g.access)).not.toMatch(/21|13/);
  });
  test('suit l’admin : conditions, rang ajouté, modifié puis supprimé', async () => {
    const item = (await pool.query('SELECT id, name FROM items ORDER BY id LIMIT 1')).rows[0];
    expect((await call(`/admin/content/ranks/${R[1]}/requirements`, { permanent: { items: [{ itemId: item.id, qty: 2 }], energyCost: 15 }, temporary: { holdItems: [{ itemId: item.id, qty: 1 }], previousRank: false, durationH: 5 } }, adm, 'PUT')).status).toBe(200);
    expect((await mine()).ranks[1].paths).toEqual([{ mode: 'permanent', cost: [`${item.name} ×2`, '15 énergie'], need: ['être au rang Argile', '40 XP'], hours: null },
      { mode: 'temporary', cost: [], need: ['être à un rang inférieur, quel qu’il soit', '40 XP', `posséder ${item.name} ×1`], hours: 5 }]);
    const n = (await call('/admin/content/ranks', { race: key, name: 'Diamant', current_rank: 3, hp_max: 900 }, adm)).j.id; expect((await mine()).ranks).toHaveLength(3);
    await call(`/admin/content/ranks/${n}`, { name: 'Adamant', hp_max: 950 }, adm, 'PUT'); expect((await mine()).ranks[2]).toMatchObject({ name: 'Adamant', stats: { hp_max: 950 } });
    await call(`/admin/content/ranks/${n}`, undefined, adm, 'DELETE'); expect((await mine()).ranks).toHaveLength(2);
  });
  test('masqué : jamais envoyé, pour un rang ou toute la race ; réservé à l’admin, clés et rangs vérifiés', async () => {
    expect((await guide({ text: 'De pierre.', hide: ['access'], ranks: { [R[1]]: ['stats', 'req'] } })).status).toBe(200); let g = await mine();
    expect(g.text).toBe('De pierre.'); expect(g.hidden).toEqual(['access']); expect(g.access).toBeUndefined(); expect(g.selectable).toBeUndefined();
    expect(g.ranks[1].hidden).toEqual(['stats', 'req']); expect(g.ranks[1].stats).toBeUndefined(); expect(g.ranks[1].paths).toBeUndefined(); expect(g.ranks[0].stats.hp_max).toBe(100);
    await guide({ text: '', hide: ['stats', 'cap', 'traits'], ranks: { [R[0]]: ['rank'], [R[1]]: [] } }); g = await mine();
    expect(g.ranks.map((r: any) => r.name)).toEqual(['Granit']); expect(g.ranks[0].stats).toBeUndefined(); expect(g.ranks[0].cap).toBeUndefined(); expect(g.traits).toBeUndefined(); expect(JSON.stringify(g)).not.toMatch(/Argile/);
    await guide({ text: '', hide: ['race'] }); expect(await mine()).toBeUndefined();
    expect((await guide({ text: '', hide: ['nimporte'] })).status).toBe(400); expect((await guide({ text: '', hide: [], ranks: { 1: ['stats'] } })).status).toBe(404);
    expect((await call(`/admin/content/races/${id}/guide`, { text: '', hide: [] }, undefined, 'PUT')).status).toBe(401);
  });
});
