/**
 * Resend sans SDK (API REST, comme lib/stripe.ts). Variable RESEND_API_KEY ; RESEND_API : adresse de l'API (tests).
 * Envoi depuis n'importe quelle adresse du domaine vérifié ; réception : les emails du domaine sont relevés par lib/inbox.ts.
 */
export const resendKey = () => (process.env.VITEST && !process.env.RESEND_API ? '' : process.env.RESEND_API_KEY ?? '');
const base = () => (process.env.RESEND_API ?? 'https://api.resend.com').replace(/\/+$/, '');
export async function resend(method: 'GET' | 'POST', path: string, body?: unknown, key?: string): Promise<any> {
  const r = await fetch(base() + path, { method, signal: AbortSignal.timeout(15000),
    headers: { authorization: `Bearer ${resendKey()}`, 'content-type': 'application/json', 'user-agent': 'augurion', ...(key ? { 'idempotency-key': key } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Resend : ${j?.message ?? `erreur ${r.status}`}`);
  return j;
}
