import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Admin › Joueurs › Comptes (migration 93) : bloquer / débloquer un compte, lui envoyer un lien de mot de passe ou d'activation,
// voir sa demande d'activation en attente, valider son email sans le lien.
describe.skipIf(!process.env.DATABASE_URL)('Admin : gestion des comptes', () => {
  let app: any, outbox: any[], adm: string; const s = Date.now() % 1e7, PW = 'Lune-Brisee-2026!', email = `gest${s}@x.fr`;
  const call = async (path: string, body?: any, tk?: string, h: Record<string, string> = {}) => { const r = await app.request(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...h, ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) }; };
  const row = async () => (await call(`/admin/accounts?q=${encodeURIComponent(email)}`, undefined, adm)).j.rows[0];
  beforeAll(async () => {
    app = (await import('../../src/app')).app; outbox = (await import('../../src/lib/mail')).outbox;
    const ae = process.env.ADMIN_EMAIL ?? 'admin@ange.local'; let r = await call('/auth/register', { email: ae, password: PW }); if (!r.j?.token) r = await call('/auth/login', { email: ae, password: PW }); adm = r.j.token;
    process.env.EMAIL_VERIFY = '1';   // après le compte admin : seul le compte testé doit activer son email
    expect((await call('/auth/register', { email, password: PW })).j.verify).toBe(true);
  });
  afterAll(() => { delete process.env.EMAIL_VERIFY; });

  test('activation : demande en attente visible ; renvoi du lien ; validation par l’admin sans le lien', async () => {
    const a = await row(); expect(a.verified_at).toBeNull(); expect(a.verify_link?.expires).toBeTruthy(); expect(a.blocked_at).toBeNull();
    const n = outbox.length; expect((await call(`/admin/accounts/${a.id}/mail`, { kind: 'verify' }, adm)).j).toEqual({ ok: true });
    expect(outbox.length).toBe(n + 1); expect(outbox.at(-1).to).toBe(email);
    expect((await call(`/admin/accounts/${a.id}/verify`, {}, adm)).j).toEqual({ ok: true });
    const b = await row(); expect(b.verified_at).toBeTruthy(); expect(b.verify_link).toBeNull();
    expect((await call('/auth/login', { email, password: PW })).status).toBe(200);
    expect((await call(`/admin/accounts/${a.id}/mail`, { kind: 'verify' }, adm)).status).toBe(400);   // déjà vérifié
  });
  test('lien de mot de passe envoyé par l’admin', async () => {
    const a = await row(), n = outbox.length;
    expect((await call(`/admin/accounts/${a.id}/mail`, { kind: 'reset' }, adm)).j).toEqual({ ok: true });
    expect(outbox.length).toBe(n + 1); expect(outbox.at(-1).text).toMatch(/#reset\//);
  });
  test('blocage : sessions fermées, connexion refusée ; déblocage ; admin seulement ; pas soi-même', async () => {
    const a = await row(), tk = (await call('/auth/login', { email, password: PW })).j.token;
    expect((await call(`/admin/accounts/${a.id}/block`, { blocked: true }, tk)).status).toBe(403);
    await new Promise(r => setTimeout(r, 1100));   // jetons à la seconde
    expect((await call(`/admin/accounts/${a.id}/block`, { blocked: true }, adm)).j).toEqual({ ok: true });
    expect((await row()).blocked_at).toBeTruthy();
    expect((await call('/auth/me', undefined, tk)).status).toBe(401);
    const lg = await call('/auth/login', { email, password: PW }); expect(lg.status).toBe(403); expect(lg.j.error).toMatch(/bloqué/);
    expect((await call('/auth/login', { email, password: 'faux-faux-faux' })).status).toBe(401);   // mauvais mot de passe : rien révélé
    expect((await call(`/admin/accounts/${a.id}/block`, { blocked: false }, adm)).j).toEqual({ ok: true });
    expect((await call('/auth/login', { email, password: PW })).status).toBe(200);
    const me = (await call('/auth/me', undefined, adm)).j;
    expect((await call(`/admin/accounts/${me.id}/block`, { blocked: true }, adm)).status).toBe(400);
  });
  test('connexions : IP, appareil, navigateur ; IP publique partagée mise en valeur ; IP privée ignorée', async () => {
    const other = `autre${s}@x.fr`, ip = `203.0.113.${s % 200 + 1}`, ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
    delete process.env.EMAIL_VERIFY;
    const tkO = (await call('/auth/register', { email: other, password: PW }, undefined, { 'x-real-ip': ip })).j.token; expect(tkO).toBeTruthy();
    process.env.EMAIL_VERIFY = '1';
    expect((await call('/auth/login', { email, password: PW }, undefined, { 'x-real-ip': ip, 'user-agent': ua })).status).toBe(200);
    expect((await call('/auth/me', undefined, tkO, { 'x-real-ip': '192.168.1.7' })).status).toBe(200);
    const a = await row(); expect(a.shared_ip).toBe(true);
    const lg = (await call(`/admin/accounts/${a.id}/logins`, undefined, adm)).j.rows.find((r: any) => r.ip === ip);
    expect(lg).toMatchObject({ browser: 'Safari', os: 'iOS', device: 'téléphone' }); expect(lg.others.map((o: any) => o.email)).toContain(other);
    const sh = (await call(`/admin/accounts?shared=1&q=${encodeURIComponent(other)}`, undefined, adm)).j.rows; expect(sh.map((r: any) => r.email)).toContain(other);
    const o = (await call(`/admin/accounts/${sh[0].id}/logins`, undefined, adm)).j.rows.find((r: any) => r.ip === '192.168.1.7');
    expect(o.geo).toEqual({ local: true }); expect(o.others).toEqual([]);   // IP privée : jamais « partagée »
  });
  test('tutoriel : état visible, relancé par l’admin pour la prochaine entrée en jeu', async () => {
    const a = await row(), tk = (await call('/auth/login', { email, password: PW })).j.token;
    await call('/auth/tutorial', {}, tk); expect((await row()).tutorial_done_at).toBeTruthy();
    expect((await call(`/admin/accounts/${a.id}/tutorial`, {}, adm)).j).toEqual({ ok: true });
    expect((await row()).tutorial_done_at).toBeNull(); expect((await call('/auth/me', undefined, tk)).j.tutorial).toBe(true);
  });
});
