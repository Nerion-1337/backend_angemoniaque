import { fail } from '../lib/db.js'; import { cellTaken, actorAir } from './layers.js'; import { stepCost } from './movement.js'; import { terrain } from './terrain.js'; import { ignite } from './burn.js'; import type { EffectsT } from './spellEffects.js';
/**
 * Sorts de téléportation (migrations 98 et 99). Leur énergie REMPLACE le paiement de `energy_cost`, qui en est le tarif :
 * - `teleport` : une case de la même carte, à `maxCells` au plus ; énergie = energy_cost × distance / maxCells, arrondie au supérieur.
 * - `worldTeleport` : une case d'un autre monde permis, à DOOR_RADIUS cases au plus d'une de ses portes (posée et visible) ; énergie = energy_cost.
 * - Les deux : `energy_cost` est le tarif de `teleport`, `worldTeleport.energy` celui du changement de monde. Dans l'autre monde, la zone autour des portes
 *   grandit de `maxCells` ; jusqu'à DOOR_RADIUS, seul `worldTeleport.energy` est payé ; au-delà s'ajoutent les cases en plus, au tarif de `teleport`.
 * Distances en cases (diagonale = 1), comme les portées. Case d'arrivée : sur la carte, praticable pour l'acteur, libre.
 */
export const DOOR_RADIUS = 20;
export const teleportCost = (t: { maxCells?: number } | null | undefined, energyCost: number, dist: number) => (t && dist > 0 ? Math.ceil((energyCost * dist) / t.maxCells!) : 0);
/** Énergie du changement de monde seul. */
const worldEnergy = (e: EffectsT, energyCost: number) => (e.teleport ? e.worldTeleport?.energy ?? 0 : energyCost);
const cheb = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const doorsOf = async (db: any, maps: number[]) => (await db.query(`SELECT p.map_id, b.name, p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id
  WHERE b.kind='door' AND NOT b.is_type AND b.visible AND p.map_id = ANY($1) ORDER BY b.id`, [maps])).rows as { map_id: number; name: string; x: number; y: number }[];
/** Ce que la carte de téléportation affiche : départ, sorts, mondes accessibles et leurs portes. */
export async function teleportInfo(db: any, a: any, e: EffectsT, energyCost: number) {
  const maps = a.sm ? [] : (e.worldTeleport?.maps ?? []).filter(m => m !== a.mp.map_id), doors = await doorsOf(db, maps);
  const { rows } = await db.query('SELECT id, width, height FROM maps WHERE id = ANY($1) ORDER BY id', [[a.mp.map_id, ...maps]]), here = rows.find((m: any) => m.id === a.mp.map_id);
  return { from: { mapId: a.mp.map_id, x: a.mp.coord_x, y: a.mp.coord_y, width: here.width, height: here.height }, teleport: e.teleport ?? null, energyCost, worldEnergy: worldEnergy(e, energyCost), doorRadius: DOOR_RADIUS,
    worlds: rows.filter((m: any) => m.id !== a.mp.map_id).map((m: any) => ({ ...m, doors: doors.filter(d => d.map_id === m.id).map(({ name, x, y }) => ({ name, x, y })) })) };
}
/** Vérifie la destination ; renvoie son coût en énergie. */
export async function planTeleport(db: any, a: any, e: EffectsT, energyCost: number, to: { mapId: number; x: number; y: number }) {
  const from = { x: a.mp.coord_x, y: a.mp.coord_y }; let cost: number;
  if (to.mapId === a.mp.map_id) {
    if (!e.teleport) fail(409, 'Ce sort mène dans un autre monde : choisissez-le d\'abord');
    const d = cheb(from, to); if (!d) fail(409, 'Vous êtes déjà sur cette case');
    if (d > e.teleport!.maxCells) fail(409, `Trop loin : ${d} cases (${e.teleport!.maxCells} au maximum)`);
    cost = teleportCost(e.teleport, energyCost, d);
  } else {
    if (!e.worldTeleport?.maps.includes(to.mapId)) fail(409, 'Ce sort ne mène pas dans ce monde');
    if (a.sm) fail(409, 'Revenez d\'abord à votre personnage pour changer de monde');
    const near = Math.min(...(await doorsOf(db, [to.mapId])).map(d => cheb(d, to))), max = DOOR_RADIUS + (e.teleport?.maxCells ?? 0);
    if (!(near <= max)) fail(409, `Choisissez une case à ${max} cases au plus d'une porte de ce monde`);
    cost = worldEnergy(e, energyCost) + teleportCost(e.teleport, energyCost, near - DOOR_RADIUS);
  }
  const { rows: [m] } = await db.query('SELECT width w, height h FROM maps WHERE id=$1', [to.mapId]);
  if (!m || to.x < 0 || to.y < 0 || to.x >= m.w || to.y >= m.h) fail(409, 'Hors de la carte');
  if (!isFinite(stepCost(terrain(to.x, to.y, to.mapId), { ...a, mp: { ...a.mp, map_id: to.mapId } }))) fail(409, 'Vous ne pouvez pas vous tenir sur cette case');
  if (await cellTaken(db, to.mapId, to.x, to.y, actorAir(a))) fail(409, 'Cette case est occupée');
  return cost;
}
/** Déplace l'acteur (personnage avec sa monture, ou créature contrôlée) ; mêmes suites qu'un déplacement : brûlure du volcan, zone d'une structure. */
export async function doTeleport(db: any, me: any, a: any, to: { mapId: number; x: number; y: number }) {
  await db.query(`UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE ${a.sm ? 'summon_id' : 'character_id'}=$1`, [a.sm ? a.sm.id : me.id, to.mapId, to.x, to.y]);
  if (terrain(to.x, to.y, to.mapId).burn && !a.sm) await ignite(db, me.id);
  await (await import('./structZone.js')).zoneEntry(db, a.sm ? 'summon' : 'character', a.sm ? a.sm.id : me.id);
}
