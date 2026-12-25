import { describe, test, expect, beforeAll } from 'vitest';
// Audit de sécurité, faille 5 (pré-détournement) : un attaquant inscrit l'email de la victime avec SON mot de passe (email non vérifié).
// Quand la victime se connecte avec Google (email vérifié par Google), le compte lui est rattaché et le mot de passe de l'attaquant est
// effacé : il ne peut plus se connecter.
describe.skipIf(!process.env.DATABASE_URL)('Liaison Google : mot de passe préexistant effacé', () => {
  let app: any, pool: any, googleAccount: any; const s = Date.now() % 1e7, PW = 'Lune-Brisee-2026!', email = `victime${s}@x.fr`;
  const call = async (path: string, body?: any) => { const r = await app.request(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, j: await r.json().catch(() => null) }; };
  beforeAll(async () => { app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool; googleAccount = (await import('../../src/routes/google')).googleAccount; });

  test('compte à mot de passe lié à Google : le mot de passe ne connecte plus', async () => {
    expect((await call('/auth/register', { email, password: PW })).status).toBe(200);   // l'attaquant, avant la victime
    expect((await call('/auth/login', { email, password: PW })).status).toBe(200);
    const a = await googleAccount(`gsub-${s}`, email);                                  // la victime, par Google (email vérifié)
    const { rows: [row] } = await pool.query('SELECT id, google_sub, password_hash FROM accounts WHERE email=$1', [email]);
    expect(row.id).toBe(a.id); expect(row.google_sub).toBe(`gsub-${s}`); expect(row.password_hash).toBeNull();
    const lg = await call('/auth/login', { email, password: PW });
    expect(lg.status).toBe(401); expect(lg.j.error).toMatch(/Google/);
    expect((await googleAccount(`gsub-${s}`, email)).id).toBe(a.id);                    // la victime se reconnecte normalement
  });
});
