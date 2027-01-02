import { imageUrl } from '../game/shop.js'; import { def, router, z, P } from '../lib/route.js'; import { tx, ownChar, fail, log } from '../lib/db.js';
export const guilds = router();
// forum (migration 69) : créer des catégories, créer des sujets, régler les droits voir / écrire à la création — trois droits distincts
const PERMS = ['accept_applicants', 'send_invites', 'create_categories', 'create_topics', 'set_rights', 'assign_ranks', 'manage_crest'] as const;   // manage_crest (migration 71) : choisir / acheter le blason
const ALL = Object.fromEntries(PERMS.map(p => [p, true])), DEFAULT_RANKS = [['Chef', true, ALL], ['Officier', false, ALL], ['Membre', false, { create_topics: true }]] as const;   // Membre : crée des sujets, pas de catégories ni de droits
const words = (t: string) => (t.trim() === '' ? 0 : t.trim().split(/\s+/).length);
/** Membre de guilde avec son rang : le Chef a tous les droits. */
export async function member(db: any, c: any, cid: number) {
  const me = await ownChar(db, c, cid); if (!me.guild_id) fail(403, 'Vous n’êtes dans aucune guilde');
  const { rows: [rk] } = await db.query('SELECT * FROM guild_ranks WHERE id=$1', [me.guild_rank_id]);
  return { me, rank: rk, leader: !!rk?.is_leader, can: (p: string) => !!rk?.is_leader || !!rk?.permissions?.[p] };
}
const need = (m: any, p: string) => { if (!m.can(p)) fail(403, 'Votre rang ne permet pas cette action'); };
const lowestRank = async (db: any, gid: number) => (await db.query("SELECT id FROM guild_ranks WHERE guild_id=$1 AND NOT is_leader ORDER BY id DESC LIMIT 1", [gid])).rows[0].id;
/** Rang attribué à un nouvel arrivant : le défaut de guilde (`default_rank_id`, option unique du Chef)
 *  s'il en est un, sinon le plus bas (comportement historique). */
const joinRank = async (db: any, gid: number) => {
  const { rows: [g] } = await db.query('SELECT default_rank_id FROM guilds WHERE id=$1', [gid]);
  if (g?.default_rank_id) {
    const { rows: [ok] } = await db.query('SELECT 1 FROM guild_ranks WHERE id=$1 AND guild_id=$2', [g.default_rank_id, gid]);
    if (ok) return g.default_rank_id;
  }
  return lowestRank(db, gid); };
/** Vrai si aucun autre membre ne porte un rang Chef : le dernier Chef ne peut ni quitter ni changer de rang. */
const lastChef = async (db: any, gid: number, meId: number) =>
  !(await db.query('SELECT 1 FROM characters c JOIN guild_ranks r ON r.id = c.guild_rank_id WHERE c.guild_id = $1 AND c.id <> $2 AND r.is_leader LIMIT 1', [gid, meId])).rowCount;
def(guilds, 'post', '/guilds', z.object({ characterId: z.number(), name: z.string().min(3).max(30), tag: z.string().min(2).max(6).optional() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); if (me.guild_id) fail(409, 'Vous êtes déjà dans une guilde');
  const { rows: [g] } = await db.query('INSERT INTO guilds(name,leader_id,tag) VALUES ($1,$2,$3) RETURNING id', [b.name, me.id, (b.tag ?? b.name.slice(0, 4)).toUpperCase()]);
  let chef = 0; for (const [n, lead, perms] of DEFAULT_RANKS) { const { rows: [r] } = await db.query('INSERT INTO guild_ranks(guild_id,name,is_leader,permissions) VALUES ($1,$2,$3,$4) RETURNING id', [g.id, n, lead, JSON.stringify(perms)]); if (lead) chef = r.id; }
  await db.query('UPDATE characters SET guild_id=$2, guild_rank_id=$3 WHERE id=$1', [me.id, g.id, chef]); await log(db, me.id, `Fonde la guilde ${b.name}`); return g;
}));
def(guilds, 'post', '/guilds/apply', z.object({ characterId: z.number(), name: z.string().max(60) }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); if (me.guild_id) fail(409, 'Vous êtes déjà dans une guilde');
  const { rows: [g] } = await db.query('SELECT id FROM guilds WHERE name=$1', [b.name]); if (!g) fail(404, 'Guilde introuvable');
  await db.query('INSERT INTO guild_applications(guild_id,character_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [g.id, me.id]); return { ok: true };
}));
def(guilds, 'get', '/guilds/invitations/{characterId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId'));
  return (await db.query('SELECT i.id,g.name guild,g.tag FROM guild_invitations i JOIN guilds g ON g.id=i.guild_id WHERE i.character_id=$1', [me.id])).rows; }));
def(guilds, 'post', '/guilds/invitations/{id}/accept', z.object({ characterId: z.number(), accept: z.boolean() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); const { rows: [i] } = await db.query('DELETE FROM guild_invitations WHERE id=$1 AND character_id=$2 RETURNING guild_id', [P(c, 'id'), me.id]); if (!i) fail(404, 'Invitation introuvable');
  if (b.accept) { if (me.guild_id) fail(409, 'Déjà dans une guilde'); await db.query('UPDATE characters SET guild_id=$2, guild_rank_id=$3 WHERE id=$1', [me.id, i.guild_id, await joinRank(db, i.guild_id)]); } return { ok: true };
}));
def(guilds, 'post', '/guilds/leave', z.object({ characterId: z.number() }), (c, b) => tx(async db => { const m = await member(db, c, b.characterId);
  if (m.leader && await lastChef(db, m.me.guild_id, m.me.id)) fail(409, 'Le dernier Chef ne peut pas quitter la guilde');
  await (await import('../game/guildCapital.js')).onLeaveGuild(db, m.me.id, m.me.guild_id);   // ses capitales de guilde → le Chef (avec son coffre)
  await db.query('UPDATE characters SET guild_id=NULL, guild_rank_id=NULL WHERE id=$1', [m.me.id]); return { ok: true }; }));
/** Exclure un membre (Chef, ou rang qui attribue les rangs) ; jamais un Chef ; ses capitales de guilde reviennent au Chef. */
def(guilds, 'post', '/guilds/members/{id}/kick', z.object({ characterId: z.number() }), (c, b) => tx(async db => { const m = await member(db, c, b.characterId); need(m, 'assign_ranks');
  const { rows: [t] } = await db.query('SELECT c.id, c.pseudo, r.is_leader FROM characters c LEFT JOIN guild_ranks r ON r.id=c.guild_rank_id WHERE c.id=$1 AND c.guild_id=$2', [P(c, 'id'), m.me.guild_id]);
  if (!t) fail(404, 'Membre introuvable'); if (t.is_leader) fail(403, 'Un Chef ne peut pas être exclu'); if (t.id === m.me.id) fail(400, 'Utilisez « Quitter la guilde »');
  await (await import('../game/guildCapital.js')).onLeaveGuild(db, t.id, m.me.guild_id);
  await db.query('UPDATE characters SET guild_id=NULL, guild_rank_id=NULL WHERE id=$1', [t.id]);
  await log(db, t.id, 'Exclu de la guilde'); return { ok: true }; }));
/** Lecture effective d'un sujet : sa propre liste (non vide) ou, sinon, celle de sa catégorie (héritage). */
const effRead = (t: any, f: any) => (t.visible_ranks ?? []).length ? t.visible_ranks : (f.visible_ranks ?? []);
def(guilds, 'get', '/guilds/{characterId}', null, c => tx(async db => {
  const m = await member(db, c, P(c, 'characterId')), gid = m.me.guild_id; const { rows: [g] } = await db.query(`SELECT g.id,g.name,g.tag,COALESCE(${imageUrl()}, g.logo) logo,g.mantra,g.description,g.default_rank_id FROM guilds g LEFT JOIN cosmetics c ON c.id=g.crest_id WHERE g.id=$1`, [gid]);
  const vis = (r: any) => m.leader || (r.visible_ranks ?? []).includes(m.rank.name);
  const folders = (await db.query('SELECT id,name,description,visible_ranks,write_ranks FROM guild_folders WHERE guild_id=$1 ORDER BY sort_order,id', [gid])).rows.filter(vis);
  for (const f of folders) f.topics = (await db.query(`SELECT t.id,t.title,t.description,t.visible_ranks,t.write_ranks,t.author_id,ch.pseudo author,ch.race author_race,
      st.posts, st.created_at, st.last_at, lp.pseudo last_author   -- carte au style du forum global (réponses, dernier message)
    FROM guild_topics t LEFT JOIN characters ch ON ch.id=t.author_id
    LEFT JOIN LATERAL (SELECT count(*)::int posts, min(p.created_at) created_at, max(p.created_at) last_at, max(p.id) last_id FROM guild_posts p WHERE p.topic_id=t.id) st ON true
    LEFT JOIN guild_posts lpp ON lpp.id=st.last_id LEFT JOIN characters lp ON lp.id=lpp.author_id
    WHERE t.folder_id=$1 ORDER BY t.sort_order,t.id`, [f.id])).rows.filter(t => m.leader || effRead(t, f).includes(m.rank.name));
  // Messages non lus (niveaux sujet + cumul catégorie) ; seuls les sujets visibles comptent.
  const visT = new Set(folders.flatMap(f => (f.topics ?? []).map((t: any) => t.id)));
  const unread: any = { topics: {}, folders: {} };
  for (const x of (await db.query('SELECT t.id tid, f.id fid, (SELECT COUNT(1) FROM guild_posts p WHERE p.topic_id=t.id AND p.author_id<>$1 AND p.id>COALESCE(r.read_post_id,0))::int n FROM guild_topics t JOIN guild_folders f ON f.id=t.folder_id LEFT JOIN guild_topic_reads r ON r.topic_id=t.id AND r.character_id=$1 WHERE f.guild_id=$2', [m.me.id, gid])).rows)
    if (x.n > 0 && visT.has(x.tid)) { unread.topics[x.tid] = x.n; unread.folders[x.fid] = (unread.folders[x.fid] ?? 0) + x.n; }
  return { guild: g, me: { rank: m.rank.name, leader: m.leader, permissions: m.leader ? ALL : m.rank.permissions }, unread,
    ranks: (await db.query('SELECT id,name,is_leader,permissions FROM guild_ranks WHERE guild_id=$1 ORDER BY sort_order,id', [gid])).rows,
    members: (await db.query('SELECT c.id,c.pseudo,c.race,r.name rank,r.id rank_id,s.name game_rank FROM characters c LEFT JOIN guild_ranks r ON r.id=c.guild_rank_id LEFT JOIN specializations s ON s.id=c.specialization_id WHERE c.guild_id=$1 ORDER BY r.id,c.pseudo', [gid])).rows,
    // invitations envoyées encore sans réponse (2026-12-24) : un refus supprime la ligne, le joueur disparaît de la liste ; un joueur entré entre-temps dans une guilde aussi
    invites: m.can('send_invites') ? (await db.query('SELECT i.id,c.pseudo,c.race,f.pseudo from_pseudo FROM guild_invitations i JOIN characters c ON c.id=i.character_id LEFT JOIN characters f ON f.id=i.from_id WHERE i.guild_id=$1 AND c.guild_id IS NULL ORDER BY i.id DESC', [gid])).rows : [],
    applicants: m.can('accept_applicants') ? (await db.query('SELECT a.id,c.pseudo,c.race FROM guild_applications a JOIN characters c ON c.id=a.character_id WHERE a.guild_id=$1', [gid])).rows : [], folders };
}));
def(guilds, 'post', '/guilds/presentation', z.object({ characterId: z.number(), mantra: z.string().max(120, '120 caractères maximum').optional(), description: z.string().optional() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  if (b.description !== undefined && words(b.description) > 1000) fail(400, 'Description : 1000 mots maximum');
  await db.query('UPDATE guilds SET mantra=COALESCE($2,mantra), description=COALESCE($3,description) WHERE id=$1', [m.me.guild_id, b.mantra ?? null, b.description ?? null]);   // blason : boutique (/shop), plus de téléversement return { ok: true };
}));
def(guilds, 'post', '/guilds/invite', z.object({ characterId: z.number(), pseudo: z.string().max(40) }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); need(m, 'send_invites'); const { rows: [t] } = await db.query('SELECT id,guild_id FROM characters WHERE pseudo=$1', [b.pseudo]); if (!t) fail(404, 'Joueur introuvable'); if (t.guild_id) fail(409, 'Ce joueur est déjà dans une guilde');
  await db.query('INSERT INTO guild_invitations(guild_id,character_id,from_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [m.me.guild_id, t.id, m.me.id]); return { ok: true };
}));
def(guilds, 'post', '/guilds/applicants/{id}/answer', z.object({ characterId: z.number(), accept: z.boolean() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); need(m, 'accept_applicants'); const { rows: [a] } = await db.query('DELETE FROM guild_applications WHERE id=$1 AND guild_id=$2 RETURNING character_id', [P(c, 'id'), m.me.guild_id]); if (!a) fail(404, 'Postulant introuvable');
  if (b.accept) await db.query('UPDATE characters SET guild_id=$2, guild_rank_id=$3 WHERE id=$1 AND guild_id IS NULL', [a.character_id, m.me.guild_id, await joinRank(db, m.me.guild_id)]); return { ok: true };
}));
def(guilds, 'post', '/guilds/members/rank', z.object({ characterId: z.number(), memberId: z.number(), rankId: z.number() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); need(m, 'assign_ranks'); const { rows: [rk] } = await db.query('SELECT * FROM guild_ranks WHERE id=$1 AND guild_id=$2', [b.rankId, m.me.guild_id]); if (!rk) fail(404, 'Rang introuvable');
  if (rk.is_leader && !m.leader) fail(403, 'Seul le Chef peut nommer un Chef');
  const { rows: [tgt] } = await db.query('SELECT c.guild_rank_id, r.is_leader chef FROM characters c LEFT JOIN guild_ranks r ON r.id = c.guild_rank_id WHERE c.id = $1 AND c.guild_id = $2', [b.memberId, m.me.guild_id]); if (!tgt) fail(404, 'Membre introuvable');
  if (tgt.chef && !rk.is_leader && await lastChef(db, m.me.guild_id, b.memberId)) fail(409, 'Le dernier Chef ne peut pas changer de rang');
  await db.query('UPDATE characters SET guild_rank_id=$3 WHERE id=$1 AND guild_id=$2', [b.memberId, m.me.guild_id, b.rankId]); return { ok: true };
}));
def(guilds, 'post', '/guilds/ranks', z.object({ characterId: z.number(), name: z.string().min(2).max(24), permissions: z.record(z.boolean()).default({}) }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef'); const perms = Object.fromEntries(PERMS.map(p => [p, !!b.permissions[p]]));
  const so = (await db.query('SELECT COALESCE(MAX(sort_order),0)+1 n FROM guild_ranks WHERE guild_id=$1', [m.me.guild_id])).rows[0].n;
  return (await db.query('INSERT INTO guild_ranks(guild_id,name,permissions,sort_order) VALUES ($1,$2,$3,$4) RETURNING id', [m.me.guild_id, b.name, JSON.stringify(perms), so])).rows[0];
}));
def(guilds, 'post', '/guilds/ranks/{id}/permission', z.object({ characterId: z.number(), permission: z.enum(PERMS), value: z.boolean() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  const r = await db.query('UPDATE guild_ranks SET permissions=jsonb_set(permissions,$3,to_jsonb($4::boolean)) WHERE id=$1 AND guild_id=$2 AND NOT is_leader', [P(c, 'id'), m.me.guild_id, `{${b.permission}}`, b.value]); if (!r.rowCount) fail(404, 'Rang introuvable ou non modifiable'); return { ok: true };
}));
def(guilds, 'post', '/guilds/ranks/{id}/rename', z.object({ characterId: z.number(), name: z.string().min(2).max(24) }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  const nm = b.name.trim(); if (nm.length < 2) fail(400, 'Nom de 2 caractères minimum');
  const { rows: [rk] } = await db.query('SELECT * FROM guild_ranks WHERE id=$1 AND guild_id=$2', [P(c, 'id'), m.me.guild_id]); if (!rk) fail(404, 'Rang introuvable');
  // Le label du rang Chef est éditable comme les autres (4e de la refonte Gestion) ; seule l'unicité du nom s'applique.
  if ((await db.query('SELECT 1 FROM guild_ranks WHERE guild_id=$1 AND name=$2 AND id<>$3', [m.me.guild_id, nm, P(c, 'id')])).rowCount) fail(409, 'Ce nom est déjà utilisé');
  await db.query('UPDATE guild_ranks SET name=$3 WHERE id=$1 AND guild_id=$2', [P(c, 'id'), m.me.guild_id, nm]);
  // La visibilité du forum se fait par nom de rang : on porte l'ancien nom vers le nouveau dans catégories et sujets.
  // `visible_ranks` est un text[] : on repasse un tableau JS (pg l'encode en littéral array).
  const swap = (arr: string[]) => arr.map(x => (x === rk.name ? nm : x));
  for (const f of (await db.query('SELECT id, visible_ranks, write_ranks FROM guild_folders WHERE guild_id=$1', [m.me.guild_id])).rows) {
    const vr = swap(f.visible_ranks ?? []), wr = swap(f.write_ranks ?? []);
    if ((f.visible_ranks ?? []).includes(rk.name) || (f.write_ranks ?? []).includes(rk.name))
      await db.query('UPDATE guild_folders SET visible_ranks=$2, write_ranks=$3 WHERE id=$1', [f.id, vr, wr]); }
  for (const t of (await db.query('SELECT t.id, t.visible_ranks, t.write_ranks FROM guild_topics t JOIN guild_folders f ON f.id = t.folder_id WHERE f.guild_id=$1', [m.me.guild_id])).rows) {
    const vr = swap(t.visible_ranks ?? []), wr = t.write_ranks == null ? null : swap(t.write_ranks);
    if ((t.visible_ranks ?? []).includes(rk.name) || (t.write_ranks ?? []).includes(rk.name))
      await db.query('UPDATE guild_topics SET visible_ranks=$2, write_ranks=$3 WHERE id=$1', [t.id, vr, wr]); }
  return { ok: true }; }));
def(guilds, 'post', '/guilds/default-rank', z.object({ characterId: z.number(), rankId: z.number().nullable().optional() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  if (b.rankId == null) { await db.query('UPDATE guilds SET default_rank_id=NULL WHERE id=$1', [m.me.guild_id]); return { ok: true }; }
  const { rows: [rk] } = await db.query('SELECT * FROM guild_ranks WHERE id=$1 AND guild_id=$2', [b.rankId, m.me.guild_id]); if (!rk) fail(404, 'Rang introuvable');
  if (rk.is_leader) fail(400, 'Le rang Chef ne peut pas être le rang par défaut des nouveaux arrivants');
  await db.query('UPDATE guilds SET default_rank_id=$2 WHERE id=$1', [m.me.guild_id, b.rankId]); return { ok: true }; }));
def(guilds, 'post', '/guilds/folders/{id}/edit', z.object({ characterId: z.number(), name: z.string().min(1).max(60).optional(), description: z.string().max(500).nullable().optional() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); need(m, 'create_categories');
  if (!(await db.query('SELECT 1 FROM guild_folders WHERE id=$1 AND guild_id=$2', [P(c, 'id'), m.me.guild_id])).rowCount) fail(404, 'Catégorie introuvable');
  await db.query('UPDATE guild_folders SET name=COALESCE($2,name), description=COALESCE($3,description) WHERE id=$1', [P(c, 'id'), b.name ?? null, b.description]);
  return { ok: true }; }));
def(guilds, 'post', '/guilds/topics/{id}/edit', z.object({ characterId: z.number(), title: z.string().min(1).max(100).optional(), description: z.string().max(500).nullable().optional() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId);
  const { rows: [t] } = await db.query('SELECT t.id, t.author_id, f.write_ranks FROM guild_topics t JOIN guild_folders f ON f.id=t.folder_id WHERE t.id=$1 AND f.guild_id=$2', [P(c, 'id'), m.me.guild_id]); if (!t) fail(404, 'Sujet introuvable');
  // Droit d'édition du sujet : auteur du sujet, détenteur de create_topics, ou porteur du droit
  // d'écriture de la catégorie parente ; le Chef passe toujours (can()).
  if (!m.can('create_topics') && t.author_id !== m.me.id && !(t.write_ranks ?? []).includes(m.rank.name)) fail(403, 'Vous ne pouvez pas modifier ce sujet');
  await db.query('UPDATE guild_topics SET title=COALESCE($2,title), description=COALESCE($3,description) WHERE id=$1', [P(c, 'id'), b.title ?? null, b.description]);
  return { ok: true }; }));
def(guilds, 'post', '/guilds/folders/{id}/perms', z.object({ characterId: z.number(), readRanks: z.array(z.string()).default([]), writeRanks: z.array(z.string()).default([]) }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  if (!(await db.query('SELECT 1 FROM guild_folders WHERE id=$1 AND guild_id=$2', [P(c, 'id'), m.me.guild_id])).rowCount) fail(404, 'Catégorie introuvable');
  await checkPerms(db, m, b.readRanks, b.writeRanks);
  await db.query('UPDATE guild_folders SET visible_ranks=$2, write_ranks=$3 WHERE id=$1', [P(c, 'id'), b.readRanks, b.writeRanks]); return { ok: true }; }));
def(guilds, 'post', '/guilds/topics/{id}/perms', z.object({ characterId: z.number(), readRanks: z.array(z.string()).nullable(), writeRanks: z.array(z.string()).nullable() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  const { rows: [t] } = await db.query('SELECT t.visible_ranks, f.visible_ranks fvis FROM guild_topics t JOIN guild_folders f ON f.id=t.folder_id WHERE t.id=$1 AND f.guild_id=$2', [P(c, 'id'), m.me.guild_id]); if (!t) fail(404, 'Sujet introuvable');
  await checkPerms(db, m, b.readRanks ?? [], b.writeRanks ?? [], b.readRanks === null ? t.fvis : b.readRanks);
  await db.query('UPDATE guild_topics SET visible_ranks=$2, write_ranks=$3 WHERE id=$1', [P(c, 'id'), b.readRanks ?? [], b.writeRanks]);
  return { ok: true }; }));
/** Écriture ⊆ lecture effective (le Chef bypass) et noms de rangs existants ; pour un sujet en héritage,
 *  la lecture effective est celle de la catégorie. */
const checkPerms = async (db: any, m: any, read: string[], write: string[], effR?: string[]) => {
  const { rows: rs } = await db.query('SELECT name FROM guild_ranks WHERE guild_id=$1', [m.me.guild_id]);
  const names = new Set(rs.map((x: any) => x.name));
  for (const n of [...read, ...write]) if (!names.has(n)) fail(400, `Rang inconnu : ${n}`);
  const eff = effR ?? read;
  for (const n of write) if (!eff.includes(n)) fail(400, 'Le droit écrire doit être inclus dans le droit voir'); };
/** Suppression en cascade (le Chef seul) : catégorie → sujets → messages → états de lecture.
 *  Les FK du schéma sont sans ON DELETE CASCADE : on supprime explicitement les enfants,
 *  dans l'ordre, dans la même transaction. */
def(guilds, 'post', '/guilds/folders/{id}/delete', z.object({ characterId: z.number() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  if (!(await db.query('SELECT 1 FROM guild_folders WHERE id=$1 AND guild_id=$2', [P(c, 'id'), m.me.guild_id])).rowCount) fail(404, 'Catégorie introuvable');
  const { rows: ts } = await db.query('SELECT id FROM guild_topics WHERE folder_id=$1', [P(c, 'id')]);
  for (const t of ts) {
    await db.query('DELETE FROM guild_posts WHERE topic_id=$1', [t.id]);
    await db.query('DELETE FROM guild_topic_reads WHERE topic_id=$1', [t.id]);
  }
  await db.query('DELETE FROM guild_topics WHERE folder_id=$1', [P(c, 'id')]);
  await db.query('DELETE FROM guild_folders WHERE id=$1', [P(c, 'id')]);
  return { ok: true };
}));
def(guilds, 'post', '/guilds/topics/{id}/delete', z.object({ characterId: z.number() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); if (!m.leader) fail(403, 'Réservé au Chef');
  if (!(await db.query('SELECT 1 FROM guild_topics t JOIN guild_folders f ON f.id=t.folder_id WHERE t.id=$1 AND f.guild_id=$2', [P(c, 'id'), m.me.guild_id])).rowCount) fail(404, 'Sujet introuvable');
  await db.query('DELETE FROM guild_posts WHERE topic_id=$1', [P(c, 'id')]);
  await db.query('DELETE FROM guild_topic_reads WHERE topic_id=$1', [P(c, 'id')]);
  await db.query('DELETE FROM guild_topics WHERE id=$1', [P(c, 'id')]);
  return { ok: true };
}));
/** Transfert d'un sujet vers une autre catégorie de la même guilde (détenteurs de create_topics / Chef) :
 *  le sujet garde ses messages et ses droits, il est simplement raccroché et rangé en fin de cible. */
def(guilds, 'post', '/guilds/topics/{id}/move', z.object({ characterId: z.number(), folderId: z.number() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); need(m, 'create_topics');
  const { rows: [t] } = await db.query('SELECT t.id, t.folder_id FROM guild_topics t JOIN guild_folders f ON f.id=t.folder_id WHERE t.id=$1 AND f.guild_id=$2', [P(c, 'id'), m.me.guild_id]); if (!t) fail(404, 'Sujet introuvable');
  const { rows: [cat] } = await db.query('SELECT id FROM guild_folders WHERE id=$1 AND guild_id=$2', [b.folderId, m.me.guild_id]); if (!cat) fail(404, 'Catégorie cible introuvable');
  if (cat.id === t.folder_id) return { ok: true }; // déjà à sa place
  const so = (await db.query('SELECT COALESCE(MAX(sort_order),0)+1 n FROM guild_topics WHERE folder_id=$1', [cat.id])).rows[0].n;
  await db.query('UPDATE guild_topics SET folder_id=$2, sort_order=$3 WHERE id=$1', [P(c, 'id'), cat.id, so]);
  return { ok: true };
}));
def(guilds, 'post', '/guilds/reorder', z.object({ characterId: z.number(), kind: z.enum(['folders', 'topics', 'ranks']), folderId: z.number().optional(), ids: z.array(z.number()).max(200) }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId);
  if (b.kind === 'ranks') { if (!m.leader) fail(403, 'Réservé au Chef'); for (let i = 0; i < b.ids.length; i++) await db.query('UPDATE guild_ranks SET sort_order=$3 WHERE id=$1 AND guild_id=$2', [b.ids[i], m.me.guild_id, i]); return { ok: true }; }
  need(m, b.kind === 'folders' ? 'create_categories' : 'create_topics');
  if (b.kind === 'folders') { for (let i = 0; i < b.ids.length; i++) await db.query('UPDATE guild_folders SET sort_order=$3 WHERE id=$1 AND guild_id=$2', [b.ids[i], m.me.guild_id, i]); return { ok: true }; }
  if (!(await db.query('SELECT 1 FROM guild_folders WHERE id=$1 AND guild_id=$2', [b.folderId ?? 0, m.me.guild_id])).rowCount) fail(404, 'Catégorie introuvable');
  for (let i = 0; i < b.ids.length; i++) await db.query('UPDATE guild_topics SET sort_order=$3 WHERE id=$1 AND folder_id=$2', [b.ids[i], b.folderId, i]); return { ok: true }; }));
// ----- Forum : catégories et sujets visibles par rang -----
const Ranks = z.array(z.string()).default([]);
def(guilds, 'post', '/guilds/folders', z.object({ characterId: z.number(), name: z.string().min(1).max(60), description: z.string().max(500).optional(), visibleRanks: Ranks, writeRanks: z.array(z.string()).optional() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); need(m, 'create_categories');
  // sans le droit « régler les droits » : visible et ouverte en écriture à tous les rangs (les choix envoyés sont ignorés)
  const allRanks = async () => (await db.query('SELECT name FROM guild_ranks WHERE guild_id=$1 ORDER BY sort_order, id', [m.me.guild_id])).rows.map((r: any) => r.name);
  const rights = m.can('set_rights'), vr = !rights ? await allRanks() : b.visibleRanks.length ? b.visibleRanks : [await leaderRankName(db, m.me.guild_id)];
  const wr = rights ? b.writeRanks ?? vr : vr; // omis → qui voit = qui écrit ; [] explicite → lecture seule (hors Chef)
  const so = (await db.query('SELECT COALESCE(MAX(sort_order),0)+1 n FROM guild_folders WHERE guild_id=$1', [m.me.guild_id])).rows[0].n;
  return (await db.query('INSERT INTO guild_folders(guild_id,name,description,visible_ranks,write_ranks,sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id', [m.me.guild_id, b.name, b.description ?? null, vr, wr, so])).rows[0];
}));
def(guilds, 'post', '/guilds/topics', z.object({ characterId: z.number(), folderId: z.number(), title: z.string().min(1).max(100), body: z.string().min(1).max(10000), description: z.string().max(500).optional(), visibleRanks: Ranks, writeRanks: z.array(z.string()).optional() }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId);
  const { rows: [cat] } = await db.query('SELECT * FROM guild_folders WHERE id=$1 AND guild_id=$2', [b.folderId, m.me.guild_id]); if (!cat) fail(404, 'Catégorie introuvable');
  // Porte d'écriture : le droit d'écrire de la catégorie (write_ranks) ; le Chef passe toujours.
  need(m, 'create_topics');
  if (!m.leader && !(cat.write_ranks ?? []).includes(m.rank.name)) fail(403, "Votre rang ne permet pas d'écrire dans cette catégorie");
  const so = (await db.query('SELECT COALESCE(MAX(sort_order),0)+1 n FROM guild_topics WHERE folder_id=$1', [cat.id])).rows[0].n;
  const rights = m.can('set_rights');   // sans ce droit : droits hérités de la catégorie
  if (!rights) { b.visibleRanks = []; b.writeRanks = undefined; }
  const wr = b.writeRanks ? b.writeRanks : null; // absent → hérite de la catégorie ; [] → explicitement personne
  const { rows: [t] } = await db.query('INSERT INTO guild_topics(folder_id,title,description,author_id,visible_ranks,write_ranks,sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id', [b.folderId, b.title, b.description ?? null, m.me.id, b.visibleRanks, wr, so]);
  await db.query('INSERT INTO guild_posts(topic_id,author_id,body) VALUES ($1,$2,$3)', [t.id, m.me.id, b.body]); return t;
}));
/** Nom du rang Chef de la guilde : les visibilités non choisies retombent sur lui (le label est renommable, cf. refonte Gestion). */
const leaderRankName = async (db: any, gid: number) => (await db.query('SELECT name FROM guild_ranks WHERE guild_id=$1 AND is_leader LIMIT 1', [gid])).rows[0]?.name ?? 'Chef';
const topicOf = async (db: any, m: any, tid: number) => { const { rows: [t] } = await db.query('SELECT t.*, f.visible_ranks fvis, f.write_ranks fwr FROM guild_topics t JOIN guild_folders f ON f.id=t.folder_id WHERE t.id=$1 AND f.guild_id=$2', [tid, m.me.guild_id]);
  if (!t) fail(404, 'Sujet introuvable');
  const eff = (t.visible_ranks ?? []).length ? t.visible_ranks : (t.fvis ?? []); if (!(m.leader || eff.includes(m.rank.name))) fail(404, 'Sujet introuvable'); // vide = hérite de la catégorie
  const effWrite = t.write_ranks === null ? (t.fwr ?? []) : (t.write_ranks ?? []);
  return { t, effWrite }; };
def(guilds, 'post', '/guilds/posts', z.object({ characterId: z.number(), topicId: z.number(), body: z.string().min(1).max(10000) }), (c, b) => tx(async db => {
  const m = await member(db, c, b.characterId); const { t, effWrite } = await topicOf(db, m, b.topicId);
  // Porte d'écriture : write_ranks du sujet, ou celles de la catégorie par héritage ; le Chef passe toujours.
  if (!m.leader && !effWrite.includes(m.rank.name)) fail(403, 'Votre rang ne peut pas écrire dans ce sujet');
  await db.query('INSERT INTO guild_posts(topic_id,author_id,body) VALUES ($1,$2,$3)', [b.topicId, m.me.id, b.body]); return { ok: true };
}));
def(guilds, 'get', '/guilds/topics/{characterId}/{topicId}', null, c => tx(async db => {
  const m = await member(db, c, P(c, 'characterId')); await topicOf(db, m, P(c, 'topicId'));
  const rows = (await db.query('SELECT p.id,p.body,p.created_at,ch.pseudo,ch.race,s.current_rank game_rank,s.name game_rank_name,r.name rank FROM guild_posts p JOIN characters ch ON ch.id=p.author_id LEFT JOIN guild_ranks r ON r.id=ch.guild_rank_id LEFT JOIN specializations s ON s.id=ch.specialization_id WHERE p.topic_id=$1 ORDER BY p.id', [P(c, 'topicId')])).rows;
  if (rows.length) await db.query('INSERT INTO guild_topic_reads(character_id,topic_id,read_post_id) VALUES ($1,$2,$3) ON CONFLICT (character_id,topic_id) DO UPDATE SET read_post_id=EXCLUDED.read_post_id', [m.me.id, P(c, 'topicId'), rows[rows.length - 1].id]);
  return rows; }));
