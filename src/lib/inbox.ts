import { pool } from './db.js'; import { resend, resendKey } from './resend.js'; import { bareAddr, mailDomain } from './mail.js';
/**
 * Emails reçus (admin › Emails, migration 9A) : relève de la boîte de réception Resend, toutes les 2 min et à la demande.
 *  - seuls les messages adressés au domaine du jeu sont gardés (la clé Resend peut servir à d'autres domaines) ;
 *  - un message déjà connu (même supprimé) n'est jamais repris ; pièces jointes : nom, type et taille seulement.
 */
const PAGE = 100, MAX_PAGES = 10;
const arr = (v: unknown): string[] => (Array.isArray(v) ? v : v ? [v] : []).map(String);
/** Message destiné au domaine du jeu ? (destinataires affichés, copies et adresses réelles de livraison) */
export const forDomain = (m: any, domain: string) => !!domain && [...arr(m.to), ...arr(m.cc), ...arr(m.bcc), ...arr(m.received_for)].some(a => bareAddr(a).endsWith(`@${domain}`));
let running: Promise<number> | null = null;
async function pull(): Promise<number> {
  const domain = mailDomain(); let added = 0, after = '';
  for (let p = 0; p < MAX_PAGES; p++) {
    const r = await resend('GET', `/emails/receiving?limit=${PAGE}${after ? `&after=${encodeURIComponent(after)}` : ''}`), rows: any[] = r.data ?? [];
    const mine = rows.filter(m => forDomain(m, domain));
    const known = new Set((await pool.query('SELECT provider_id FROM emails WHERE provider_id = ANY($1)', [mine.map(m => m.id)])).rows.map((x: any) => x.provider_id));
    const fresh = mine.filter(m => !known.has(m.id));
    for (const m of fresh) {
      const d = await resend('GET', `/emails/receiving/${encodeURIComponent(m.id)}`);
      const files = (d.attachments ?? []).map((a: any) => ({ name: String(a.filename ?? 'sans nom').slice(0, 200), type: String(a.content_type ?? '').slice(0, 100), size: Number(a.size) || null }));
      const { rowCount } = await pool.query(`INSERT INTO emails(direction, kind, provider_id, message_id, from_addr, to_addrs, cc_addrs, reply_to, subject, html, body, attachments, status, created_at)
        VALUES ('in','manual',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'received',$11) ON CONFLICT (provider_id) DO NOTHING`, [d.id, d.message_id ?? null, d.from, arr(d.to), arr(d.cc), arr(d.reply_to)[0] ?? null,
        d.subject ?? '', d.html ?? null, d.text ?? null, JSON.stringify(files), d.created_at ?? new Date()]);
      added += rowCount ?? 0;
      await new Promise(ok => setTimeout(ok, 120));   // limite de débit de l'API
    }
    if (!r.has_more || !rows.length || (mine.length && !fresh.length)) break;   // page entièrement connue : le reste l'est aussi
    after = rows[rows.length - 1].id;
  }
  return added;
}
/** Relève la boîte (une seule relève à la fois) ; nombre de nouveaux messages. */
export const syncInbox = () => (running ??= pull().finally(() => { running = null; }));
export function startInbox() {
  if (!resendKey()) return;
  const run = () => syncInbox().catch(e => console.error('[email] relève impossible :', e.message));
  run(); setInterval(run, 120_000).unref();
}
/** Journal des emails automatiques : 12 mois (tick horaire) ; les messages reçus ou écrits restent jusqu'à leur suppression. */
export const purgeEmails = () => pool.query("DELETE FROM emails WHERE kind='system' AND created_at < now() - interval '12 months'");
