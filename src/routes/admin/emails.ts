import { def, router, z, P } from '../../lib/route.js'; import { pool, tx, fail } from '../../lib/db.js'; import { audit } from '../../lib/audit.js';
import { sendMail, mailDomain, provider, defaultFrom, bareAddr } from '../../lib/mail.js'; import { syncInbox } from '../../lib/inbox.js'; import { resendKey } from '../../lib/resend.js';
/**
 * Admin › Emails (migrations 9A, 9B) : boîte de réception, messages envoyés (automatiques et écrits ici), rédaction en HTML,
 * envois programmés (lib/outgoing.ts), modèles réutilisables, adresses des joueurs proposées à la saisie.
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
  sendAt: z.string().datetime({ offset: true, message: 'date invalide' }).nullish(), replaceId: z.number().int().positive().nullish(),   // programmé ; remplace un envoi programmé
});
const Template = z.object({ name: z.string().trim().min(1, 'nom manquant').max(80), subject: z.string().trim().max(250).regex(/^[^\r\n]*$/, 'une seule ligne').default(''), html: z.string().trim().min(1, 'contenu vide').max(500_000) });
const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
/** Version texte d'un HTML (partie « text » de l'email) : balises retirées, liens gardés entre parenthèses. Pur, testé. */
export const htmlToText = (h: string) => h.replace(/<(style|script|head|title)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi, '$2 ($1)').replace(/<li\b[^>]*>/gi, '\n- ')
  .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|tr|table|ul|ol)\s*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, k) => ENT[k])
  .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

def(emailRoutes, 'get', '/admin/emails/config', null, async () => ({ domain: mailDomain(), provider: provider(), inbound: !!resendKey(), local: bareAddr(defaultFrom()).split('@')[0] }));
/** Boîtes : les envois en attente ont la leur. */
const BOX = { in: "e.direction='in'", out: "e.direction='out' AND e.status NOT IN ('scheduled','sending')", planned: "e.status IN ('scheduled','sending')" };
def(emailRoutes, 'get', '/admin/emails', null, async c => {
  const b = c.req.query('box'), box = b === 'out' || b === 'planned' ? b : 'in', q = (c.req.query('q') ?? '').trim().slice(0, 100), page = Math.max(1, Math.floor(Number(c.req.query('page')) || 1)), size = 25;
  const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`, w = `e.deleted_at IS NULL AND ${BOX[box]} AND ($1='%%' OR e.subject ILIKE $1 OR e.from_addr ILIKE $1 OR array_to_string(e.to_addrs, ' ') ILIKE $1)`;
  const { rows } = await pool.query(`SELECT e.id::int, e.kind, e.from_addr, e.to_addrs, e.subject, e.status, e.read_at, e.created_at, e.scheduled_at, jsonb_array_length(e.attachments) files, left(COALESCE(e.body, ''), 140) excerpt
    FROM emails e WHERE ${w} ORDER BY ${box === 'planned' ? 'e.scheduled_at, e.id' : 'e.created_at DESC, e.id DESC'} LIMIT ${size} OFFSET $2`, [like, (page - 1) * size]);
  const { rows: [n] } = await pool.query(`SELECT count(*)::int total FROM emails e WHERE ${w}`, [like]);
  const { rows: [u] } = await pool.query("SELECT count(*) FILTER (WHERE direction='in' AND read_at IS NULL)::int n, count(*) FILTER (WHERE status IN ('scheduled','sending'))::int planned FROM emails WHERE deleted_at IS NULL");
  return { emails: rows, total: n.total, pages: Math.max(1, Math.ceil(n.total / size)), page, unread: u.n, planned: u.planned };
});
def(emailRoutes, 'post', '/admin/emails/sync', null, async () => {
  if (!resendKey()) fail(409, 'Réception non réglée : RESEND_API_KEY manquante');
  try { return { added: await syncInbox() }; } catch (e: any) { return fail(502, e.message); }
});
/** Retire un envoi programmé encore en attente ; 409 s'il est parti entre-temps. */
const dropPlanned = async (db: any, id: number) => { const { rowCount } = await db.query("UPDATE emails SET deleted_at=now() WHERE id=$1 AND status='scheduled' AND deleted_at IS NULL", [id]);
  if (!rowCount) fail(409, 'Cet envoi programmé est déjà parti ou annulé'); };
def(emailRoutes, 'post', '/admin/emails/send', Send, async (c, b) => {
  const domain = mailDomain(); if (!domain) fail(409, 'Domaine des emails non réglé (MAIL_FROM)');
  let inReplyTo: string | null = null;
  if (b.replyToId) { const { rows: [r] } = await pool.query("SELECT message_id FROM emails WHERE id=$1 AND direction='in'", [b.replyToId]); if (!r) fail(404, 'Message d’origine introuvable'); inReplyTo = r.message_id; }
  const at = b.sendAt ? new Date(b.sendAt) : null;
  if (at && at.getTime() < Date.now()) fail(400, 'La date d’envoi est déjà passée');
  if (at && at.getTime() > Date.now() + 366 * 86400e3) fail(400, 'Envoi programmé à un an maximum');
  const addr = `${b.local}@${domain}`, from = b.name ? `${b.name} <${addr}>` : addr, text = htmlToText(b.html), who = c.get('acc').sub, trace = { from: addr, to: b.to, cc: b.cc, bcc: b.bcc, subject: b.subject };
  if (at) {
    const id = await tx(async db => { if (b.replaceId) await dropPlanned(db, b.replaceId);
      return (await db.query(`INSERT INTO emails(direction, kind, from_addr, to_addrs, cc_addrs, bcc_addrs, subject, html, body, status, author_id, read_at, scheduled_at, in_reply_to)
        VALUES ('out','manual',$1,$2,$3,$4,$5,$6,$7,'scheduled',$8,now(),$9,$10) RETURNING id::int`, [from, b.to, b.cc, b.bcc, b.subject, b.html, text, who, at, inReplyTo])).rows[0].id; });
    await audit(c, 'email.schedule', 'email', id, null, { ...trace, at }); return { ok: true, id, scheduled: true };
  }
  if (b.replaceId) await dropPlanned(pool, b.replaceId);   // « envoyer maintenant » un message programmé : retiré d'abord, jamais deux envois
  let id: number | null = null;
  try { id = await sendMail({ from, to: b.to, cc: b.cc, bcc: b.bcc, subject: b.subject, html: b.html, text, inReplyTo, kind: 'manual', authorId: who }); }
  catch (e: any) { fail(502, `Envoi refusé : ${e.message}`); }
  await audit(c, 'email.send', 'email', id ?? undefined, null, trace);
  return { ok: true, id };
});
/** Adresses de joueurs proposées à la saisie : 5 au plus, email ou pseudo ; celles qui commencent par le texte d'abord, sinon les derniers inscrits. */
def(emailRoutes, 'get', '/admin/emails/recipients', null, async c => {
  const q = (c.req.query('q') ?? '').trim().slice(0, 100).replace(/[\\%_]/g, '\\$&'), skip = (c.req.query('skip') ?? '').toLowerCase().split(',').filter(Boolean).slice(0, 200);
  const { rows } = await pool.query(`SELECT a.email, a.email_verified_at IS NOT NULL verified, a.blocked_at IS NOT NULL blocked, COALESCE((SELECT array_agg(x.pseudo ORDER BY x.id) FROM characters x WHERE x.account_id=a.id), '{}') pseudos
    FROM accounts a WHERE lower(a.email) <> ALL($3) AND ($1='' OR a.email ILIKE '%'||$1||'%' OR EXISTS (SELECT 1 FROM characters x WHERE x.account_id=a.id AND x.pseudo ILIKE '%'||$1||'%'))
    ORDER BY (a.email ILIKE $2) DESC, EXISTS (SELECT 1 FROM characters x WHERE x.account_id=a.id AND x.pseudo ILIKE $2) DESC, a.id DESC LIMIT 5`, [q, `${q}%`, skip]);
  return { accounts: rows };
});
// ---- Modèles
def(emailRoutes, 'get', '/admin/emails/templates', null, async () => (await pool.query('SELECT id, name, subject, html, updated_at FROM email_templates ORDER BY lower(name)')).rows);
def(emailRoutes, 'post', '/admin/emails/templates', Template, async (c, b) => {
  const { rows: [r] } = await pool.query('INSERT INTO email_templates(name, subject, html) VALUES ($1,$2,$3) ON CONFLICT (name) DO NOTHING RETURNING id', [b.name, b.subject, b.html]);
  if (!r) fail(409, 'Un modèle porte déjà ce nom'); await audit(c, 'email.template.create', 'email_template', r.id, null, { name: b.name }); return { ok: true, id: r.id };
});
def(emailRoutes, 'put', '/admin/emails/templates/{id}', Template, async (c, b) => {
  const id = P(c, 'id'); if ((await pool.query('SELECT 1 FROM email_templates WHERE name=$1 AND id<>$2', [b.name, id])).rowCount) fail(409, 'Un modèle porte déjà ce nom');
  const { rowCount } = await pool.query('UPDATE email_templates SET name=$2, subject=$3, html=$4, updated_at=now() WHERE id=$1', [id, b.name, b.subject, b.html]);
  if (!rowCount) fail(404, 'Modèle introuvable'); await audit(c, 'email.template.update', 'email_template', id, null, { name: b.name }); return { ok: true };
});
def(emailRoutes, 'delete', '/admin/emails/templates/{id}', null, async c => {
  const id = P(c, 'id'), { rowCount } = await pool.query('DELETE FROM email_templates WHERE id=$1', [id]);
  if (!rowCount) fail(404, 'Modèle introuvable'); await audit(c, 'email.template.delete', 'email_template', id); return { ok: true };
});
def(emailRoutes, 'get', '/admin/emails/{id}', null, async c => {
  const { rows: [e] } = await pool.query(`UPDATE emails e SET read_at=COALESCE(read_at, now()) WHERE id=$1 AND deleted_at IS NULL
    RETURNING id::int, direction, kind, from_addr, to_addrs, cc_addrs, bcc_addrs, reply_to, subject, html, body, attachments, status, error, created_at, scheduled_at, (SELECT email FROM accounts a WHERE a.id=e.author_id) author`, [P(c, 'id')]);
  if (!e) fail(404, 'Email introuvable'); return e;
});
def(emailRoutes, 'delete', '/admin/emails/{id}', null, async c => {
  const id = P(c, 'id'), { rowCount } = await pool.query("UPDATE emails SET deleted_at=now(), html=NULL, body=NULL, attachments='[]', subject='', from_addr='', to_addrs='{}', cc_addrs='{}', bcc_addrs='{}', reply_to=NULL WHERE id=$1 AND deleted_at IS NULL AND status<>'sending'", [id]);
  if (!rowCount) fail(404, 'Email introuvable'); await audit(c, 'email.delete', 'email', id); return { ok: true };
});
