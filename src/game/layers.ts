/**
 * Couches d'une case (migration 46) : au plus un élément AU SOL et un élément DANS LES AIRS par case (`positions.air`, tenu par
 * trigger : monstre / invocation dont le type vole, personnage monté sur une invocation volante). Un bâtiment occupe les deux
 * couches (on ne le survole pas pour s'y poser) ; un objet au sol ne compte pas.
 */
export const isAirLoco = (l?: string[] | null) => !!l?.includes('air');
/** L'acteur (héros monté ou créature contrôlée) est-il dans les airs ? */
export const actorAir = (a: any) => !!(a?.mount ?? a?.loco)?.flying;
/** Une entité ou un bâtiment occupe-t-il déjà cette couche de la case ? `exceptPos` : position ignorée (déplacement). */
export async function cellTaken(db: any, mapId: number, x: number, y: number, air = false, exceptPos = 0) {
  return !!(await db.query(`SELECT 1 FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3 AND item_id IS NULL AND id<>$5
    AND (building_id IS NOT NULL OR air=$4)`, [mapId, x, y, air, exceptPos])).rowCount;
}
/** Vol EFFECTIF (migration 78) : type avec 'air' ET (seulement volant, ou en vol). Miroir SQL : loco_air(locomotion, airborne). */
export const effAir = (l?: string[] | null, airborne?: boolean | null) => { const k = l?.length ? l : ['land']; return k.includes('air') && (k.every(x => x === 'air') || airborne !== false); };
/** Le type combine le vol avec un autre déplacement : il peut décoller / se poser. */
export const canToggleAir = (l?: string[] | null) => !!l?.includes('air') && l.some(x => x !== 'air');
/** Se poser sur ce type de case : l'eau demande un aquatique, la terre un terrestre. */
export const landable = (kind: string, l: string[]) => (kind === 'shallow' || kind === 'deep' ? l.includes('water') : l.includes('land'));
/**
 * Décoller / se poser (migration 78) : monstre ou invocation dont le type combine le vol ; la case doit être libre sur l'autre couche,
 * praticable pour se poser ; coût `air_toggle_cost` du type, payé par la créature. Un monstre posé sur un volcan brûle (sauf insensible).
 */
export async function setAirborne(db: any, kind: 'monster' | 'summon', id: number, air: boolean) {
  const { fail } = await import('../lib/db.js'), { terrain } = await import('./terrain.js');
  const { rows: [c] } = await db.query(kind === 'monster'
    ? `SELECT m.id, m.name, m.airborne, m.energy_current, COALESCE(pr.locomotion, m.locomotion) loco, COALESCE(pr.air_toggle_cost, m.air_toggle_cost) cost,
         (m.ground_immune OR COALESCE(pr.ground_immune, false)) immune FROM monsters m LEFT JOIN monsters pr ON pr.id=NULLIF(m.data->>'prototype','')::int WHERE m.id=$1`
    : 'SELECT s.id, s.name, s.airborne, s.energy_current, t.locomotion loco, t.air_toggle_cost cost, true immune FROM summons s JOIN monsters t ON t.id=s.monster_id WHERE s.id=$1', [id]);
  if (!c) fail(404, 'Créature introuvable');
  if (!canToggleAir(c.loco)) fail(409, `${c.name} ne peut pas changer d'état : son type ne combine pas le vol avec un autre déplacement`);
  if (c.airborne === air) return { changed: false, cost: 0 };
  const { rows: [p] } = await db.query(kind === 'monster' ? 'SELECT * FROM positions WHERE monsters_id=$1'
    : 'SELECT * FROM positions WHERE summon_id=$1 OR character_id IN (SELECT id FROM characters WHERE riding_summon_id=$1) LIMIT 1', [id]);
  const kindAt = p ? terrain(p.coord_x, p.coord_y, p.map_id).kind : null;
  if (p && !air && !landable(kindAt!, c.loco)) fail(409, `${c.name} ne peut pas se poser ici`);
  if (p && await cellTaken(db, p.map_id, p.coord_x, p.coord_y, air, p.id)) fail(409, air ? 'Les airs sont occupés au-dessus de cette case' : 'La case au sol est occupée');
  const cost = Number(c.cost) || 0; if (cost > (c.energy_current ?? 0)) fail(409, `Énergie de ${c.name} insuffisante (${cost} requis)`);
  await db.query(`UPDATE ${kind === 'monster' ? 'monsters' : 'summons'} SET airborne=$2, energy_current=energy_current-$3 WHERE id=$1`, [id, air, cost]);
  if (kind === 'monster' && !air && !c.immune && kindAt === 'volcano') await (await import('./burn.js')).igniteMonster(db, id);
  return { changed: true, cost };
}
