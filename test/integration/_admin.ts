// Tests d'intégration : le compte admin des tests (ADMIN_EMAIL, sinon admin@ange.local) existe et est admin avant le fichier qui
// importe ce module (`import './_admin';` en première ligne ; une config Vitest est impossible : sources en lecture seule dans la stack).
// Il n'y a plus d'amorçage par email (audit de sécurité, faille 4) : on fait ce que ferait l'exploitant avec src/scripts/makeAdmin.ts.
import { beforeAll } from 'vitest';
beforeAll(async () => {
  if (!process.env.DATABASE_URL) return;
  const { pool } = await import('../../src/lib/db.js'), { hash } = await import('../../src/routes/auth.js');
  await pool.query(`INSERT INTO accounts(email, password_hash, role) VALUES ($1, $2, 'admin') ON CONFLICT (email) DO UPDATE SET role='admin'`,
    [(process.env.ADMIN_EMAIL ?? 'admin@ange.local').toLowerCase(), hash('Lune-Brisee-2026!')]);
});
