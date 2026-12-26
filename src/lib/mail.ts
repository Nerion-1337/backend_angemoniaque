import nodemailer from 'nodemailer'; import { pool } from './db.js'; import { resend, resendKey } from './resend.js';
/**
 * Envoi d'emails (vérification d'inscription, mot de passe oublié, messages écrits dans admin › Emails) ; seule la config change :
 *  - prod : Resend (RESEND_API_KEY) ou SMTP réel (TLS obligatoire) ;
 *  - dev et stack de test de l'agent : Mailpit (faux SMTP local, boîte web http://localhost:8025), SMTP_TLS=off (ignoré en production) ;
 *  - sans fournisseur, et toujours sous Vitest : rien n'est envoyé, le message va dans `outbox` (et dans les journaux hors tests).
 * Réglages : RESEND_API_KEY, ou SMTP_HOST, SMTP_PORT (465 = TLS direct, sinon STARTTLS), SMTP_USER, SMTP_PASS, SMTP_TLS ; MAIL_FROM.
 * Chaque envoi (réussi ou non) est noté dans la table `emails` (migration 9A), les liens à usage unique masqués.
 */
export type Mail = { to: string | string[]; subject: string; text: string; html?: string; from?: string; cc?: string[]; bcc?: string[]; inReplyTo?: string | null; kind?: 'manual' | 'system'; authorId?: number | null };
export const outbox: Mail[] = [];
/** Options du transport SMTP d'après l'environnement (null = pas d'envoi). Pur, testé. */
export function smtpOptions(e: Record<string, string | undefined>) {
  if (!e.SMTP_HOST || e.VITEST) return null;
  const port = Number(e.SMTP_PORT) || 465, plain = e.SMTP_TLS === 'off' && e.NODE_ENV !== 'production';
  return { host: e.SMTP_HOST, port, secure: port === 465 && !plain, requireTLS: port !== 465 && !plain, auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS ?? '' } : undefined };
}
export const defaultFrom = () => process.env.MAIL_FROM || process.env.SMTP_USER || '';
/** Adresse seule d'un expéditeur « Nom <a@b> », en minuscules. */
export const bareAddr = (s: string) => (/<([^<>]+)>\s*$/.exec(s)?.[1] ?? s).trim().toLowerCase();
/** Domaine des emails du jeu : celui de MAIL_FROM ('' si non réglé). */
export const mailDomain = () => bareAddr(defaultFrom()).split('@')[1] ?? '';
/** Jetons à usage unique (#verify/…, #reset/…) masqués avant l'enregistrement : la base n'en garde que le condensé. */
export const maskLinks = (s: string) => s.replace(/(#[a-z]+\/)[\w-]{16,}/gi, '$1[lien masqué]');
let tx: nodemailer.Transporter | null | undefined;
const transport = () => { if (tx === undefined) { const o = smtpOptions(process.env); tx = o ? nodemailer.createTransport(o) : null; } return tx; };
export const provider = (): 'resend' | 'smtp' | 'none' => (resendKey() ? 'resend' : transport() ? 'smtp' : 'none');
const list = (v?: string | string[]) => (v ? (Array.isArray(v) ? v : [v]) : []);

async function record(m: Mail, from: string, providerId: string | null, error: string | null) {
  const mask = m.kind !== 'manual' ? maskLinks : (s: string) => s;
  try {
    const { rows: [r] } = await pool.query(`INSERT INTO emails(direction, kind, provider_id, from_addr, to_addrs, cc_addrs, bcc_addrs, subject, html, body, status, error, author_id, read_at)
      VALUES ('out',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now()) RETURNING id`, [m.kind ?? 'system', providerId, from, list(m.to), m.cc ?? [], m.bcc ?? [], m.subject,
      m.html ? mask(m.html) : null, mask(m.text), error ? 'failed' : 'sent', error, m.authorId ?? null]);
    return Number(r.id);
  } catch (e: any) { console.error('[email] journal impossible :', e.message); return null; }   // le journal ne bloque jamais un envoi
}
/** Remet le message au fournisseur, sans journal ; identifiant chez le fournisseur, ou null. `key` : clé d'idempotence (pas de double envoi). */
export async function deliver(m: Mail, key?: string): Promise<string | null> {
  const from = m.from ?? defaultFrom(), p = provider();
  if (p === 'resend') return (await resend('POST', '/emails', { from, to: list(m.to), cc: m.cc?.length ? m.cc : undefined, bcc: m.bcc?.length ? m.bcc : undefined, subject: m.subject, text: m.text, html: m.html,
    headers: m.inReplyTo ? { 'In-Reply-To': m.inReplyTo, References: m.inReplyTo } : undefined }, key)).id ?? null;
  if (p === 'smtp') { await transport()!.sendMail({ from, to: m.to, cc: m.cc, bcc: m.bcc, subject: m.subject, text: m.text, html: m.html, ...(m.inReplyTo ? { inReplyTo: m.inReplyTo, references: m.inReplyTo } : {}) }); return null; }
  if (!process.env.VITEST) throw new Error('Aucun fournisseur d’email réglé (RESEND_API_KEY ou SMTP_HOST)');
  outbox.push(m); if (outbox.length > 50) outbox.shift(); return null;
}
/** Envoie puis journalise ; une erreur du fournisseur est notée (« échec ») puis relancée. Renvoie le n° dans `emails`. */
export async function sendMail(m: Mail): Promise<number | null> {
  const from = m.from ?? defaultFrom(); let id: string | null;
  if (provider() === 'none' && m.kind !== 'manual' && !process.env.VITEST) {   // email automatique : l'inscription continue, l'échec est visible dans admin › Emails
    console.warn(`[email non envoyé : aucun fournisseur] à ${m.to} — ${m.subject}\n${m.text}`);
    return record(m, from, null, 'Aucun fournisseur d’email réglé');
  }
  try { id = await deliver(m); } catch (e: any) { await record(m, from, null, String(e.message ?? e).slice(0, 500)); throw e; }
  return record(m, from, id, null);
}
