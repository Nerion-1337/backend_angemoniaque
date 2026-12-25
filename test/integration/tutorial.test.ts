import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Tutoriel guidé (migration 92) : à montrer tant que le compte ne l'a pas terminé ou passé ; suivi par compte, pas par navigateur.
describe.skipIf(!process.env.DATABASE_URL)('Tutoriel par compte', () => {
  let app: any; const s = Date.now() % 1e7, PW = 'Lune-Brisee-2026!';
  const call = async (path: string, body?: any, tk?: string) => { const r = await app.request(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) }; };
  beforeAll(async () => { app = (await import('../../src/app')).app; });
  test('nouveau compte : tutoriel à montrer ; terminé une fois, il ne revient plus ; route réservée aux comptes connectés', async () => {
    const tk = (await call('/auth/register', { email: `tuto${s}@x.fr`, password: PW })).j.token;
    expect((await call('/auth/me', undefined, tk)).j.tutorial).toBe(true);
    expect((await call('/auth/tutorial', {})).status).toBe(401);
    expect((await call('/auth/tutorial', {}, tk)).j).toEqual({ ok: true });
    expect((await call('/auth/me', undefined, tk)).j.tutorial).toBe(false);
    expect((await call('/auth/tutorial', {}, tk)).status).toBe(200);   // idempotent
  });
});
