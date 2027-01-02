import { fail } from '../lib/db.js';
/**
 * Options payantes (migration 71) : cosmétiques (avatar, blason, apparence 3D) vendus par race, places de personnage par palier.
 * Un cosmétique est UTILISABLE s'il est gratuit (prix 0) ou acquis : par le compte (avatar, apparence), par la guilde (blason).
 * L'achat n'est accordé que par le webhook Stripe signé (`grantPayment`), jamais par le retour du navigateur.
 */
export const KINDS = ['avatar', 'crest', 'look'] as const;
export const raceOk = (cos: any, race: string) => !cos.race || cos.race === race;
/** Article réservé à un rang (migration 9F) : ce rang est requis pour l'obtenir ; une fois acheté, il reste au joueur même s'il change de rang. */
export const rankOk = (cos: any, ch: any) => !cos.specialization_id || cos.specialization_id === ch.specialization_id;
/** Adresse de l'image d'un article (colonne `image_v` = empreinte : le navigateur la garde, une image remplacée change d'adresse). `c` = alias SQL. */
export const imageUrl = (c = 'c') => `CASE WHEN ${c}.image IS NOT NULL THEN '/api/shop/image/' || ${c}.id || '?v=' || ${c}.image_v END`;
export async function cosmetic(db: any, id: number) {
  const { rows: [c] } = await db.query('SELECT * FROM cosmetics WHERE id=$1', [id]);
  if (!c) fail(404, 'Article inconnu'); return c;
}
/** Acquis (ou gratuit) : par le compte ; un blason aussi par la guilde. */
export async function usable(db: any, cos: any, accountId: number, guildId: number | null) {
  if (cos.price_cents === 0) return true;
  return (await db.query("SELECT 1 FROM cosmetic_owned WHERE account_id=$1 AND cosmetic_id=$2 UNION ALL SELECT 1 FROM guild_crests WHERE $3='crest' AND guild_id=$4 AND cosmetic_id=$2", [accountId, cos.id, cos.kind, guildId])).rowCount > 0;
}
/** Applique un cosmétique (ou null = défaut) : avatar → portrait du personnage, apparence → look, blason → logo de la guilde. */
export async function applyCosmetic(db: any, kind: string, cos: any | null, target: { characterId?: number | null; guildId?: number | null }) {
  if (kind === 'avatar' && target.characterId) await db.query('UPDATE characters SET avatar_id=$2, portrait=$3 WHERE id=$1', [target.characterId, cos?.id ?? null, cos?.image ?? null]);
  if (kind === 'look' && target.characterId) await db.query('UPDATE characters SET look=$2 WHERE id=$1', [target.characterId, cos?.model ?? null]);
  if (kind === 'crest' && target.guildId) await db.query('UPDATE guilds SET crest_id=$2, logo=$3 WHERE id=$1', [target.guildId, cos?.id ?? null, cos?.image ?? null]);
}

/** Places : limite de la race (null = illimitée) + places achetées, bornée par le plafond absolu (jamais sous la limite de base). */
export const slotLimit = (base: number | null, extra: number, cap: number | null) => (base == null ? null : cap != null && base + extra > cap ? Math.max(cap, base) : base + extra);
/** Prix de la n-ième place : palier n, sinon le dernier palier défini avant n ; null = rien à vendre. */
export const tierPrice = (tiers: { slot: number; price_cents: number }[], n: number) => [...tiers].sort((a, b) => b.slot - a.slot).find(t => t.slot <= n)?.price_cents ?? null;
export async function slotState(db: any, accountId: number) {
  const { rows: [a] } = await db.query('SELECT extra_slots, role FROM accounts WHERE id=$1', [accountId]);
  const { rows: mine } = await db.query('SELECT race FROM characters WHERE account_id=$1', [accountId]);
  const race = mine[0]?.race ?? null, { rows: [r] } = race ? await db.query('SELECT max_per_account FROM races WHERE key=$1', [race]) : { rows: [] as any[] };
  const { rows: [s] } = await db.query('SELECT max_characters, currency FROM pay_settings WHERE id=1'), tiers = (await db.query('SELECT slot, price_cents FROM char_slot_prices')).rows;
  const base = a?.role === 'admin' ? null : (r ? r.max_per_account : 3), extra = a?.extra_slots ?? 0, cap = s?.max_characters ?? null;
  const limit = slotLimit(base, extra, cap), nextSlot = extra + 1;
  const canBuy = base != null && race != null && (cap == null || base + extra < cap);
  return { count: mine.length, base, extra, cap, limit, currency: s?.currency ?? 'eur', next: canBuy && tierPrice(tiers, nextSlot) ? { slot: nextSlot, price_cents: tierPrice(tiers, nextSlot)! } : null };
}

/** Places payantes du sac et des coffres (migration 97) : une offre par réserve (prix, places par achat, achats max par personnage). */
export const STORAGE = ['bag', 'chest', 'guild_chest'] as const;
export type StorageKind = typeof STORAGE[number];
export const STORAGE_LABEL: Record<StorageKind, string> = { bag: 'Sac à dos', chest: 'Coffre de capitale de race', guild_chest: 'Coffre de capitale de guilde' };
/** Offre d'une réserve pour un personnage : achats faits, places payées, prochain achat (null = inactive ou plafond atteint). */
export async function storageState(db: any, characterId: number) {
  const { rows: offers } = await db.query('SELECT * FROM storage_offers');
  const { rows: [c] } = await db.query('SELECT bag_paid_slots, bag_paid_buys, chest_paid_slots, chest_paid_buys, guild_chest_paid_slots, guild_chest_paid_buys FROM characters WHERE id=$1', [characterId]);
  return Object.fromEntries(STORAGE.map(k => {
    const o = offers.find((x: any) => x.kind === k), buys = Number(c?.[`${k}_paid_buys`] ?? 0);
    return [k, { label: STORAGE_LABEL[k], price_cents: o?.price_cents ?? null, slots: o?.slots ?? null, max_buys: o?.max_buys ?? 0, buys, paid_slots: Number(c?.[`${k}_paid_slots`] ?? 0),
      available: !!o && o.active && buys < o.max_buys }];
  })) as Record<StorageKind, { label: string; price_cents: number | null; slots: number | null; max_buys: number; buys: number; paid_slots: number; available: boolean }>;
}

/** Retire un article acquis d'un compte (ou d'une guilde, blason) ; il quitte aussi les personnages (la guilde) qui le portaient, sauf article gratuit. */
export async function revokeCosmetic(db: any, cos: any, owner: { accountId?: number; guildId?: number }) {
  const r = cos.kind === 'crest' && owner.guildId ? await db.query('DELETE FROM guild_crests WHERE guild_id=$1 AND cosmetic_id=$2', [owner.guildId, cos.id])
    : await db.query('DELETE FROM cosmetic_owned WHERE account_id=$1 AND cosmetic_id=$2', [owner.accountId, cos.id]);
  if (!r.rowCount) fail(404, 'Article non acquis');
  if (!cos.price_cents) return;
  if (cos.kind === 'crest') await db.query(`UPDATE guilds g SET crest_id=NULL, logo=NULL WHERE g.crest_id=$1 AND (g.id=$2 OR g.id IN (SELECT guild_id FROM characters WHERE account_id=$3))
    AND NOT EXISTS (SELECT 1 FROM guild_crests x WHERE x.guild_id=g.id AND x.cosmetic_id=$1)`, [cos.id, owner.guildId ?? null, owner.accountId ?? null]);
  if (cos.kind === 'avatar') await db.query('UPDATE characters SET avatar_id=NULL, portrait=NULL WHERE account_id=$1 AND avatar_id=$2', [owner.accountId, cos.id]);
  if (cos.kind === 'look') await db.query('UPDATE characters SET look=NULL WHERE account_id=$1 AND look=$2', [owner.accountId, cos.model]);
}
/** Places payées d'un personnage supprimé (gardées par le compte, migration 9O), données à un autre de ses personnages. */
export async function claimStorage(db: any, ch: any, kind: StorageKind) {
  const { rows: [a] } = await db.query('SELECT kept_storage->$2 k FROM accounts WHERE id=$1 FOR UPDATE', [ch.account_id, kind]), n = Number(a?.k?.slots ?? 0), buys = Number(a?.k?.buys ?? 0);
  if (!n && !buys) fail(409, `${STORAGE_LABEL[kind]} : aucune place à récupérer`);
  await db.query(`UPDATE characters SET ${kind}_paid_slots=${kind}_paid_slots+$2, ${kind}_paid_buys=${kind}_paid_buys+$3 WHERE id=$1`, [ch.id, n, buys]);
  await db.query('UPDATE accounts SET kept_storage=kept_storage - $2::text WHERE id=$1', [ch.account_id, kind]); return { ok: true, slots: n };
}
/** Paiement confirmé (webhook) : idempotent (seul le passage pending/expired → paid accorde). Renvoie la ligne accordée ou null. */
export async function grantPayment(db: any, id: number) {
  const { rows: [p] } = await db.query("UPDATE payments SET status='paid', paid_at=now() WHERE id=$1 AND status IN ('pending','expired','failed') RETURNING *", [id]);
  if (!p) return null;
  if (p.kind === 'slot') await db.query('UPDATE accounts SET extra_slots=GREATEST(extra_slots,$2) WHERE id=$1', [p.account_id, p.slot]);
  if (p.kind === 'storage' && (STORAGE as readonly string[]).includes(p.storage_kind)) {   // places payées : s'ajoutent, hors limites de la capitale ; personnage supprimé entre-temps → gardées par le compte
    if (!p.character_id) await db.query('SELECT keep_storage($1,$2,$3,1)', [p.account_id, p.storage_kind, p.slot]);
    else await db.query(`UPDATE characters SET ${p.storage_kind}_paid_slots=${p.storage_kind}_paid_slots+$2, ${p.storage_kind}_paid_buys=${p.storage_kind}_paid_buys+1 WHERE id=$1`, [p.character_id, p.slot]);
  }
  if (p.kind === 'cosmetic' && p.cosmetic_id) {
    const cos = (await db.query('SELECT * FROM cosmetics WHERE id=$1', [p.cosmetic_id])).rows[0];
    if (cos?.kind === 'crest' && p.guild_id) await db.query('INSERT INTO guild_crests(guild_id,cosmetic_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [p.guild_id, cos.id]);
    if (cos && p.account_id) await   // un blason aussi : il reste à l'acheteur si la guilde disparaît
       db.query('INSERT INTO cosmetic_owned(account_id,cosmetic_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [p.account_id, cos.id]);
    if (cos) await applyCosmetic(db, cos.kind, cos, { characterId: p.character_id, guildId: p.guild_id });   // appliqué d'office à l'achat
  }
  return p;
}
