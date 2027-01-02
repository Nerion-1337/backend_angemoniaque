import { def, router, z, P } from '../../lib/route.js'; import { pool, tx, fail } from '../../lib/db.js'; import { audit } from '../../lib/audit.js';
import { stripeCfg, stripeReady, testMode } from '../../lib/stripe.js'; import { baseUrl } from '../google.js'; import { imageUrl } from '../../game/shop.js';
/**
 * Admin « Boutique » (migration 71) : état de Stripe (sans jamais renvoyer une clé), cosmétiques par race et leur prix,
 * places de personnage par palier et plafond absolu, derniers paiements.
 */
export const shopAdminRoutes = router();
const Image = z.string().max(400_000, 'Image trop lourde (300 Ko max)').regex(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/, 'Image PNG, JPEG, WebP ou GIF attendue');
const Cos = z.object({ kind: z.enum(['avatar', 'crest', 'look']), race: z.string().max(40).nullable().optional(), name: z.string().min(1).max(60), image: Image.nullable().optional(),
  model: z.string().regex(/^[a-z0-9_]{1,40}$/, 'apparence inconnue').nullable().optional(), price_cents: z.number().int().min(0).max(1_000_000), active: z.boolean().optional(), sort_order: z.number().int().min(-1000).max(1000).optional(),
  specialization_id: z.number().int().nullable().optional() });   // réservé à un rang (9F)
const checkCos = async (b: any) => {
  if (b.race && !(await pool.query('SELECT 1 FROM races WHERE key=$1', [b.race])).rowCount) fail(404, `Race inconnue : ${b.race}`);
  if (b.kind === 'look' ? !b.model : !b.image) fail(400, b.kind === 'look' ? 'Apparence 3D requise' : 'Image requise');
  if (b.specialization_id == null) return;
  if (b.kind === 'crest') fail(400, 'Un blason ne se réserve pas à un rang');
  const { rows: [s] } = await pool.query('SELECT race FROM specializations WHERE id=$1', [b.specialization_id]);
  if (!s || s.race !== b.race) fail(400, 'Le rang doit appartenir à la race de l’article');
};
def(shopAdminRoutes, 'get', '/admin/shop', null, async c => {
  const s = stripeCfg();
  return { stripe: { ready: stripeReady(), test: testMode(), publishable: !!s.publishable, secret: !!s.secret, webhookSecret: !!s.whsec }, webhookUrl: `${baseUrl(c)}/api/pay/webhook`,
    settings: (await pool.query('SELECT max_characters, currency FROM pay_settings WHERE id=1')).rows[0],
    tiers: (await pool.query('SELECT slot, price_cents FROM char_slot_prices ORDER BY slot')).rows,
    storage: (await pool.query(`SELECT o.*, (SELECT count(*)::int FROM payments p WHERE p.kind='storage' AND p.storage_kind=o.kind AND p.status='paid') sold FROM storage_offers o ORDER BY array_position(ARRAY['bag','chest','guild_chest'], o.kind)`)).rows,
    cosmetics: (await pool.query(`SELECT c.id, c.kind, c.race, c.name, ${imageUrl()} image, c.animated, c.model, c.price_cents, c.active, c.sort_order, c.specialization_id, (SELECT count(*)::int FROM cosmetic_owned o WHERE o.cosmetic_id=c.id) + (SELECT count(*)::int FROM guild_crests g WHERE g.cosmetic_id=c.id AND g.gift) sold
      FROM cosmetics c ORDER BY kind, price_cents, race NULLS FIRST, sort_order, id`)).rows };
});
def(shopAdminRoutes, 'post', '/admin/shop/cosmetics', Cos, async (c, b) => {
  await checkCos(b);
  const { rows: [r] } = await pool.query('INSERT INTO cosmetics(kind,race,name,image,model,price_cents,active,sort_order,specialization_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
    [b.kind, b.race ?? null, b.name, b.kind === 'look' ? null : b.image, b.kind === 'look' ? b.model : null, b.price_cents, b.active ?? true, b.sort_order ?? 0, b.specialization_id ?? null]);
  await audit(c, 'shop.cosmetic.create', 'cosmetic', r.id, null, { ...b, image: undefined }); return r;
});
def(shopAdminRoutes, 'put', '/admin/shop/cosmetics/{id}', Cos.omit({ kind: true }).partial(), async (c, b) => {
  const { rows: [old] } = await pool.query('SELECT * FROM cosmetics WHERE id=$1', [P(c, 'id')]); if (!old) fail(404, 'Article inconnu');
  const n = { ...old, ...Object.fromEntries(Object.entries(b).filter(([, v]) => v !== undefined)) }; await checkCos(n);
  const { rows: [r] } = await pool.query('UPDATE cosmetics SET race=$2,name=$3,image=$4,model=$5,price_cents=$6,active=$7,sort_order=$8,specialization_id=$9 WHERE id=$1 RETURNING *',
    [old.id, n.race, n.name, old.kind === 'look' ? null : n.image, old.kind === 'look' ? n.model : null, n.price_cents, n.active, n.sort_order, n.specialization_id]);
  await audit(c, 'shop.cosmetic.update', 'cosmetic', old.id, null, { ...b, image: b.image ? '(image)' : undefined }); return r;
});
/** Supprimer : refusé si des joueurs possèdent l'article (un achat reste acquis) ; « En vente » décoché le retire de la boutique et le leur laisse. */
def(shopAdminRoutes, 'delete', '/admin/shop/cosmetics/{id}', null, async c => {
  const { rows: [{ n }] } = await pool.query('SELECT (SELECT count(*) FROM cosmetic_owned WHERE cosmetic_id=$1)::int + (SELECT count(*) FROM guild_crests WHERE cosmetic_id=$1)::int n', [P(c, 'id')]);
  if (n) fail(409, 'Des joueurs possèdent cet article : décochez « En vente » pour le retirer de la boutique, ils le garderont');
  const r = await pool.query('DELETE FROM cosmetics WHERE id=$1', [P(c, 'id')]); if (!r.rowCount) fail(404, 'Article inconnu');
  await audit(c, 'shop.cosmetic.delete', 'cosmetic', P(c, 'id'), null, null); return { ok: true };
});
/** Même prix pour plusieurs articles à la fois : tout ou rien (un article disparu → 404, aucun prix changé). */
def(shopAdminRoutes, 'put', '/admin/shop/prices', z.object({ ids: z.array(z.number().int()).min(1).max(1000), price_cents: z.number().int().min(0).max(1_000_000) }), (c, b) => tx(async db => {
  const ids = [...new Set(b.ids)], r = await db.query('UPDATE cosmetics SET price_cents=$2 WHERE id = ANY($1::int[])', [ids, b.price_cents]);
  if (r.rowCount !== ids.length) fail(404, 'Un des articles n’existe plus : rechargez la page');
  await audit(c, 'shop.cosmetic.prices', 'cosmetic', undefined, null, { ids, price_cents: b.price_cents }); return { ok: true, n: ids.length };
}));
def(shopAdminRoutes, 'put', '/admin/shop/slots', z.object({ maxCharacters: z.number().int().min(0).max(1000).nullable(), currency: z.string().regex(/^[a-z]{3}$/, 'Devise ISO en minuscules (eur)').optional(),
  tiers: z.array(z.object({ slot: z.number().int().min(1).max(1000), price_cents: z.number().int().min(1).max(1_000_000) })).max(100) }), (c, b) => tx(async db => {
  if (new Set(b.tiers.map(t => t.slot)).size !== b.tiers.length) fail(400, 'Palier en double');
  await db.query('UPDATE pay_settings SET max_characters=$1, currency=COALESCE($2,currency) WHERE id=1', [b.maxCharacters, b.currency ?? null]);
  await db.query('DELETE FROM char_slot_prices');
  for (const t of b.tiers) await db.query('INSERT INTO char_slot_prices(slot,price_cents) VALUES ($1,$2)', [t.slot, t.price_cents]);
  await audit(c, 'shop.slots', 'shop', undefined, null, b); return { ok: true };
}));
/** Places payantes (migration 97) : sac, coffre de capitale de race, coffre de capitale de guilde — prix, places par achat, achats max. */
def(shopAdminRoutes, 'put', '/admin/shop/storage/{kind}', z.object({ price_cents: z.number().int().min(1).max(1_000_000), slots: z.number().int().min(1).max(1000),
  max_buys: z.number().int().min(0).max(1000), active: z.boolean() }), async (c, b) => {
  const kind = c.req.param('kind'); if (!['bag', 'chest', 'guild_chest'].includes(kind)) fail(404, 'Offre inconnue');
  const { rows: [r] } = await pool.query(`INSERT INTO storage_offers(kind,price_cents,slots,max_buys,active) VALUES ($1,$2,$3,$4,$5)
    ON CONFLICT (kind) DO UPDATE SET price_cents=EXCLUDED.price_cents, slots=EXCLUDED.slots, max_buys=EXCLUDED.max_buys, active=EXCLUDED.active RETURNING *`, [kind, b.price_cents, b.slots, b.max_buys, b.active]);
  await audit(c, 'shop.storage', 'shop', undefined, null, { kind, ...b }); return r;
});
def(shopAdminRoutes, 'get', '/admin/shop/payments', null, async () => (await pool.query(`SELECT p.id, p.kind, p.label, p.amount_cents, p.currency, p.status, p.created_at, p.paid_at, a.email
  FROM payments p LEFT JOIN accounts a ON a.id=p.account_id ORDER BY p.id DESC LIMIT 100`)).rows);
