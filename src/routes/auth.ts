import { scryptSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto'; import { sign, verify } from 'hono/jwt'; import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { def, router, z } from '../lib/route.js'; import { pool, fail } from '../lib/db.js'; import { signToken } from '../middleware/auth.js'; import { env } from '../config/env.js';
import { passwordProblems, issueChallenge, verifyPow, botCheck, rateOn, hit, peek } from '../lib/security.js'; import { sendMail } from '../lib/mail.js'; import { recordLogin } from '../lib/logins.js'; import { pub } from '../realtime/ws.js';
/**
 * Comptes : inscription, connexion, session.
 *  - Inscription : mot de passe fort (lib/security.passwordProblems), champ piège `website` vide, preuve de travail anti-robot
 *    (`GET /auth/challenge` puis `pow: { token, nonce }`), CGU. Aucun compte ne devient admin par l'inscription ni par la connexion
 *    (l'email n'est pas vérifié) : le rôle se donne en ligne de commande sur le serveur (`src/scripts/makeAdmin.ts`) ou en admin.
 *  - Email vérifié (migration 90, EMAIL_VERIFY ≠ 0) : l'inscription envoie un lien (48 h) ; pas de connexion par mot de passe avant
 *    de l'avoir ouvert. Mot de passe oublié : lien (1 h) ; la réinitialisation ferme toutes les sessions ouvertes. Liens à usage
 *    unique, empreinte SHA-256 seule en base, adresse du site prise dans PUBLIC_URL (jamais dans les en-têtes de la requête).
 *  - Connexion : après 8 échecs sur un même email en 15 min, ce compte est verrouillé jusqu'à la fin de la fenêtre (429).
 *  - Fichiers de l'interface admin : un admin reçoit un cookie HttpOnly / SameSite=Strict (`ange_adm`, jeton à portée
 *    « admin-assets », inutilisable comme jeton d'API) que Nginx fait vérifier par `GET /auth/admin-asset` avant de servir le code admin.
 */
export const authRoutes = router();
export const hash = (p: string) => { const s = randomBytes(16).toString('hex'); return `${s}:${scryptSync(p, s, 32).toString('hex')}`; };
const check = (p: string, h: string) => { const [s, k] = h.split(':'); return timingSafeEqual(Buffer.from(k, 'hex'), scryptSync(p, s, 32)); };
const ADM = 'ange_adm', DUMMY = hash(randomBytes(12).toString('hex'));   // compte inconnu : même calcul (scrypt) qu'un vrai, temps de réponse identique
/** Vérification d'email active : EMAIL_VERIFY ≠ « 0 » ; sous Vitest, coupée sauf si le test la force à « 1 ». */
export const verifyOn = () => (process.env.VITEST ? process.env.EMAIL_VERIFY === '1' : process.env.EMAIL_VERIFY !== '0');
const sha = (t: string) => createHash('sha256').update(t).digest('hex');
/** Adresse du site pour les liens envoyés : PUBLIC_URL (obligatoire en production : un en-tête Host forgé enverrait le lien
 *  vers un autre site et le jeton avec). */
const site = () => { const u = (process.env.PUBLIC_URL ?? '').replace(/\/+$/, ''); if (!u && process.env.NODE_ENV === 'production') fail(503, 'Envoi d’email indisponible (PUBLIC_URL non réglée)'); return u || 'http://localhost:8080'; };
const LINKS = { verify: { ttl: '48 hours', subject: 'Augurion : confirmez votre adresse email', intro: 'Bienvenue ! Pour activer votre compte, ouvrez ce lien (valable 48 h) :' },
  reset: { ttl: '1 hour', subject: 'Augurion : réinitialisation du mot de passe', intro: 'Pour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 h, une seule fois) :' } } as const;
/** Envoie un lien à usage unique (les liens précédents du même type sont annulés). Lien en #… : le jeton ne part ni dans les journaux du serveur ni dans le Referer. */
export async function mailLink(acc: { id: number; email: string }, kind: keyof typeof LINKS) {
  const t = randomBytes(32).toString('base64url'), L = LINKS[kind], url = `${site()}/#${kind}/${t}`;
  await pool.query('DELETE FROM account_tokens WHERE account_id=$1 AND kind=$2', [acc.id, kind]);
  await pool.query('INSERT INTO account_tokens(token_hash, account_id, kind, expires_at) VALUES ($1,$2,$3, now() + $4::interval)', [sha(t), acc.id, kind, L.ttl]);
  await sendMail({ to: acc.email, subject: L.subject, text: `${L.intro}\n\n${url}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.\n` });
}
/** Lien valide (bon type, non expiré, jamais utilisé) → compte ; sinon 400. */
const linkAccount = async (t: string, kind: string) => {
  const { rows: [r] } = await pool.query('SELECT k.account_id, a.email FROM account_tokens k JOIN accounts a ON a.id=k.account_id WHERE k.token_hash=$1 AND k.kind=$2 AND k.used_at IS NULL AND k.expires_at > now()', [sha(t), kind]);
  if (!r) fail(400, 'Lien invalide ou expiré : demandez-en un nouveau'); return r as { account_id: number; email: string };
};
const useLink = async (t: string) => { if (!(await pool.query('UPDATE account_tokens SET used_at=now() WHERE token_hash=$1 AND used_at IS NULL', [sha(t)])).rowCount) fail(400, 'Lien déjà utilisé'); };
/** Ferme toutes les sessions du compte ouvertes avant maintenant (jetons de 72 h : clé Redis gardée 72 h, lue par le middleware). */
export const revokeSessions = async (id: number) => { try { await pub.set(`revoked:${id}`, String(Math.floor(Date.now() / 1000)), 'EX', 72 * 3600 + 60); } catch { /* Redis absent */ } };
/** Demande d'email (renvoi du lien, mot de passe oublié) : 3 par heure et par adresse, au-delà rien n'est envoyé (réponse identique). */
const mailBudget = async (email: string) => !rateOn() || (await hit(`mail:${email}`, 3600)).n <= 3;
/** Cookie des fichiers admin (12 h) posé pour un compte admin ; retiré sinon. */
export async function adminCookie(c: any, acc: { id: number; role: string }) {
  const secure = (c.req.header('x-forwarded-proto') ?? '').includes('https') || (process.env.PUBLIC_URL ?? '').startsWith('https');
  if (acc.role !== 'admin') { deleteCookie(c, ADM, { path: '/' }); return; }
  setCookie(c, ADM, await sign({ sub: acc.id, scope: 'admin-assets', exp: Math.floor(Date.now() / 1000) + 43200 }, env.jwt, 'HS256'), { httpOnly: true, sameSite: 'Strict', path: '/', maxAge: 43200, secure });
}
const Reg = z.object({ email: z.string().email('adresse email invalide').max(120), password: z.string().min(12, '12 caractères minimum').max(100), acceptTos: z.boolean().optional(),
  website: z.string().max(200).optional(), pow: z.object({ token: z.string().max(400), nonce: z.union([z.string().max(40), z.number()]) }).optional() });
const Log = z.object({ email: z.string().email('adresse email invalide'), password: z.string().min(1, 'mot de passe requis').max(200) });
def(authRoutes, 'get', '/auth/challenge', null, async () => issueChallenge());
def(authRoutes, 'post', '/auth/register', Reg, async (c, b) => {
  const email = b.email.trim().toLowerCase();
  if (b.website) fail(400, 'Inscription refusée');   // champ invisible pour un humain : rempli = robot
  if (botCheck()) { const bad = await verifyPow(b.pow?.token, b.pow?.nonce); if (bad) fail(400, bad); }
  const weak = passwordProblems(b.password, email); if (weak.length) fail(400, `Mot de passe trop faible : ${weak.join(' ; ')}`);
  // CGU acceptées à l'inscription (case du formulaire) : version en vigueur enregistrée (migration 40)
  const { rows } = await pool.query(`INSERT INTO accounts(email,password_hash,role,tos_version,tos_accepted_at,email_verified_at) VALUES ($1,$2,$3,
    CASE WHEN $4 THEN (SELECT version FROM legal_pages WHERE key='cgu') END, CASE WHEN $4 THEN now() END, CASE WHEN $5 THEN NULL ELSE now() END) ON CONFLICT (email) DO NOTHING RETURNING id,role`, [email, hash(b.password), 'player', !!b.acceptTos, verifyOn()]);
  if (!rows[0]) fail(409, 'Cet email est déjà utilisé');
  if (verifyOn()) { await mailLink({ id: rows[0].id, email }, 'verify'); return { verify: true, email }; }   // connexion après le lien
  await adminCookie(c, rows[0]);
  const token = await signToken(rows[0].id, rows[0].role); await recordLogin(c, rows[0].id);
  return { token, admin: rows[0].role === 'admin', role: rows[0].role };   // connexion automatique après inscription
});
def(authRoutes, 'post', '/auth/login', Log, async (c, b) => {
  const email = b.email.trim().toLowerCase(), key = `loginfail:${email}`;
  if (rateOn() && (await peek(key, 900)) >= 8) fail(429, 'Trop d\'échecs de connexion pour ce compte : réessayez dans 15 min');
  const { rows: [a] } = await pool.query('SELECT * FROM accounts WHERE email=$1', [email]);
  if (a && !a.password_hash) fail(401, 'Ce compte se connecte avec Google');   // compte créé par Google (migration 39)
  if (!check(b.password, a?.password_hash ?? DUMMY) || !a) { await hit(key, 900); fail(401, 'Email ou mot de passe incorrect'); }
  if (verifyOn() && !a.email_verified_at) fail(403, 'Email non vérifié : ouvrez le lien reçu par email à l’inscription (ou demandez-en un nouveau)');
  const role = a.role ?? (a.is_admin ? 'admin' : 'player');
  const token = await signToken(a.id, role); await recordLogin(c, a.id);
  await adminCookie(c, { id: a.id, role });
  return { token, admin: role === 'admin', role };
});
const Email = z.object({ email: z.string().email('adresse email invalide').max(120) }), Tok = z.string().min(20).max(100);
/** Lien de vérification ouvert : email vérifié, connexion directe. */
def(authRoutes, 'post', '/auth/verify', z.object({ token: Tok }), async (c, b) => {
  const k = await linkAccount(b.token, 'verify'); await useLink(b.token);
  const { rows: [a] } = await pool.query('UPDATE accounts SET email_verified_at=COALESCE(email_verified_at, now()) WHERE id=$1 RETURNING id, role', [k.account_id]);
  const token = await signToken(a.id, a.role); await recordLogin(c, a.id);
  await adminCookie(c, a); return { token, admin: a.role === 'admin', role: a.role, email: k.email };
});
/** Renvoi du lien de vérification. Réponse identique que le compte existe ou non (on ne révèle pas les inscrits). */
def(authRoutes, 'post', '/auth/verify/resend', Email, async (_c, b) => {
  const email = b.email.trim().toLowerCase();
  const { rows: [a] } = await pool.query('SELECT id, email FROM accounts WHERE email=$1 AND email_verified_at IS NULL', [email]);
  if (a && await mailBudget(email)) await mailLink(a, 'verify');
  return { ok: true };
});
/** Mot de passe oublié : lien de réinitialisation (compte Google compris : il pourra alors aussi se connecter par mot de passe). */
def(authRoutes, 'post', '/auth/forgot', Email, async (_c, b) => {
  const email = b.email.trim().toLowerCase(), { rows: [a] } = await pool.query('SELECT id, email FROM accounts WHERE email=$1', [email]);
  if (a && await mailBudget(email)) await mailLink(a, 'reset');
  return { ok: true };
});
/** Nouveau mot de passe par le lien : email vérifié du même coup (le lien prouve l'accès à la boîte), sessions ouvertes fermées. */
def(authRoutes, 'post', '/auth/reset', z.object({ token: Tok, password: z.string().min(12, '12 caractères minimum').max(100) }), async (_c, b) => {
  const k = await linkAccount(b.token, 'reset');
  const weak = passwordProblems(b.password, k.email); if (weak.length) fail(400, `Mot de passe trop faible : ${weak.join(' ; ')}`);
  await useLink(b.token);
  await pool.query('UPDATE accounts SET password_hash=$2, email_verified_at=COALESCE(email_verified_at, now()) WHERE id=$1', [k.account_id, hash(b.password)]);
  await revokeSessions(k.account_id);
  return { ok: true };
});
def(authRoutes, 'get', '/auth/me', null, async c => {
  const { rows: [a] } = await pool.query('SELECT id,email,role,password_hash IS NOT NULL has_password, google_sub IS NOT NULL google, tutorial_done_at IS NULL tutorial FROM accounts WHERE id=$1', [c.get('acc').sub]); if (!a) fail(401, 'Compte inconnu');
  await recordLogin(c, a.id);   // reprise de session : IP et navigateur du jour (admin › Comptes)
  await adminCookie(c, a);   // session restaurée : cookie des fichiers admin renouvelé (ou retiré si le compte n'est plus admin)
  return { id: a.id, email: a.email, role: a.role, admin: a.role === 'admin', hasPassword: a.has_password, google: a.google, tutorial: a.tutorial };
});
/** Tutoriel guidé terminé ou passé (migration 92) : ne se remontre plus pour ce compte, sur aucun appareil. */
def(authRoutes, 'post', '/auth/tutorial', null, async c => {
  await pool.query('UPDATE accounts SET tutorial_done_at=COALESCE(tutorial_done_at, now()) WHERE id=$1', [c.get('acc').sub]);
  return { ok: true };
});
/**
 * Changer son mot de passe (compte à mot de passe seulement ; un compte créé par Google n'en a pas) : mot de passe actuel exigé
 * (échecs comptés comme à la connexion : verrou de 15 min après 8), nouveau mot de passe fort et différent.
 */
def(authRoutes, 'post', '/auth/password', z.object({ current: z.string().min(1).max(200), next: z.string().min(12, '12 caractères minimum').max(100) }), async (c, b) => {
  const { rows: [a] } = await pool.query('SELECT id,email,password_hash FROM accounts WHERE id=$1', [c.get('acc').sub]); if (!a) fail(401, 'Compte inconnu');
  if (!a.password_hash) fail(400, 'Ce compte se connecte avec Google : son mot de passe se gère chez Google');
  const key = `loginfail:${a.email}`;
  if (rateOn() && (await peek(key, 900)) >= 8) fail(429, 'Trop d\'échecs : réessayez dans 15 min');
  if (!check(b.current, a.password_hash)) { await hit(key, 900); fail(403, 'Mot de passe actuel incorrect'); }
  if (b.next === b.current) fail(400, 'Le nouveau mot de passe doit être différent de l\'actuel');
  const weak = passwordProblems(b.next, a.email); if (weak.length) fail(400, `Mot de passe trop faible : ${weak.join(' ; ')}`);
  await pool.query('UPDATE accounts SET password_hash=$2 WHERE id=$1', [a.id, hash(b.next)]);
  return { ok: true };
});
def(authRoutes, 'post', '/auth/logout', null, async c => { deleteCookie(c, ADM, { path: '/' }); return { ok: true }; });
/** Contrôle Nginx (auth_request) avant de servir le code de l'interface admin : cookie valide ET compte admin en base. */
authRoutes.get('/auth/admin-asset', async c => {
  try { const p: any = await verify(getCookie(c, ADM) ?? '', env.jwt, 'HS256'); if (p.scope !== 'admin-assets') throw new Error('portée');
    const { rows: [a] } = await pool.query('SELECT role FROM accounts WHERE id=$1', [p.sub]); if (a?.role === 'admin') return c.body(null, 204);
  } catch { /* refus */ }
  return c.body(null, 403);
});
