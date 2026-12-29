import { describe, test, expect, beforeAll } from 'vitest';
// Migration 89 : comme les autres races, le Spectre a 5 avatars dans la boutique (WebP 256×256), proposés à un personnage Spectre
// et à lui seul (un Homme ne les voit pas).
describe.skipIf(!process.env.DATABASE_URL)('Boutique : avatars du Spectre', () => {
  let app: any, pool: any; const s = Date.now() % 1e7;
  const call = async (path: string, body?: any, tk?: string) => {
    const r = await app.request(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  beforeAll(async () => { app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; });

  test('avatars Spectre (5 de la migration 89, 3 de la migration 96, 7 de la migration 9F dont 4 réservés à la Mort), payants, en WebP 256×256', async () => {
    const { rows } = await pool.query("SELECT name, image, price_cents FROM cosmetics WHERE kind='avatar' AND race='spectre' AND active ORDER BY sort_order");
    expect(rows.map((r: any) => r.name)).toEqual(['Spectre du Linceul', 'Dame des Brumes', 'Veilleur des Tombes', 'Revenant Écarlate', 'Âme Errante', 'Roi Fantôme', 'Lanternier des Âmes', 'Banshee Hurlante',
      'Médecin de la Peste', 'Dame blanche', 'Capitaine noyé', 'La Mort Couronnée', 'Le Cavalier Pâle', 'La Faucheuse aux Roses', 'Faucheur d’Éternité']);
    for (const r of rows) {
      expect(r.price_cents).toBeGreaterThan(0);
      const b = Buffer.from(r.image.replace(/^data:image\/webp;base64,/, ''), 'base64');
      expect(b.subarray(0, 4).toString()).toBe('RIFF'); expect(b.subarray(8, 12).toString()).toBe('WEBP');
      expect(b.readUIntLE(26, 2) & 0x3fff).toBe(256); expect(b.readUIntLE(28, 2) & 0x3fff).toBe(256);   // VP8 : largeur, hauteur
    }
  });
  test('proposés à un Spectre, pas à un Homme', async () => {
    const reg = async (e: string) => (await call('/auth/register', { email: e, password: 'Lune-Brisee-2026!' })).j.token;
    const tk = await reg(`sph${s}@x.fr`), h = (await call('/characters', { pseudo: `sph${s}`, race: 'human' }, tk)).j.id;
    const stk = await reg(`sps${s}@x.fr`), acc = (await call('/auth/me', undefined, stk)).j.id;   // une seule race par compte : compte à part
    const { rows: [sp] } = await pool.query("INSERT INTO characters(account_id, pseudo, race, specialization_id) VALUES ($1, $2, 'spectre', (SELECT id FROM specializations WHERE race='spectre' ORDER BY current_rank LIMIT 1)) RETURNING id", [acc, `sps${s}`]);
    const names = async (id: number, t: string) => (await call(`/shop/cosmetics?kind=avatar&characterId=${id}`, undefined, t)).j.items.map((i: any) => i.name);
    expect(await names(sp.id, stk)).toEqual(expect.arrayContaining(['Spectre du Linceul', 'Âme Errante']));
    expect(await names(sp.id, stk)).not.toContain('La Mort Couronnée');   // réservé au rang (9F)
    expect(await names(h, tk)).not.toContain('Spectre du Linceul');
  });
});
