import nodemailer from 'nodemailer';
/**
 * Envoi d'emails (vérification d'inscription, mot de passe oublié) par SMTP, même code en dev et en prod ; seule la config change :
 *  - prod : SMTP réel (Hostinger : smtp.hostinger.com:465), TLS obligatoire ;
 *  - dev et stack de test de l'agent : Mailpit (faux SMTP local, boîte web http://localhost:8025), SMTP_TLS=off (ignoré en production) ;
 *  - sans SMTP_HOST, et toujours sous Vitest : rien n'est envoyé, le message va dans `outbox` (et dans les journaux hors tests).
 * Réglages : SMTP_HOST, SMTP_PORT (465 = TLS direct, sinon STARTTLS), SMTP_USER, SMTP_PASS, SMTP_TLS, MAIL_FROM.
 */
export type Mail = { to: string; subject: string; text: string };
export const outbox: Mail[] = [];
/** Options du transport SMTP d'après l'environnement (null = pas d'envoi). Pur, testé. */
export function smtpOptions(e: Record<string, string | undefined>) {
  if (!e.SMTP_HOST || e.VITEST) return null;
  const port = Number(e.SMTP_PORT) || 465, plain = e.SMTP_TLS === 'off' && e.NODE_ENV !== 'production';
  return { host: e.SMTP_HOST, port, secure: port === 465 && !plain, requireTLS: port !== 465 && !plain, auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS ?? '' } : undefined };
}
let tx: nodemailer.Transporter | null | undefined;
const transport = () => { if (tx === undefined) { const o = smtpOptions(process.env); tx = o ? nodemailer.createTransport(o) : null; } return tx; };
export async function sendMail(m: Mail) {
  const t = transport();
  if (!t) { outbox.push(m); if (outbox.length > 50) outbox.shift(); if (!process.env.VITEST) console.warn(`[email non envoyé : SMTP_HOST vide] à ${m.to} — ${m.subject}\n${m.text}`); return; }
  await t.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, ...m });
}
