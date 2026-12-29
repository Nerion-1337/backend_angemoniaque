import './_admin';
import { describe, test, expect, beforeAll, afterAll, vi } from 'vitest';
// Boutique (migration 71) : cosmétiques, places de personnage, Stripe Checkout simulé, webhook signé (seul à accorder l'achat).
describe.skipIf(!process.env.DATABASE_URL)('Boutique et paiements Stripe', () => {
  let app: any, pool: any, sign: any; const s = Date.now() % 1e7; const T: any = {}; const SEC = 'whsec_test_shop';
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const hook = async (ev: any, secret = SEC) => { const raw = JSON.stringify(ev); const r = await app.request('/pay/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': sign(raw, secret) }, body: raw }); return r.status; };
  const paid = (p: any, o: any = {}) => ({ id: `evt_${p.id}`, type: 'checkout.session.completed', data: { object: { object: 'checkout.session', id: p.stripe_session, payment_status: 'paid', amount_total: p.amount_cents, currency: p.currency, metadata: { payment_id: String(p.id) }, ...o } } });
  const pay = async (id: number) => (await pool.query('SELECT * FROM payments WHERE id=$1', [id])).rows[0];
  let n = 0; const real = globalThis.fetch;
  beforeAll(async () => {
    process.env.KEY_STRIPE = 'sk_test_shop'; process.env.STRIPE_ENDPOINT_SECRET = SEC;
    vi.stubGlobal('fetch', async (url: any, init: any) => {   // API Stripe simulée : seule la création de session est appelée
      if (!String(url).includes('/v1/checkout/sessions')) return real(url, init);
      T.lastBody = new URLSearchParams(String(init.body)); n++;
      return new Response(JSON.stringify({ id: `cs_test_${s}_${n}`, url: `https://checkout.stripe.com/c/pay/cs_test_${s}_${n}` }), { status: 200 });
    });
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; sign = (await import('../../src/lib/stripe')).signWebhook;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`sh${s}@x.fr`); T.c = (await call('/characters', { pseudo: `sh${s}`, race: 'human' }, T.tk)).j.id;
    T.acc = (await pool.query('SELECT account_id FROM characters WHERE id=$1', [T.c])).rows[0].account_id;
    T.settings = (await pool.query('SELECT * FROM pay_settings WHERE id=1')).rows[0]; T.tiers = (await pool.query('SELECT * FROM char_slot_prices')).rows;
  });
  afterAll(async () => {
    vi.unstubAllGlobals(); delete process.env.KEY_STRIPE; delete process.env.STRIPE_ENDPOINT_SECRET;
    await pool.query('DELETE FROM cosmetics WHERE name LIKE $1', [`%${s}`]);
    await pool.query('UPDATE pay_settings SET max_characters=$1 WHERE id=1', [T.settings.max_characters]);
    await pool.query('DELETE FROM char_slot_prices'); for (const t of T.tiers) await pool.query('INSERT INTO char_slot_prices VALUES ($1,$2)', [t.slot, t.price_cents]);
  });

  test('admin : statut Stripe sans clé, validations, création d’articles', async () => {
    const st = await call('/admin/shop', undefined, T.adm); expect(st.status).toBe(200);
    expect(st.j.stripe).toMatchObject({ ready: true, test: true, secret: true, webhookSecret: true }); expect(JSON.stringify(st.j)).not.toContain('sk_test_shop');
    expect(st.j.webhookUrl).toMatch(/\/api\/pay\/webhook$/);
    expect(st.j.cosmetics.filter((c: any) => c.kind === 'avatar' && c.image).length).toBeGreaterThanOrEqual(5);   // 5 avatars + 5 blasons livrés (migration 72)
    expect(st.j.cosmetics.filter((c: any) => c.kind === 'crest').length).toBeGreaterThanOrEqual(5);
    expect((await call('/admin/shop', undefined, T.tk)).status).toBe(403);
    const img = 'data:image/png;base64,iVBORw0KGgo=';
    expect((await call('/admin/shop/cosmetics', { kind: 'avatar', name: `X${s}`, price_cents: 100 }, T.adm)).status).toBe(400);   // image requise
    expect((await call('/admin/shop/cosmetics', { kind: 'avatar', name: `X${s}`, image: 'data:image/svg+xml;base64,AA==', price_cents: 100 }, T.adm)).status).toBe(400);
    expect((await call('/admin/shop/cosmetics', { kind: 'avatar', race: 'inconnue', name: `X${s}`, image: img, price_cents: 100 }, T.adm)).status).toBe(404);
    T.av = (await call('/admin/shop/cosmetics', { kind: 'avatar', race: 'human', name: `Avatar${s}`, image: img, price_cents: 199 }, T.adm)).j;
    T.dem = (await call('/admin/shop/cosmetics', { kind: 'avatar', race: 'demon', name: `Demon${s}`, image: img, price_cents: 199 }, T.adm)).j;
    T.free = (await call('/admin/shop/cosmetics', { kind: 'avatar', name: `Libre${s}`, image: img, price_cents: 0 }, T.adm)).j;
    T.look = (await call('/admin/shop/cosmetics', { kind: 'look', race: 'human', name: `Look${s}`, model: 'human_noble', price_cents: 300 }, T.adm)).j;
    expect(T.av.id && T.dem.id && T.free.id && T.look.id).toBeTruthy();
  });

  test('joueur : liste par race, gratuit utilisable, payant refusé tant que non payé', async () => {
    const l = (await call(`/shop/cosmetics?kind=avatar&characterId=${T.c}`, undefined, T.tk)).j;
    expect(l.payable).toBe(true); const ids = l.items.map((i: any) => i.id);
    expect(ids).toContain(T.av.id); expect(ids).toContain(T.free.id); expect(ids).not.toContain(T.dem.id);   // article d'une autre race absent
    expect(l.items.find((i: any) => i.id === T.av.id)).toMatchObject({ owned: false, current: false });
    expect((await call('/shop/use', { characterId: T.c, kind: 'avatar', cosmeticId: T.av.id }, T.tk)).status).toBe(402);
    expect((await call('/shop/use', { characterId: T.c, kind: 'avatar', cosmeticId: T.dem.id }, T.tk)).status).toBe(400);
    expect((await call('/shop/use', { characterId: T.c, kind: 'avatar', cosmeticId: T.free.id }, T.tk)).status).toBe(200);
    expect((await pool.query('SELECT avatar_id FROM characters WHERE id=$1', [T.c])).rows[0].avatar_id).toBe(T.free.id);
    expect((await call('/characters/' + T.c + '/portrait', { data: 'x' }, T.tk)).status).toBe(404);   // plus de téléversement
    expect((await call('/shop/use', { characterId: T.c, kind: 'crest', cosmeticId: null }, T.tk)).status).toBe(403);   // sans guilde
  });

  test('achat : session Stripe (montant serveur), webhook signé seul à accorder, idempotent, contrôles', async () => {
    const r = await call('/shop/checkout', { characterId: T.c, cosmeticId: T.av.id }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect(r.j.url).toMatch(/^https:\/\/checkout\.stripe\.com\//);
    expect(T.lastBody.get('line_items[0][price_data][unit_amount]')).toBe('199'); expect(T.lastBody.get('metadata[payment_id]')).toBe(String(r.j.paymentId));
    expect(T.lastBody.get('success_url')).toMatch(/paiement=ok/);
    let p = await pay(r.j.paymentId); expect(p).toMatchObject({ status: 'pending', amount_cents: 199, currency: 'eur', kind: 'cosmetic' });
    expect((await call('/shop/use', { characterId: T.c, kind: 'avatar', cosmeticId: T.av.id }, T.tk)).status).toBe(402);   // retour navigateur ≠ paiement
    expect(await hook(paid(p), 'mauvais_secret')).toBe(400);
    expect(await hook(paid(p, { amount_total: 1 }))).toBe(200); expect((await pay(p.id)).status).toBe('failed');   // montant falsifié : refusé
    await pool.query("UPDATE payments SET status='pending' WHERE id=$1", [p.id]);
    expect(await hook(paid(p, { id: 'cs_autre' }))).toBe(200); expect((await pay(p.id)).status).toBe('pending');   // autre session : ignorée
    expect(await hook(paid(p, { payment_status: 'unpaid' }))).toBe(200); expect((await pay(p.id)).status).toBe('pending');
    expect(await hook(paid(p))).toBe(200); p = await pay(p.id); expect(p.status).toBe('paid'); expect(p.paid_at).toBeTruthy();
    expect(await hook(paid(p))).toBe(200);   // rejeu : aucun effet
    expect((await pool.query('SELECT count(*)::int n FROM cosmetic_owned WHERE account_id=$1 AND cosmetic_id=$2', [T.acc, T.av.id])).rows[0].n).toBe(1);
    expect((await pool.query('SELECT avatar_id, portrait FROM characters WHERE id=$1', [T.c])).rows[0]).toMatchObject({ avatar_id: T.av.id, portrait: T.av.image });   // appliqué d'office
    const l = (await call(`/shop/cosmetics?kind=avatar&characterId=${T.c}`, undefined, T.tk)).j;
    expect(l.items.find((i: any) => i.id === T.av.id)).toMatchObject({ owned: true, current: true });
    expect((await call('/shop/checkout', { characterId: T.c, cosmeticId: T.av.id }, T.tk)).j).toEqual({ applied: true });   // déjà acquis : pas de nouveau paiement
    expect((await call('/shop/payments', undefined, T.tk)).j[0]).toMatchObject({ id: p.id, status: 'paid' });
    const e = await call('/shop/checkout', { characterId: T.c, cosmeticId: T.look.id }, T.tk), pl = await pay(e.j.paymentId);
    expect(await hook({ id: 'evt_x', type: 'checkout.session.expired', data: { object: { object: 'checkout.session', id: pl.stripe_session, metadata: { payment_id: String(pl.id) } } } })).toBe(200);
    expect((await pay(pl.id)).status).toBe('expired');
    expect(await hook(paid(pl))).toBe(200);   // paiement tardif d'une session expirée : accordé quand même
    expect((await pool.query('SELECT look FROM characters WHERE id=$1', [T.c])).rows[0].look).toBe('human_noble');
    const p0 = (await pool.query('SELECT coord_x x, coord_y y, map_id m FROM positions WHERE character_id=$1', [T.c])).rows[0];
    const cell = (await call(`/map/${p0.m}/cell?x=${p0.x}&y=${p0.y}`, undefined, T.tk)).j;
    expect(cell.entities.find((x: any) => x.char_id === T.c)?.look).toBe('human_noble');   // rendu 3D : apparence choisie
  });

  test('article réservé à un rang : invisible et refusé aux autres rangs, gardé après un changement de rang', async () => {
    const { rows: rk } = await pool.query("SELECT id, race FROM specializations WHERE race='human' ORDER BY current_rank"), img = 'data:image/png;base64,iVBORw0KGgo=', [lo, hi] = [rk[0].id, rk.at(-1).id];
    const mk = (o: any) => call('/admin/shop/cosmetics', { kind: 'avatar', race: 'human', name: `Rang${s}`, image: img, price_cents: 199, specialization_id: hi, ...o }, T.adm);
    expect((await mk({ race: 'demon' })).status).toBe(400); expect((await mk({ race: null })).status).toBe(400); expect((await mk({ kind: 'crest' })).status).toBe(400);
    const a = (await mk({})).j, g = (await mk({ price_cents: 0, name: `RangLibre${s}` })).j; expect(a.specialization_id).toBe(hi);
    const seen = async () => (await call(`/shop/cosmetics?kind=avatar&characterId=${T.c}`, undefined, T.tk)).j.items.filter((i: any) => [a.id, g.id].includes(i.id));
    await pool.query('UPDATE characters SET specialization_id=$2 WHERE id=$1', [T.c, lo]); expect(await seen()).toEqual([]);
    expect((await call('/shop/checkout', { characterId: T.c, cosmeticId: a.id }, T.tk)).status).toBe(403);
    for (const p of ['/shop/checkout', '/shop/use']) expect((await call(p, { characterId: T.c, kind: 'avatar', cosmeticId: g.id }, T.tk)).status).toBe(403);
    await pool.query('UPDATE characters SET specialization_id=$2 WHERE id=$1', [T.c, hi]); expect((await seen()).length).toBe(2); expect((await seen())[0].rank_name).toBeTruthy();
    const r = await call('/shop/checkout', { characterId: T.c, cosmeticId: a.id }, T.tk); expect(await hook(paid(await pay(r.j.paymentId)))).toBe(200);
    await pool.query('UPDATE characters SET specialization_id=$2 WHERE id=$1', [T.c, lo]);
    expect((await seen()).map((i: any) => i.id)).toEqual([a.id]); expect((await call('/shop/use', { characterId: T.c, kind: 'avatar', cosmeticId: a.id }, T.tk)).status).toBe(200);
    expect((await call(`/admin/shop/cosmetics/${a.id}`, { race: 'demon' }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/shop/cosmetics/${a.id}`, { specialization_id: null }, T.adm, 'PUT')).j.specialization_id).toBeNull();
  });
  test('lot 4 (9F) : trois articles de plus par race, avatars réservés à « La Mort »', async () => {
    const { rows } = await pool.query("SELECT kind, race, count(*)::int n, count(specialization_id)::int r FROM cosmetics WHERE sort_order BETWEEN 50 AND 99 GROUP BY 1,2");
    for (const race of ['human', 'angel', 'demon', 'nephilim', 'spectre']) for (const kind of ['avatar', 'look']) expect(rows.find((x: any) => x.kind === kind && x.race === race).n - rows.find((x: any) => x.kind === kind && x.race === race).r).toBe(3);
    expect(rows.find((x: any) => x.kind === 'crest').n).toBe(20); expect(rows.find((x: any) => x.kind === 'avatar' && x.race === 'spectre').r).toBe(4);
  });

  test('places de personnage : prix par palier, achat confirmé par webhook, plafond absolu', async () => {
    expect((await call('/admin/shop/slots', { maxCharacters: null, tiers: [{ slot: 1, price_cents: 500 }, { slot: 1, price_cents: 600 }] }, T.adm, 'PUT')).status).toBe(400);
    expect((await call('/admin/shop/slots', { maxCharacters: null, tiers: [] }, T.adm, 'PUT')).status).toBe(200);
    let st = (await call('/shop/slots', undefined, T.tk)).j; expect(st.next).toBeNull();
    expect((await call('/shop/checkout', { slot: true }, T.tk)).status).toBe(409);
    expect((await call('/admin/shop/slots', { maxCharacters: null, tiers: [{ slot: 1, price_cents: 500 }] }, T.adm, 'PUT')).status).toBe(200);
    st = (await call('/shop/slots', undefined, T.tk)).j; expect(st).toMatchObject({ extra: 0, next: { slot: 1, price_cents: 500 } }); const base = st.base;
    const r = await call('/shop/checkout', { slot: true }, T.tk), p = await pay(r.j.paymentId); expect(p).toMatchObject({ kind: 'slot', slot: 1, amount_cents: 500 });
    expect((await call('/shop/slots', undefined, T.tk)).j.extra).toBe(0);
    expect(await hook(paid(p))).toBe(200);
    st = (await call('/shop/slots', undefined, T.tk)).j; expect(st).toMatchObject({ extra: 1, limit: base + 1, next: { slot: 2, price_cents: 500 } });
    expect((await call('/characters/races', undefined, T.tk)).j.races.find((x: any) => x.key === 'human').max).toBe(base + 1);
    await call('/admin/shop/slots', { maxCharacters: base + 1, tiers: [{ slot: 1, price_cents: 500 }] }, T.adm, 'PUT');
    st = (await call('/shop/slots', undefined, T.tk)).j; expect(st).toMatchObject({ limit: base + 1, next: null });
    for (let i = 1; i < base + 1; i++) expect((await call('/characters', { pseudo: `sh${s}${i}`, race: 'human' }, T.tk)).status).toBe(200);   // base + 1 personnages
    expect((await call('/characters', { pseudo: `sh${s}z`, race: 'human' }, T.tk)).status).toBe(409);
    await call('/admin/shop/slots', { maxCharacters: 1, tiers: [] }, T.adm, 'PUT');
    expect((await call('/shop/slots', undefined, T.tk)).j.limit).toBe(base);   // plafond sous la base : la base reste due
  });
});
