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
  test('envoi programmé : attend son heure, part une seule fois, modifiable et annulable avant', async () => {
    const { sendDue } = await import('../../src/lib/outgoing'), at = new Date(Date.now() + 3600e3).toISOString(), n = sent.length, subject = `Plus tard ${s}`;
    expect((await call('/admin/emails/send', { ...mail, sendAt: new Date(Date.now() - 60e3).toISOString() })).status).toBe(400);
    expect((await call('/admin/emails/send', { ...mail, sendAt: 'demain' })).status).toBe(400);
    const a = await call('/admin/emails/send', { ...mail, subject, sendAt: at }); expect(a.j.scheduled).toBe(true); await sendDue(); expect(sent.length).toBe(n);
    const b = await call('/admin/emails/send', { ...mail, subject: `${subject} bis`, sendAt: at, replaceId: a.j.id }); expect(b.status).toBe(200);   // modifié : l'ancien disparaît
    let l = (await call(`/admin/emails?box=planned&q=${encodeURIComponent(subject)}`)).j; expect(l.emails.map((e: any) => e.id)).toEqual([b.j.id]); expect(l.planned).toBeGreaterThan(0);
    expect((await call(`/admin/emails?box=out&q=${encodeURIComponent(subject)}`)).j.total).toBe(0);
    await pool.query("UPDATE emails SET scheduled_at=now() - interval '1 minute' WHERE id=$1", [b.j.id]);
    await Promise.all([sendDue(), sendDue(), sendDue()]); expect(sent.filter(x => x.subject === `${subject} bis`).length).toBe(1);
    expect((await call(`/admin/emails/${b.j.id}`)).j.status).toBe('sent'); expect((await call('/admin/emails/send', { ...mail, replaceId: b.j.id })).status).toBe(409);
    const c = await call('/admin/emails/send', { ...mail, subject: `${subject} annulé`, sendAt: at }); await call(`/admin/emails/${c.j.id}`, undefined, tok, 'DELETE');
    await pool.query("UPDATE emails SET scheduled_at=now() - interval '1 minute' WHERE id=$1", [c.j.id]); await sendDue(); expect(sent.some(x => x.subject.includes('annulé'))).toBe(false);
    const d = await call('/admin/emails/send', { ...mail, subject: `REFUS programmé ${s}`, sendAt: at }); await pool.query("UPDATE emails SET scheduled_at=now() WHERE id=$1", [d.j.id]); await sendDue();
    expect((await call(`/admin/emails/${d.j.id}`)).j).toMatchObject({ status: 'failed', error: expect.stringContaining('domaine non vérifié') });
    const e = await call('/admin/emails/send', { ...mail, subject: `Coupé ${s}`, sendAt: at }); await pool.query("UPDATE emails SET status='sending', claimed_at=now() - interval '11 minutes' WHERE id=$1", [e.j.id]);
    const m = sent.length; await sendDue(); expect(sent.length).toBe(m); expect((await call(`/admin/emails/${e.j.id}`)).j.status).toBe('failed');   // interrompu : jamais renvoyé tout seul
  });
  test('modèles : création, nom unique, modification, suppression ; admin seulement', async () => {
    const t = { name: `Modèle ${s}`, subject: 'Salut', html: '<p>x</p>' }, r = await call('/admin/emails/templates', t); expect(r.status).toBe(200); expect((await call('/admin/emails/templates', t)).status).toBe(409);
    expect((await call(`/admin/emails/templates/${r.j.id}`, { ...t, subject: 'Coucou' }, tok, 'PUT')).status).toBe(200);
    const l = (await call('/admin/emails/templates')).j; expect(l.find((x: any) => x.id === r.j.id).subject).toBe('Coucou'); expect(l.some((x: any) => x.name === 'Augurion (base)')).toBe(true);
    expect((await call('/admin/emails/templates', undefined, player)).status).toBe(403); expect((await call('/admin/emails/recipients', undefined, player)).status).toBe(403);
    expect((await call(`/admin/emails/templates/${r.j.id}`, undefined, tok, 'DELETE')).status).toBe(200);
  });
  test('adresses proposées : 5 au plus, filtrées au fil de la frappe, déjà choisies exclues', async () => {
    for (let i = 0; i < 7; i++) await pool.query("INSERT INTO accounts(email, password_hash) VALUES ($1,'x')", [`sug${s}n${i}@x.fr`]);
    const get = async (q: string, skip = '') => (await call(`/admin/emails/recipients?q=${encodeURIComponent(q)}&skip=${encodeURIComponent(skip)}`)).j.accounts.map((a: any) => a.email);
    expect((await get('')).length).toBe(5); expect((await get(`sug${s}`)).length).toBe(5); expect(await get(`SUG${s}N3`)).toEqual([`sug${s}n3@x.fr`]);
    expect(await get(`sug${s}n3`, `sug${s}n3@x.fr`)).toEqual([]); expect(await get('%')).toEqual([]);
  });
});
