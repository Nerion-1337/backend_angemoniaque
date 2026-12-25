import { fail, log } from '../lib/db.js'; import { chestState, extraSlots } from './bag.js';
/**
 * Capitale de guilde (2026-12-04) : structure `kind = capital` avec `data.guildCapital` ; même interface que la capitale de race
 * (boutique, marché, coffre), réservée aux membres de la guilde de son propriétaire (`data.guild_id`, fixé à la construction / à
 * l'attribution). Si le propriétaire quitte la guilde (ou en est exclu), elle passe au Chef, qui reçoit le contenu du COFFRE DE GUILDE de
 * l'ancien propriétaire (objets, ressources, or) fusionné avec le sien ; ce qui dépasse ses capacités est supprimé. Le coffre de la
 * capitale de race est un autre coffre (migration 68), jamais touché ici.
 */
export const isGuildCapital = (b: any) => b?.kind === 'capital' && !!b?.data?.guildCapital;
/** Guilde d'une capitale de guilde posée pour un propriétaire (refus sans guilde). */
export async function guildOf(db: any, ownerId: number) {
  const { rows: [c] } = await db.query('SELECT guild_id FROM characters WHERE id=$1', [ownerId]);
  if (!c?.guild_id) fail(409, 'Une capitale de guilde exige un propriétaire membre d\'une guilde');
  return Number(c.guild_id);
}
/** Coffre DE GUILDE de `from` versé dans celui de `to` (migration 68) : dans la limite de ses emplacements et de son plafond d'or ; le reste est supprimé. */
export async function mergeChest(db: any, from: number, to: number, guildId?: number) {
  const dest = await chestState(db, to, 'guild'); let room = dest.size - dest.used;
  const { rows: items } = await db.query("SELECT ctid::text, item_id FROM character_items WHERE character_id=$1 AND in_chest AND chest_kind='guild' ORDER BY item_id", [from]);
  let moved = 0, lost = 0;
  for (const it of items) { if (room > 0) { await db.query('UPDATE character_items SET character_id=$2 WHERE ctid=$1::tid', [it.ctid, to]); room--; moved++; } else { await db.query('DELETE FROM character_items WHERE ctid=$1::tid', [it.ctid]); lost++; } }
  const { rows: [f] } = await db.query('SELECT guild_chest_resources res, guild_chest_gold gold FROM characters WHERE id=$1', [from]);
  const res: Record<string, number> = { ...(dest.resources ?? {}) };
  for (const [k, q0] of Object.entries(f.res ?? {})) {
    let q = Number(q0) || 0; while (q > 0 && extraSlots(res, k, q, dest.st) > room) q--;   // ce qui tient
    if (q) { room -= extraSlots(res, k, q, dest.st); res[k] = (Number(res[k]) || 0) + q; }
  }
  const { rows: [t] } = await db.query('SELECT guild_chest_gold gold, race FROM characters WHERE id=$1', [to]);
  const cap = (await (await import('../routes/market.js')).chestLimits(db, t.race, 'guild', guildId)).goldPerSlot * dest.size, gold = Math.max(0, Math.min(Number(f.gold) || 0, cap - (Number(t.gold) || 0)));
  await db.query('UPDATE characters SET guild_chest_resources=$2, guild_chest_gold=guild_chest_gold+$3 WHERE id=$1', [to, JSON.stringify(res), gold]);
  await db.query("UPDATE characters SET guild_chest_resources='{}', guild_chest_gold=0 WHERE id=$1", [from]);
  return { moved, lost, gold };
}
/** Le personnage quitte (ou est exclu de) sa guilde : ses capitales de cette guilde passent au Chef, avec son coffre. */
export async function onLeaveGuild(db: any, charId: number, guildId: number) {
  const { rows: caps } = await db.query("SELECT id, name FROM buildings WHERE owner_id=$1 AND kind='capital' AND (data->>'guildCapital')::boolean AND (data->>'guild_id')::int=$2", [charId, guildId]);
  if (!caps.length) return null;
  const { rows: [chef] } = await db.query(`SELECT c.id FROM characters c JOIN guild_ranks r ON r.id=c.guild_rank_id WHERE c.guild_id=$1 AND r.is_leader AND c.id<>$2 ORDER BY c.id LIMIT 1`, [guildId, charId]);
  if (!chef) { await db.query('UPDATE buildings SET owner_id=NULL WHERE id = ANY($1)', [caps.map((b: any) => b.id)]); return null; }
  await db.query('UPDATE buildings SET owner_id=$2 WHERE id = ANY($1)', [caps.map((b: any) => b.id), chef.id]);
  const m = await mergeChest(db, charId, chef.id, guildId);
  await log(db, chef.id, `Reçoit ${caps.map((b: any) => b.name).join(', ')} et le coffre de l'ancien propriétaire (${m.moved} objet(s), ${m.gold} or${m.lost ? `, ${m.lost} objet(s) en trop supprimé(s)` : ''})`);
  await log(db, charId, `Quitte la guilde : ${caps.map((b: any) => b.name).join(', ')} et le contenu du coffre reviennent au Chef`);
  return { chef: chef.id, ...m };
}
/** Capitale de guilde détruite (2026-12-24) : si la guilde n'a plus AUCUNE capitale debout, le coffre de guilde de chacun de ses
 *  membres est perdu (objets, ressources, or) et ses places achetées en or reviennent à la taille de départ de la capitale. Les places
 *  payées (guild_chest_paid_slots, migration 97) sont gardées : elles vaudront pour la prochaine capitale. Tant qu'une autre capitale
 *  de la guilde tient, rien n'est perdu (coffre commun à toutes les capitales de la guilde). */
export async function onCapitalDestroyed(db: any, b: any) {
  if (!isGuildCapital(b) || !b.data?.guild_id) return null;
  const gid = Number(b.data.guild_id);
  const { rowCount: standing } = await db.query("SELECT 1 FROM buildings WHERE kind='capital' AND NOT is_type AND destroyed_at IS NULL AND id<>$2 AND (data->>'guildCapital')::boolean AND (data->>'guild_id')::int=$1 AND EXISTS (SELECT 1 FROM positions p WHERE p.building_id=buildings.id)", [gid, b.id]);
  if (standing) return null;
  const start = (await (await import('../routes/market.js')).chestLimits(db, '', 'guild', gid)).start;
  const { rows: members } = await db.query('SELECT id FROM characters WHERE guild_id=$1', [gid]), ids = members.map((m: any) => m.id);
  await db.query("DELETE FROM character_items WHERE character_id = ANY($1) AND in_chest AND chest_kind='guild'", [ids]);
  await db.query("UPDATE characters SET guild_chest_gold=0, guild_chest_resources='{}', guild_chest_size=$2 WHERE id = ANY($1)", [ids, start]);
  for (const id of ids) await log(db, id, `${b.name} détruite : la guilde n'a plus de capitale, le contenu de votre coffre de guilde est perdu`);
  return { members: ids.length };
}
