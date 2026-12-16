import { timingSafeEqual } from 'node:crypto';
import { def, router, z, P } from '../lib/route.js'; import { pool, fail } from '../lib/db.js';
/**
 * Agent de maintenance du serveur (migration 91) et ses retours dans l'admin « Agent IA ».
 *  - /agent/* : réservé à l'agent, en-tête `X-Agent-Token` = AGENT_TOKEN (32 caractères minimum ; vide = API coupée, 404).
 *    Nginx refuse /api/agent/ depuis Internet : l'agent appelle le back en local (127.0.0.1:3000). L'agent lit les signalements
 *    (sans email de joueur) et dépose ses constats ; il ne peut rien modifier d'autre.
 *  - /admin/agent/* : lecture des constats, statistiques des demandes d'amélioration par thème, suivi (statut).
 */
export const agentRoutes = router();
export const agentAllowed = (got: string | undefined, want = process.env.AGENT_TOKEN ?? '') =>
  want.length >= 32 && !!got && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
agentRoutes.use('/agent/*', async (c, next) => (agentAllowed(c.req.header('x-agent-token')) ? next() : c.json({ error: 'Introuvable' }, 404)));

/** Signalements ouverts (ou mis à jour depuis `since`), avec le fil de messages ; pas d'email : pseudo et race seulement. */
def(agentRoutes, 'get', '/agent/bugs', null, async c => {
  const since = c.req.query('since'), at = since && !Number.isNaN(Date.parse(since)) ? since : null;
  const { rows } = await pool.query(`SELECT r.id, r.body, r.context, r.status, r.created_at, r.updated_at, ch.pseudo, ch.race,
      (SELECT count(*)::int FROM bug_report_images i WHERE i.report_id=r.id) images,
      (SELECT COALESCE(json_agg(json_build_object('staff', m.staff, 'body', m.body, 'at', m.created_at) ORDER BY m.id), '[]') FROM bug_report_messages m WHERE m.report_id=r.id) messages,
      EXISTS (SELECT 1 FROM agent_findings f WHERE r.id = ANY(f.report_ids)) analysed
    FROM bug_reports r LEFT JOIN characters ch ON ch.id=r.character_id
    WHERE ${at ? 'r.updated_at > $1' : "r.status<>'closed'"} ORDER BY r.id LIMIT 300`, at ? [at] : []);
  return { reports: rows };
});
const Finding = z.object({ kind: z.enum(['incident', 'bug', 'improvement']), title: z.string().trim().min(3).max(200), summary: z.string().trim().min(3).max(8000),
  reproducible: z.boolean().nullable().optional(), solution: z.string().max(8000).optional(), prompt: z.string().max(16000).optional(),
  theme: z.string().trim().max(80).optional(), reportIds: z.array(z.number().int().positive()).max(500).default([]) });
const cols = (b: any) => [b.title, b.summary, b.reproducible ?? null, b.solution ?? null, b.prompt ?? null, b.theme?.toLowerCase() || null, b.reportIds];
def(agentRoutes, 'post', '/agent/findings', Finding, async (_c, b) => {
  const { rows: [f] } = await pool.query(`INSERT INTO agent_findings(kind, title, summary, reproducible, solution, prompt, theme, report_ids)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`, [b.kind, ...cols(b)]);
  return { ok: true, id: f.id };
});
/** Constat existant complété (ex. nouveaux signalements rattachés à un thème) ; le statut reste à l'admin. */
def(agentRoutes, 'put', '/agent/findings/{id}', Finding.omit({ kind: true }), async (c, b) => {
  const { rowCount } = await pool.query(`UPDATE agent_findings SET title=$2, summary=$3, reproducible=$4, solution=$5, prompt=$6, theme=$7, report_ids=$8, updated_at=now() WHERE id=$1`, [P(c, 'id'), ...cols(b)]);
  if (!rowCount) fail(404, 'Constat introuvable'); return { ok: true };
});
def(agentRoutes, 'get', '/agent/findings', null, async () => ({
  findings: (await pool.query('SELECT id, kind, title, theme, report_ids, status, created_at FROM agent_findings ORDER BY id DESC LIMIT 500')).rows }));

// ---- Admin (protégé par le middleware admin de /admin/*)
def(agentRoutes, 'get', '/admin/agent/findings', null, async c => {
  const kind = c.req.query('kind'), st = c.req.query('status'), args: string[] = [], w: string[] = [];
  if (kind) { args.push(kind); w.push(`kind=$${args.length}`); }
  if (st && st !== 'all') { args.push(st); w.push(`status=$${args.length}`); }
  const { rows } = await pool.query(`SELECT * FROM agent_findings ${w.length ? `WHERE ${w.join(' AND ')}` : ''} ORDER BY (status='new') DESC, updated_at DESC LIMIT 300`, args);
  return { findings: rows };
});
/** Statistiques : nombre de constats par type et statut ; demandes d'amélioration classées par nombre de signalements distincts. */
def(agentRoutes, 'get', '/admin/agent/stats', null, async () => ({
  counts: (await pool.query(`SELECT kind, status, count(*)::int n FROM agent_findings GROUP BY kind, status`)).rows,
  themes: (await pool.query(`SELECT theme, count(DISTINCT f.id)::int findings, count(DISTINCT rid)::int reports, max(f.updated_at) last
    FROM agent_findings f LEFT JOIN LATERAL unnest(f.report_ids) rid ON true WHERE kind='improvement' AND theme IS NOT NULL AND status<>'rejected'
    GROUP BY theme ORDER BY reports DESC, findings DESC LIMIT 50`)).rows }));
def(agentRoutes, 'put', '/admin/agent/findings/{id}', z.object({ status: z.enum(['new', 'accepted', 'done', 'rejected']) }), async (c, b) => {
  const { rowCount } = await pool.query('UPDATE agent_findings SET status=$2, updated_at=now() WHERE id=$1', [P(c, 'id'), b.status]);
  if (!rowCount) fail(404, 'Constat introuvable'); return { ok: true };
});
