import { def, router, z, P } from '../../lib/route.js'; import { pool, fail } from '../../lib/db.js'; import { audit } from '../../lib/audit.js'; import { bumpContent } from '../../game/content.js';
import { LEVEL_TABLES, levelsOf, addLevel, dropLevel, type LevelKind } from '../../game/entityLevels.js';
/** Niveaux (migration 81) : onglets « Niveau n » des fiches Objets, Sorts, Structures (types) et Monstres (types). */
export const levelRoutes = router();
const kindOf = (c: any) => { const k = c.req.param('kind'); if (!(k in LEVEL_TABLES)) fail(400, 'Genre inconnu'); return k as LevelKind; };
def(levelRoutes, 'get', '/admin/levels/{kind}/{id}', null, c => levelsOf(pool, kindOf(c), P(c, 'id')));
def(levelRoutes, 'post', '/admin/levels/{kind}/{id}', null, async c => { const k = kindOf(c), r = await addLevel(pool, k, P(c, 'id')); await bumpContent(); await audit(c, 'level.add', k, r.id, null, r); return r; });
def(levelRoutes, 'put', '/admin/levels/{kind}/{id}', z.object({ xpCost: z.number().int().min(0).max(1e9) }), async (c, b) => {
  const k = kindOf(c), { rowCount } = await pool.query(`UPDATE ${LEVEL_TABLES[k]} SET xp_cost=$2 WHERE id=$1 AND level_of IS NOT NULL`, [P(c, 'id'), b.xpCost]);
  if (!rowCount) fail(404, 'Niveau inconnu'); await bumpContent(); await audit(c, 'level.xp', k, P(c, 'id'), null, b); return { ok: true };
});
def(levelRoutes, 'delete', '/admin/levels/{kind}/{id}', null, async c => { const k = kindOf(c); await dropLevel(pool, k, P(c, 'id')); await bumpContent(); await audit(c, 'level.drop', k, P(c, 'id'), null, null); return { ok: true }; });
