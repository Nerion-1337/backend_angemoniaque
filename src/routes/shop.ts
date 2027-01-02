import { def, router, z, P } from '../lib/route.js'; import { pool, tx, ownChar, fail } from '../lib/db.js';
import { stripeCfg, stripeReady, createCheckout, verifyWebhook } from '../lib/stripe.js'; import { baseUrl } from './google.js';
import { KINDS, cosmetic, usable, applyCosmetic, raceOk, rankOk, slotState, grantPayment, storageState, STORAGE, imageUrl, claimStorage } from '../game/shop.js'; import { member } from './guilds.js'; import { DATA_URL } from '../game/avatars.js';
/**
 * Boutique (migration 71) : avatars, blasons de guilde, apparences 3D, places de personnage.
 * Paiement : Stripe Checkout ; l'achat n'est accordé que par `POST /pay/webhook` (signature Stripe vérifiée, montant et devise contrôlés).
 */
export const shop = router();
const Kind = z.enum(KINDS);
/** Cible d'un cosmétique : personnage (avatar, apparence) ou sa guilde (blason : Chef ou droit « manage_crest »). */
async function target(db: any, c: any, characterId: number, kind: string) {
  if (kind !== 'crest') return { ch: await ownChar(db, c, characterId), guildId: null as number | null };
  const m = await member(db, c, characterId); if (!m.can('manage_crest')) fail(403, 'Réservé au Chef ou au rang autorisé à choisir le blason');
  return { ch: m.me, guildId: m.me.guild_id as number };
}
def(shop, 'get', '/shop/cosmetics', null, async c => {
  const q = c.req.query(), kind = Kind.parse(q.kind), ch = await ownChar(pool, c, Number(q.characterId));
  const { rows } = await pool.query(`SELECT c.id,c.kind,c.race,c.name,${imageUrl()} image,c.model,COALESCE(c.animated,false) animated,c.price_cents,o.own,s.name rank_name FROM cosmetics c LEFT JOIN specializations s ON s.id=c.specialization_id
    CROSS JOIN LATERAL (SELECT EXISTS (SELECT 1 FROM cosmetic_owned x WHERE x.cosmetic_id=c.id AND x.account_id=$4) OR (c.kind='crest' AND EXISTS (SELECT 1 FROM guild_crests x WHERE x.cosmetic_id=c.id AND x.guild_id=$5)) own) o
    WHERE c.kind=$1 AND (c.active OR o.own) AND (c.race IS NULL OR c.race=$2) AND (c.specialization_id IS NULL OR c.specialization_id=$3 OR (c.price_cents>0 AND o.own))
    ORDER BY c.price_cents, c.sort_order, c.id`, [kind, ch.race, ch.specialization_id, c.get('acc').sub, ch.guild_id ?? 0]);   // retiré de la vente : reste proposé à qui l'a acquis
  const current = kind === 'avatar' ? ch.avatar_id : kind === 'look' ? ch.look : (await pool.query('SELECT crest_id FROM guilds WHERE id=$1', [ch.guild_id ?? 0])).rows[0]?.crest_id ?? null;
  const { rows: [s] } = await pool.query('SELECT currency FROM pay_settings WHERE id=1');
  return { currency: s?.currency ?? 'eur', payable: stripeReady(), current,
    items: rows.map(({ own, ...r }: any) => ({ ...r, owned: r.price_cents === 0 || own, current: kind === 'look' ? r.model === current : r.id === current })) };
});
/** Image d'un article (public : une balise <img> n'envoie pas de jeton) ; adresse versionnée, gardée un an par le navigateur. */
shop.get('/shop/image/:id{[0-9]+}', async c => {
  const id = Number(c.req.param('id')), m = id <= 2147483647 ? DATA_URL.exec((await pool.query('SELECT image FROM cosmetics WHERE id=$1', [id])).rows[0]?.image ?? '') : null;
  return m ? c.body(Buffer.from(m[2], 'base64'), 200, { 'content-type': m[1], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' }) : c.body(null, 404);
});
/** Choisir un cosmétique acquis ou gratuit (null = retour au défaut). */
def(shop, 'post', '/shop/use', z.object({ characterId: z.number(), kind: Kind, cosmeticId: z.number().nullable() }), (c, b) => tx(async db => {
  const t = await target(db, c, b.characterId, b.kind);
  if (b.cosmeticId == null) { await applyCosmetic(db, b.kind, null, { characterId: t.ch.id, guildId: t.guildId }); return { ok: true }; }
  const cos = await cosmetic(db, b.cosmeticId);
  if (cos.kind !== b.kind || !raceOk(cos, t.ch.race)) fail(400, 'Article indisponible pour ce personnage');
  if (cos.price_cents === 0 && !rankOk(cos, t.ch)) fail(403, 'Article réservé à un autre rang');
  const mine = await usable(db, cos, c.get('acc').sub, t.guildId); if (!cos.active && (!mine || !cos.price_cents)) fail(400, 'Article indisponible pour ce personnage');
  if (!mine) fail(402, `${cos.name} n'est pas encore acquis`);
  await applyCosmetic(db, b.kind, cos, { characterId: t.ch.id, guildId: t.guildId }); return { ok: true };
}));
def(shop, 'get', '/shop/slots', null, async c => slotState(pool, c.get('acc').sub));
/** Places payantes du sac et des coffres de ce personnage (migration 97). */
def(shop, 'get', '/shop/storage/{characterId}', null, c => tx(async db => { const ch = await ownChar(db, c, P(c, 'characterId'));
  const { rows: [s] } = await db.query('SELECT currency FROM pay_settings WHERE id=1'); const { rows: [a] } = await db.query('SELECT kept_storage FROM accounts WHERE id=$1', [ch.account_id]);
  return { currency: s?.currency ?? 'eur', payable: stripeReady(), kept: a.kept_storage, offers: await storageState(db, ch.id) }; }));
/** Récupérer sur ce personnage les places payées d'un personnage supprimé. */
def(shop, 'post', '/shop/storage/claim', z.object({ characterId: z.number(), kind: z.enum(STORAGE) }), (c, b) => tx(async db => claimStorage(db, await ownChar(db, c, b.characterId), b.kind)));
def(shop, 'get', '/shop/payments', null, async c => (await pool.query('SELECT id,kind,label,amount_cents,currency,status,created_at,paid_at FROM payments WHERE account_id=$1 ORDER BY id DESC LIMIT 20', [c.get('acc').sub])).rows);
/** Achat : cosmétique (`cosmeticId` + `characterId`), place de personnage (`slot: true`) ou places de sac / coffre (`storage` + `characterId`). Gratuit → appliqué ; sinon URL Stripe Checkout. */
def(shop, 'post', '/shop/checkout', z.object({ characterId: z.number().optional(), cosmeticId: z.number().optional(), slot: z.boolean().optional(), storage: z.enum(STORAGE).optional() }), (c, b) => tx(async db => {
  const acc = c.get('acc').sub, { rows: [s] } = await db.query('SELECT currency FROM pay_settings WHERE id=1'), currency = s?.currency ?? 'eur';
  let row: any;
  if (b.slot) {
    const st = await slotState(db, acc); if (!st.next) fail(409, st.base == null ? 'Aucune limite de personnages : rien à acheter' : 'Aucune place supplémentaire en vente (plafond atteint)');
    row = { kind: 'slot', slot: st.next.slot, label: `Place de personnage n°${(st.base ?? 0) + st.next.slot}`, amount: st.next.price_cents };
  } else if (b.storage) {
    if (b.characterId == null) fail(400, 'Personnage requis');
    const ch = await ownChar(db, c, b.characterId!), o = (await storageState(db, ch.id))[b.storage];
    if (!o.available) fail(409, o.max_buys && o.buys >= o.max_buys ? `${o.label} : nombre maximum d'achats atteint (${o.max_buys})` : `${o.label} : aucune place en vente`);
    row = { kind: 'storage', storage_kind: b.storage, character_id: ch.id, slot: o.slots, label: `${o.label} : +${o.slots} places (${ch.pseudo})`, amount: o.price_cents };
  } else {
    if (b.cosmeticId == null || b.characterId == null) fail(400, 'Article et personnage requis');
    const cos = await cosmetic(db, b.cosmeticId!), t = await target(db, c, b.characterId!, cos.kind);
    if (!cos.active || !raceOk(cos, t.ch.race)) fail(400, 'Article indisponible pour ce personnage');
    if (cos.price_cents === 0 && !rankOk(cos, t.ch)) fail(403, 'Article réservé à un autre rang');
    if (await usable(db, cos, acc, t.guildId)) { await applyCosmetic(db, cos.kind, cos, { characterId: t.ch.id, guildId: t.guildId }); return { applied: true }; }   // gratuit ou déjà acquis
    if (!rankOk(cos, t.ch)) fail(403, 'Article réservé à un autre rang');
    row = { kind: 'cosmetic', cosmetic_id: cos.id, character_id: t.ch.id, guild_id: t.guildId, label: `${{ avatar: 'Avatar', crest: 'Blason', look: 'Apparence' }[cos.kind as 'avatar']} « ${cos.name} »`, amount: cos.price_cents };
  }
  if (!stripeReady()) fail(503, 'Paiement indisponible pour le moment');
  const { rows: [p] } = await db.query('INSERT INTO payments(account_id,kind,cosmetic_id,character_id,guild_id,slot,label,amount_cents,currency,storage_kind) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id',
    [acc, row.kind, row.cosmetic_id ?? null, row.character_id ?? null, row.guild_id ?? null, row.slot ?? null, row.label, row.amount, currency, row.storage_kind ?? null]);
  const email = (await db.query('SELECT email FROM accounts WHERE id=$1', [acc])).rows[0]?.email, base = baseUrl(c);
  const ses = await createCheckout({ label: row.label, amountCents: row.amount, currency, paymentId: p.id, email, successUrl: `${base}/?paiement=ok&p=${p.id}`, cancelUrl: `${base}/?paiement=annule&p=${p.id}` });
  await db.query('UPDATE payments SET stripe_session=$2 WHERE id=$1', [p.id, ses.id]);
  return { url: ses.url, paymentId: p.id };
}));
/** Webhook Stripe (public, corps brut signé). Accorde l'achat payé ; expire / échoue sinon. Toujours 200 une fois la signature valide. */
shop.post('/pay/webhook', async c => {
  const raw = await c.req.text(), ev = verifyWebhook(raw, c.req.header('stripe-signature'), stripeCfg().whsec);
  if (!ev) return c.json({ error: 'Signature invalide' }, 400);
  const o = ev.data?.object ?? {}, id = Number(o.metadata?.payment_id ?? o.client_reference_id);
  if (!Number.isInteger(id) || id <= 0 || o.object !== 'checkout.session') return c.json({ received: true });
  await tx(async db => {
    const { rows: [p] } = await db.query('SELECT * FROM payments WHERE id=$1 FOR UPDATE', [id]);
    if (!p || p.stripe_session !== o.id) return;   // session inconnue ou d'un autre paiement : ignorée
    if ((ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') && o.payment_status === 'paid') {
      if (Number(o.amount_total) !== p.amount_cents || String(o.currency).toLowerCase() !== p.currency) { await db.query("UPDATE payments SET status='failed' WHERE id=$1 AND status<>'paid'", [id]); return; }
      await grantPayment(db, id);
    } else if (ev.type === 'checkout.session.expired') await db.query("UPDATE payments SET status='expired' WHERE id=$1 AND status='pending'", [id]);
    else if (ev.type === 'checkout.session.async_payment_failed') await db.query("UPDATE payments SET status='failed' WHERE id=$1 AND status='pending'", [id]);
  });
  return c.json({ received: true });
});
