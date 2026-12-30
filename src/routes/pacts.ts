import { def, router, z, P } from '../lib/route.js'; import { tx, ownChar, fail, log } from '../lib/db.js';
import { dropReserved } from '../game/raceAccess.js'; import { pactCfg, pactAmount, applyBuff, defaultMaxPacts, fmtWait, CARD_SQL } from '../game/faithPact.js'; import { checkPactRealm, doors, realmStatus, realmSql as realmSqlOf } from '../game/gates.js';
/**
 * Pactes (migration 44, réglages admin « Pacte ») : un Humain et un Ange / Démon. L'Ange / le Démon choisit pour chaque pacte
 * une composition (`pact_tiers`) : XP / or par heure pour lui ; à l'activation par l'Humain, `percent` % de chaque
 * caractéristique choisie en admin passe de l'Ange / Démon à l'Humain (arrondi au supérieur) pendant `duration_h`, puis
 * réactivation possible `cooldown_h` après la FIN du bonus (jamais cumulé sur un même pacte ; deux pactes distincts se cumulent).
 * L'Humain voit le nom, la durée et la recharge de sa composition. Nombre de pactes par rang.
 * Migration 45 : une composition s'attribue au plus `max_assign` fois par Ange / Démon (NULL = illimité, toutes ses demandes
 * et pactes comptés) ; la composition d'un pacte ne change qu'une fois toutes les 48 h (`tier_changed_at`).
 * Migration 48 : un demi-dieu (Humain dont le rang a `pact_patron`) propose aussi des pactes aux Humains de rang inférieur, avec
 * ses propres compositions (`pact_tiers.realm = 'demigod'`) ; il y tient le rôle de l'Ange / du Démon (`ethereal_id`). Les pactes
 * d'un camp sont suspendus selon l'état des portes (game/gates.ts).
 * Migration 9C : « propose des pactes » (`pact_patron`) se règle pour chaque rang de chaque race, avec l'onglet de compositions
 * dont il dispose (`pact_group_id` → `pact_groups`). Celui qui reçoit reste un Humain ; entre Humains, de rang inférieur.
 */
export const TIER_CHANGE_H = 48;
export const pacts = router();
type Role = 'human_id' | 'ethereal_id';
/** Rôle par défaut : Humain côté Humain ; Ange / Démon côté Ange / Démon. Un demi-dieu tient les deux selon le pacte. */
const roleOf = (ch: any): Role => (ch.race === 'human' ? 'human_id' : 'ethereal_id');
async function specOf(db: any, ch: any) { return (await db.query('SELECT name, current_rank, max_pacts, pact_patron FROM specializations WHERE id=$1', [ch.specialization_id])).rows[0]; }
/** Pactes simultanés : réglage du rang, sinon règle par défaut (demi-dieu qui propose : comme un Ange / Démon de son palier). */
/** Maximum de pactes du personnage (rôle selon sa race) : utilisé par game/caps.ts. */
export const maxPactsFor = (db: any, ch: any) => maxPactsOf(db, ch);
async function maxPactsOf(db: any, ch: any, role: Role = roleOf(ch)) {
  const s = await specOf(db, ch);
  return (s.max_pacts ?? defaultMaxPacts(ch.race, s.current_rank, role === 'ethereal_id' && (ch.race === 'human' || s.pact_patron))) + (Number(ch.pact_cap) || 0);   // + bonus de sorts
}
/** Compositions de l'onglet attribué au rang de celui qui propose (aucune si son rang ne propose pas), hors pacte `except`, dans l'ordre. */
async function freeTiers(db: any, etherealId: number, except = 0) {
  return (await db.query(`SELECT t.*, (SELECT count(*)::int FROM pacts p WHERE p.ethereal_id=$1 AND p.tier_id=t.id AND p.id<>$2) used FROM pact_tiers t
    WHERE t.group_id = (SELECT s.pact_group_id FROM characters c JOIN specializations s ON s.id=c.specialization_id WHERE c.id=$1 AND s.pact_patron) ORDER BY t.sort, t.id`, [etherealId, except])).rows
    .map((t: any) => ({ ...t, full: t.max_assign != null && t.used >= t.max_assign }));
}
const activeCount = async (db: any, ch: any, role: Role = roleOf(ch)) => (await db.query(`SELECT count(*)::int n FROM pacts WHERE active AND ${role}=$1`, [ch.id])).rows[0].n;
async function checkLimits(db: any, ...who: [any, Role][]) {
  for (const [ch, role] of who) { const max = await maxPactsOf(db, ch, role); if (await activeCount(db, ch, role) >= max) fail(409, `${ch.pseudo} a atteint son nombre maximal de pactes (${max})`); }
}
/** Parties d'un pacte : un Humain et celui qui le propose (rang `pact_patron`, toutes races ; Humain : de palier supérieur). */
async function parties(db: any, a: any, b: any) {
  const ah = a.race === 'human', bh = b.race === 'human';
  if (ah !== bh) { const [human, ethereal] = ah ? [a, b] : [b, a], s = await specOf(db, ethereal); if (s.pact_patron) return { human, ethereal }; fail(400, `${ethereal.pseudo} ne peut pas proposer de pacte à son rang (${s.name})`); }
  else if (ah && bh) {
    const [sa, sb] = [await specOf(db, a), await specOf(db, b)];
    if (sa.pact_patron && sa.current_rank > sb.current_rank) return { human: b, ethereal: a };
    if (sb.pact_patron && sb.current_rank > sa.current_rank) return { human: a, ethereal: b };
    fail(400, 'Entre Humains, seul un rang autorisé (demi-dieu) propose un pacte, à un Humain de rang inférieur');
  }
  return fail(400, 'Un pacte lie un Humain à un être qui propose des pactes');
}
/** Demande de pacte : l'Humain nomme un Ange/Démon, ou inversement. L'autre partie doit accepter ; plusieurs demandes possibles. */
def(pacts, 'post', '/pacts/request', z.object({ characterId: z.number(), targetPseudo: z.string().min(1).max(40) }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); const { rows: [t] } = await db.query('SELECT * FROM characters WHERE pseudo=$1', [b.targetPseudo]); if (!t) fail(404, 'Personnage introuvable');
  const { human, ethereal } = await parties(db, me, t);
  if ((await db.query('SELECT 1 FROM pacts WHERE human_id=$1 AND ethereal_id=$2', [human.id, ethereal.id])).rowCount) fail(409, 'Une demande ou un pacte existe déjà entre vous');
  const tier = (await freeTiers(db, ethereal.id)).find((t: any) => !t.full)?.id ?? null;   // la plus basse encore attribuable
  const { rows: [r] } = await db.query("INSERT INTO pacts(human_id,ethereal_id,requested_by,active,status,tier_id) VALUES ($1,$2,$3,false,'pending',$4) RETURNING id", [human.id, ethereal.id, me.id, tier]);
  await log(db, me.id, `Demande de pacte envoyée à ${t.pseudo}`); await log(db, t.id, `Demande de pacte reçue de ${me.pseudo}`); return r;
}));
/** Pactes et demandes, avec la fiche publique de l'autre partie ; l'Ange/Démon reçoit le détail des compositions. */
def(pacts, 'get', '/pacts/{characterId}', null, c => tx(async db => {
  const me = await ownChar(db, c, P(c, 'characterId')), patron = !!(await specOf(db, me)).pact_patron;
  const { rows } = await db.query(`SELECT p.id, p.active, p.requested_by, p.tier_id, t.name tier_name, t.duration_h::float, t.cooldown_h::float,
      GREATEST(0, EXTRACT(EPOCH FROM p.tier_changed_at + make_interval(hours => ${TIER_CHANGE_H}) - now()))::int tier_change_in_s,
      GREATEST(0, EXTRACT(EPOCH FROM p.ready_at - now()))::int ready_in_s,
      (SELECT GREATEST(0, EXTRACT(EPOCH FROM max(b.expires_at) - now()))::int FROM temp_buffs b WHERE b.source='pact:'||p.id AND b.character_id=p.human_id) bonus_left_s,
      (p.ethereal_id=$1) i_propose, ${realmSqlOf('e.race')} realm,
      k.id partner_id, k.pseudo, k.race, k.race_name, k.rank_name, k.current_rank, k.guild
    FROM pacts p LEFT JOIN pact_tiers t ON t.id=p.tier_id JOIN characters e ON e.id=p.ethereal_id JOIN (${CARD_SQL}) k ON k.id = CASE WHEN p.human_id=$1 THEN p.ethereal_id ELSE p.human_id END
    WHERE p.ethereal_id=$1 OR p.human_id=$1 ORDER BY p.id`, [me.id]);
  const tiers = patron ? await freeTiers(db, me.id) : [], st = realmStatus(await doors(db));
  for (const r of rows as any[]) { r.suspended = st[r.realm as 'demon']?.pactsOn === false ? st[r.realm as 'demon'].reason : null; }
  const role: Role = patron ? 'ethereal_id' : roleOf(me);
  return { active: rows.filter((r: any) => r.active), incoming: rows.filter((r: any) => !r.active && r.requested_by !== me.id), outgoing: rows.filter((r: any) => !r.active && r.requested_by === me.id),
    patron, tiers, stats: (await pactCfg()).stats, limit: { max: await maxPactsOf(db, me, role), used: await activeCount(db, me, role) } };
}));
def(pacts, 'post', '/pacts/{id}/answer', z.object({ characterId: z.number(), accept: z.boolean() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); const { rows: [p] } = await db.query('SELECT * FROM pacts WHERE id=$1 AND NOT active AND (human_id=$2 OR ethereal_id=$2) FOR UPDATE', [P(c, 'id'), me.id]); if (!p) fail(404, 'Demande introuvable');
  if (p.requested_by === me.id) fail(403, 'Seule l’autre partie peut répondre à votre demande');
  if (!b.accept) { await db.query('DELETE FROM pacts WHERE id=$1', [p.id]); return { ok: true, accepted: false }; }
  const human = (await db.query('SELECT * FROM characters WHERE id=$1', [p.human_id])).rows[0], eth = (await db.query('SELECT * FROM characters WHERE id=$1', [p.ethereal_id])).rows[0];
  if (!(await specOf(db, eth)).pact_patron) fail(409, `${eth.pseudo} ne propose plus de pacte à son rang`);
  await checkLimits(db, [human, 'human_id'], [eth, 'ethereal_id']); await db.query("UPDATE pacts SET active=true,status='active' WHERE id=$1", [p.id]);
  await log(db, human.id, `Pacte conclu avec ${eth.pseudo}`); await log(db, eth.id, `Pacte conclu avec ${human.pseudo}`); return { ok: true, accepted: true };
}));
/** Composition du pacte : choisie par l'Ange / le Démon, pacte par pacte (un bonus en cours n'est pas modifié). */
def(pacts, 'post', '/pacts/{id}/tier', z.object({ characterId: z.number(), tierId: z.number().int() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId);
  const { rows: [p] } = await db.query(`SELECT *, GREATEST(0, EXTRACT(EPOCH FROM tier_changed_at + make_interval(hours => ${TIER_CHANGE_H}) - now()))::int wait_s
    FROM pacts WHERE id=$1 AND ethereal_id=$2 FOR UPDATE`, [P(c, 'id'), me.id]);
  if (!p) fail(404, 'Pacte introuvable (seul l\'Ange ou le Démon choisit la composition)');
  const t = (await freeTiers(db, me.id, p.id)).find((x: any) => x.id === b.tierId); if (!t) fail(404, 'Composition inconnue');
  if (p.tier_id === b.tierId) return { ok: true };
  if (p.wait_s > 0) fail(409, `Composition changée récemment : prochain changement dans ${fmtWait(p.wait_s)}`);
  if (t.full) fail(409, `Composition « ${t.name} » déjà attribuée ${t.max_assign} fois (maximum)`);
  await db.query('UPDATE pacts SET tier_id=$2, tier_changed_at=now() WHERE id=$1', [p.id, b.tierId]); return { ok: true };
}));
/** Annuler une demande envoyée ou résilier un pacte actif (chaque partie peut le faire). */
def(pacts, 'delete', '/pacts/{id}/{characterId}', null, c => tx(async db => {
  const me = await ownChar(db, c, P(c, 'characterId')); const r = await db.query('DELETE FROM pacts WHERE id=$1 AND (ethereal_id=$2 OR human_id=$2) RETURNING human_id', [P(c, 'id'), me.id]); if (!r.rowCount) fail(404, 'Pacte introuvable');
  await dropReserved(db, r.rows[0].human_id);   // ce qui était réservé à la race du pacte ne s'utilise plus (migration 9G)
  return { ok: true };
}));
/** Activation par l'Humain : transfert de `percent` % des caractéristiques choisies, impossible si les PV de l'Ange/Démon n'y suffisent pas. */
def(pacts, 'post', '/pacts/{id}/activate', z.object({ characterId: z.number() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); const id = P(c, 'id');
  const { rows: [p] } = await db.query(`SELECT p.*, t.name tier_name, t.percent, t.duration_h, t.cooldown_h, GREATEST(0, EXTRACT(EPOCH FROM p.ready_at - now()))::int wait_s
    FROM pacts p LEFT JOIN pact_tiers t ON t.id=p.tier_id WHERE p.id=$1 AND p.human_id=$2 AND p.active FOR UPDATE OF p`, [id, me.id]); if (!p) fail(404, 'Pacte introuvable');
  if (!p.tier_id) fail(409, 'Aucune composition choisie par l\'Ange ou le Démon');
  if ((await db.query("SELECT 1 FROM temp_buffs WHERE character_id=$1 AND source=$2 AND expires_at>now()", [me.id, `pact:${id}`])).rowCount) fail(409, 'Bonus déjà actif');
  if (p.wait_s > 0) fail(409, `Pacte en recharge : encore ${fmtWait(p.wait_s)}`);
  const { rows: [e] } = await db.query('SELECT * FROM characters WHERE id=$1 FOR UPDATE', [p.ethereal_id]);
  await checkPactRealm(db, e.race);   // portes détruites : pactes de ce camp suspendus (migration 48)
  const moves = (await pactCfg()).stats.map(stat => ({ stat, n: pactAmount(Number(e[stat]) || 0, p.percent) })).filter(m => m.n > 0);
  const hp = moves.find(m => m.stat === 'hp_max');
  if (hp && e.hp_current - hp.n < 1) fail(409, `${e.pseudo} n'a pas assez de points de vie pour le transfert (${hp.n} requis)`);
  const hours = Number(p.duration_h);
  for (const m of moves) { await applyBuff(db, me.id, m.stat, m.n, `pact:${id}`, hours); await applyBuff(db, e.id, m.stat, -m.n, `pact:${id}`, hours); }
  await db.query('UPDATE pacts SET ready_at=now()+make_interval(secs => ($2::numeric + $3::numeric) * 3600) WHERE id=$1', [id, hours, p.cooldown_h]);
  await log(db, me.id, `Pacte ${p.tier_name} activé`); await log(db, e.id, `${me.pseudo} a activé votre pacte (${p.tier_name})`);
  return { ok: true, hours, transfer: Object.fromEntries(moves.map(m => [m.stat, m.n])) };
}));
