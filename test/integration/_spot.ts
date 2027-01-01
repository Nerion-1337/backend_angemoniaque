import { terrain } from '../../src/game/terrain';
/** Case de plaine au hasard, entourée de plaine, sans personne à moins de `r` cases ni structure à moins de 12 (zones de sorts, de paix) :
 *  l'emplacement d'un test ne dépend ni du relief ni de ce que les autres fichiers ont posé. */
export async function quietSpot(pool: any, map: number, r = 4) {
  const { rows: [m] } = await pool.query('SELECT width w, height h FROM maps WHERE id=$1', [map]);
  for (let i = 0; i < 5000; i++) {
    const x = 5 + Math.floor(Math.random() * (m.w - 10)), y = 5 + Math.floor(Math.random() * (m.h - 10));
    if ([-1, 0, 1].some(dx => [-1, 0, 1].some(dy => terrain(x + dx, y + dy, map).kind !== 'plain'))) continue;
    if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=$1 AND GREATEST(abs(coord_x-$2), abs(coord_y-$3)) <= CASE WHEN building_id IS NULL THEN $4::int ELSE 12 END LIMIT 1', [map, x, y, r])).rowCount) return { x, y };
  }
  throw new Error('aucun emplacement tranquille');
}
