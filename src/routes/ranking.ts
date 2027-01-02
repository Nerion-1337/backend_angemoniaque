import { def, router } from '../lib/route.js'; import { rarities } from '../game/rarities.js'; import { tx, pool, fail } from '../lib/db.js'; import { raceSvg, DATA_URL } from '../game/avatars.js'; import { imageUrl } from '../game/shop.js'; import { raceGuide } from '../game/raceGuide.js';
/**
 * Classement public (sans compte, comme le forum) : tous les personnages non bloqués, triés par rang puis XP (puis ancienneté).
 * Affiche pseudo, rang, race, guilde et la miniature de l'avatar (`has_portrait` ; image servie par `GET /ranking/portrait/{pseudo}`). Pagination `page` / `size` (25 par défaut, 100 max) ; `around=<pseudo>` ouvre la page
 * de ce personnage. Filtres `race`, `rank` (palier ; plusieurs valeurs séparées par des virgules), `guild` (nom ; `-` = sans guilde) : la place affichée reste la place générale.
 * GET /ranking/guild?name= : présentation publique d'une guilde et ses membres.
 */
export const ranking = router();
const BASE = `FROM characters c JOIN specializations s ON s.id=c.specialization_id LEFT JOIN guilds g ON g.id=c.guild_id LEFT JOIN races rc ON rc.key=c.race WHERE NOT c.blocked`;
const ORDER = 's.current_rank DESC, c.xp DESC, c.id ASC';
/** Tous les joueurs avec leur place GÉNÉRALE (`pos`), puis filtrés : races et paliers (`rank`) — plusieurs, séparés par des virgules —,
 *  guilde (nom, `-` = sans guilde). */
const ALL = `SELECT row_number() OVER (ORDER BY ${ORDER})::int pos, c.pseudo, c.race, rc.name race_name, s.name rank_name, s.current_rank, g.name guild, (c.portrait IS NOT NULL) has_portrait ${BASE}`;
const filterOf = (q: (k: string) => string | undefined) => {
  const w: string[] = [], v: any[] = [], race = q('race'), rank = q('rank'), guild = q('guild');
  const races = (race ?? '').split(',').filter(Boolean).slice(0, 20), ranks = (rank ?? '').split(',').filter(Boolean).map(Number).filter(Number.isInteger).slice(0, 50);
  if (races.length) w.push(`race=ANY($${v.push(races)}::text[])`);
  if (ranks.length) w.push(`current_rank=ANY($${v.push(ranks)}::int[])`);
  if (guild === '-') w.push('guild IS NULL'); else if (guild) w.push(`guild=$${v.push(guild)}`);
  return { where: w.length ? `WHERE ${w.join(' AND ')}` : '', v };
};
def(ranking, 'get', '/ranking', null, c => tx(async db => {
  const size = Math.min(100, Math.max(1, Math.trunc(Number(c.req.query('size'))) || 25)), f = filterOf(k => c.req.query(k) || undefined), n = f.v.length;
  const total = (await db.query(`SELECT count(*)::int n FROM (${ALL}) x ${f.where}`, f.v)).rows[0].n, pages = Math.max(1, Math.ceil(total / size));
  let page = Math.max(1, Math.trunc(Number(c.req.query('page'))) || 1), mine: number | null = null;
  const around = c.req.query('around');
  if (around) {
    const { rows: [r] } = await db.query(`SELECT pos, i FROM (SELECT x.*, row_number() OVER (ORDER BY pos)::int i FROM (${ALL}) x ${f.where}) y WHERE pseudo=$${n + 1}`, [...f.v, around]);
    if (r) { mine = r.pos; page = Math.ceil(r.i / size); }
  }
  page = Math.min(page, pages);
  const { rows } = await db.query(`SELECT * FROM (${ALL}) x ${f.where} ORDER BY pos LIMIT $${n + 1} OFFSET $${n + 2}`, [...f.v, size, (page - 1) * size]);
  const filters = {
    races: (await db.query('SELECT key, name, color FROM races WHERE active ORDER BY id')).rows,   // toutes les races actives (une race ajoutée en admin y apparaît)
    ranks: (await db.query(`SELECT s.current_rank rank, string_agg(DISTINCT s.name, ' / ' ORDER BY s.name) names ${BASE} GROUP BY 1 ORDER BY 1`)).rows,
    guilds: (await db.query(`SELECT DISTINCT g.name ${BASE} AND g.name IS NOT NULL ORDER BY 1`)).rows.map((r: any) => r.name),
  };
  return { total, page, pages, size, position: mine, rows, filters };
}));
/** Présentation publique d'une guilde (nom cliquable partout) : nom, tag, logo, devise, description, membres non bloqués. */
/** Public : couleur de chaque race active (appliquée partout en jeu : pastilles, noms, carte, bordures). */
def(ranking, 'get', '/ranking/races', null, async () => (await pool.query('SELECT key, name, color FROM races WHERE active ORDER BY id')).rows);
/** Public : page « Races & rangs » — présentation, caractéristiques et conditions, sans ce que l'admin masque (game/raceGuide.ts). */
def(ranking, 'get', '/ranking/guide', null, () => raceGuide(pool));
/** Public : raretés (clé, libellé, couleur), dans l'ordre d'affichage — appliquées partout en jeu. */
def(ranking, 'get', '/ranking/rarities', null, () => rarities());
def(ranking, 'get', '/ranking/guild', null, c => tx(async db => {
  const { rows: [g] } = await db.query(`SELECT g.id, g.name, g.tag, COALESCE(${imageUrl()}, g.logo) logo, g.mantra, g.description FROM guilds g LEFT JOIN cosmetics c ON c.id=g.crest_id WHERE g.name=$1`, [c.req.query('name') ?? '']);
  if (!g) fail(404, 'Guilde introuvable');
  const members = (await db.query(`SELECT c.pseudo, c.race, rc.name race_name, s.name rank_name, r.name guild_rank, COALESCE(r.is_leader, false) leader
    FROM characters c LEFT JOIN specializations s ON s.id=c.specialization_id LEFT JOIN races rc ON rc.key=c.race LEFT JOIN guild_ranks r ON r.id=c.guild_rank_id
    WHERE c.guild_id=$1 AND NOT c.blocked ORDER BY COALESCE(r.is_leader, false) DESC, r.sort_order NULLS LAST, c.pseudo`, [g.id])).rows;
  const { id, ...pub } = g; return { ...pub, members };
}));
/** Avatar d'un joueur (public) : son image, sinon l'avatar par défaut de sa race (admin), sinon l'avatar dessiné de la race ; 404 si inconnu. */
const img = (c: any, m: RegExpExecArray) => c.body(Buffer.from(m[2], 'base64'), 200, { 'content-type': m[1], 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' });
const svg = (c: any, s: string) => c.body(s, 200, { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" });
ranking.get('/ranking/portrait/:pseudo', async c => {
  const { rows: [r] } = await pool.query('SELECT c.portrait, c.race, rc.default_portrait, rc.color FROM characters c LEFT JOIN races rc ON rc.key=c.race WHERE c.pseudo=$1 AND NOT c.blocked', [c.req.param('pseudo')]);
  if (!r) return c.body(null, 404);
  const m = DATA_URL.exec(r.portrait ?? '') ?? DATA_URL.exec(r.default_portrait ?? '');
  return m ? img(c, m) : svg(c, raceSvg(r.race, r.color));
});
/** Avatar par défaut d'une race (admin, aperçu ; personnages sans image). */
ranking.get('/ranking/race-avatar/:race', async c => {
  const { rows: [r] } = await pool.query('SELECT key, default_portrait, color FROM races WHERE key=$1', [c.req.param('race')]);
  if (!r) return c.body(null, 404);
  const m = DATA_URL.exec(r.default_portrait ?? ''); return m ? img(c, m) : svg(c, raceSvg(r.key, r.color));
});
