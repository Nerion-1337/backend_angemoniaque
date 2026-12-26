import { def, router, z, P } from '../../lib/route.js'; import { pool, fail } from '../../lib/db.js'; import { audit } from '../../lib/audit.js';
import { sendMail, mailDomain, provider, defaultFrom, bareAddr } from '../../lib/mail.js'; import { syncInbox } from '../../lib/inbox.js'; import { resendKey } from '../../lib/resend.js';
/**
 * Admin › Emails (migration 9A) : boîte de réception, messages envoyés (automatiques et écrits ici), rédaction en HTML.
 * L'expéditeur est toujours « nom@<domaine du jeu> » : seul le nom avant @ se choisit. Le HTML reçu est rendu tel quel à
 * l'API ; c'est le front qui l'affiche dans un cadre isolé (iframe sandbox, sans script ni image distante).
 */
export const emailRoutes = router();
const LOCAL = /^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?$/;
const Addr = z.string().trim().max(254).email('adresse invalide');
const Send = z.object({
  local: z.string().trim().toLowerCase().regex(LOCAL, 'lettres, chiffres, point, tiret seulement').refine(s => !s.includes('..'), 'deux points de suite'),
  name: z.string().trim().max(80).regex(/^[^\r\n<>"\\,;:@]*$/, 'caractère interdit').default(''),
  to: z.array(Addr).min(1, 'destinataire manquant').max(50), cc: z.array(Addr).max(50).default([]), bcc: z.array(Addr).max(50).default([]),
  subject: z.string().trim().min(1, 'objet manquant').max(250).regex(/^[^\r\n]*$/, 'une seule ligne'),
  html: z.string().trim().min(1, 'message vide').max(500_000), replyToId: z.number().int().positive().nullish(),
});
const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
/** Version texte d'un HTML (partie « text » de l'email) : balises retirées, liens gardés entre parenthèses. Pur, testé. */
export const htmlToText = (h: string) => h.replace(/<(style|script|head|title)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi, '$2 ($1)').replace(/<li\b[^>]*>/gi, '\n- ')
  .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|tr|table|ul|ol)\s*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, k) => ENT[k])
  .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

def(emailRoutes, 'get', '/admin/emails/config', null, async () => ({ domain: mailDomain(), provider: provider(), inbound: !!resendKey(), local: bareAddr(defaultFrom()).split('@')[0] }));
def(emailRoutes, 'get', '/admin/emails', null, async c => {
  const box = c.req.query('box') === 'out' ? 'out' : 'in', q = (c.req.query('q') ?? '').trim().slice(0, 100), page = Math.max(1, Math.floor(Number(c.req.query('page')) || 1)), size = 25;
  const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`, w = `e.deleted_at IS NULL AND e.direction=$1 AND ($2='%%' OR e.subject ILIKE $2 OR e.from_addr ILIKE $2 OR array_to_string(e.to_addrs, ' ') ILIKE $2)`;
  const { rows } = await pool.query(`SELECT e.id::int, e.kind, e.from_addr, e.to_addrs, e.subject, e.status, e.read_at, e.created_at, jsonb_array_length(e.attachments) files, left(COALESCE(e.body, ''), 140) excerpt
    FROM emails e WHERE ${w} ORDER BY e.created_at DESC, e.id DESC LIMIT ${size} OFFSET $3`, [box, like, (page - 1) * size]);
  const { rows: [n] } = await pool.query(`SELECT count(*)::int total FROM emails e WHERE ${w}`, [box, like]);
  const { rows: [u] } = await pool.query("SELECT count(*)::int n FROM emails WHERE direction='in' AND read_at IS NULL AND deleted_at IS NULL");
  return { emails: rows, total: n.total, pages: Math.max(1, Math.ceil(n.total / size)), page, unread: u.n };
});
def(emailRoutes, 'post', '/admin/emails/sync', null, async () => {
  if (!resendKey()) fail(409, 'Réception non réglée : RESEND_API_KEY manquante');
  try { return { added: await syncInbox() }; } catch (e: any) { return fail(502, e.message); }
});
def(emailRoutes, 'post', '/admin/emails/send', Send, async (c, b) => {
  const domain = mailDomain(); if (!domain) fail(409, 'Domaine des emails non réglé (MAIL_FROM)');
  let inReplyTo: string | null = null;
  if (b.replyToId) { const { rows: [r] } = await pool.query("SELECT message_id FROM emails WHERE id=$1 AND direction='in'", [b.replyToId]); if (!r) fail(404, 'Message d’origine introuvable'); inReplyTo = r.message_id; }
  const addr = `${b.local}@${domain}`, from = b.name ? `${b.name} <${addr}>` : addr; let id: number | null = null;
  try { id = await sendMail({ from, to: b.to, cc: b.cc, bcc: b.bcc, subject: b.subject, html: b.html, text: htmlToText(b.html), inReplyTo, kind: 'manual', authorId: c.get('acc').sub }); }
  catch (e: any) { fail(502, `Envoi refusé : ${e.message}`); }
  await audit(c, 'email.send', 'email', id ?? undefined, null, { from: addr, to: b.to, cc: b.cc, bcc: b.bcc, subject: b.subject });
  return { ok: true, id };
});
def(emailRoutes, 'get', '/admin/emails/{id}', null, async c => {
  const { rows: [e] } = await pool.query(`UPDATE emails e SET read_at=COALESCE(read_at, now()) WHERE id=$1 AND deleted_at IS NULL
    RETURNING id::int, direction, kind, from_addr, to_addrs, cc_addrs, bcc_addrs, reply_to, subject, html, body, attachments, status, error, created_at, (SELECT email FROM accounts a WHERE a.id=e.author_id) author`, [P(c, 'id')]);
  if (!e) fail(404, 'Email introuvable'); return e;
});
def(emailRoutes, 'delete', '/admin/emails/{id}', null, async c => {
  const id = P(c, 'id'), { rowCount } = await pool.query("UPDATE emails SET deleted_at=now(), html=NULL, body=NULL, attachments='[]', subject='', from_addr='', to_addrs='{}', cc_addrs='{}', bcc_addrs='{}', reply_to=NULL WHERE id=$1 AND deleted_at IS NULL", [id]);
  if (!rowCount) fail(404, 'Email introuvable'); await audit(c, 'email.delete', 'email', id); return { ok: true };
});
