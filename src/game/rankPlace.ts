import { fail, log } from '../lib/db.js'; import { applySpec, DEAD_MAP } from './divine.js'; import { cfgNum } from './content.js';
/**
 * Places d'un rang : nombre fixe (`max_population_count`, migration 9E), ou % de tous les personnages, ou % d'une ou plusieurs races
 * (`max_population_races`, migration 9R) ; un % est arrondi au supérieur.
 * Rang complet : la place se prend à un détenteur présent au Monde des Morts, celui qui y est depuis le plus longtemps
 * (règle générale `rank_dethrone`, active par défaut).
 */
export const rankCap = (s: any, population: number) => s.max_population_count != null ? Number(s.max_population_count) : Math.ceil(Number(s.max_population_percent) * population / 100);
const usage = async (db: any, s: any) => (await db.query('SELECT (SELECT count(*)::int FROM characters WHERE $2::text[] IS NULL OR race=ANY($2)) total, (SELECT count(*)::int FROM characters WHERE specialization_id=$1) cur', [s.id, s.max_population_races ?? null])).rows[0];
/** L'arrivant compte dans la population de référence s'il y entre avec ce rang : création (`from` null) ou transformation depuis une race hors référence. */
const joins = (s: any, from?: string | null) => from === undefined ? 0 : s.max_population_races ? +(s.max_population_races.includes(s.race) && !s.max_population_races.includes(from)) : +(from === null);
/** Rang complet ? `from` : race quittée pour celle du rang, null = personnage en création, absent = déjà de cette race. */
export const isFull = async (db: any, s: any, from?: string | null) => { const u = await usage(db, s); return u.cur + 1 > rankCap(s, u.total + joins(s, from)); };
const lockPlaces = (db: any) => db.query("SELECT pg_advisory_xact_lock(hashtext('rank_places'))");   // deux passages simultanés : la dernière place n'est donnée qu'une fois
/** Entrée dans une race par son rang de départ (création, transformation) : il faut une place LIBRE, on n'y détrône personne. */
export async function assertRoom(db: any, s: any, from: string | null) {
  await lockPlaces(db); if (await isFull(db, s, from)) fail(409, `Le rang ${s.name} est complet : impossible de rejoindre cette race pour le moment`);
}
/** Places et occupants de chaque rang (admin). */
export async function placesOf(db: any, specs: any[]) {
  const races = (await db.query('SELECT race, count(*)::int n FROM characters GROUP BY race')).rows, used = (await db.query('SELECT specialization_id id, count(*)::int n FROM characters GROUP BY specialization_id')).rows;
  return specs.map(s => ({ ...s, places: rankCap(s, races.filter((r: any) => !s.max_population_races || s.max_population_races.includes(r.race)).reduce((t: number, r: any) => t + r.n, 0)), places_used: used.find((u: any) => u.id === s.id)?.n ?? 0 }));
}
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
  await lockPlaces(db);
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
