import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// API de l'agent de maintenance (migration 91) : jeton AGENT_TOKEN obligatoire (sinon 404, même sans jeton réglé), signalements
// lus sans email, constats déposés ; admin : liste, statistiques des améliorations par thème (signalements distincts), statut.
describe.skipIf(!process.env.DATABASE_URL)('Agent de maintenance : API et retours admin', () => {
  let app: any, pool: any, adminTok: string; const TOK = 'a'.repeat(40), s = Date.now() % 1e7, theme = `carte-zoom-${s}`;
  const call = async (path: string, body?: any, h: Record<string, string> = {}, method?: string) => { const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...h }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, j: await r.json().catch(() => null) }; };
  beforeAll(async () => {
    process.env.AGENT_TOKEN = TOK; app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    adminTok = (await call('/auth/login', { email: (process.env.ADMIN_EMAIL ?? 'admin@ange.local'), password: 'Lune-Brisee-2026!' })).j.token;
  });
  afterAll(() => { delete process.env.AGENT_TOKEN; });

  test('sans le bon jeton : 404 ; jeton trop court refusé même s’il correspond', async () => {
    expect((await call('/agent/bugs')).status).toBe(404);
    expect((await call('/agent/bugs', undefined, { 'x-agent-token': 'b'.repeat(40) })).status).toBe(404);
    process.env.AGENT_TOKEN = 'court'; expect((await call('/agent/bugs', undefined, { 'x-agent-token': 'court' })).status).toBe(404); process.env.AGENT_TOKEN = TOK;
  });
  test('signalements sans email ; constats et statistiques par thème ; statut réservé à l’admin', async () => {
    const { rows: [acc] } = await pool.query(`INSERT INTO accounts(email, password_hash) VALUES ($1, 'x') RETURNING id`, [`joueur${s}@x.fr`]);
    const ids = (await pool.query(`INSERT INTO bug_reports(account_id, body) VALUES ($1, 'La carte ne zoome pas assez'), ($1, 'Zoom de la carte trop limité') RETURNING id`, [acc.id])).rows.map((r: any) => r.id);
    const H = { 'x-agent-token': TOK }, b = await call('/agent/bugs', undefined, H);
    expect(b.status).toBe(200); const mine = b.j.reports.filter((r: any) => ids.includes(r.id));
    expect(mine.length).toBe(2); expect(JSON.stringify(mine)).not.toContain(`joueur${s}@x.fr`); expect(mine[0].analysed).toBe(false);
    const f = await call('/agent/findings', { kind: 'improvement', title: 'Zoom de carte plus large', summary: 'Deux joueurs demandent plus de zoom', theme, reportIds: ids, prompt: 'Étendre le zoom de la carte' }, H);
    expect(f.status).toBe(200);
    expect((await call('/agent/findings', { kind: 'improvement', title: 'Zoom', summary: 'idem', theme, reportIds: [ids[0]] }, H)).status).toBe(200);
    expect((await call('/agent/bugs', undefined, H)).j.reports.find((r: any) => r.id === ids[0]).analysed).toBe(true);
    const A = { authorization: `Bearer ${adminTok}` }, st = await call('/admin/agent/stats', undefined, A);
    expect(st.status).toBe(200); expect(st.j.themes.find((t: any) => t.theme === theme)).toMatchObject({ findings: 2, reports: 2 });
    expect((await call(`/admin/agent/findings/${f.j.id}`, { status: 'accepted' }, H, 'PUT')).status).toBe(401);   // le jeton agent n'ouvre pas l'admin
    expect((await call(`/admin/agent/findings/${f.j.id}`, { status: 'accepted' }, A, 'PUT')).status).toBe(200);
    expect((await call('/admin/agent/findings?kind=improvement&status=accepted', undefined, A)).j.findings.some((x: any) => x.id === f.j.id)).toBe(true);
  });
});
