import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Admin Joueurs › Achats (migration 9M) : liste des achats et cadeaux, ajout et retrait d'articles, de blasons et de places ; images par adresse ; tri par prix.
describe.skipIf(!process.env.DATABASE_URL)('Achats des joueurs (admin)', () => {
  let app: any, pool: any; const s = Date.now() % 1e7, T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => { const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) }; };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const art = async (kind: string, name: string, price: number, o: any = {}) => (await pool.query('INSERT INTO cosmetics(kind,race,name,image,model,price_cents,sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id', [kind, kind === 'crest' ? null : 'human', `${name}${s}`, kind === 'look' ? null : 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', o.model ?? null, price, o.sort ?? 0])).rows[0].id;
  const mine = async () => (await call(`/admin/accounts/${T.acc}/purchases`, undefined, T.adm)).j;
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.tk = await login(`pu${s}@x.fr`); T.c = (await call('/characters', { pseudo: `pu${s}`, race: 'human' }, T.tk)).j.id;
    T.acc = (await pool.query('SELECT account_id FROM characters WHERE id=$1', [T.c])).rows[0].account_id;
    T.cher = await art('avatar', 'Cher', 900, { sort: -999 }); T.bas = await art('avatar', 'Bas', 101, { sort: 999 }); T.look = await art('look', 'Tenue', 300, { model: 'human_lys' }); T.crest = await art('crest', 'Blason', 500); T.libre = await art('avatar', 'Libre', 0);
    T.guild = (await pool.query('INSERT INTO guilds(name,tag) VALUES ($1,$2) RETURNING id', [`Guilde pu${s}`, `P${s % 1000}`])).rows[0].id;
  });
  afterAll(async () => { await pool.query('UPDATE characters SET guild_id=NULL WHERE id=$1', [T.c]); await pool.query('DELETE FROM guilds WHERE id=$1', [T.guild]); await pool.query('DELETE FROM payments WHERE account_id=$1', [T.acc]); await pool.query('DELETE FROM cosmetics WHERE name LIKE $1', [`%${s}`]); });

  test('boutique du jeu : prix croissant quel que soit l’ordre d’affichage ; image par adresse, publique et gardée par le navigateur', async () => {
    const { items } = (await call(`/shop/cosmetics?kind=avatar&characterId=${T.c}`, undefined, T.tk)).j, prix = items.map((i: any) => i.price_cents); expect(prix).toEqual([...prix].sort((a, b) => a - b));
    const it = items.find((i: any) => i.id === T.cher); expect(it.image).toMatch(new RegExp(`^/api/shop/image/${T.cher}\\?v=[0-9a-f]{8}$`));
    expect(it.animated).toBe(true); expect(items.some((i: any) => !i.animated)).toBe(true);
    const r = await app.request(it.image.replace('/api', '')); expect(r.status).toBe(200); expect(r.headers.get('content-type')).toBe('image/gif'); expect(r.headers.get('cache-control')).toContain('immutable');
    expect((await app.request(`/shop/image/${T.look}`)).status).toBe(404); expect((await app.request('/shop/image/99999999999')).status).toBe(404);
    for (const k of ['avatar', 'crest', 'look']) { const p = (await call('/admin/shop', undefined, T.adm)).j.cosmetics.filter((c: any) => c.kind === k).map((c: any) => c.price_cents); expect(p).toEqual([...p].sort((a: number, b: number) => a - b)); }
  });
  test('réservé à l’administration', async () => { for (const p of ['/admin/purchases', `/admin/accounts/${T.acc}/purchases`]) expect((await call(p, undefined, T.tk)).status).toBe(403); expect((await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.cher] }, T.tk)).status).toBe(403); expect((await call('/admin/accounts/999999999/purchases', undefined, T.adm)).status).toBe(404); });
  test('offrir puis retirer : le personnage perd l’article porté, un article gratuit ne s’offre pas', async () => {
    expect((await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.libre] }, T.adm)).status).toBe(400);
    expect((await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.cher, T.look, T.cher] }, T.adm)).j).toEqual({ ok: true, n: 2 }); expect((await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.cher] }, T.adm)).j.n).toBe(0);
    for (const [kind, id] of [['avatar', T.cher], ['look', T.look]]) expect((await call('/shop/use', { characterId: T.c, kind, cosmeticId: id }, T.tk)).status).toBe(200);
    expect((await call(`/characters/${T.c}`, undefined, T.tk)).j.portrait).toContain(`/api/shop/image/${T.cher}?v=`);
    const m = await mine(); expect(m.owned.map((o: any) => [o.id, o.gift, o.used_by])).toEqual(expect.arrayContaining([[T.cher, true, [`pu${s}`]], [T.look, true, [`pu${s}`]]]));
    for (const id of [T.cher, T.look]) expect((await call(`/admin/accounts/${T.acc}/cosmetics/${id}`, undefined, T.adm, 'DELETE')).status).toBe(200);
    expect((await pool.query('SELECT avatar_id, portrait, look FROM characters WHERE id=$1', [T.c])).rows[0]).toEqual({ avatar_id: null, portrait: null, look: null }); expect((await mine()).owned).toEqual([]);
    expect((await call(`/admin/accounts/${T.acc}/cosmetics/${T.cher}`, undefined, T.adm, 'DELETE')).status).toBe(404);
  });
  test('blason : offert à une guilde du joueur seulement, retiré de l’affichage de la guilde', async () => {
    expect((await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.crest], guildId: T.guild }, T.adm)).status).toBe(404);
    await pool.query('UPDATE characters SET guild_id=$2 WHERE id=$1', [T.c, T.guild]); expect((await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.crest], guildId: T.guild }, T.adm)).j.n).toBe(1);
    await pool.query("UPDATE guilds SET crest_id=$2, logo='data:image/gif;base64,AA==' WHERE id=$1", [T.guild, T.crest]); expect((await mine()).crests).toMatchObject([{ id: T.crest, guild_id: T.guild, gift: true, used: true, payment: null }]);
    expect((await call(`/ranking/guild?name=${encodeURIComponent(`Guilde pu${s}`)}`)).j?.logo ?? '/api/shop/image/').toContain('/api/shop/image/');
    expect((await call(`/admin/accounts/${T.acc}/cosmetics/${T.crest}?guild=${T.guild}`, undefined, T.adm, 'DELETE')).status).toBe(200); expect((await pool.query('SELECT crest_id, logo FROM guilds WHERE id=$1', [T.guild])).rows[0]).toEqual({ crest_id: null, logo: null });
  });
  test('blason offert à un joueur sans guilde : il le met ensuite à la sienne ; retiré de la vente, il le garde ; article possédé non supprimable', async () => {
    await pool.query('UPDATE characters SET guild_id=NULL WHERE id=$1', [T.c]); expect((await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.crest] }, T.adm)).j).toEqual({ ok: true, n: 1 }); expect((await mine()).owned).toMatchObject([{ id: T.crest, kind: 'crest', gift: true, used_by: [] }]);
    const rank = (await pool.query('INSERT INTO guild_ranks(guild_id,name,is_leader) VALUES ($1,$2,true) RETURNING id', [T.guild, 'Chef'])).rows[0].id; await pool.query('UPDATE characters SET guild_id=$2, guild_rank_id=$3 WHERE id=$1', [T.c, T.guild, rank]);
    expect((await call(`/admin/shop/cosmetics/${T.crest}`, undefined, T.adm, 'DELETE')).status).toBe(409); await pool.query('UPDATE cosmetics SET active=false WHERE id=$1', [T.crest]);
    const l = (await call(`/shop/cosmetics?kind=crest&characterId=${T.c}`, undefined, T.tk)).j.items; expect(l.find((i: any) => i.id === T.crest)).toMatchObject({ owned: true }); expect(l.find((i: any) => i.id === T.crest)).not.toHaveProperty('own');
    expect((await call('/shop/use', { characterId: T.c, kind: 'crest', cosmeticId: T.crest }, T.tk)).status).toBe(200); expect((await mine()).owned[0].used_by).toEqual([`la guilde Guilde pu${s}`]);
    expect((await call(`/admin/accounts/${T.acc}/cosmetics/${T.crest}`, undefined, T.adm, 'DELETE')).status).toBe(200); expect((await pool.query('SELECT crest_id FROM guilds WHERE id=$1', [T.guild])).rows[0].crest_id).toBeNull();
    await pool.query('UPDATE characters SET guild_id=NULL, guild_rank_id=NULL WHERE id=$1', [T.c]);
  });
  test('achats conservés : personnage supprimé → places au personnage suivant ou récupérées sur un autre ; blason payé gardé si la guilde disparaît', async () => {
    const { grantPayment } = await import('../../src/game/shop'), tk = await login(`pk${s}@x.fr`), mk = async (n: string) => (await call('/characters', { pseudo: `${n}${s}`, race: 'human' }, tk)).j.id, a = await mk('pa'), b = await mk('pb'), acc = (await pool.query('SELECT account_id FROM characters WHERE id=$1', [a])).rows[0].account_id;
    const buy = async (o: any) => { const id = (await pool.query("INSERT INTO payments(account_id,kind,storage_kind,slot,character_id,cosmetic_id,guild_id,label,amount_cents,currency) VALUES ($1,$2,$3,$4,$5,$6,$7,'x',100,'eur') RETURNING id", [acc, o.kind, o.sk ?? null, o.slot ?? null, o.ch ?? null, o.cos ?? null, o.g ?? null])).rows[0].id; await grantPayment(pool, id); };
    const g = (await pool.query('INSERT INTO guilds(name,tag) VALUES ($1,$2) RETURNING id', [`Guilde pk${s}`, `K${s % 1000}`])).rows[0].id;
    await buy({ kind: 'storage', sk: 'bag', slot: 5, ch: a }); await buy({ kind: 'storage', sk: 'chest', slot: 4, ch: a }); await buy({ kind: 'cosmetic', cos: T.crest, ch: a, g }); await buy({ kind: 'cosmetic', cos: T.cher, ch: a });
    await pool.query('DELETE FROM guilds WHERE id=$1', [g]); expect((await call(`/characters/${a}`, undefined, tk, 'DELETE')).status).toBe(200); await buy({ kind: 'storage', sk: 'bag', slot: 5 });   // payé après la suppression
    const own = (await call(`/admin/accounts/${acc}/purchases`, undefined, T.adm)).j; expect(own.owned.map((o: any) => o.id).sort()).toEqual([T.cher, T.crest].sort()); expect(own.account.kept_storage).toEqual({ bag: { slots: 10, buys: 2 }, chest: { slots: 4, buys: 1 } });
    expect((await call(`/shop/storage/${b}`, undefined, tk)).j.kept.bag.slots).toBe(10); expect((await call('/shop/storage/claim', { characterId: b, kind: 'bag' }, T.tk)).status).toBeGreaterThanOrEqual(400);
    expect((await call('/shop/storage/claim', { characterId: b, kind: 'bag' }, tk)).j).toEqual({ ok: true, slots: 10 }); expect((await call('/shop/storage/claim', { characterId: b, kind: 'bag' }, tk)).status).toBe(409);
    const c = await mk('pc'), r = (await pool.query('SELECT id, bag_paid_slots b, bag_paid_buys n, chest_paid_slots c FROM characters WHERE id = ANY($1) ORDER BY id', [[b, c]])).rows; expect(r).toEqual([{ id: b, b: 10, n: 2, c: 0 }, { id: c, b: 0, n: 0, c: 4 }]);   // les places du coffre passent au personnage créé ensuite
    expect((await pool.query('SELECT kept_storage k FROM accounts WHERE id=$1', [acc])).rows[0].k).toEqual({}); await pool.query('DELETE FROM payments WHERE account_id=$1', [acc]);
  });
  test('liste générale : achats payés et cadeaux, recherche et genre ; places modifiables', async () => {
    const { grantPayment } = await import('../../src/game/shop'); const p = (await pool.query("INSERT INTO payments(account_id,kind,cosmetic_id,character_id,label,amount_cents,currency) VALUES ($1,'cosmetic',$2,$3,$4,101,'eur') RETURNING id", [T.acc, T.bas, T.c, `Avatar Bas${s}`])).rows[0].id; await grantPayment(pool, p);
    await call(`/admin/accounts/${T.acc}/cosmetics`, { ids: [T.look] }, T.adm);
    const l = (await call(`/admin/purchases?q=pu${s}`, undefined, T.adm)).j; expect(l).toMatchObject({ total: 2, cents: 101 }); expect(l.rows.map((r: any) => [r.src, r.cosmetic_id, r.held, r.email])).toEqual(expect.arrayContaining([['paid', T.bas, true, `pu${s}@x.fr`], ['gift', T.look, true, `pu${s}@x.fr`]]));
    expect((await call(`/admin/purchases?q=pu${s}&kind=look`, undefined, T.adm)).j.rows.map((r: any) => r.cosmetic_id)).toEqual([T.look]); expect((await call(`/admin/purchases?q=100%25${s}`, undefined, T.adm)).j.total).toBe(0);
    await call(`/admin/accounts/${T.acc}/cosmetics/${T.bas}`, undefined, T.adm, 'DELETE'); expect((await call(`/admin/purchases?q=Bas${s}`, undefined, T.adm)).j.rows).toMatchObject([{ src: 'paid', held: false }]);   // l'achat reste visible, marqué retiré
    expect((await call(`/admin/accounts/${T.acc}/slots`, { extra: 2 }, T.adm, 'PUT')).j.extra).toBe(2); expect((await call(`/admin/accounts/${T.acc}/slots`, { extra: -1 }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/players/${T.c}/storage`, { kind: 'bag', slots: 15, buys: 1 }, T.adm, 'PUT')).j.bag).toMatchObject({ paid_slots: 15, buys: 1 }); expect((await mine()).storage[0].offers.bag.paid_slots).toBe(15); expect((await mine()).payments).toHaveLength(1);
  });
});
