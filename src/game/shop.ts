import { fail } from '../lib/db.js';
/**
 * Options payantes (migration 71) : cosmétiques (avatar, blason, apparence 3D) vendus par race, places de personnage par palier.
 * Un cosmétique est UTILISABLE s'il est gratuit (prix 0) ou acquis : par le compte (avatar, apparence), par la guilde (blason).
 * L'achat n'est accordé que par le webhook Stripe signé (`grantPayment`), jamais par le retour du navigateur.
 */
export const KINDS = ['avatar', 'crest', 'look'] as const;
export const raceOk = (cos: any, race: string) => !cos.race || cos.race === race;
export async function cosmetic(db: any, id: number) {
  const { rows: [c] } = await db.query('SELECT * FROM cosmetics WHERE id=$1', [id]);
  if (!c) fail(404, 'Article inconnu'); return c;
}
/** Acquis (ou gratuit) : compte pour avatar / apparence, guilde pour blason. */
export async function usable(db: any, cos: any, accountId: number, guildId: number | null) {
  if (cos.price_cents === 0) return true;
  const q = cos.kind === 'crest' ? ['SELECT 1 FROM guild_crests WHERE guild_id=$1 AND cosmetic_id=$2', guildId] : ['SELECT 1 FROM cosmetic_owned WHERE account_id=$1 AND cosmetic_id=$2', accountId];
  return q[1] != null && (await db.query(q[0], [q[1], cos.id])).rowCount > 0;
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

/** Paiement confirmé (webhook) : idempotent (seul le passage pending/expired → paid accorde). Renvoie la ligne accordée ou null. */
export async function grantPayment(db: any, id: number) {
  const { rows: [p] } = await db.query("UPDATE payments SET status='paid', paid_at=now() WHERE id=$1 AND status IN ('pending','expired','failed') RETURNING *", [id]);
  if (!p) return null;
  if (p.kind === 'slot') await db.query('UPDATE accounts SET extra_slots=GREATEST(extra_slots,$2) WHERE id=$1', [p.account_id, p.slot]);
  if (p.kind === 'cosmetic' && p.cosmetic_id) {
    const cos = (await db.query('SELECT * FROM cosmetics WHERE id=$1', [p.cosmetic_id])).rows[0];
    if (cos?.kind === 'crest' && p.guild_id) await db.query('INSERT INTO guild_crests(guild_id,cosmetic_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [p.guild_id, cos.id]);
    else if (cos && p.account_id) await db.query('INSERT INTO cosmetic_owned(account_id,cosmetic_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [p.account_id, cos.id]);
    if (cos) await applyCosmetic(db, cos.kind, cos, { characterId: p.character_id, guildId: p.guild_id });   // appliqué d'office à l'achat
  }
  return p;
}
