import { def, router, z, P } from '../../lib/route.js'; import { pool, tx, fail } from '../../lib/db.js'; import { audit } from '../../lib/audit.js';
import { STORAGE, STORAGE_LABEL, cosmetic, imageUrl, revokeCosmetic, slotState, storageState } from '../../game/shop.js';
/**
 * Admin « Joueurs » › Achats (migration 9M) : qui a acheté ou reçu quoi, et gestion de ce que possède un compte (avatars, apparences, blasons de
 * ses guildes, places de personnage, places de sac et de coffre). Ajouter = offrir, sans paiement ; retirer ne rembourse pas (à faire chez Stripe).
 */
export const purchaseRoutes = router();
const PAID = `SELECT p.paid_at at, 'paid' src, p.kind, c.kind cos_kind, p.label, p.amount_cents, p.currency, p.account_id, p.character_id, p.guild_id, p.cosmetic_id, p.id payment_id,
  CASE WHEN p.cosmetic_id IS NULL THEN p.kind<>'cosmetic' WHEN c.kind='crest' AND EXISTS (SELECT 1 FROM guild_crests x WHERE x.guild_id=p.guild_id AND x.cosmetic_id=p.cosmetic_id) THEN true
    ELSE EXISTS (SELECT 1 FROM cosmetic_owned x WHERE x.account_id=p.account_id AND x.cosmetic_id=p.cosmetic_id) END held
  FROM payments p LEFT JOIN cosmetics c ON c.id=p.cosmetic_id WHERE p.status='paid'`;
const GIFTS = `SELECT o.acquired_at, 'gift', 'cosmetic', c.kind, c.name, 0, NULL, o.account_id, NULL::int, NULL::int, c.id, NULL::int, true FROM cosmetic_owned o JOIN cosmetics c ON c.id=o.cosmetic_id WHERE o.gift
  UNION ALL SELECT o.acquired_at, 'gift', 'cosmetic', c.kind, c.name, 0, NULL, NULL::int, NULL::int, o.guild_id, c.id, NULL::int, true FROM guild_crests o JOIN cosmetics c ON c.id=o.cosmetic_id WHERE o.gift`;
/** Achats payés et articles offerts de tous les joueurs, du plus récent au plus ancien ; recherche (email, pseudo, guilde, article) et genre. */
def(purchaseRoutes, 'get', '/admin/purchases', null, async c => {
  const q = c.req.query(), per = Math.min(Math.max(Number(q.per ?? 30) || 30, 1), 100), page = Math.max(Number(q.page ?? 1) || 1, 1), w: string[] = [], v: any[] = [];
  if (['avatar', 'crest', 'look'].includes(q.kind)) w.push(`x.cos_kind=$${v.push(q.kind)}`);
  if (['slot', 'storage'].includes(q.kind)) w.push(`x.kind=$${v.push(q.kind)}`);
  if (q.q) { const n = v.push(`%${q.q.replace(/[\\%_]/g, '\\$&')}%`); w.push(`(a.email ILIKE $${n} OR x.label ILIKE $${n} OR ch.pseudo ILIKE $${n} OR g.name ILIKE $${n} OR EXISTS (SELECT 1 FROM characters y WHERE y.account_id=x.account_id AND y.pseudo ILIKE $${n}))`); }
  const from = `FROM (${PAID} UNION ALL ${GIFTS}) x LEFT JOIN accounts a ON a.id=x.account_id LEFT JOIN characters ch ON ch.id=x.character_id LEFT JOIN guilds g ON g.id=x.guild_id LEFT JOIN cosmetics k ON k.id=x.cosmetic_id ${w.length ? 'WHERE ' + w.join(' AND ') : ''}`;
  const { rows: [t] } = await pool.query(`SELECT count(*)::int n, COALESCE(sum(x.amount_cents),0)::int cents ${from}`, v);
  const { rows } = await pool.query(`SELECT x.*, a.email, ch.pseudo, g.name guild, ${imageUrl('k')} image, k.model, k.race ${from}
    ORDER BY x.at DESC NULLS LAST, x.payment_id DESC NULLS LAST, x.cosmetic_id LIMIT ${per} OFFSET ${(page - 1) * per}`, v);
  return { total: t.n, cents: t.cents, page, per, pages: Math.max(1, Math.ceil(t.n / per)), rows };
});
const account = async (db: any, id: number) => { const { rows: [a] } = await db.query('SELECT id, email, extra_slots, kept_storage FROM accounts WHERE id=$1', [id]); if (!a) fail(404, 'Compte inconnu'); return a; };
/** Tout ce que possède un compte : articles, blasons des guildes de ses personnages, places. */
def(purchaseRoutes, 'get', '/admin/accounts/{id}/purchases', null, async c => {
  const a = await account(pool, P(c, 'id')), pay = (o: string, w: string) => `(SELECT jsonb_build_object('id', p.id, 'amount', p.amount_cents, 'currency', p.currency, 'at', p.paid_at) FROM payments p WHERE p.status='paid' AND p.cosmetic_id=${o}.cosmetic_id AND ${w} ORDER BY p.paid_at DESC LIMIT 1) payment`;
  const COLS = `c.id, c.kind, c.name, c.race, c.model, c.price_cents, ${imageUrl()} image`;
  const characters = (await pool.query('SELECT c.id, c.pseudo, c.race, c.guild_id, g.name guild FROM characters c LEFT JOIN guilds g ON g.id=c.guild_id WHERE c.account_id=$1 ORDER BY c.pseudo', [a.id])).rows;
  const owned = (await pool.query(`SELECT ${COLS}, o.acquired_at, o.gift, ${pay('o', 'p.account_id=o.account_id')},
      COALESCE((SELECT jsonb_agg(ch.pseudo ORDER BY ch.pseudo) FROM characters ch WHERE ch.account_id=o.account_id AND (ch.avatar_id=c.id OR (c.kind='look' AND ch.look=c.model))),
        (SELECT jsonb_agg(DISTINCT 'la guilde ' || g.name) FROM guilds g JOIN characters ch ON ch.guild_id=g.id WHERE c.kind='crest' AND g.crest_id=c.id AND ch.account_id=o.account_id), '[]') used_by
    FROM cosmetic_owned o JOIN cosmetics c ON c.id=o.cosmetic_id WHERE o.account_id=$1 ORDER BY c.kind, c.name`, [a.id])).rows;
  const crests = (await pool.query(`SELECT ${COLS}, o.acquired_at, o.gift, g.id guild_id, g.name guild, g.crest_id=c.id used, ${pay('o', 'p.guild_id=o.guild_id')}
    FROM guild_crests o JOIN cosmetics c ON c.id=o.cosmetic_id JOIN guilds g ON g.id=o.guild_id WHERE o.guild_id IN (SELECT guild_id FROM characters WHERE account_id=$1) ORDER BY g.name, c.name`, [a.id])).rows;
  const storage = []; for (const ch of characters) storage.push({ id: ch.id, pseudo: ch.pseudo, offers: await storageState(pool, ch.id) });
  const { rows: payments } = await pool.query('SELECT id, kind, label, amount_cents, currency, status, created_at, paid_at FROM payments WHERE account_id=$1 ORDER BY id DESC LIMIT 100', [a.id]);
  return { account: a, characters, owned, crests, storage, slots: await slotState(pool, a.id), payments };
});
/** Offrir des articles au compte ; un blason se donne au joueur (il le mettra à sa guilde, même future) ou, avec `guildId`, à une guilde d'un de ses personnages. Déjà acquis = ignoré. */
def(purchaseRoutes, 'post', '/admin/accounts/{id}/cosmetics', z.object({ ids: z.array(z.number().int()).min(1).max(200), guildId: z.number().int().optional() }), (c, b) => tx(async db => {
  const a = await account(db, P(c, 'id')); let n = 0;
  for (const id of new Set<number>(b.ids)) {
    const cos = await cosmetic(db, id); if (!cos.price_cents) fail(400, `« ${cos.name} » est gratuit : tous les joueurs l’ont déjà`);
    if (cos.kind === 'crest' && b.guildId != null) {
      if (!(await db.query('SELECT 1 FROM characters WHERE account_id=$1 AND guild_id=$2', [a.id, b.guildId])).rowCount) fail(404, 'Aucun personnage de ce compte dans cette guilde');
      n += (await db.query('INSERT INTO guild_crests(guild_id,cosmetic_id,gift) VALUES ($1,$2,true) ON CONFLICT DO NOTHING', [b.guildId, id])).rowCount;
    } else n += (await db.query('INSERT INTO cosmetic_owned(account_id,cosmetic_id,gift) VALUES ($1,$2,true) ON CONFLICT DO NOTHING', [a.id, id])).rowCount;
  }
  await audit(c, 'account.cosmetic.add', 'account', a.id, null, b); return { ok: true, n };
}));
/** Retirer un article d'un compte ; `?guild=` : blason retiré de cette guilde. Aucun remboursement. */
def(purchaseRoutes, 'delete', '/admin/accounts/{id}/cosmetics/{cosmeticId}', null, c => tx(async db => {
  const a = await account(db, P(c, 'id')), cos = await cosmetic(db, P(c, 'cosmeticId')), guildId = Number(c.req.query('guild')) || undefined;
  if (cos.kind === 'crest' && guildId && !(await db.query('SELECT 1 FROM characters WHERE account_id=$1 AND guild_id=$2', [a.id, guildId])).rowCount) fail(404, 'Aucun personnage de ce compte dans cette guilde');
  await revokeCosmetic(db, cos, guildId ? { guildId } : { accountId: a.id });
  await audit(c, 'account.cosmetic.remove', 'account', a.id, { cosmeticId: cos.id, name: cos.name, guildId }, null); return { ok: true };
}));
/** Places de personnage en plus de la limite de la race (les personnages existants restent, même au-delà). */
def(purchaseRoutes, 'put', '/admin/accounts/{id}/slots', z.object({ extra: z.number().int().min(0).max(1000) }), (c, b) => tx(async db => {
  const a = await account(db, P(c, 'id')); await db.query('UPDATE accounts SET extra_slots=$2 WHERE id=$1', [a.id, b.extra]);
  await audit(c, 'account.slots', 'account', a.id, { extra: a.extra_slots }, b); return slotState(db, a.id);
}));
/** Places payées du sac ou d'un coffre d'un personnage ; `buys` = achats comptés sur le maximum de l'offre. Les objets déjà rangés restent. */
def(purchaseRoutes, 'put', '/admin/players/{id}/storage', z.object({ kind: z.enum(STORAGE), slots: z.number().int().min(0).max(10_000), buys: z.number().int().min(0).max(10_000).optional() }), (c, b) => tx(async db => {
  const id = P(c, 'id'), { rows: [old] } = await db.query(`SELECT ${b.kind}_paid_slots slots, ${b.kind}_paid_buys buys FROM characters WHERE id=$1 FOR UPDATE`, [id]); if (!old) fail(404, 'Joueur inconnu');
  await db.query(`UPDATE characters SET ${b.kind}_paid_slots=$2, ${b.kind}_paid_buys=COALESCE($3,${b.kind}_paid_buys) WHERE id=$1`, [id, b.slots, b.buys ?? null]);
  await audit(c, 'player.storage', 'player', id, { kind: STORAGE_LABEL[b.kind], ...old }, b); return storageState(db, id);
}));
