import { createHmac, timingSafeEqual } from 'node:crypto'; import { fail } from './db.js';
/**
 * Stripe sans SDK (API REST + vérification HMAC du webhook). Variables d'environnement :
 *   ID_STRIPE (clé publiable, exposée au front pour information), KEY_STRIPE (clé secrète), STRIPE_ENDPOINT_SECRET (secret du webhook).
 * Un paiement n'est JAMAIS validé par le retour du navigateur : seul le webhook signé l'accorde.
 */
export const stripeCfg = () => ({ publishable: process.env.ID_STRIPE ?? '', secret: process.env.KEY_STRIPE ?? '', whsec: process.env.STRIPE_ENDPOINT_SECRET ?? '', api: (process.env.STRIPE_API ?? 'https://api.stripe.com').replace(/\/+$/, '') });
export const stripeReady = () => { const s = stripeCfg(); return !!(s.secret && s.whsec); };
export const testMode = () => stripeCfg().secret.startsWith('sk_test_');

/** Session Stripe Checkout (paiement unique) ; renvoie { id, url }. */
export async function createCheckout(o: { label: string; amountCents: number; currency: string; paymentId: number; successUrl: string; cancelUrl: string; email?: string }) {
  const s = stripeCfg(); if (!s.secret) fail(503, 'Paiement indisponible : Stripe non configuré');
  const f = new URLSearchParams({
    mode: 'payment', success_url: o.successUrl, cancel_url: o.cancelUrl, client_reference_id: String(o.paymentId), 'metadata[payment_id]': String(o.paymentId),
    'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': o.currency, 'line_items[0][price_data][unit_amount]': String(o.amountCents),
    'line_items[0][price_data][product_data][name]': o.label,
  });
  if (o.email) f.set('customer_email', o.email);
  const r = await fetch(`${s.api}/v1/checkout/sessions`, { method: 'POST', headers: { authorization: `Bearer ${s.secret}`, 'content-type': 'application/x-www-form-urlencoded' }, body: f });
  // Pas de clé d'idempotence : un seul appel par paiement, et « pay-<n°> » entrait en collision entre bases (n° repartant de 1).
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.id || !j.url) fail(502, `Stripe a refusé la session : ${j?.error?.message ?? r.status}`);
  return { id: j.id as string, url: j.url as string };
}

/** Signature `Stripe-Signature: t=…,v1=…` : HMAC-SHA256(secret, `${t}.${corps brut}`), fraîcheur 5 min. Renvoie l'événement ou null. */
export function verifyWebhook(raw: string, header: string | undefined, secret: string, nowS = Math.floor(Date.now() / 1000), tolerance = 300) {
  if (!header || !secret) return null;
  const parts = header.split(',').map(p => p.trim().split('=') as [string, string]);
  const t = Number(parts.find(([k]) => k === 't')?.[1]), sigs = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!Number.isFinite(t) || !sigs.length || Math.abs(nowS - t) > tolerance) return null;
  const want = createHmac('sha256', secret).update(`${t}.${raw}`).digest();
  if (!sigs.some(v => { const b = Buffer.from(v, 'hex'); return b.length === want.length && timingSafeEqual(b, want); })) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
/** Pour les tests : en-tête signé comme le fait Stripe. */
export const signWebhook = (raw: string, secret: string, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex')}`;
