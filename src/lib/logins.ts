import { isIP } from 'node:net'; import maxmind, { type CityResponse, type Reader } from 'maxmind';
import { pool } from './db.js'; import { clientIp } from './security.js';
/**
 * Connexions des comptes (migration 95) : IP, navigateur, appareil et localisation, pour l'admin (Joueurs › Comptes).
 *  - enregistrées à l'ouverture d'une session (connexion, inscription, lien d'activation) et à sa reprise (/auth/me),
 *    une ligne par compte + IP + navigateur ; une même session n'est recomptée qu'après 10 min ;
 *  - localisation : base locale DB-IP Lite (GEOIP_DB, téléchargée par infra/scripts/geoip.sh) ; aucune IP envoyée à un tiers ;
 *  - conservées 12 mois après leur dernier usage (purgeLogins, tick horaire).
 */
export async function recordLogin(c: any, accountId: number) {
  const ip = clientIp(c), ua = (c.req.header('user-agent') ?? '').slice(0, 300);
  try {
    await pool.query(`INSERT INTO account_logins(account_id, ip, user_agent) VALUES ($1,$2,$3)
      ON CONFLICT (account_id, ip, user_agent) DO UPDATE SET last_seen=now(), hits=account_logins.hits+1 WHERE account_logins.last_seen < now() - interval '10 minutes'`, [accountId, ip, ua]);
  } catch { /* journal de connexion : jamais bloquant */ }
}
export const purgeLogins = () => pool.query("DELETE FROM account_logins WHERE last_seen < now() - interval '12 months'");

/** Navigateur, système et type d'appareil d'après le user-agent (pur, testé). */
export function parseUA(ua: string) {
  const u = ua ?? '', has = (r: RegExp) => r.test(u);
  const browser = has(/Edg(e|A|iOS)?\//) ? 'Edge' : has(/OPR\/|Opera/) ? 'Opera' : has(/SamsungBrowser/) ? 'Samsung Internet' : has(/Firefox\/|FxiOS/) ? 'Firefox'
    : has(/Chrome\/|CriOS/) ? 'Chrome' : has(/Safari\//) && has(/Version\//) ? 'Safari' : u ? 'Autre' : 'Inconnu';
  const os = has(/iPhone|iPad|iPod/) ? 'iOS' : has(/Android/) ? 'Android' : has(/Windows/) ? 'Windows' : has(/Mac OS X|Macintosh/) ? 'macOS' : has(/CrOS/) ? 'ChromeOS' : has(/Linux/) ? 'Linux' : '—';
  const device = has(/iPad|Tablet/) || (has(/Android/) && !has(/Mobile/)) ? 'tablette' : has(/Mobi|iPhone|iPod|Android/) ? 'téléphone' : u ? 'ordinateur' : '—';
  return { browser, os, device };
}

/** IP locale ou privée (pas de localisation possible) ; « local » = requête reçue sans Nginx. */
const PRIVATE = /^(local$|10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd][0-9a-f]{2}:|fe80:)/i;
export const plainIp = (ip: string) => ip.replace(/^::ffff:/i, '');
export const isPrivateIp = (ip: string) => PRIVATE.test(plainIp(ip));
let reader: Promise<Reader<CityResponse> | null> | undefined;
const db = () => (reader ??= maxmind.open<CityResponse>(process.env.GEOIP_DB ?? '/geo/dbip-city-lite.mmdb', { watchForUpdates: true, watchForUpdatesNonPersistent: true }).catch(() => null));
/** Localisation d'une IP : { local } pour un réseau privé, { country, code, city } si la base la connaît, null sinon (ou base absente). */
export async function locate(ipIn: string) {
  const ip = plainIp(ipIn);
  if (isPrivateIp(ip)) return { local: true as const };
  if (!isIP(ip)) return null;
  const r = (await db())?.get(ip); if (!r) return null;
  const n = (x: any) => x?.names?.fr ?? x?.names?.en;
  return { country: n(r.country) ?? r.country?.iso_code ?? null, code: r.country?.iso_code ?? null, city: n(r.city) ?? null };
}
