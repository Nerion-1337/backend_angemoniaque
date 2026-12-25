import { def, router, z, P } from '../../lib/route.js'; import { pool, tx, fail } from '../../lib/db.js';
import { audit } from '../../lib/audit.js'; import { mailLink, revokeSessions } from '../auth.js'; import { parseUA, locate, isPrivateIp } from '../../lib/logins.js'; import { freeCell } from '../../game/spawn.js'; import { applySpec } from '../../game/divine.js'; import { RESCATALOG, SCROLL } from './core.js';
/** Endpoints hérités de l'admin historique — complétés en phase 4 (modération, rôles mod). */
export const playerRoutes = router();
const STATS = ['hp_max', 'energy_max', 'divine_energy_max', 'recovery', 'see', 'strength', 'agility', 'armor', 'magic_armor', 'range', 'xp', 'gold'];
def(playerRoutes, 'post', '/admin/players/{id}/block', z.object({ blocked: z.boolean() }), async (c, b) => {
  await pool.query('UPDATE characters SET blocked=$2 WHERE id=$1', [P(c, 'id'), b.blocked]);
  await audit(c, 'player.block', 'player', P(c, 'id'), null, b);
  return { ok: true };
});
def(playerRoutes, 'post', '/admin/players/{id}/teleport', z.object({ map: z.number(), x: z.number(), y: z.number() }), (c, b) => tx(async db => {
  const cell = await freeCell(db, b.map, b.x, b.y, 2);
  await db.query('UPDATE positions SET map_id=$2,coord_x=$3,coord_y=$4 WHERE character_id=$1', [P(c, 'id'), b.map, cell.x, cell.y]);
  await (await import('../../game/structZone.js')).zoneEntry(db, 'character', P(c, 'id'));
  await audit(c, 'player.teleport', 'player', P(c, 'id'), null, b);
  return cell;
}));
def(playerRoutes, 'post', '/admin/players/{id}/stat', z.object({ stat: z.string(), delta: z.number().int() }), async (c, b) => {
  if (!STATS.includes(b.stat)) fail(400, 'Statistique inconnue');
  await pool.query(`UPDATE characters SET ${b.stat}=GREATEST(0,${b.stat}+$2) WHERE id=$1`, [P(c, 'id'), b.delta]);
  await audit(c, 'player.stat', 'player', P(c, 'id'), null, b);
  return { ok: true };
});
const GRANT: Record<string, string> = {
  item: 'INSERT INTO character_items(character_id,item_id) VALUES ($1,$2)',
  spell: 'INSERT INTO character_spells(character_id,spell_id) VALUES ($1,$2)'
};
def(playerRoutes, 'post', '/admin/players/{id}/grant', z.object({ kind: z.enum(['item', 'spell', 'divine']), refId: z.number() }), async (c, b) => {
  const charId = P(c, 'id');
  if (b.kind === 'divine') {
    // Objet divin : transfert du détenteur (UPDATE, jamais d'insertion => aucune duplication), dans la limite des caps.
    const r = await pool.query('UPDATE divine_items SET holder_character_id=$2 WHERE id=$1', [b.refId, charId]);
    if (!r.rowCount) fail(404, 'Objet divin inconnu');
  } else await pool.query(GRANT[b.kind], [charId, b.refId]);
  await audit(c, 'player.grant', 'player', charId, null, b);
  return { ok: true };
});

// ---- Section admin « Joueurs » : liste paginée par race + fiche complète éditable ----
/** Caractéristiques éditables en valeur absolue (fiche joueur). */
export const EDITABLE = ['hp_current', 'hp_max', 'energy_current', 'energy_max', 'divine_energy_current', 'divine_energy_max', 'recovery', 'see', 'strength', 'agility', 'armor', 'magic_armor', 'range', 'xp', 'gold', 'chest_gold', 'chest_size', 'summon_cap'] as const;
const LIST_SQL = `FROM characters c JOIN accounts a ON a.id=c.account_id LEFT JOIN positions p ON p.character_id=c.id LEFT JOIN specializations s ON s.id=c.specialization_id`;
def(playerRoutes, 'get', '/admin/players', null, async c => {
  const q = c.req.query(), per = Math.min(Math.max(Number(q.per ?? 20) || 20, 1), 100), page = Math.max(Number(q.page ?? 1) || 1, 1);
  const w: string[] = [], v: any[] = [];
  if (q.race) w.push(`c.race=$${v.push(q.race)}`);
  if (q.account) w.push(`c.account_id=$${v.push(Number(q.account) || 0)}`);   // personnages d'un compte (onglet Comptes)
  if (q.q) w.push(`(c.pseudo ILIKE $${v.push(`%${q.q}%`)} OR a.email ILIKE $${v.length})`);
  const where = w.length ? 'WHERE ' + w.join(' AND ') : '';
  const { rows: [t] } = await pool.query(`SELECT count(*)::int n ${LIST_SQL} ${where}`, v);
  const { rows } = await pool.query(
    `SELECT c.id,c.pseudo,c.race,c.xp,c.gold,c.blocked,a.email,p.map_id,p.coord_x x,p.coord_y y,s.name rank_name,s.current_rank
     ${LIST_SQL} ${where} ORDER BY c.race, c.pseudo LIMIT ${per} OFFSET ${(page - 1) * per}`, v);
  const races = (await pool.query('SELECT race,count(*)::int n FROM characters GROUP BY race ORDER BY race')).rows;
  return { total: t.n, page, per, pages: Math.max(1, Math.ceil(t.n / per)), races, rows };
});
/** Compte qui partage au moins une IP publique avec un autre compte (connexions, migration 95 ; IP privées et « local » exclues). */
const SHARED = `EXISTS (SELECT 1 FROM account_logins l1 JOIN account_logins l2 ON l2.ip=l1.ip AND l2.account_id<>l1.account_id
  WHERE l1.account_id=a.id AND l1.ip<>'local' AND l1.ip !~ '^(::ffff:)?(10[.]|127[.]|192[.]168[.]|172[.](1[6-9]|2[0-9]|3[01])[.]|::1$|f[cd]|fe80:)')`;
/** Comptes, même sans personnage : email, rôle, mode de connexion, personnages (nombre, races) ; recherche par email ou pseudo. */
def(playerRoutes, 'get', '/admin/accounts', null, async c => {
  const q = c.req.query(), per = Math.min(Math.max(Number(q.per ?? 20) || 20, 1), 100), page = Math.max(Number(q.page ?? 1) || 1, 1);
  const v: any[] = [], conds: string[] = [];
  if (q.q) conds.push(`(a.email ILIKE $${v.push(`%${q.q}%`)} OR EXISTS (SELECT 1 FROM characters x WHERE x.account_id=a.id AND x.pseudo ILIKE $${v.length}))`);
  if (q.shared === '1') conds.push(SHARED);
  const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const { rows: [t] } = await pool.query(`SELECT count(*)::int n FROM accounts a ${where}`, v);
  const { rows } = await pool.query(`SELECT a.id, a.email, a.role, a.password_hash IS NOT NULL has_password, a.google_sub IS NOT NULL google,
      (SELECT count(*)::int FROM characters ch WHERE ch.account_id=a.id) chars,
      COALESCE((SELECT jsonb_agg(DISTINCT ch.race) FROM characters ch WHERE ch.account_id=a.id), '[]') races,
      a.email_verified_at verified_at, a.blocked_at, a.tutorial_done_at, ${SHARED} shared_ip,
      (SELECT jsonb_build_object('sent', t.created_at, 'expires', t.expires_at) FROM account_tokens t
        WHERE t.account_id=a.id AND t.kind='verify' AND t.used_at IS NULL ORDER BY t.created_at DESC LIMIT 1) verify_link
    FROM accounts a ${where} ORDER BY a.id DESC LIMIT ${per} OFFSET ${(page - 1) * per}`, v);
  return { total: t.n, page, per, pages: Math.max(1, Math.ceil(t.n / per)), rows };
});
const account = async (id: number) => { const { rows: [a] } = await pool.query('SELECT id, email, role, email_verified_at FROM accounts WHERE id=$1', [id]); if (!a) fail(404, 'Compte inconnu'); return a; };
/** Bloquer / débloquer un compte (migration 93) : bloqué, il n'obtient plus de session et ses sessions ouvertes sont fermées.
 *  Ni son propre compte ni un administrateur (retirer d'abord le rôle). */
def(playerRoutes, 'post', '/admin/accounts/{id}/block', z.object({ blocked: z.boolean() }), async (c, b) => {
  const a = await account(P(c, 'id'));
  if (b.blocked && a.id === c.get('acc').sub) fail(400, 'Vous ne pouvez pas bloquer votre propre compte');
  if (b.blocked && a.role === 'admin') fail(400, 'Un administrateur ne peut pas être bloqué : retirez d’abord son rôle');
  await pool.query('UPDATE accounts SET blocked_at=CASE WHEN $2 THEN COALESCE(blocked_at, now()) END WHERE id=$1', [a.id, b.blocked]);
  if (b.blocked) await revokeSessions(a.id);
  await audit(c, b.blocked ? 'account.block' : 'account.unblock', 'account', a.id, null, b);
  return { ok: true };
});
/** Envoyer au joueur un lien par email : choisir un nouveau mot de passe (reset) ou activer son compte (verify, compte non vérifié). */
def(playerRoutes, 'post', '/admin/accounts/{id}/mail', z.object({ kind: z.enum(['reset', 'verify']) }), async (c, b) => {
  const a = await account(P(c, 'id'));
  if (b.kind === 'verify' && a.email_verified_at) fail(400, 'Email déjà vérifié');
  await mailLink(a, b.kind); await audit(c, `account.mail.${b.kind}`, 'account', a.id, null, b);
  return { ok: true };
});
/** Valider l'email du joueur sans qu'il ouvre le lien : ses liens d'activation en attente sont annulés. */
def(playerRoutes, 'post', '/admin/accounts/{id}/verify', null, async c => {
  const a = await account(P(c, 'id'));
  await pool.query('UPDATE accounts SET email_verified_at=COALESCE(email_verified_at, now()) WHERE id=$1', [a.id]);
  await pool.query("DELETE FROM account_tokens WHERE account_id=$1 AND kind='verify' AND used_at IS NULL", [a.id]);
  await audit(c, 'account.verify', 'account', a.id, null, {});
  return { ok: true };
});
/** Connexions d'un compte : IP, localisation, appareil, navigateur, première / dernière fois, autres comptes vus sur la même IP. */
def(playerRoutes, 'get', '/admin/accounts/{id}/logins', null, async c => {
  const a = await account(P(c, 'id'));
  const { rows } = await pool.query('SELECT ip, user_agent, first_seen, last_seen, hits FROM account_logins WHERE account_id=$1 ORDER BY last_seen DESC LIMIT 100', [a.id]);
  const ips = [...new Set(rows.map((r: any) => r.ip as string))].filter(ip => !isPrivateIp(ip));
  const others: any[] = ips.length ? (await pool.query(`SELECT l.ip, json_agg(DISTINCT jsonb_build_object('id', o.id, 'email', o.email, 'blocked', o.blocked_at IS NOT NULL)) accounts
    FROM account_logins l JOIN accounts o ON o.id=l.account_id WHERE l.ip = ANY($1) AND l.account_id<>$2 GROUP BY l.ip`, [ips, a.id])).rows : [];
  const by = new Map(others.map(o => [o.ip, o.accounts]));
  return { rows: await Promise.all(rows.map(async (r: any) => ({ ...r, ...parseUA(r.user_agent), geo: await locate(r.ip), others: by.get(r.ip) ?? [] }))) };
});
/** Relancer le tutoriel : il se rouvrira à la prochaine entrée en jeu du joueur (migration 92). */
def(playerRoutes, 'post', '/admin/accounts/{id}/tutorial', null, async c => {
  const a = await account(P(c, 'id'));
  await pool.query('UPDATE accounts SET tutorial_done_at=NULL WHERE id=$1', [a.id]);
  await audit(c, 'account.tutorial.reset', 'account', a.id, null, {});
  return { ok: true };
});
def(playerRoutes, 'get', '/admin/players/{id}', null, async c => {
  const id = P(c, 'id');
  const { rows: [ch] } = await pool.query(
    `SELECT c.*, a.email, p.map_id, p.coord_x x, p.coord_y y, s.name rank_name, s.current_rank ${LIST_SQL} WHERE c.id=$1`, [id]);
  if (!ch) fail(404, 'Joueur inconnu');
  const q = (sql: string) => pool.query(sql, [id]).then((r: any) => r.rows);
  return {
    character: ch,
    ranks: (await pool.query('SELECT id,name,current_rank FROM specializations WHERE race=$1 ORDER BY current_rank', [ch.race])).rows,
    items: await q(`SELECT ci.item_id, i.name, i.slot, COALESCE(i.rarity,'commun') rarity, ci.qty, ci.equipped_slot, ${SCROLL} scroll,
      CASE WHEN ci.in_chest THEN 'chest' WHEN ci.equipped_slot IS NOT NULL THEN 'equipped' ELSE 'bag' END place
      FROM character_items ci JOIN items i ON i.id=ci.item_id WHERE ci.character_id=$1 ORDER BY place, i.name`),
    spells: await q('SELECT cs.spell_id, sp.name, sp.kind, sp.rarity FROM character_spells cs JOIN spells sp ON sp.id=cs.spell_id WHERE cs.character_id=$1 ORDER BY sp.name'),
    summons: await summonsOf(id),
    buildings: await q('SELECT b.id, b.name, b.kind, b.structure, p.map_id, p.coord_x x, p.coord_y y FROM buildings b LEFT JOIN positions p ON p.building_id=b.id WHERE b.owner_id=$1 ORDER BY b.id'),
    divine: await q('SELECT di.id, di.kind, i.name FROM divine_items di LEFT JOIN items i ON i.id=di.item_id WHERE di.holder_character_id=$1 ORDER BY di.kind, di.id'),
  };
});
/** Ressources du sac ou du coffre (remplacent tout le contenu) : ids du catalogue, quantités entières ≥ 0 ; 0 = retirée. */
const Res = z.record(z.number().int().min(0).max(1e9)).refine(r => Object.keys(r).every(k => RESCATALOG.some(x => x.id === k)), 'Ressource inconnue')
  .transform(r => Object.fromEntries(Object.entries(r).filter(([, q]) => q > 0)));
const Edit = z.object(Object.fromEntries(EDITABLE.map(k => [k, z.number().int().min(0).optional()]))).extend({ specialization_id: z.number().int().optional(), map_worlds: z.array(z.number().int().min(1)).max(20).optional(),
  resources: Res.optional(), chest_resources: Res.optional() });
def(playerRoutes, 'put', '/admin/players/{id}', Edit, async (c, b) => {
  const id = P(c, 'id');
  const { rows: [before] } = await pool.query('SELECT * FROM characters WHERE id=$1', [id]);
  if (!before) fail(404, 'Joueur inconnu');
  if (b.specialization_id !== undefined && !(await pool.query('SELECT 1 FROM specializations WHERE id=$1 AND race=$2', [b.specialization_id, before.race])).rowCount) fail(400, 'Rang inconnu pour cette race');
  if (b.map_worlds) b.map_worlds = [...new Set<number>(b.map_worlds as number[])].sort((x, y) => x - y);   // cartes des ressources par monde (migration 38)
  const cols = [...EDITABLE, 'map_worlds', 'resources', 'chest_resources'].filter(k => (b as any)[k] !== undefined), spec = b.specialization_id;
  if (!cols.length && spec === undefined) fail(400, 'Aucun champ à modifier');
  // changement de rang = même règle qu'un passage de rang (base du palier ajoutée ou retirée) ; les valeurs saisies dans la même modification priment
  const row = await tx(async db => {
    if (spec !== undefined && spec !== before.specialization_id) await applySpec(db, id, spec, cols);
    const q = cols.length ? `UPDATE characters SET ${cols.map((k, i) => `${k}=$${i + 2}`).join(',')} WHERE id=$1 RETURNING *` : 'SELECT * FROM characters WHERE id=$1';
    return (await db.query(q, [id, ...cols.map(k => k.endsWith('resources') ? JSON.stringify((b as any)[k]) : (b as any)[k])])).rows[0];
  });
  await audit(c, 'player.update', 'player', id, Object.fromEntries([...cols, 'specialization_id'].map(k => [k, before[k]])), b);
  return row;
});
/** Invocations d'un joueur (migration 56) : caractéristiques, réserve, sorts (du type + individuels), équipement du type. */
async function summonsOf(owner: number) {
  const { rows } = await pool.query(`SELECT s.*, t.name type_name, (s.recalled_at IS NOT NULL) reserve, p.map_id, p.coord_x x, p.coord_y y,
      COALESCE((SELECT jsonb_agg(jsonb_build_object('spell_id', sp.id, 'name', sp.name, 'mode', ss.mode, 'own', true) ORDER BY sp.name) FROM summon_spells ss JOIN spells sp ON sp.id=ss.spell_id WHERE ss.summon_id=s.id), '[]')
      || COALESCE((SELECT jsonb_agg(jsonb_build_object('spell_id', sp.id, 'name', sp.name, 'mode', ms.mode, 'own', false) ORDER BY sp.name) FROM monster_spells ms JOIN spells sp ON sp.id=ms.spell_id WHERE ms.monster_id=s.monster_id), '[]') spells,
      COALESCE((SELECT jsonb_agg(jsonb_build_object('slot', me.slot, 'name', i.name) ORDER BY me.slot) FROM monster_equips me JOIN items i ON i.id=me.item_id WHERE me.monster_id=s.monster_id), '[]') equips
    FROM summons s LEFT JOIN monsters t ON t.id=s.monster_id LEFT JOIN positions p ON p.summon_id=s.id WHERE s.owner_id=$1 ORDER BY s.id`, [owner]);
  return rows;
}
const SUMMON_STATS = ['hp_current', 'hp_max', 'energy_current', 'energy_max', 'recovery', 'see', 'strength', 'agility', 'damage', 'armor', 'magic_armor'] as const;
const ownSummon = async (c: any) => { const { rows: [s] } = await pool.query('SELECT * FROM summons WHERE id=$1 AND owner_id=$2', [P(c, 'summonId'), P(c, 'id')]); if (!s) fail(404, 'Invocation introuvable pour ce joueur'); return s; };
def(playerRoutes, 'put', '/admin/players/{id}/summons/{summonId}', z.object(Object.fromEntries(SUMMON_STATS.map(k => [k, z.number().int().min(0).optional()]))).extend({ name: z.string().trim().min(1).max(40).optional() }), async (c, b) => {
  const s = await ownSummon(c), cols = [...SUMMON_STATS, 'name'].filter(k => (b as any)[k] !== undefined);
  if (!cols.length) fail(400, 'Aucun champ à modifier');
  const { rows: [row] } = await pool.query(`UPDATE summons SET ${cols.map((k, i) => `${k}=$${i + 2}`).join(',')} WHERE id=$1 RETURNING *`, [s.id, ...cols.map(k => (b as any)[k])]);
  await audit(c, 'player.summon.update', 'player', P(c, 'id'), Object.fromEntries(cols.map(k => [k, s[k]])), { summonId: s.id, ...b });
  return row;
});
def(playerRoutes, 'post', '/admin/players/{id}/summons/{summonId}/spells', z.object({ spellId: z.number().int(), mode: z.enum(['active', 'passive']).default('active') }), async (c, b) => {
  const s = await ownSummon(c);
  if (!(await pool.query('SELECT 1 FROM spells WHERE id=$1', [b.spellId])).rowCount) fail(404, 'Sort inconnu');
  await pool.query('INSERT INTO summon_spells(summon_id,spell_id,mode) VALUES ($1,$2,$3) ON CONFLICT (summon_id,spell_id) DO UPDATE SET mode=EXCLUDED.mode', [s.id, b.spellId, b.mode]);
  await audit(c, 'player.summon.spell.add', 'player', P(c, 'id'), null, { summonId: s.id, ...b }); return { ok: true };
});
def(playerRoutes, 'delete', '/admin/players/{id}/summons/{summonId}/spells/{spellId}', null, async c => {
  const s = await ownSummon(c), r = await pool.query('DELETE FROM summon_spells WHERE summon_id=$1 AND spell_id=$2', [s.id, P(c, 'spellId')]);
  if (!r.rowCount) fail(404, 'Sort individuel absent');
  await audit(c, 'player.summon.spell.remove', 'player', P(c, 'id'), { summonId: s.id, spellId: P(c, 'spellId') }, null); return { ok: true };
});
/** Ajoute un objet dans le sac ou le coffre (empilé si déjà présent au même endroit, hors équipement). */
def(playerRoutes, 'post', '/admin/players/{id}/items', z.object({ itemId: z.number().int(), qty: z.number().int().min(1).max(9999).default(1), place: z.enum(['bag', 'chest']).default('bag') }), (c, b) => tx(async db => {
  const id = P(c, 'id'), chest = b.place === 'chest';
  if (!(await db.query('SELECT 1 FROM items WHERE id=$1', [b.itemId])).rowCount) fail(404, 'Objet inconnu');
  const up = await db.query('UPDATE character_items SET qty=qty+$4 WHERE ctid=(SELECT ctid FROM character_items WHERE character_id=$1 AND item_id=$2 AND in_chest=$3 AND equipped_slot IS NULL LIMIT 1)', [id, b.itemId, chest, b.qty]);
  if (!up.rowCount) await db.query('INSERT INTO character_items(character_id,item_id,in_chest,qty) VALUES ($1,$2,$3,$4)', [id, b.itemId, chest, b.qty]);
  await audit(c, 'player.item.add', 'player', id, null, b);
  return { ok: true };
}));
/** Retire un objet (une ligne) d'un emplacement : sac, coffre ou équipé. */
def(playerRoutes, 'delete', '/admin/players/{id}/items/{itemId}', null, async c => {
  const id = P(c, 'id'), itemId = P(c, 'itemId'), place = c.req.query('place') ?? 'bag';
  const cond = place === 'chest' ? 'in_chest' : place === 'equipped' ? 'NOT in_chest AND equipped_slot IS NOT NULL' : 'NOT in_chest AND equipped_slot IS NULL';
  const r = await pool.query(`DELETE FROM character_items WHERE ctid=(SELECT ctid FROM character_items WHERE character_id=$1 AND item_id=$2 AND ${cond} LIMIT 1)`, [id, itemId]);
  if (!r.rowCount) fail(404, 'Objet absent de cet emplacement');
  await audit(c, 'player.item.remove', 'player', id, { itemId, place }, null);
  return { ok: true };
});
def(playerRoutes, 'delete', '/admin/players/{id}/spells/{spellId}', null, async c => {
  const id = P(c, 'id'), r = await pool.query('DELETE FROM character_spells WHERE character_id=$1 AND spell_id=$2', [id, P(c, 'spellId')]);
  if (!r.rowCount) fail(404, 'Sort non possédé');
  await audit(c, 'player.spell.remove', 'player', id, { spellId: P(c, 'spellId') }, null);
  return { ok: true };
});
/** Supprime un bâtiment du joueur (et sa position sur la carte). */
def(playerRoutes, 'delete', '/admin/players/{id}/buildings/{buildingId}', null, (c) => tx(async db => {
  const id = P(c, 'id'), bid = P(c, 'buildingId');
  const { rows: [bd] } = await db.query('SELECT * FROM buildings WHERE id=$1 AND owner_id=$2', [bid, id]);
  if (!bd) fail(404, 'Bâtiment non possédé');
  await db.query('DELETE FROM positions WHERE building_id=$1', [bid]);
  await db.query('DELETE FROM buildings WHERE id=$1', [bid]);
  await audit(c, 'player.building.remove', 'player', id, bd, null);
  return { ok: true };
}));
/** Libère un exemplaire divin détenu (il redevient libre, sans gardien). */
def(playerRoutes, 'post', '/admin/players/{id}/divine/{divineId}/release', null, async c => {
  const id = P(c, 'id'), r = await pool.query('UPDATE divine_items SET holder_character_id=NULL WHERE id=$1 AND holder_character_id=$2', [P(c, 'divineId'), id]);
  if (!r.rowCount) fail(404, 'Exemplaire non détenu par ce joueur');
  await audit(c, 'player.divine.release', 'player', id, { divineId: P(c, 'divineId') }, null);
  return { ok: true };
});
