import nodemailer from 'nodemailer';
/**
 * Envoi d'emails (vérification d'inscription, mot de passe oublié). Réglages : SMTP_HOST, SMTP_PORT (465 = TLS direct, sinon
 * STARTTLS), SMTP_USER, SMTP_PASS, MAIL_FROM. Sans SMTP_HOST : le message est écrit dans les journaux du back (développement)
 * et gardé dans `outbox` (tests). En production, réglez le SMTP (Hostinger : smtp.hostinger.com:465).
 */
export type Mail = { to: string; subject: string; text: string };
export const outbox: Mail[] = [];
let tx: nodemailer.Transporter | null | undefined;
const transport = () => {
  if (tx !== undefined) return tx;
  const host = process.env.SMTP_HOST, port = Number(process.env.SMTP_PORT) || 465;
  tx = host ? nodemailer.createTransport({ host, port, secure: port === 465, requireTLS: port !== 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? '' } : undefined }) : null;
  return tx;
};
export async function sendMail(m: Mail) {
  const t = transport();
  if (!t) { outbox.push(m); if (outbox.length > 50) outbox.shift(); if (!process.env.VITEST) console.warn(`[email non envoyé : SMTP_HOST vide] à ${m.to} — ${m.subject}\n${m.text}`); return; }
  await t.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, ...m });
}
