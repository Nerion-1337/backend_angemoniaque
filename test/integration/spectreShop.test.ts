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
    const { rows } = await pool.query("SELECT name, image, price_cents FROM cosmetics WHERE kind='avatar' AND race='spectre' AND active AND sort_order<100 ORDER BY sort_order");
    expect(rows.map((r: any) => r.name)).toEqual(['Spectre du Linceul', 'Dame des Brumes', 'Veilleur des Tombes', 'Revenant Écarlate', 'Âme Errante', 'Roi Fantôme', 'Lanternier des Âmes', 'Banshee Hurlante',
      'Médecin de la Peste', 'Dame blanche', 'Capitaine noyé', 'La Mort Couronnée', 'Le Cavalier Pâle', 'La Faucheuse aux Roses', 'Faucheur d’Éternité']);
    for (const r of rows) {
      expect(r.price_cents).toBeGreaterThan(0);
      const b = Buffer.from(r.image.replace(/^data:image\/webp;base64,/, ''), 'base64');
      expect(b.subarray(0, 4).toString()).toBe('RIFF'); expect(b.subarray(8, 12).toString()).toBe('WEBP');
      expect(b.readUIntLE(26, 2) & 0x3fff).toBe(256); expect(b.readUIntLE(28, 2) & 0x3fff).toBe(256);   // VP8 : largeur, hauteur
    }
  });
  test('lot 5 (migration 9N) : 20 avatars et 3 animés par race, 34 blasons et 12 animés, 15 apparences par race ; images 256×256', async () => {
    const { rows } = await pool.query("SELECT kind, race, image, animated, price_cents FROM cosmetics WHERE sort_order BETWEEN 100 AND 400 AND name NOT IN ('L’Ange de la Mort','Le Décharné','Regard de l’Ange de la Mort') AND (kind='look' OR image_v IS NOT NULL)"), n = (f: (r: any) => boolean) => rows.filter(f).length;
    for (const k of ['human', 'angel', 'demon', 'nephilim', 'spectre']) expect([n(r => r.kind === 'avatar' && r.race === k && !r.animated), n(r => r.kind === 'avatar' && r.race === k && r.animated), n(r => r.kind === 'look' && r.race === k)], k).toEqual([20, 3, 15]);
    expect([n(r => r.kind === 'crest' && !r.animated), n(r => r.kind === 'crest' && r.animated)]).toEqual([34, 12]);
    for (const r of rows.filter((r: any) => r.image)) {
      expect(r.price_cents).toBeGreaterThan(0); expect(r.image.length).toBeLessThanOrEqual(400_000); const b = Buffer.from(r.image.split(',')[1], 'base64'), x = b.toString('latin1', 12, 16) === 'VP8X';
      expect(x ? b.readUIntLE(24, 3) + 1 : b.readUIntLE(26, 2) & 0x3fff).toBe(256); if (r.animated) { expect(b.toString('latin1').split('ANMF')).toHaveLength(17); expect(b.readUInt32LE(4) + 8).toBe(b.length); }
    }
  });
  test('migration 9O : L’Ange de la Mort réservé au rang La Mort, Le Décharné animé et ouvert à tous les Spectres', async () => {
    const { rows } = await pool.query("SELECT c.name, c.kind, c.race, c.animated, s.look rang FROM cosmetics c LEFT JOIN specializations s ON s.id=c.specialization_id WHERE c.name IN ('L’Ange de la Mort','Le Décharné') ORDER BY c.kind");
    expect(rows).toEqual([{ name: 'Le Décharné', kind: 'avatar', race: 'spectre', animated: true, rang: null }, { name: 'L’Ange de la Mort', kind: 'look', race: 'spectre', animated: false, rang: 'spectre_death' }]);
  });
  test('migration 9P : avatar animé assorti à L’Ange de la Mort, réservé au même rang', async () => {
    const { rows } = await pool.query("SELECT c.kind, c.race, c.animated, c.price_cents, length(c.image) <= 400000 leger, c.image LIKE 'data:image/gif;%' gif, s.look rang FROM cosmetics c JOIN specializations s ON s.id=c.specialization_id WHERE c.name='Regard de l’Ange de la Mort'");
    expect(rows).toEqual([{ kind: 'avatar', race: 'spectre', animated: true, price_cents: 299, leger: true, gif: true, rang: 'spectre_death' }]);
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
