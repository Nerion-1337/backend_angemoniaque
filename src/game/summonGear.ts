import { fail, log } from '../lib/db.js'; import { equipLockH } from './content.js'; import { computeCharacterDamage } from './rules.js'; import { bagRoom } from './bag.js';
/**
 * Équipement propre à une invocation (migration 61, `summon_items`) : pris dans le SAC de son propriétaire, sur les parties
 * équipables de son type (`monster_slots`), avec les mêmes règles d'emplacement que le personnage (GROUP, arme à deux mains).
 * Il s'ajoute à l'équipement du type (`monster_equips`). À sa mort (ou à l'échéance d'une invocation temporaire), il tombe au
 * sol sur sa case (`positions.item_id`), ramassable par tous.
 */
const GROUP: Record<string, string[]> = { weapon: ['weapon_main', 'weapon_off'], shield: ['weapon_off'], head: ['head'], chest: ['chest'], foot: ['foot'], amulet: ['amulet'],
  ring: ['ring_l', 'ring_r'], bracelet: ['bracelet_l', 'bracelet_r'] };
/** Emplacements où un objet peut aller sur cette invocation (pur) : ceux de son type compatibles avec l'objet. */
export const fitSlots = (item: { slot: string; two_handed?: boolean }, allowed: string[]) => (item.two_handed ? ['weapon_main'] : GROUP[item.slot] ?? []).filter(s => allowed.includes(s));
export async function summonSlots(db: any, sm: any): Promise<string[]> {
  if (!sm.monster_id) return [];
  return (await db.query('SELECT slot FROM monster_slots WHERE monster_id=$1', [sm.monster_id])).rows.map((r: any) => r.slot);
}
/** Caractéristiques de l'invocation avec son équipement propre et celui de son type : armure, armure magique, force, agilité, dégâts. */
export async function summonStats(db: any, sm: any) {
  const { rows } = await db.query(`SELECT i.*, si.slot equipped FROM summon_items si JOIN items i ON i.id=si.item_id WHERE si.summon_id=$1
    UNION ALL SELECT i.*, me.slot equipped FROM monster_equips me JOIN items i ON i.id=me.item_id WHERE me.monster_id=$2`, [sm.id, sm.monster_id ?? -1]);
  const sum = (k: string) => rows.reduce((n: number, r: any) => n + (Number(r[k]) || 0), 0);
  const strength = (sm.strength ?? 0) + sum('strength_bonus'), weapon = rows.find((r: any) => r.equipped === 'weapon_main' && r.weapon_damage > 0) ?? rows.find((r: any) => r.equipped === 'weapon_off' && r.weapon_damage > 0);
  return { armor: (sm.armor ?? 0) + sum('armor'), magicArmor: (sm.magic_armor ?? 0) + sum('magic_armor'), strength, agility: (sm.agility ?? 0) + sum('agility_bonus'),
    damage: Math.max(sm.damage ?? 0, weapon ? computeCharacterDamage(strength, sum('req_strength'), weapon.weapon_damage) : 0), weapon: weapon ?? null };
}
/** L'invocation doit être à portée de main : montée, ou sur une case voisine du héros (pas en réserve). */
async function reachable(db: any, me: any, sm: any) {
  if (sm.recalled_at) fail(409, `${sm.name} est en réserve : faites-la revenir d'abord`);
  if (me.riding_summon_id === sm.id) return;
  const { rows: [p] } = await db.query('SELECT a.map_id=b.map_id AND GREATEST(abs(a.coord_x-b.coord_x), abs(a.coord_y-b.coord_y)) <= 1 ok FROM positions a, positions b WHERE a.character_id=$1 AND b.summon_id=$2', [me.id, sm.id]);
  if (!p?.ok) fail(409, `Approchez-vous de ${sm.name} (case voisine) pour l'équiper`);
}
export async function equipSummon(db: any, me: any, sm: any, itemId: number, slot: string) {
  await reachable(db, me, sm);
  const { rows: [it] } = await db.query('SELECT i.*, ci.ctid::text ctid, ci.qty FROM character_items ci JOIN items i ON i.id=ci.item_id WHERE ci.character_id=$1 AND ci.item_id=$2 AND NOT ci.in_chest AND ci.equipped_slot IS NULL LIMIT 1', [me.id, itemId]);
  if (!it) fail(404, 'Objet absent du sac');
  if (Array.isArray(it.usable_by) && it.usable_by.length && !it.usable_by.includes('monstre')) fail(403, `${it.name} ne peut pas être porté par un monstre`);   // migration 9G
  if (!fitSlots(it, await summonSlots(db, sm)).includes(slot)) fail(400, `${sm.name} ne peut pas porter cet objet à cet emplacement`);
  const worn = (await db.query('SELECT si.slot, i.two_handed FROM summon_items si JOIN items i ON i.id=si.item_id WHERE si.summon_id=$1', [sm.id])).rows;
  if (worn.some((w: any) => w.slot === slot)) fail(409, 'Emplacement occupé');
  if (it.two_handed && worn.some((w: any) => w.slot === 'weapon_off')) fail(409, 'Arme à deux mains : libérez d\'abord l\'autre main');
  if (slot === 'weapon_off' && worn.some((w: any) => w.slot === 'weapon_main' && w.two_handed)) fail(409, 'Arme à deux mains équipée : l\'autre main est occupée');
  if ((it.qty ?? 1) > 1) await db.query('UPDATE character_items SET qty=qty-1 WHERE ctid=$1::tid', [it.ctid]); else await db.query('DELETE FROM character_items WHERE ctid=$1::tid', [it.ctid]);
  await db.query('INSERT INTO summon_items(summon_id,item_id,slot) VALUES ($1,$2,$3)', [sm.id, it.id, slot]);
  await log(db, me.id, `Équipe ${sm.name} : ${it.name}`);
}
export async function unequipSummon(db: any, me: any, sm: any, slot: string) {
  await reachable(db, me, sm);
  const { rows: [w] } = await db.query(`SELECT si.item_id, i.name, GREATEST(0, EXTRACT(EPOCH FROM (si.equipped_at + make_interval(secs => $3::numeric * 3600) - now())))::int lock_s
    FROM summon_items si JOIN items i ON i.id=si.item_id WHERE si.summon_id=$1 AND si.slot=$2`, [sm.id, slot, await equipLockH('summon')]);
  if (!w) fail(404, 'Rien à cet emplacement');
  if (w.lock_s > 0) fail(409, `Équipement verrouillé : encore ${Math.floor(w.lock_s / 3600)} h ${String(Math.ceil((w.lock_s % 3600) / 60)).padStart(2, '0')} min`);   // même règle que le personnage (délai « monstre » des règles générales)
  if (await bagRoom(db, me.id) <= 0) fail(409, 'Sac plein');
  await db.query('DELETE FROM summon_items WHERE summon_id=$1 AND slot=$2', [sm.id, slot]);
  await db.query('INSERT INTO character_items(character_id,item_id,qty) VALUES ($1,$2,1)', [me.id, w.item_id]);
  await log(db, me.id, `Retire ${w.name} de ${sm.name}`);
}
/** Mort / échéance : l'équipement propre tombe au sol sur la case de l'invocation (avant la suppression de sa position). */
export async function dropSummonGear(db: any, summonId: number) {
  // sa case ; montée (sans position) : celle de son cavalier
  await db.query(`INSERT INTO positions(map_id,coord_x,coord_y,item_id) SELECT p.map_id, p.coord_x, p.coord_y, si.item_id FROM summon_items si
    JOIN positions p ON p.summon_id=si.summon_id OR (NOT EXISTS (SELECT 1 FROM positions q WHERE q.summon_id=si.summon_id) AND p.character_id=(SELECT id FROM characters WHERE riding_summon_id=si.summon_id LIMIT 1))
    WHERE si.summon_id=$1`, [summonId]);
}

export const summonLockH = () => equipLockH('summon');
