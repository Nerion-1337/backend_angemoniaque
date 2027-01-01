import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Compte : mot de passe modifiable (compte à mot de passe), /auth/me (mode de connexion) ; admin : comptes même sans personnage,
// personnages d'un compte ; race réservée à l'évolution absente de la création.
describe.skipIf(!process.env.DATABASE_URL)('Compte du joueur, comptes en admin', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const PW = 'Lune-Brisee-2026!', PW2 = 'Brume-Ondine-4821%';
  const login = async (email: string, pw = PW) => { let r = await call('/auth/register', { email, password: pw }); if (r.status !== 200) r = await call('/auth/login', { email, password: pw }); return r.j?.token; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.email = `acc${s}@x.fr`; T.tk = await login(T.email);
  });

  test('mot de passe : actuel exigé, nouveau fort et différent ; connexion avec le nouveau ; compte Google refusé', async () => {
    expect((await call('/auth/me', undefined, T.tk)).j).toMatchObject({ email: T.email, hasPassword: true, google: false });
    expect((await call('/auth/password', { current: 'faux-faux-faux', next: PW2 }, T.tk)).status).toBe(403);
    expect((await call('/auth/password', { current: PW, next: PW }, T.tk)).status).toBe(400);
    expect((await call('/auth/password', { current: PW, next: 'motdepasse12' }, T.tk)).status).toBe(400);   // trop faible
    expect((await call('/auth/password', { current: PW, next: PW2 })).status).toBe(401);   // sans jeton
    const r = await call('/auth/password', { current: PW, next: PW2 }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await call('/auth/login', { email: T.email, password: PW })).status).toBe(401);
    expect((await call('/auth/login', { email: T.email, password: PW2 })).status).toBe(200);
    await pool.query("UPDATE accounts SET password_hash=NULL, google_sub='g-' || $1 WHERE email=$1", [T.email]);
    expect((await call('/auth/password', { current: PW2, next: PW }, T.tk)).status).toBe(400);
    expect((await call('/auth/me', undefined, T.tk)).j).toMatchObject({ hasPassword: false, google: true });
  });

  test('admin : comptes listés même sans personnage ; personnages d’un compte ; réservé à l’admin', async () => {
    const a = (await call(`/admin/accounts?q=acc${s}`, undefined, T.adm)).j; expect(a.rows).toHaveLength(1);
    expect(a.rows[0]).toMatchObject({ email: T.email, chars: 0, races: [] });
    expect((await call('/admin/accounts', undefined, T.tk)).status).toBe(403);
    const tk2 = await login(`acc2${s}@x.fr`), id = (await call('/characters', { pseudo: `acc${s}`, race: 'human' }, tk2)).j.id;
    const acc = (await call(`/admin/accounts?q=acc${s}`, undefined, T.adm)).j.rows.find((x: any) => x.email === `acc2${s}@x.fr`);
    expect(acc).toMatchObject({ chars: 1, races: ['human'] });
    const p = (await call(`/admin/players?account=${acc.id}`, undefined, T.adm)).j; expect(p.rows.map((x: any) => x.id)).toEqual([id]);
  });

  test('création : une race réservée à l’évolution n’est pas proposée (sauf admin)', async () => {
    await pool.query("UPDATE races SET selectable=false WHERE key='nephilim'");
    try {
      expect((await call('/characters/races', undefined, T.tk)).j.races.some((r: any) => r.key === 'nephilim')).toBe(false);
      expect((await call('/characters/races', undefined, T.adm)).j.races.some((r: any) => r.key === 'nephilim')).toBe(true);
    } finally { await pool.query("UPDATE races SET selectable=true WHERE key='nephilim'"); }
  });
});
