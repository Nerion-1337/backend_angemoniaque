import { pool } from './db.js'; import { deliver } from './mail.js';
/**
 * Emails programmés (admin › Emails, migration 9B) : lignes `emails` en attente, envoyées à l'heure dite (vérification toutes les
 * 30 s ; serveur arrêté à ce moment-là : envoi au redémarrage). Jamais deux fois : la ligne est réservée (« sending ») avant l'envoi,
 * et un envoi interrompu (arrêt du serveur en plein envoi) est noté en échec au bout de 10 min au lieu d'être retenté.
 */
export async function sendDue(): Promise<number> {
  await pool.query("UPDATE emails SET status='failed', error='Envoi interrompu par un redémarrage : vérifiez avant de renvoyer' WHERE status='sending' AND claimed_at < now() - interval '10 minutes'");
  let n = 0;
  for (;;) {
    const { rows: [e] } = await pool.query(`UPDATE emails SET status='sending', claimed_at=now() WHERE id=(SELECT id FROM emails WHERE status='scheduled' AND deleted_at IS NULL AND scheduled_at <= now()
      ORDER BY scheduled_at, id LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *`);
    if (!e) return n;
    try {
      const pid = await deliver({ from: e.from_addr, to: e.to_addrs, cc: e.cc_addrs, bcc: e.bcc_addrs, subject: e.subject, html: e.html, text: e.body ?? '', inReplyTo: e.in_reply_to, kind: 'manual' }, `augurion-email-${e.id}`);
      await pool.query("UPDATE emails SET status='sent', provider_id=$2, created_at=now() WHERE id=$1", [e.id, pid]);
    } catch (err: any) { await pool.query("UPDATE emails SET status='failed', error=$2, created_at=now() WHERE id=$1", [e.id, String(err.message ?? err).slice(0, 500)]); }
    n++;
  }
}
export function startOutgoing(everyMs = 30_000) {
  let busy = false;
  const run = async () => { if (busy) return; busy = true; try { await sendDue(); } catch (e: any) { console.error('[email] envois programmés :', e.message); } finally { busy = false; } };
  run(); setInterval(run, everyMs).unref();
}
