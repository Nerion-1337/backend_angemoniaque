import { fail, log } from '../lib/db.js'; import { applySpec, DEAD_MAP } from './divine.js'; import { cfgNum } from './content.js';
/**
 * Places d'un rang (migration 9E) : nombre fixe (`max_population_count`) ou % de tous les personnages (arrondi au supérieur).
 * Rang complet : la place se prend à un détenteur présent au Monde des Morts, celui qui y est depuis le plus longtemps
 * (règle générale `rank_dethrone`, active par défaut).
 */
export const rankCap = (s: any, total: number) => s.max_population_count != null ? Number(s.max_population_count) : Math.ceil(Number(s.max_population_percent) / 100 * total);
const usage = async (db: any, id: number) => (await db.query('SELECT (SELECT count(*)::int FROM characters) total, (SELECT count(*)::int FROM characters WHERE specialization_id=$1) cur', [id])).rows[0];
const isFull = async (db: any, s: any) => { const u = await usage(db, s.id); return u.cur + 1 > rankCap(s, u.total); };
export const dethroneOn = async () => (await cfgNum('rank_dethrone', true as any)) as any !== false;
const deadHolder = async (db: any, specId: number, lock = false) => !(await dethroneOn()) ? undefined : (await db.query(`SELECT c.* FROM characters c JOIN positions p ON p.character_id=c.id
  WHERE c.specialization_id=$1 AND p.map_id=$2 ORDER BY p.map_since, c.id LIMIT 1${lock ? ' FOR UPDATE OF c' : ''}`, [specId, DEAD_MAP])).rows[0];
/** Place au rang visé : libre, à prendre à un détenteur au Monde des Morts, ou aucune. */
export async function placeAt(db: any, next: any): Promise<'free' | 'dethrone' | 'full'> {
  return !(await isFull(db, next)) ? 'free' : await deadHolder(db, next.id) ? 'dethrone' : 'full';
}
/**
 * Fait entrer `ch` au rang `next` (conditions déjà vérifiées et payées). Rang complet : le détenteur mort depuis le plus longtemps
 * est rétrogradé — `needPrevious` (le passage exige le rang précédent) : il prend la place laissée par `ch` ; sinon premier rang
 * inférieur où une place est libre, au pire le rang minimum. S'il n'avait ce rang que temporairement, il retrouve son vrai rang.
 */
export async function enterRank(db: any, ch: any, next: any, needPrevious: boolean) {
  await db.query("SELECT pg_advisory_xact_lock(hashtext('rank_places'))");   // deux passages simultanés : la dernière place n'est donnée qu'une fois
  const loser = await isFull(db, next) ? await deadHolder(db, next.id, true) ?? fail(409, 'Rang complet : aucune place libre, et aucun de ses détenteurs n’est au Monde des Morts') : null;
  await applySpec(db, ch.id, next.id);
  if (!loser) return null;
  const { rows: lower } = await db.query('SELECT * FROM specializations WHERE race=$1 AND current_rank<$2 ORDER BY current_rank DESC, id', [next.race, next.current_rank]);
  const real = Number(loser.temp_rank?.stats?.specialization_id);
  let to = lower.find((s: any) => s.id === (real || (needPrevious ? ch.specialization_id : null)));
  if (!to) { for (const s of lower) if (!(await isFull(db, s))) { to = s; break; } }
  to ??= lower.at(-1);
  await applySpec(db, loser.id, to.id);
  await db.query('UPDATE characters SET temp_rank=NULL WHERE id=$1', [loser.id]);
  await log(db, loser.id, `${ch.pseudo} prend votre rang de ${next.name} pendant votre séjour au Monde des Morts : vous devenez ${to.name}`);
  return { pseudo: loser.pseudo, rank: to.name };
}
