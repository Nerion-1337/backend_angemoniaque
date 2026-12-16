import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Inscription avec vérification d'email (migration 90) et mot de passe oublié : liens à usage unique reçus par email
// (sans SMTP : boîte d'envoi `outbox` de lib/mail), connexion refusée avant vérification, sessions fermées après réinitialisation.
describe.skipIf(!process.env.DATABASE_URL)('Email vérifié et mot de passe oublié', () => {
  let app: any, outbox: any[]; const s = Date.now() % 1e7, PW = 'Lune-Brisee-2026!', PW2 = 'Vortex-Ambre-7319!', email = `verif${s}@x.fr`;
  const call = async (path: string, body?: any, token?: string) => { const r = await app.request(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, j: await r.json().catch(() => null) }; };
  const link = (kind: string) => { const m = [...outbox].reverse().find(x => x.to === email && x.text.includes(`#${kind}/`)); return m.text.match(new RegExp(`#${kind}/([\\w-]+)`))[1]; };
  beforeAll(async () => { process.env.EMAIL_VERIFY = '1'; app = (await import('../../src/app')).app; outbox = (await import('../../src/lib/mail')).outbox; });
  afterAll(() => { delete process.env.EMAIL_VERIFY; });

  test('inscription : pas de session, lien envoyé ; connexion refusée avant le lien ; le lien connecte et ne sert qu’une fois', async () => {
    const r = await call('/auth/register', { email, password: PW });
    expect(r.status).toBe(200); expect(r.j.verify).toBe(true); expect(r.j.token).toBeUndefined();
    const lg = await call('/auth/login', { email, password: PW }); expect(lg.status).toBe(403); expect(lg.j.error).toMatch(/^Email non vérifié/);
    expect((await call('/auth/verify/resend', { email })).status).toBe(200);   // nouveau lien : l'ancien est annulé
    const t = link('verify'); expect((await call('/auth/verify', { token: 'x'.repeat(43) })).status).toBe(400);
    const v = await call('/auth/verify', { token: t }); expect(v.status).toBe(200); expect(v.j.token).toBeTruthy();
    expect((await call('/auth/verify', { token: t })).status).toBe(400);
    expect((await call('/auth/login', { email, password: PW })).status).toBe(200);
  });
  test('mot de passe oublié : réponse identique pour un email inconnu ; le lien change le mot de passe et ferme les sessions', async () => {
    const n = outbox.length;
    expect((await call('/auth/forgot', { email: `inconnu${s}@x.fr` })).j).toEqual({ ok: true }); expect(outbox.length).toBe(n);
    const old = (await call('/auth/login', { email, password: PW })).j.token;
    expect((await call('/auth/me', undefined, old)).status).toBe(200);
    expect((await call('/auth/forgot', { email })).j).toEqual({ ok: true });
    const t = link('reset');
    expect((await call('/auth/reset', { token: t, password: 'motdepasse' })).status).toBe(400);           // trop faible : lien gardé
    await new Promise(r => setTimeout(r, 1100));                                                          // seconde suivante (jetons à la seconde)
    expect((await call('/auth/reset', { token: t, password: PW2 })).status).toBe(200);
    expect((await call('/auth/reset', { token: t, password: PW2 })).status).toBe(400);                    // usage unique
    expect((await call('/auth/me', undefined, old)).status).toBe(401);                                    // ancienne session fermée
    expect((await call('/auth/login', { email, password: PW })).status).toBe(401);
    const neu = (await call('/auth/login', { email, password: PW2 })).j.token;
    expect((await call('/auth/me', undefined, neu)).status).toBe(200);
  });
});
