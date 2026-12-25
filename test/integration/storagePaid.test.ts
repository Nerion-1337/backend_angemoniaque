import './_admin';
import { describe, test, expect, beforeAll, afterAll, vi } from 'vitest';
// 2026-12-24 (migration 97) : places payantes du sac et des coffres (race / guilde), hors limites de la capitale ; coffre de guilde
// perdu à la destruction de la DERNIÈRE capitale de la guilde (places payées gardées) ; invitations de guilde envoyées visibles.
describe.skipIf(!process.env.DATABASE_URL)('Places payantes, perte du coffre de guilde, invitations envoyées', () => {
  let app: any, pool: any, sign: any; const s = (Date.now() + 9797) % 1e7; const T: any = {}; const SEC = 'whsec_test_storage';
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const spot = async (seed: number, r = 3) => { for (let i = 0; i < 300; i++) { const x = 15 + ((seed + i * 31) % 115), y = 15 + ((seed * 3 + i * 17) % 115);
    if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - r, x + r, y - r, y + r])).rowCount) return { x, y }; } throw new Error('pas de place'); };
  const put = (id: number, x: number, y: number) => pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [id, x, y]);
  /** Achat payé : checkout puis webhook signé (seul à accorder). */
  const buy = async (body: any, tk: string) => {
    const r = await call('/shop/checkout', body, tk); if (r.status !== 200) return r;
    const { rows: [p] } = await pool.query('SELECT * FROM payments WHERE id=$1', [r.j.paymentId]);
    const raw = JSON.stringify({ id: `evt_${p.id}`, type: 'checkout.session.completed', data: { object: { object: 'checkout.session', id: p.stripe_session, payment_status: 'paid', amount_total: p.amount_cents, currency: p.currency, metadata: { payment_id: String(p.id) } } } });
    await app.request('/pay/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': sign(raw, SEC) }, body: raw });
    return { status: 200, j: (await pool.query('SELECT * FROM payments WHERE id=$1', [p.id])).rows[0] };
  };
  let n = 0; const real = globalThis.fetch;
  beforeAll(async () => {
    process.env.KEY_STRIPE = 'sk_test_storage'; process.env.STRIPE_ENDPOINT_SECRET = SEC;
    vi.stubGlobal('fetch', async (url: any, init: any) => {
      if (!String(url).includes('/v1/checkout/sessions')) return real(url, init); n++;
      return new Response(JSON.stringify({ id: `cs_test_st${s}_${n}`, url: `https://checkout.stripe.com/c/pay/cs_test_st${s}_${n}` }), { status: 200 });
    });
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; sign = (await import('../../src/lib/stripe')).signWebhook;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`st${s}@x.fr`); T.c = (await call('/characters', { pseudo: `st${s}`, race: 'human' }, T.tk)).j.id;
    T.offers = (await pool.query('SELECT * FROM storage_offers')).rows;
  });
  afterAll(async () => {
    vi.unstubAllGlobals(); delete process.env.KEY_STRIPE; delete process.env.STRIPE_ENDPOINT_SECRET;
    for (const o of T.offers) await pool.query('UPDATE storage_offers SET price_cents=$2, slots=$3, max_buys=$4, active=$5 WHERE kind=$1', [o.kind, o.price_cents, o.slots, o.max_buys, o.active]);
  });

  test('admin : trois offres réglables (prix, places, achats max), réservé à l’admin', async () => {
    const st = (await call('/admin/shop', undefined, T.adm)).j; expect(st.storage.map((o: any) => o.kind)).toEqual(['bag', 'chest', 'guild_chest']);
    expect((await call('/admin/shop/storage/bag', { price_cents: 150, slots: 3, max_buys: 2, active: true }, T.tk, 'PUT')).status).toBe(403);
    expect((await call('/admin/shop/storage/inconnu', { price_cents: 150, slots: 3, max_buys: 2, active: true }, T.adm, 'PUT')).status).toBe(404);
    expect((await call('/admin/shop/storage/bag', { price_cents: 0, slots: 3, max_buys: 2, active: true }, T.adm, 'PUT')).status).toBe(400);
    for (const k of ['bag', 'chest', 'guild_chest']) expect((await call(`/admin/shop/storage/${k}`, { price_cents: 150, slots: 3, max_buys: 2, active: true }, T.adm, 'PUT')).status).toBe(200);
  });

  test('sac : achat payé = +places, plafond d’achats, places hors limite du parchemin', async () => {
    const before = (await call(`/inventory/${T.c}`, undefined, T.tk)).j.bagMax;
    let o = (await call(`/shop/storage/${T.c}`, undefined, T.tk)).j.offers.bag; expect(o).toMatchObject({ price_cents: 150, slots: 3, max_buys: 2, buys: 0, available: true });
    const r = await buy({ characterId: T.c, storage: 'bag' }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200); expect(r.j).toMatchObject({ status: 'paid', kind: 'storage', storage_kind: 'bag', slot: 3, amount_cents: 150 });
    expect((await call(`/inventory/${T.c}`, undefined, T.tk)).j.bagMax).toBe(before + 3);
    expect((await pool.query('SELECT bag_size FROM characters WHERE id=$1', [T.c])).rows[0].bag_size).toBe(before);   // taille gratuite inchangée
    await buy({ characterId: T.c, storage: 'bag' }, T.tk);
    o = (await call(`/shop/storage/${T.c}`, undefined, T.tk)).j.offers.bag; expect(o).toMatchObject({ buys: 2, paid_slots: 6, available: false });
    expect((await call('/shop/checkout', { characterId: T.c, storage: 'bag' }, T.tk)).status).toBe(409);   // 2 achats au plus
    await call('/admin/shop/storage/chest', { price_cents: 150, slots: 3, max_buys: 2, active: false }, T.adm, 'PUT');
    expect((await call('/shop/checkout', { characterId: T.c, storage: 'chest' }, T.tk)).status).toBe(409);   // offre inactive
    await call('/admin/shop/storage/chest', { price_cents: 150, slots: 3, max_buys: 2, active: true }, T.adm, 'PUT');
  });

  test('coffres : places payées en plus, jamais dans la capacité max de la capitale ; perte à la dernière capitale de guilde', async () => {
    const g = await call('/guilds', { characterId: T.c, name: `Garde${s}`.slice(0, 30) }, T.tk); expect(g.status, JSON.stringify(g.j)).toBe(200);
    const ty = (await call('/admin/content/buildings', { name: `Bastion${s}`, kind: 'capital', is_type: true, structure: 50, data: { guildCapital: true, chestStart: 4, chestMax: 5 } }, T.adm)).j.id;
    const caps: number[] = [];
    for (const k of [0, 1]) { const at = await spot(s + 500 + k * 97), b = (await call('/admin/structures/place', { typeId: ty, mapId: 3, ...at }, T.adm)).j.id;
      expect((await call(`/admin/content/buildings/${b}`, { owner_id: T.c }, T.adm, 'PUT')).status).toBe(200); caps.push(b); if (!k) T.at = at; }
    await put(T.c, T.at.x + 1, T.at.y);
    await pool.query('UPDATE characters SET gold=100000, guild_chest_size=5 WHERE id=$1', [T.c]);   // déjà au max en or
    expect((await call('/chest/expand', { characterId: T.c, place: 'guild' }, T.tk)).status).toBe(409);
    expect((await buy({ characterId: T.c, storage: 'guild_chest' }, T.tk)).j.status).toBe('paid');
    let c = (await call(`/chest/${T.c}?place=guild`, undefined, T.tk)).j; expect(c).toMatchObject({ size: 8, base: 5, paid: 3, max: 5 });
    expect((await call('/chest/expand', { characterId: T.c, place: 'guild' }, T.tk)).status).toBe(409);   // les places payées ne comptent pas, la base reste au max
    expect((await buy({ characterId: T.c, storage: 'chest' }, T.tk)).j.status).toBe('paid');   // coffre de race : distinct
    expect((await pool.query('SELECT chest_paid_slots, guild_chest_paid_slots FROM characters WHERE id=$1', [T.c])).rows[0]).toEqual({ chest_paid_slots: 3, guild_chest_paid_slots: 3 });
    // contenu du coffre de guilde
    const { rows: [it] } = await pool.query('SELECT id FROM items ORDER BY id LIMIT 1');
    await pool.query("INSERT INTO character_items(character_id,item_id,in_chest,chest_kind) VALUES ($1,$2,true,'guild'),($1,$2,true,'race')", [T.c, it.id]);
    await pool.query(`UPDATE characters SET guild_chest_gold=40, guild_chest_resources='{"bois":5}' WHERE id=$1`, [T.c]);
    const { applyDamage, loadTarget } = await import('../../src/game/combatlib');
    const kill = async (b: number) => { const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE building_id=$1', [b]); await applyDamage(pool, (await loadTarget(pool, p))!, 999, T.c); };
    const state = async () => (await pool.query("SELECT guild_chest_gold::int gold, guild_chest_resources res, guild_chest_size size, guild_chest_paid_slots paid, (SELECT count(*)::int FROM character_items WHERE character_id=$1 AND in_chest AND chest_kind='guild') ng, (SELECT count(*)::int FROM character_items WHERE character_id=$1 AND in_chest AND chest_kind='race') nr FROM characters WHERE id=$1", [T.c])).rows[0];
    await kill(caps[1]); expect(await state()).toEqual({ gold: 40, res: { bois: 5 }, size: 5, paid: 3, ng: 1, nr: 1 });   // une capitale tient encore : rien perdu
    await kill(caps[0]); expect(await state()).toEqual({ gold: 0, res: {}, size: 4, paid: 3, ng: 0, nr: 1 });   // dernière : contenu perdu, places en or remises au départ, payées gardées, coffre de race intact
  });

  test('invitations envoyées : listées, retirées au refus', async () => {
    const tk2 = await login(`si${s}@x.fr`), c2 = (await call('/characters', { pseudo: `si${s}`, race: 'human' }, tk2)).j.id;
    expect((await call('/guilds/invite', { characterId: T.c, pseudo: `si${s}` }, T.tk)).status).toBe(200);
    let g = (await call(`/guilds/${T.c}`, undefined, T.tk)).j; expect(g.invites).toEqual([expect.objectContaining({ pseudo: `si${s}`, race: 'human', from_pseudo: `st${s}` })]);
    const inv = (await call(`/guilds/invitations/${c2}`, undefined, tk2)).j[0];
    expect((await call(`/guilds/invitations/${inv.id}/accept`, { characterId: c2, accept: false }, tk2)).status).toBe(200);
    g = (await call(`/guilds/${T.c}`, undefined, T.tk)).j; expect(g.invites).toEqual([]);
  });
});
