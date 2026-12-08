import { fail } from '../lib/db.js'; import { occupiableAt, ATTACK_LABEL, type AttackKind } from './buildingCell.js'; import { activeMount } from './movement.js';
/**
 * Modes d'attaque par élément (2026-12-04, migration 67) : chaque structure occupable (`occupant_attack`) et chaque type de monstre
 * (`attack_modes`) dit, pour le corps à corps, la distance et les sorts, si on peut attaquer ET être attaqué ainsi (les deux sens).
 * S'appliquent : à l'occupant de la case de la structure ; au CAVALIER monté sur une créature de ce type (pas à la créature elle-même).
 * Toute entité en vol (positions.air, migration 78) : pas de corps à corps, ni donné ni reçu.
 * Absent ou vrai = permis. Remplace la règle générale « pas de corps à corps en hauteur ».
 */
type Ent = { kind: string; id: number; row?: any; pos?: any };
/** Modes du type d'un monstre (une instance suit son prototype). */
const monsterModes = async (db: any, id: number) => (await db.query(
  "SELECT p.attack_modes FROM monsters m JOIN monsters p ON p.id = COALESCE(NULLIF(m.data->>'prototype','')::int, m.id) WHERE m.id=$1", [id])).rows[0]?.attack_modes ?? {};
/** Restrictions qui pèsent sur une entité : [{ by, modes }]. */
export async function restrictions(db: any, e: Ent) {
  const out: { by: string; modes: Record<string, boolean> }[] = [];
  if (e.kind === 'building') return out;
  const b = e.pos ? await occupiableAt(db, e.pos.map_id, e.pos.coord_x, e.pos.coord_y) : null;
  if (b) out.push({ by: b.name, modes: b.occupant_attack ?? {} });
  // Modes du type de monstre (admin) : pour le CAVALIER monté sur une créature de ce type, plus pour la créature elle-même (2026-12-08).
  if (e.kind === 'character') { const m = await activeMount(db, e.id); if (m?.monster_id) out.push({ by: m.name, modes: await monsterModes(db, m.monster_id) }); }
  // En vol (couche des airs, migration 78) : ni corps à corps donné ni reçu ; distance et sorts seulement. Au sol : tout.
  if (e.pos?.air) out.push({ by: 'En vol', modes: { melee: false } });
  return out;
}
/** Raison du refus (ou null) : l'attaquant ne peut pas attaquer ainsi, ou la cible ne peut pas être attaquée ainsi. */
export async function modeBlock(db: any, attacker: Ent | null, target: Ent | null, kind: AttackKind) {
  if (attacker) for (const r of await restrictions(db, attacker)) if (r.modes[kind] === false) return `${r.by} : impossible d'attaquer ${ATTACK_LABEL[kind]}`;
  if (target) for (const r of await restrictions(db, target)) if (r.modes[kind] === false) return `Protégé par ${r.by} : impossible de l'attaquer ${ATTACK_LABEL[kind]}`;
  return null;
}
export async function checkModes(db: any, attacker: Ent | null, target: Ent, kind: AttackKind) { const no = await modeBlock(db, attacker, target, kind); if (no) fail(403, no); }
/** L'acteur d'un personnage (créature contrôlée ou lui-même) en entité. */
export const actorEnt = (me: any, a: any): Ent => (a.sm ? { kind: 'summon', id: a.sm.id, row: a.sm, pos: a.mp } : { kind: 'character', id: me.id, row: me, pos: a.mp });
