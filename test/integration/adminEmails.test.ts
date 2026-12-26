import './_admin';
import { createServer } from 'node:http';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Admin › Emails (migration 9A) : envoi depuis nom@domaine, journal des emails automatiques (jetons masqués), relève Resend (faux serveur).
describe.skipIf(!process.env.DATABASE_URL)('Admin : emails', () => {
  let app: any, pool: any, tok: string, player: string, srv: any; const s = Date.now() % 1e8, sent: any[] = []; let detailCalls = 0;
  const keep = { ...process.env };
  const call = async (path: string, body?: any, t = tok, method?: string) => { const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', authorization: `Bearer ${t}` }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, j: await r.json() }; };
  const mail = { local: 'support', name: 'Équipe Augurion', to: ['joueur@x.fr'], subject: `Bonjour ${s}`, html: '<h1>Salut</h1><p>Un <a href="https://augurion.eu">lien</a></p>' };
  const box = [{ id: `in-${s}`, to: ['contact@jeu.test'], from: 'Bob <bob@x.fr>', subject: `Question ${s}`, created_at: new Date().toISOString() }, { id: `autre-${s}`, to: ['x@autre.test'], from: 'z@x.fr', subject: 'autre domaine', created_at: new Date().toISOString() }];
  beforeAll(async () => {
    srv = createServer((q, r) => { let d = ''; q.on('data', x => { d += x; }); q.on('end', () => {
      r.setHeader('content-type', 'application/json'); const u = q.url ?? '';
      if (q.headers.authorization !== 'Bearer re_test') { r.statusCode = 401; return r.end('{"message":"clé invalide"}'); }
      if (q.method === 'POST') { const b = JSON.parse(d); if (b.subject.includes('REFUS')) { r.statusCode = 422; return r.end('{"message":"domaine non vérifié"}'); } sent.push(b); return r.end(JSON.stringify({ id: `out-${s}-${sent.length}` })); }
      if (u.startsWith('/emails/receiving?')) return r.end(JSON.stringify({ object: 'list', has_more: false, data: box }));
      detailCalls++; return r.end(JSON.stringify({ ...box.find(b => u.endsWith(b.id)), message_id: '<m1@x.fr>', html: '<script>alert(1)</script><p>Aide</p>', text: 'Aide', attachments: [{ filename: 'a.pdf', content_type: 'application/pdf', size: 12 }] }));
    }); });
    await new Promise<void>(ok => srv.listen(0, '127.0.0.1', ok));
    Object.assign(process.env, { MAIL_FROM: 'Augurion <no-reply@jeu.test>', RESEND_API: `http://127.0.0.1:${srv.address().port}`, RESEND_API_KEY: 're_test' });
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    tok = (await call('/auth/login', { email: (process.env.ADMIN_EMAIL ?? 'admin@ange.local'), password: 'Lune-Brisee-2026!' }, '')).j.token;
    const { rows: [a] } = await pool.query("INSERT INTO accounts(email, password_hash) VALUES ($1,'x') RETURNING id", [`mailp${s}@x.fr`]);
    player = await (await import('../../src/middleware/auth')).signToken(a.id, 'admin');   // rôle du jeton falsifié : la base décide
  });
  afterAll(() => { srv.close(); for (const k of ['MAIL_FROM', 'RESEND_API', 'RESEND_API_KEY']) { if (keep[k] === undefined) delete process.env[k]; else process.env[k] = keep[k]; } });

  test('réservé à l’admin', async () => { for (const [p, b] of [['/admin/emails'], ['/admin/emails/config'], ['/admin/emails/send', mail]] as any) expect((await call(p, b, player)).status).toBe(403); });
  test('envoi : nom choisi @ domaine imposé, version texte, journal, audit', async () => {
    expect((await call('/admin/emails/config')).j).toEqual({ domain: 'jeu.test', provider: 'resend', inbound: true, local: 'no-reply' });
    const r = await call('/admin/emails/send', mail); expect(r.status).toBe(200);
    expect(sent.at(-1)).toMatchObject({ from: 'Équipe Augurion <support@jeu.test>', to: ['joueur@x.fr'], html: mail.html }); expect(sent.at(-1).text).toContain('lien (https://augurion.eu)');
    const d = (await call(`/admin/emails/${r.j.id}`)).j; expect(d).toMatchObject({ direction: 'out', kind: 'manual', status: 'sent', html: mail.html }); expect(d.author).toBeTruthy();
    expect((await pool.query("SELECT 1 FROM admin_audit WHERE action='email.send' AND target_id=$1", [r.j.id])).rowCount).toBe(1);
  });
  test('expéditeur et objet : ni autre domaine, ni injection d’en-tête', async () => {
    const n = sent.length;
    for (const bad of [{ local: 'a@pirate.fr' }, { local: 'a b' }, { local: '' }, { local: 'a..b' }, { name: 'X <y@z.fr>' }, { name: 'X\r\nBcc: v@z.fr' }, { subject: 'a\r\nBcc: v@z.fr' }, { to: [] }, { to: ['pas-une-adresse'] }, { html: '' }]) expect((await call('/admin/emails/send', { ...mail, ...bad })).status, JSON.stringify(bad)).toBe(400);
    expect(sent.length).toBe(n);
  });
  test('refus du fournisseur : 502 et message gardé en « échec »', async () => {
    expect((await call('/admin/emails/send', { ...mail, subject: `REFUS ${s}` })).status).toBe(502);
    expect((await call(`/admin/emails?box=out&q=REFUS%20${s}`)).j.emails[0]).toMatchObject({ status: 'failed' });
  });
  test('email automatique : jeton à usage unique masqué dans le journal, intact dans l’envoi', async () => {
    const { sendMail } = await import('../../src/lib/mail'), jeton = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const id = await sendMail({ to: 'j@x.fr', subject: 'lien', text: `https://jeu.test/#verify/${jeton}` });
    expect(sent.at(-1).text).toContain(jeton); const d = (await call(`/admin/emails/${id}`)).j; expect(d.kind).toBe('system'); expect(d.body).toBe('https://jeu.test/#verify/[lien masqué]');
  });
  test('réception : domaine du jeu seulement, sans doublon, réponse dans le fil, suppression définitive', async () => {
    expect((await call('/admin/emails/sync', undefined, tok, 'POST')).j.added).toBe(1); expect((await call('/admin/emails/sync', undefined, tok, 'POST')).j.added).toBe(0); expect(detailCalls).toBe(1);
    const l = (await call(`/admin/emails?box=in&q=Question%20${s}`)).j; expect(l.total).toBe(1); expect(l.emails[0].read_at).toBeNull(); expect(l.unread).toBeGreaterThan(0);
    const id = l.emails[0].id, d = (await call(`/admin/emails/${id}`)).j; expect(d.attachments).toEqual([{ name: 'a.pdf', type: 'application/pdf', size: 12 }]);
    await call('/admin/emails/send', { ...mail, replyToId: id }); expect(sent.at(-1).headers).toEqual({ 'In-Reply-To': '<m1@x.fr>', References: '<m1@x.fr>' });
    expect((await call(`/admin/emails/${id}`, undefined, tok, 'DELETE')).status).toBe(200); expect((await call(`/admin/emails/${id}`)).status).toBe(404);
    expect((await call('/admin/emails/sync', undefined, tok, 'POST')).j.added).toBe(0);
  });
});
