import { dropReserved } from './raceAccess.js';
import { fail, log } from '../lib/db.js'; import { Activation, Group, groupMissing, activate } from './activation.js'; import { applySpec } from './divine.js'; import { assertRoom, isFull } from './rankPlace.js'; import { spawnZone, freeCell } from './spawn.js'; import { expireBuffs } from './faithPact.js';
/**
 * Races (migration 54) : `selectable` = proposée à la création ; `access` = combinaisons au choix (moteur des conditions
 * d'activation : race actuelle, sort, ressources, XP totale, rang, objets, or, objets divins) pour qu'un personnage ÉVOLUE vers
 * cette race. Sans combinaison : pas d'évolution possible vers elle (seulement la création si elle est sélectionnable).
 */
export const accessGroups = (r: any) => { const a = Activation.safeParse(r?.access ?? {}); return a.success ? a.data.groups : []; };
/** Options ouvertes à ce personnage : celles dont la condition « race actuelle » est vide ou contient sa race. */
const forRace = (groups: any[], race: string) => groups.filter(g => !(g.races ?? []).length || g.races.includes(race));
const firstRank = async (db: any, race: string) => (await db.query('SELECT * FROM specializations WHERE race=$1 ORDER BY current_rank, id LIMIT 1', [race])).rows[0];
/** Races vers lesquelles ce personnage peut se transformer : seulement les options qui visent sa race, avec ce qui manque ; aucune → race absente. */
export async function evolutions(db: any, ch: any) {
  const { rows } = await db.query('SELECT * FROM races WHERE active AND key<>$1 AND EXISTS (SELECT 1 FROM specializations s WHERE s.race=races.key) ORDER BY id', [ch.race]);
  const out = [];
  for (const r of rows) {
    const groups = forRace(accessGroups(r), ch.race); if (!groups.length) continue;
    const options = []; for (const g of groups) options.push({ missing: await groupMissing(db, ch, Group.parse(g)), consume: !!g.consume });
    const s = await firstRank(db, r.key), full = await isFull(db, s, ch.race);   // rang de départ complet : fermé, même conditions remplies
    out.push({ key: r.key, name: r.name, color: r.color, options, rank: s.name, full, ok: !full && options.some(o => !o.missing.length) });
  }
  return out;
}
/** Mort d'un personnage (migration 98) : lieu et race gardés pour les conditions « mort » ; prévient le joueur si ce lieu compte pour une race. */
export async function noteDeath(db: any, ch: any, pos: { map_id: number; coord_x: number; coord_y: number }) {
  await db.query('INSERT INTO character_deaths(character_id, race, map_id, coord_x, coord_y) VALUES ($1,$2,$3,$4,$5)', [ch.id, ch.race, pos.map_id, pos.coord_x, pos.coord_y]);
  const here = (d: any) => d && d.mapId === pos.map_id && (d.x == null || Math.max(Math.abs(d.x - pos.coord_x), Math.abs(d.y - pos.coord_y)) <= d.radius);
  for (const r of (await db.query('SELECT * FROM races WHERE active AND key<>$1 ORDER BY id', [ch.race])).rows)
    if (forRace(accessGroups(r), ch.race).some(g => here(g.death))) await log(db, ch.id, `Quelque chose de vous est resté là où vous êtes mort : transformation en ${r.name} (écran des personnages)`);
}
/** Transformation : 1re combinaison remplie (consommée si prévu) ; nouvelle race, 1er rang de la race (caractéristiques ajustées), apparition dans sa zone. */
export async function evolve(db: any, ch: any, race: string) {
  const { rows: [r] } = await db.query('SELECT * FROM races WHERE key=$1 AND active', [race]);
  if (!r || r.key === ch.race) fail(400, 'Race inconnue');
  const groups = forRace(accessGroups(r), ch.race); if (!groups.length) fail(403, `On ne devient pas ${r.name} par transformation depuis votre race`);
  const s = await firstRank(db, race); if (!s) fail(409, 'Cette race n’a pas encore de rang');
  await activate(db, ch, { activation: { groups } }, { err: `Conditions non remplies pour devenir ${r.name}` });
  await assertRoom(db, s, ch.race);   // 409 : tout est annulé avec la transaction, rien n'est consommé
  // avatar et apparence choisis (articles de l'ancienne race) remis à zéro : ceux par défaut de la nouvelle race s'appliquent (2026-12-10)
  await db.query('UPDATE characters SET race=$2, avatar_id=NULL, portrait=NULL, look=NULL WHERE id=$1', [ch.id, race]);
  await applySpec(db, ch.id, s.id);
  for (const h of [ch.id, ...(await db.query('SELECT DISTINCT human_id id FROM pacts WHERE active AND ethereal_id=$1', [ch.id])).rows.map((r: any) => r.id)]) await dropReserved(db, h);   // réservé à son ancienne race
  await db.query('DELETE FROM character_deaths WHERE character_id=$1', [ch.id]);   // une mort ne sert qu'à une transformation
  const z = await spawnZone(db, race), c = await freeCell(db, z.m, z.x, z.y, z.r);
  await db.query('UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE character_id=$1', [ch.id, z.m, c.x, c.y]);
  await log(db, ch.id, `Devient ${r.name}`);
  return { ok: true, race, name: r.name };
}
/**
 * Suppression d'un personnage (par son compte) : tout ce qui lui appartient disparaît ; pactes et fidélités rompus (bonus retirés
 * aux deux parties), objets divins rendus (sans détenteur), constructions sans propriétaire. Refus s'il dirige une guilde.
 */
export async function deleteCharacter(db: any, id: number) {
  if ((await db.query('SELECT 1 FROM guilds WHERE leader_id=$1', [id])).rowCount) fail(409, 'Ce personnage dirige une guilde : transmettez-la ou dissolvez-la d’abord');
  await expireBuffs(db, `character_id=$1 OR source IN (SELECT 'pact:' || p.id FROM pacts p WHERE $1 IN (p.human_id, p.ethereal_id, p.requested_by)) OR source IN (SELECT 'faith:' || f.id FROM faiths f WHERE $1 IN (f.follower_id, f.god_id))`, [id]);
  const linked = (await db.query('SELECT DISTINCT human_id id FROM pacts WHERE active AND ethereal_id=$1', [id])).rows.map((r: any) => r.id);
  for (const q of ['DELETE FROM pacts WHERE $1 IN (human_id, ethereal_id, requested_by)', 'DELETE FROM faiths WHERE $1 IN (follower_id, god_id)',
    'UPDATE divine_items SET holder_character_id=NULL WHERE holder_character_id=$1', 'UPDATE buildings SET owner_id=NULL WHERE owner_id=$1',
    'DELETE FROM market_listings WHERE seller_id=$1', 'DELETE FROM conversation_participants WHERE character_id=$1', 'DELETE FROM history_action WHERE character_id=$1',
    'DELETE FROM character_monster WHERE character_id=$1', 'DELETE FROM character_items WHERE character_id=$1', 'DELETE FROM character_spells WHERE character_id=$1',
    'DELETE FROM positions WHERE character_id=$1 OR summon_id IN (SELECT id FROM summons WHERE owner_id=$1)', 'DELETE FROM characters WHERE id=$1'])
    await db.query(q, [id]);
  for (const h of linked) if (h !== id) await dropReserved(db, h);
  return { ok: true };
}
