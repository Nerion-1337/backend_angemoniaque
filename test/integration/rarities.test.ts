import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Raretés réglables (admin Règles générales) : liste (clé, libellé, couleur) publique ; ajout, édition, suppression
// (les éléments d'une rareté supprimée repassent en « commun ») ; commun et divin indispensables ; validation dynamique.
describe.skipIf(!process.env.DATABASE_URL)('Raretés réglables', () => {
  let app: any, pool: any, adm: string, before: any; const s = Date.now() % 1e6;
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    let r = await call('/auth/login', { email: process.env.ADMIN_EMAIL ?? 'admin@ange.local', password: 'Lune-Brisee-2026!' });
    if (r.status !== 200) r = await call('/auth/register', { email: process.env.ADMIN_EMAIL ?? 'admin@ange.local', password: 'Lune-Brisee-2026!' });
    adm = r.j.token; before = (await call('/admin/content/rarities', undefined, adm)).j;
  });
  afterAll(async () => { await call('/admin/content/rarities', before, adm, 'PUT'); await pool.query('DELETE FROM items WHERE name=$1', [`Relique${s}`]); });

  test('liste par défaut publique, puis ajout / édition / suppression', async () => {
    const pub = (await call('/ranking/rarities')).j;
    expect(pub.map((r: any) => r.key)).toEqual(expect.arrayContaining(['commun', 'rare', 'epique', 'legendaire', 'divin']));
    expect(pub.every((r: any) => /^#[0-9a-f]{6}$/i.test(r.color) && r.label)).toBe(true);
    const list = [...pub.map((r: any) => (r.key === 'rare' ? { ...r, label: 'Rare !', color: '#123456' } : r)), { key: 'mythique', label: 'Mythique', color: '#00ffaa' }];
    expect((await call('/admin/content/rarities', list, adm, 'PUT')).status).toBe(200);
    const now = (await call('/ranking/rarities')).j;
    expect(now.find((r: any) => r.key === 'rare')).toMatchObject({ label: 'Rare !', color: '#123456' }); expect(now.at(-1).key).toBe('mythique');
    // un objet de la nouvelle rareté, puis suppression de celle-ci : l'objet repasse en commun
    const it = await call('/admin/content/items', { name: `Relique${s}`, slot: 'ring', rarity: 'mythique' }, adm); expect(it.status, JSON.stringify(it.j)).toBe(200);
    const del = await call('/admin/content/rarities', now.filter((r: any) => r.key !== 'mythique'), adm, 'PUT'); expect(del.status).toBe(200); expect(del.j.reset).toBe(1);
    expect((await pool.query('SELECT rarity FROM items WHERE name=$1', [`Relique${s}`])).rows[0].rarity).toBe('commun');
  });

  test('refus : rareté inconnue, commun ou divin retirés, doublons, couleur invalide', async () => {
    const cur = (await call('/ranking/rarities')).j;
    expect((await call('/admin/content/items', { name: `Relique${s}b`, slot: 'ring', rarity: 'inexistante' }, adm)).status).toBe(400);
    expect((await call('/admin/content/rarities', cur.filter((r: any) => r.key !== 'divin'), adm, 'PUT')).status).toBe(400);
    expect((await call('/admin/content/rarities', cur.filter((r: any) => r.key !== 'commun'), adm, 'PUT')).status).toBe(400);
    expect((await call('/admin/content/rarities', [...cur, cur[1]], adm, 'PUT')).status).toBe(400);
    expect((await call('/admin/content/rarities', cur.map((r: any, i: number) => (i ? r : { ...r, color: 'bleu' })), adm, 'PUT')).status).toBe(400);
  });
});
