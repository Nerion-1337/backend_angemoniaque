import { OpenAPIHono } from '@hono/zod-openapi'; import { def, router, z, P } from '../lib/route.js'; import { pool, tx, ownChar, posOf, fail } from '../lib/db.js'; import { summonStats } from '../game/summonGear.js'; import { attackCost } from './combat.js';
import { statUpgradeCost, upgradeTier, multisOf, UPGRADABLE } from '../game/rules.js'; import { applySpec } from '../game/divine.js'; import { spawn } from '../game/spawn.js'; import { Kit, startRank, grantKit } from '../game/startKit.js'; import { rankOptions, rankUp, MODES } from '../game/rankUp.js'; import { activeMount, actor } from '../game/movement.js'; import { gearStats, maxSummons, statBreakdown } from '../game/stats.js'; import { weaponReach, attackRange } from '../game/reach.js'; import { chestLimits } from './market.js'; import { canUseDivineEnergy } from '../game/rules.js';
import { assertRoom, isFull } from '../game/rankPlace.js'; import { imageUrl } from '../game/shop.js'; import { dbRole } from '../middleware/auth.js'; import { cfgAll } from '../game/content.js'; import { evolutions, evolve, deleteCharacter } from '../game/raceEvolution.js'; import { gainXp, rankCombat } from '../game/xp.js'; import { log } from '../lib/db.js'; import { slotLimit, slotState } from '../game/shop.js';
export const characters = router();
/**
 * Règles de création (vérifiées côté serveur) : race existante, active et dotée d'un premier rang ;
 * pour un compte joueur : une seule race par compte, au plus races.max_per_account personnages de cette race
 * (NULL = illimité) et population de la race < races.max_total (NULL = illimité). Le compte admin est exempté.
 */
export async function checkCreation(db: any, acc: any, race: string) {
  const { rows: [r] } = await db.query('SELECT * FROM races WHERE key=$1', [race]);
  if (!r || !r.active) fail(400, 'Race indisponible');
  if (r.selectable === false && acc?.dbRole !== 'admin') fail(403, `${r.name} ne se choisit pas à la création : on le devient par transformation`);   // migration 54
  if (!(await db.query('SELECT 1 FROM specializations WHERE race=$1', [race])).rowCount) fail(409, 'Cette race n’a pas encore de rang');
  if (acc?.dbRole === 'admin') return r;   // rôle relu en base (jamais celui du jeton)
  const { rows: mine } = await db.query('SELECT race FROM characters WHERE account_id=$1', [acc.sub]);
  if (mine.some((m: any) => m.race !== race)) fail(400, 'Tous vos personnages partagent la même race');
  const st = await slotState(db, acc.sub), lim = slotLimit(r.max_per_account, st.extra, st.cap);   // places achetées (migration 71), plafond absolu
  if (lim != null && mine.length >= lim) fail(409, `${lim} personnage(s) ${r.name} maximum par compte${st.next ? ' : achetez une place supplémentaire' : ''}`);
  if (r.max_total != null && (await db.query('SELECT count(*)::int n FROM characters WHERE race=$1', [race])).rows[0].n >= r.max_total) fail(409, `Population maximale atteinte pour la race ${r.name}`);
  return r;
}
/** Races jouables pour CE compte : places restantes et raison d'un refus (écran de création). */
def(characters, 'get', '/characters/races', null, async c => {
  const acc = c.get('acc'), admin = (await dbRole(c)) === 'admin';
  const { rows: mine } = await pool.query('SELECT race FROM characters WHERE account_id=$1', [acc.sub]);
  const locked = admin ? null : mine[0]?.race ?? null, st = await slotState(pool, acc.sub);
  const { rows } = await pool.query(`SELECT r.key, r.name, r.color, r.max_per_account, r.max_total, r.selectable, r.start_kit,
      (SELECT count(*)::int FROM characters ch WHERE ch.race=r.key) population,
      EXISTS (SELECT 1 FROM specializations s WHERE s.race=r.key) has_rank
    FROM races r WHERE r.active AND (r.selectable OR $1) ORDER BY r.id`, [admin]);   // race réservée à l'évolution : invisible à la création (sauf admin)
  const closed = new Set<string>();   // rang de départ complet
  if (!admin) for (const r of rows) if (r.has_rank && await isFull(pool, await startRank(pool, r.key, Kit.safeParse(r.start_kit ?? {}).data ?? {}), null)) closed.add(r.key);
  return { admin, locked, count: mine.length, races: rows.map((r: any) => {
    const reason = !r.has_rank ? 'Pas encore de rang' : admin ? null
      : r.selectable === false ? 'Accessible par transformation seulement'
      : locked && locked !== r.key ? 'Une seule race par compte'
      : slotLimit(r.max_per_account, st.extra, st.cap) != null && mine.length >= slotLimit(r.max_per_account, st.extra, st.cap)! ? `${slotLimit(r.max_per_account, st.extra, st.cap)} personnage(s) maximum`
      : r.max_total != null && r.population >= r.max_total ? 'Population maximale atteinte' : closed.has(r.key) ? 'Rang de départ complet' : null;
    return { key: r.key, name: r.name, color: r.color, max: admin ? null : slotLimit(r.max_per_account, st.extra, st.cap), allowed: !reason, reason };
  }), slots: admin ? null : st };
});
def(characters, 'get', '/characters', null, async c => (await pool.query('SELECT c.id,c.pseudo,c.race,p.map_id,p.coord_x x,p.coord_y y FROM characters c LEFT JOIN positions p ON p.character_id=c.id WHERE c.account_id=$1 ORDER BY c.id', [c.get('acc').sub])).rows);
def(characters, 'post', '/characters', z.object({ pseudo: z.string().min(3, '3 caractères minimum').max(20, '20 caractères maximum').regex(/^[\p{L}0-9_-]+$/u, 'lettres, chiffres, _ et - uniquement'), race: z.string().max(40) }), (c, b) => tx(async db => {
  const race = await checkCreation(db, { ...c.get('acc'), dbRole: await dbRole(c) }, b.race);
  // Équipement de départ de la race (races.start_kit, réglé en admin) : rang, or, XP, ressources, objets, sorts, montures.
  const kit = Kit.safeParse(race.start_kit ?? {}).success ? Kit.parse(race.start_kit ?? {}) : {};
  const s = await startRank(db, b.race, kit); if ((await dbRole(c)) !== 'admin') await assertRoom(db, s, null);   // rang de départ complet : 409 (admin exempté, comme des autres limites)
  const { rows: [ch] } = await db.query(`INSERT INTO characters(account_id,pseudo,race,specialization_id,hp_current,hp_max,recovery,energy_current,energy_max,divine_energy_current,divine_energy_max,strength,agility,see,gold,xp)
    VALUES ($1,$2,$3,$4,$5,$5,$6,$7,$7,$8,$8,$9,$10,$11,$12,$13) RETURNING id`, [c.get('acc').sub, b.pseudo, b.race, s.id, s.hp_max, s.recovery, s.energy_max, s.divine_energy_max, s.strength, s.agility, s.see, kit.gold ?? 0, kit.xp ?? 0]);
  await db.query('UPDATE characters SET chest_size=$2 WHERE id=$1', [ch.id, (await chestLimits(db, b.race)).start]);   // coffre de départ réglé sur la capitale
  await spawn(db, ch.id, b.race);
  await grantKit(db, ch.id, kit);
  return ch;
}));
/** Suppression d'un personnage du compte (confirmée côté interface). */
def(characters, 'delete', '/characters/{id}', null, c => tx(async db => {
  const ch = await ownChar(db, c, P(c, 'id')); return deleteCharacter(db, ch.id);
}));
/** Évolution de race (migration 54) : races accessibles et ce qui manque ; puis évolution. */
def(characters, 'get', '/characters/{id}/evolutions', null, c => tx(async db => evolutions(db, await ownChar(db, c, P(c, 'id')))));
def(characters, 'post', '/characters/{id}/evolve', z.object({ race: z.string().max(40) }), (c, b) => tx(async db => evolve(db, await ownChar(db, c, P(c, 'id')), b.race)));
/** Passage au rang suivant par conditions (lot 3) : aperçu (conditions, ce qui manque, rang temporaire en cours) puis passage. */
def(characters, 'get', '/characters/{id}/rank-up', null, (c) => tx(async db => {
  const ch = await ownChar(db, c, P(c, 'id')), { names, options } = await rankOptions(db, ch);
  const list = options.map(o => ({ next: { id: o.next.id, name: o.next.name, rank: o.next.current_rank, prereq_xp: o.next.prereq_xp }, requirements: o.req, missing: o.missing, place: o.place }));
  return { temp: ch.temp_rank ?? null, ...(list[0] ?? { next: null, requirements: null, missing: null }), options: list, names };
}));
// Corps facultatif { mode, rankId } (définitif, rang suivant par défaut) : lu à la main, un POST sans corps reste valide.
def(characters, 'post', '/characters/{id}/rank-up', null, (c) => tx(async db => {
  const b = await c.req.json().catch(() => ({})), mode = b?.mode ?? 'permanent', rankId = b?.rankId ?? undefined;
  if (rankId !== undefined && !Number.isInteger(rankId)) fail(400, 'rankId : entier attendu');
  if (!(MODES as readonly string[]).includes(mode)) fail(400, 'mode : permanent ou temporary');
  return rankUp(db, await ownChar(db, c, P(c, 'id')), mode, rankId);
}));
/** Allure d'une invocation (migration 41) : design, icône et déplacement de son type de monstre. */
const summonLook = async (db: any, sm: any) => (sm.monster_id ? (await db.query('SELECT model, icon, locomotion FROM monsters WHERE id=$1', [sm.monster_id])).rows[0] : null) ?? {};
def(characters, 'get', '/characters/{id}', null, (c) => tx(async db => {
  const ch = await ownChar(db, c, P(c, 'id')), a = await actor(db, ch), mount = await activeMount(db, ch.id);
  await db.query('UPDATE accounts SET last_character_id=$2 WHERE id=$1 AND last_character_id IS DISTINCT FROM $2', [ch.account_id, ch.id]);   // dernier personnage joué (forum, migration 67)
  const g = await gearStats(db, ch); const au: any = a.aura ?? (await actor(db, { ...ch, controlled_summon_id: null })).aura ?? {};   // auras des structures où se tient le héros
  const st = { ...g, armor: g.armor + (au.armor ?? 0), magicArmor: g.magicArmor + (au.magicArmor ?? 0), strength: g.strength + (au.strength ?? 0), agility: g.agility + (au.agility ?? 0) };
  const { rows: [s] } = await db.query('SELECT s.name rank_name,s.current_rank,COALESCE(s.look,r.look) default_look FROM specializations s LEFT JOIN races r ON r.key=s.race WHERE s.id=$1', [ch.specialization_id]);
  const rc = await rankCombat(db, ch.id); Object.assign(s, { train_energy: rc.train_energy, train_xp: rc.train_xp });   // rang, sinon valeur générale
  const { rows: [m] } = await db.query('SELECT width,height FROM maps WHERE id=$1', [a.mp.map_id]); const { rows: [hp] } = await db.query('SELECT * FROM positions WHERE character_id=$1', [ch.id]);
  // Invocations : position (aucune si montée), montable / montée, allure et déplacement de leur type (migration 43).
  const summons = (await db.query(`SELECT s.*, p.coord_x x, p.coord_y y, COALESCE(t.mountable, false) mountable, (s.id = $2) ridden, (s.recalled_at IS NOT NULL) reserve, t.model, t.icon, t.locomotion, t.air_toggle_cost, COALESCE(t.xp_enabled, false) xp_enabled, (SELECT json_build_object('level', n.level, 'xp', n.xp_cost) FROM monsters n WHERE n.level_of=s.monster_id AND n.level=s.level+1) next_level, COALESCE(t.size, 1) size,
      EXISTS (SELECT 1 FROM monster_slots ms WHERE ms.monster_id=s.monster_id) equipable   -- parties équipables : fenêtre d'équipement
    FROM summons s LEFT JOIN positions p ON p.summon_id=s.id LEFT JOIN monsters t ON t.id=s.monster_id WHERE s.owner_id=$1 ORDER BY s.id`, [ch.id, ch.riding_summon_id ?? -1])).rows, sm = a.sm;
  const act = sm ? { kind: 'summon', id: sm.id, name: sm.name, hp_current: sm.hp_current, hp_max: sm.hp_max, energy_current: sm.energy_current, energy_max: sm.energy_max, recovery: sm.recovery, see: sm.see, ...(({ agility, strength, damage, armor, magicArmor }) => ({ agility, strength, damage, armor, magic_armor: magicArmor }))(await summonStats(db, sm)),   // + son équipement
      loco: a.loco ?? null, ...(await summonLook(db, sm)) }
    : { kind: 'hero', name: ch.pseudo, hp_current: ch.hp_current, hp_max: ch.hp_max, energy_current: ch.energy_current, energy_max: ch.energy_max, recovery: ch.recovery, see: a.see, agility: st.agility, strength: st.strength, damage: st.damage, armor: st.armor, magic_armor: st.magicArmor };
  const w = await weaponReach(db, ch.id);
  const scrolls = Object.fromEntries((await db.query("SELECT i.data->>'kind' k, count(*)::int n FROM character_items ci JOIN items i ON i.id=ci.item_id WHERE ci.character_id=$1 AND i.slot='scroll' AND NOT ci.in_chest GROUP BY 1", [ch.id])).rows.map((r: any) => [r.k, r.n]));
  const portrait = ch.avatar_id ? (await db.query(`SELECT ${imageUrl()} u FROM cosmetics c WHERE c.id=$1`, [ch.avatar_id])).rows[0]?.u ?? ch.portrait : ch.portrait;   // adresse plutôt que l'image : cette fiche est relue sans cesse
  return { ...ch, portrait, scrolls, rank: s, pos: { map_id: hp.map_id, x: hp.coord_x, y: hp.coord_y, ...m }, mount: mount ?? null, stats: st, hasDivine: canUseDivineEnergy(ch.race, s.rank_name), summons, map_players: ((await cfgAll()).map_players ?? []).includes(ch.race), maxSummons: await maxSummons(db, ch),
    actor: { ...act, pos: { map_id: a.mp.map_id, x: a.mp.coord_x, y: a.mp.coord_y, ...m } }, see_eff: a.see, range_eff: a.range,
    // portée d'attaque (migration 46) : mêlée = portée de l'arme seule ; à distance = portée du personnage (hauteur comprise) + arme − 1
    // effets par heure en cours sur l'acteur (sorts à durée, prix d'un sort) : montant, temps restant, origine
    dots: (await db.query(`SELECT COALESCE(s.name, 'Prix d''un sort ou d''un objet') name, d.damage_per_h, d.heal_per_h, GREATEST(0, EXTRACT(EPOCH FROM d.until - now()))::int left_s
      FROM spell_dots d LEFT JOIN spells s ON s.id=d.spell_id WHERE d.target_kind=$1 AND d.target_id=$2 AND d.until > now() ORDER BY d.until`, [sm ? 'summon' : 'character', sm ? sm.id : ch.id])).rows,
    // boucliers sur l'acteur (2026-12-04) : énergie, régénération, temps restant (null = sans fin)
    shields: await (await import('../game/shields.js')).shieldsOf(db, sm ? 'summon' : 'character', sm ? sm.id : ch.id),
    hourly: await (await import('./tick.js')).hourlyGains(db, ch.id),   // gains par heure (XP, or) et leur détail
    weapon: w, attack_cost: await attackCost(db, ch, a), attack_range: sm ? a.range : attackRange(a.range, w),
    breakdown: await statBreakdown(db, ch, st, sm ? await actor(db, { ...ch, controlled_summon_id: null }) : a, mount) };
}));
def(characters, 'get', '/characters/{id}/upgrades', null, (c) => tx(async db => {      // coûts par paliers (stat_cost_rules) pour l'onglet « Amélioration »
  const ch = await ownChar(db, c, P(c, 'id')); const { rows } = await db.query('SELECT * FROM stat_cost_rules ORDER BY base_xp_cost,stat');
  return rows.map((r: any) => { const n = ch.upgrades[r.stat] ?? 0; return { stat: r.stat, value: ch[r.stat], count: n, tier: upgradeTier(r, n), tiers: multisOf(r).length, untilNextTier: r.numb_up - (n % r.numb_up), nextCost: statUpgradeCost(r, n), needsDivine: r.stat === 'divine_energy_max' }; });
}));
const RESERVE: Record<string, string> = { hp_max: 'hp_current', energy_max: 'energy_current', divine_energy_max: 'divine_energy_current' };
/** Entraînement (migration 46) : le personnage (pas une créature contrôlée) dépense l'énergie réglée sur son rang et gagne l'XP du rang ;
 *  XP 0 = pas d'entraînement pour ce rang (409). */
def(characters, 'post', '/characters/{id}/train', null, (c) => tx(async db => {
  const ch = await ownChar(db, c, P(c, 'id')), r = await rankCombat(db, ch.id);
  if (ch.controlled_summon_id) fail(409, 'Revenez à votre personnage pour vous entraîner');
  if (!(r.train_xp > 0)) fail(409, 'Aucun entraînement pour votre rang');
  if (ch.energy_current < r.train_energy) fail(409, `Énergie insuffisante (${r.train_energy} requis)`);
  await db.query('UPDATE characters SET energy_current=energy_current-$2 WHERE id=$1', [ch.id, r.train_energy]);
  const xp = await gainXp(db, ch.id, r.train_xp); await log(db, ch.id, `Entraînement : +${xp} XP (−${r.train_energy} énergie)`);
  return { ok: true, xp, energy: r.train_energy };
}));
def(characters, 'post', '/characters/{id}/upgrade/{stat}', null, (c) => tx(async db => {
  const stat = c.req.param('stat'); if (!(UPGRADABLE as readonly string[]).includes(stat)) fail(400, 'Statistique inconnue');   // nom de colonne : liste fermée
  const ch = await ownChar(db, c, P(c, 'id'));
  const { rows: [r] } = await db.query('SELECT * FROM stat_cost_rules WHERE stat=$1', [stat]); if (!r) fail(400, 'Statistique inconnue');
  const bought = ch.upgrades[stat] ?? 0; const cost = statUpgradeCost(r, bought); if (ch.xp < cost) fail(409, `XP insuffisante (${cost})`);
  const pool_ = RESERVE[stat] ? `, ${RESERVE[stat]}=${RESERVE[stat]}+1` : '';   // vie / énergie max +1 → réserve actuelle +1 aussi
  await db.query(`UPDATE characters SET xp=xp-$2, ${stat}=${stat}+1${pool_}, upgrades=jsonb_set(upgrades,$3,$4::jsonb) WHERE id=$1`, [ch.id, cost, `{${stat}}`, String(bought + 1)]);
  return { ok: true, cost };
}));
// Avatar : choisi dans la boutique (/shop/use, /shop/checkout), plus de téléversement (migration 71).
def(characters, 'get', '/characters/{id}/history', null, (c) => tx(async db => {
  const ch = await ownChar(db, c, P(c, 'id')); return (await db.query('SELECT action,created_at FROM history_action WHERE character_id=$1 ORDER BY id DESC LIMIT 100', [ch.id])).rows;
}));
// Niveaux (migration 81) : monter un objet du sac, un sort appris, sa structure ou son invocation au niveau suivant, avec l'XP du personnage.
def(characters, 'post', '/levels/up', z.object({ characterId: z.number(), kind: z.enum(['item', 'spell', 'building', 'summon']), id: z.number().int() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); return (await import('../game/entityLevels.js')).levelUp(db, me, b.kind, b.id);
}));
