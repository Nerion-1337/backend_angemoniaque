/**
 * Donner (ou retirer) le rôle admin à un compte EXISTANT, en ligne de commande sur le serveur : seule façon de créer le premier
 * administrateur (audit de sécurité : plus d'amorçage par l'email ADMIN_EMAIL à l'inscription ou à la connexion, l'email n'étant
 * jamais vérifié). Le compte doit déjà exister (inscription dans le jeu). Ensuite, les rôles se gèrent dans l'admin (Joueurs › Comptes).
 *   dev  : docker compose -f docker-compose.dev.yml exec backend npx tsx src/scripts/makeAdmin.ts <email> [player]
 *   prod : docker compose -f docker-compose.prod.yml exec backend node dist/scripts/makeAdmin.js <email> [player]
 */
import { pool } from '../db/pool.js';

export async function setRole(db: any, emailIn: string, role: 'admin' | 'mod' | 'player' = 'admin') {
  const email = String(emailIn ?? '').trim().toLowerCase();
  if (!email) throw new Error('Email manquant');
  const { rows: [a] } = await db.query('UPDATE accounts SET role=$2 WHERE email=$1 RETURNING id, email, role', [email, role]);
  if (!a) throw new Error(`Aucun compte « ${email} » : inscrivez-vous d'abord dans le jeu`);
  return a;
}

if (process.argv[1] && /makeAdmin\.[jt]s$/.test(process.argv[1])) {
  const [email, role] = process.argv.slice(2);
  setRole(pool, email, (role as any) || 'admin')
    .then(a => { console.log(`Compte n°${a.id} (${a.email}) : rôle ${a.role}`); return pool.end(); })
    .catch(e => { console.error(e.message); process.exitCode = 1; return pool.end(); });
}
