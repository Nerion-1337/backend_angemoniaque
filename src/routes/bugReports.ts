import { def, router, z, P } from '../lib/route.js'; import { pool, fail } from '../lib/db.js'; import { dbRole } from '../middleware/auth.js';
/**
 * Signalements de bug (migration 55). Joueur : signaler (description, contexte, jusqu'à 3 images ≤ 2 Mo déjà compressées par le
 * navigateur ; type vérifié sur les octets, pas sur l'annonce), historique, statut « vu », fil de messages avec l'équipe.
 * Équipe (mod / admin, rôle relu en base) : liste par statut, lecture (premier passage = « vu »), réponse, clôture / réouverture.
 * Débit : 5 signalements / h / compte (lib/security RULES).
 */
export const bugReports = router();
export const MAX_IMAGES = 3, MAX_BYTES = 2 * 1024 * 1024;
/** Type réel d'une image d'après ses premiers octets (JPEG, PNG, WebP) ; null sinon. */
export function sniffImage(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}
const staffOf = async (c: any) => { const r = await dbRole(c); if (r !== 'mod' && r !== 'admin') fail(403, 'Réservé à l’équipe de modération'); };
const Body = z.string().trim().min(10, '10 caractères minimum').max(4000);
const Msg = z.object({ body: z.string().trim().min(1).max(4000) });
/** Signalement du compte (404 sinon : on ne révèle pas ceux des autres). */
const ownReport = async (c: any, id: number) => {
  const { rows: [r] } = await pool.query('SELECT * FROM bug_reports WHERE id=$1 AND account_id=$2', [id, c.get('acc').sub]); if (!r) fail(404, 'Signalement introuvable'); return r;
};
const detail = async (id: number) => ({
  images: (await pool.query('SELECT id, mime, octet_length(data)::int size FROM bug_report_images WHERE report_id=$1 ORDER BY id', [id])).rows,
  messages: (await pool.query(`SELECT m.id, m.staff, m.body, m.created_at, CASE WHEN m.staff THEN 'Équipe' ELSE NULL END author FROM bug_report_messages m WHERE m.report_id=$1 ORDER BY m.id`, [id])).rows,
});
const UNREAD_USER = `(SELECT count(*)::int FROM bug_report_messages m WHERE m.report_id=r.id AND m.staff AND m.created_at > r.user_read_at)`;
const UNREAD_STAFF = `(SELECT count(*)::int FROM bug_report_messages m WHERE m.report_id=r.id AND NOT m.staff AND m.created_at > COALESCE(r.staff_read_at, '-infinity'))`;

// ---- Joueur
def(bugReports, 'post', '/reports', z.object({ body: Body, characterId: z.number().int().optional(),
  context: z.record(z.union([z.string().max(300), z.number()])).optional(),
  images: z.array(z.object({ mime: z.string().max(40), data: z.string().max(MAX_BYTES * 2) })).max(MAX_IMAGES).default([]) }), async (c, b) => {
  const acc = c.get('acc').sub;
  const imgs = b.images.map((im, i) => {
    const buf = Buffer.from(im.data, 'base64'), mime = sniffImage(buf);
    if (!mime) fail(400, `Image ${i + 1} : format non reconnu (JPEG, PNG ou WebP)`);
    if (buf.length > MAX_BYTES) fail(413, `Image ${i + 1} : ${(buf.length / 1048576).toFixed(1)} Mo, 2 Mo maximum`);
    return { mime, buf };
  });
  const ch = b.characterId ? (await pool.query('SELECT id FROM characters WHERE id=$1 AND account_id=$2', [b.characterId, acc])).rows[0]?.id ?? null : null;
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const { rows: [r] } = await db.query('INSERT INTO bug_reports(account_id, character_id, body, context) VALUES ($1,$2,$3,$4) RETURNING id', [acc, ch, b.body, JSON.stringify(b.context ?? {})]);
    for (const im of imgs) await db.query('INSERT INTO bug_report_images(report_id, mime, data) VALUES ($1,$2,$3)', [r.id, im.mime, im.buf]);
    await db.query('COMMIT'); return { ok: true, id: r.id };
  } catch (e) { await db.query('ROLLBACK'); throw e; } finally { db.release(); }
});
def(bugReports, 'get', '/reports', null, async c => {
  const { rows } = await pool.query(`SELECT r.id, left(r.body, 160) excerpt, r.status, r.seen_at, r.closed_at, r.created_at, r.updated_at,
      (SELECT count(*)::int FROM bug_report_images i WHERE i.report_id=r.id) images, (SELECT count(*)::int FROM bug_report_messages m WHERE m.report_id=r.id) messages,
      ${UNREAD_USER} unread FROM bug_reports r WHERE r.account_id=$1 ORDER BY r.updated_at DESC LIMIT 100`, [c.get('acc').sub]);
  return { unread: rows.reduce((a: number, r: any) => a + r.unread, 0), reports: rows };
});
def(bugReports, 'get', '/reports/{id}', null, async c => {
  const r = await ownReport(c, P(c, 'id')); await pool.query('UPDATE bug_reports SET user_read_at=now() WHERE id=$1', [r.id]);
  const { account_id, staff_read_at, ...pub } = r; return { ...pub, ...(await detail(r.id)) };
});
def(bugReports, 'post', '/reports/{id}/messages', Msg, async (c, b) => {
  const r = await ownReport(c, P(c, 'id')); if (r.status === 'closed') fail(409, 'Signalement clos : ouvrez-en un nouveau si le problème revient');
  await pool.query('INSERT INTO bug_report_messages(report_id, account_id, staff, body) VALUES ($1,$2,false,$3)', [r.id, c.get('acc').sub, b.body]);
  await pool.query('UPDATE bug_reports SET updated_at=now(), user_read_at=now() WHERE id=$1', [r.id]); return { ok: true };
});
/** Image d'un signalement : son auteur ou l'équipe seulement. */
bugReports.get('/reports/images/:id', async c => {
  const { rows: [im] } = await pool.query('SELECT i.mime, i.data, r.account_id FROM bug_report_images i JOIN bug_reports r ON r.id=i.report_id WHERE i.id=$1', [Number(c.req.param('id')) || 0]);
  if (!im) return c.json({ error: 'Image introuvable' }, 404);
  if (im.account_id !== (c as any).get('acc')?.sub) { const role = await dbRole(c); if (role !== 'mod' && role !== 'admin') return c.json({ error: 'Image introuvable' }, 404); }
  return c.body(im.data, 200, { 'Content-Type': im.mime, 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
});

// ---- Équipe (mod / admin)
def(bugReports, 'get', '/mod/bugs', null, async c => {
  await staffOf(c); const st = c.req.query('status'), open = st === 'closed' ? "r.status='closed'" : st === 'all' ? 'true' : "r.status<>'closed'";
  const { rows } = await pool.query(`SELECT r.id, left(r.body, 200) excerpt, r.status, r.seen_at, r.created_at, r.updated_at, a.email, ch.pseudo,
      (SELECT count(*)::int FROM bug_report_images i WHERE i.report_id=r.id) images, ${UNREAD_STAFF} unread
    FROM bug_reports r JOIN accounts a ON a.id=r.account_id LEFT JOIN characters ch ON ch.id=r.character_id WHERE ${open}
    ORDER BY (r.status='new') DESC, r.updated_at DESC LIMIT 200`);
  return { reports: rows, fresh: rows.filter((r: any) => r.status === 'new' || r.unread).length };
});
def(bugReports, 'get', '/mod/bugs/{id}', null, async c => {
  await staffOf(c); const id = P(c, 'id');
  const { rows: [r] } = await pool.query(`UPDATE bug_reports SET status=CASE WHEN status='new' THEN 'seen' ELSE status END, seen_at=COALESCE(seen_at, now()), staff_read_at=now()
    WHERE id=$1 RETURNING *`, [id]);   // premier passage de l'équipe = « vu »
  if (!r) fail(404, 'Signalement introuvable');
  const { rows: [who] } = await pool.query('SELECT a.email, ch.pseudo, ch.race FROM accounts a LEFT JOIN characters ch ON ch.id=$2 WHERE a.id=$1', [r.account_id, r.character_id]);
  return { ...r, ...who, ...(await detail(id)) };
});
def(bugReports, 'post', '/mod/bugs/{id}/messages', Msg, async (c, b) => {
  await staffOf(c); const id = P(c, 'id');
  const { rowCount } = await pool.query(`UPDATE bug_reports SET updated_at=now(), staff_read_at=now(), status=CASE WHEN status='new' THEN 'seen' ELSE status END, seen_at=COALESCE(seen_at, now()) WHERE id=$1`, [id]);
  if (!rowCount) fail(404, 'Signalement introuvable');
  await pool.query('INSERT INTO bug_report_messages(report_id, account_id, staff, body) VALUES ($1,$2,true,$3)', [id, c.get('acc').sub, b.body]); return { ok: true };
});
def(bugReports, 'put', '/mod/bugs/{id}', z.object({ status: z.enum(['seen', 'closed']) }), async (c, b) => {
  await staffOf(c);
  const { rowCount } = await pool.query(`UPDATE bug_reports SET status=$2, closed_at=CASE WHEN $2='closed' THEN now() ELSE NULL END, seen_at=COALESCE(seen_at, now()), updated_at=now() WHERE id=$1`, [P(c, 'id'), b.status]);
  if (!rowCount) fail(404, 'Signalement introuvable'); return { ok: true };
});
