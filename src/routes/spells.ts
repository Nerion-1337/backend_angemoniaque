import { NEXT_SQL } from '../game/entityLevels.js';
import { def, router, z, P } from '../lib/route.js'; import { tx, ownChar, fail, log, dist, posOf } from '../lib/db.js'; import { freeCell } from '../game/spawn.js'; import { castSummon, ride } from '../game/spellSummon.js'; import { bagRoom } from '../game/bag.js';
import { actor, spend, spendDivine } from '../game/movement.js'; import { maxSummons } from '../game/stats.js'; import { terrain } from '../game/terrain.js'; import { targetAt, applyDamage } from '../game/combatlib.js'; import { applyArmor, hitChanceOn, rng } from '../game/rules.js'; import { broadcast } from '../realtime/ws.js'; import { combatEvent } from '../lib/events.js'; import { Effects, pickTargets, applyEffects, isSelf, affectsTargets } from '../game/spellEffects.js'; import { payCond } from '../game/conditions.js'; import { loadTarget } from '../game/combatlib.js'; import { isHarmful } from '../game/spellEffects.js'; import { gainXp, gainSummonXp, summonEarns } from '../game/xp.js'; import { SPELLS_OF } from '../game/structTypes.js'; import { checkPeace, zoneAt, peaceMsg } from '../game/gates.js';
/** Sorts lançables : appris, liés (mode actif) à un objet ÉQUIPÉ ou à un bâtiment à soi (entity_spells), et capacités actives du
 *  type de monstre de l'invocation MONTÉE ou contrôlée (monster_spells, payées par elle). */
/** Sorts lançables. Créature CONTRÔLÉE : seulement ses capacités (type + propres), plus aucun sort du joueur (appris, objets, bâtiments) ;
 *  sinon les sorts du joueur + les capacités de sa monture. */
const CASTABLE = `SELECT s.*, src.source FROM spells s JOIN (
    SELECT spell_id, 'appris' source FROM character_spells WHERE character_id=$1 AND NOT EXISTS (SELECT 1 FROM characters k WHERE k.id=$1 AND k.controlled_summon_id IS NOT NULL)
    UNION SELECT es.spell_id, 'objet : ' || i.name FROM entity_spells es JOIN character_items ci ON ci.item_id=es.ref_id JOIN items i ON i.id=es.ref_id
      WHERE es.kind='item' AND es.mode='active' AND ci.character_id=$1 AND ci.equipped_slot IS NOT NULL AND NOT EXISTS (SELECT 1 FROM characters k WHERE k.id=$1 AND k.controlled_summon_id IS NOT NULL)
    UNION SELECT es.spell_id, 'bâtiment : ' || b.name FROM entity_spells es JOIN buildings b ON ${SPELLS_OF} JOIN positions bp ON bp.building_id=b.id
      JOIN positions me ON me.character_id=$1 AND me.map_id=bp.map_id AND GREATEST(abs(me.coord_x-bp.coord_x), abs(me.coord_y-bp.coord_y)) <= 1
      WHERE es.kind='building' AND es.mode='active' AND b.owner_id=$1 AND NOT EXISTS (SELECT 1 FROM characters k WHERE k.id=$1 AND k.controlled_summon_id IS NOT NULL)
    UNION SELECT ms.spell_id, 'capacité : ' || sm.name FROM monster_spells ms JOIN summons sm ON sm.monster_id=ms.monster_id
      JOIN characters ch ON sm.id = COALESCE(ch.controlled_summon_id, ch.riding_summon_id) WHERE ms.mode='active' AND ch.id=$1
    UNION SELECT ss.spell_id, 'capacité : ' || sm.name FROM summon_spells ss JOIN summons sm ON sm.id=ss.summon_id
      JOIN characters ch ON sm.id = COALESCE(ch.controlled_summon_id, ch.riding_summon_id) WHERE ss.mode='active' AND ch.id=$1
  ) src ON src.spell_id=s.id`;
import { teleportInfo, planTeleport, doTeleport } from '../game/teleport.js'; import { raceBlock, peaceRaces } from '../game/racePvp.js'; import { checkReserved, racesOf, reserved } from '../game/raceAccess.js';
import { cellTaken, isAirLoco, setAirborne } from '../game/layers.js';
export const spells = router();
/** Capacité d'une créature ou d'un bâtiment : attribuée par l'admin, la race du joueur ne compte pas. */
const creature = (source: unknown) => /^(capacité|bâtiment)/.test(String(source));
def(spells, 'get', '/spells/{characterId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId')), races = await racesOf(db, me);
  return { spells: (await db.query(`SELECT DISTINCT ON (s.id) s.*, GREATEST(0, EXTRACT(EPOCH FROM cd.ready_at - now()))::int cooldown_left_s, EXISTS (SELECT 1 FROM character_spells x WHERE x.character_id=$1 AND x.spell_id=s.id) learned, ${NEXT_SQL('spells', 's')} next_level,
      EXISTS (SELECT 1 FROM monsters t WHERE s.effects->'summon'->>'kind'='monster' AND t.id=(s.effects->'summon'->>'refId')::int AND t.mountable) summon_mountable
      FROM (${CASTABLE}) s LEFT JOIN spell_cooldowns cd ON cd.character_id=$1 AND cd.spell_id=s.id ORDER BY s.id`, [me.id])).rows.map((s: any) => ({ ...s, reserved: !creature(s.source) && reserved(s.usable_by, races) })), maxSummons: await maxSummons(db, me), active: (await db.query('SELECT count(*)::int n FROM summons WHERE owner_id=$1', [me.id])).rows[0].n }; }));
/** Délai avant de relancer : refus tant que spell_cooldowns n'est pas échu, puis échéance = maintenant + spells.cooldown_h. Le délai
 *  après la mort d'une invocation (monsters.resummon_delay_h) est posé par le trigger de la migration 43. */
export const fmtWait = (s: number) => { const t = Math.ceil(s / 60), h = Math.floor(t / 60), m = t % 60; return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${Math.max(1, m)} min`; };   // minutes arrondies au total (jamais « 47 h 60 »)
async function useCooldown(db: any, me: any, sp: any) {
  const { rows: [cd] } = await db.query('SELECT GREATEST(0, EXTRACT(EPOCH FROM ready_at - now()))::int s FROM spell_cooldowns WHERE character_id=$1 AND spell_id=$2', [me.id, sp.id]);
  if (cd?.s > 0) fail(409, `${sp.name} n'est pas encore disponible : encore ${fmtWait(cd.s)}`);
  if (Number(sp.cooldown_h) > 0) await db.query(`INSERT INTO spell_cooldowns(character_id,spell_id,ready_at) VALUES ($1,$2,now()+make_interval(secs => $3::numeric * 3600))
    ON CONFLICT (character_id,spell_id) DO UPDATE SET ready_at=EXCLUDED.ready_at`, [me.id, sp.id, sp.cooldown_h]);
}
/**
 * Lancer un sort (moteur v2, migration 63) : délai de relance, conditions (prix du lanceur), énergie (et énergie divine), puis effets
 * sur la case visée (portée ; portée 0 = soi-même), camp selon les races qui peuvent s'attaquer sur cette carte ; invocation sur la case choisie.
 */
def(spells, 'post', '/spells/cast', z.object({ characterId: z.number(), spellId: z.number(), x: z.number().int().optional(), y: z.number().int().optional(), ride: z.boolean().optional(),
  teleport: z.object({ mapId: z.number().int(), x: z.number().int(), y: z.number().int() }).optional() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), a = await actor(db, me);
  const { rows: [sp] } = await db.query(`${CASTABLE} WHERE s.id=$2 ORDER BY (src.source LIKE 'capacité%') DESC LIMIT 1`, [me.id, b.spellId]); if (!sp) fail(404, 'Sort inconnu');
  if (!creature(sp.source)) await checkReserved(db, me, sp.usable_by, sp.name);   // race (ou pacte avec elle) exigée (migration 9G)
  await useCooldown(db, me, sp);   // annulé avec la transaction si le sort échoue
  // Capacité de l'invocation montée : payée par elle ; créature contrôlée : elle paie déjà tout (spend).
  const payer = String(sp.source).startsWith('capacité') && a.mount && !a.sm ? 'mount' : 'action';
  const e = Effects.parse(sp.effects ?? {}), from = { x: a.mp.coord_x, y: a.mp.coord_y };
  const self = isSelf(e), center = self ? from : { x: b.x ?? from.x, y: b.y ?? from.y };
  if (!self && Math.max(Math.abs(center.x - from.x), Math.abs(center.y - from.y)) > Math.max(e.range, e.summon && !affectsTargets(e) ? 1 : 0)) fail(409, `Cible hors de portée (${e.range} case(s) max)`);
  let targets: any[] = [];
  // bouclier d'un joueur sur une structure (2026-12-04) : la sienne, de sa guilde, de sa race ; « tous » : toute structure ; « ennemis » : aucune
  let shieldBs: any[] = [];
  if (e.shield && e.affects !== 'enemies') {
    const { shieldsBuilding } = await import('../game/shields.js'), r = e.target === 'area' ? e.radius : 0;
    const { rows: bs } = await db.query(`SELECT b.id, b.name, b.owner_id, b.data, oc.race orace, oc.guild_id oguild FROM positions p JOIN buildings b ON b.id=p.building_id LEFT JOIN characters oc ON oc.id=b.owner_id
      WHERE p.map_id=$1 AND p.coord_x BETWEEN $2 AND $3 AND p.coord_y BETWEEN $4 AND $5 AND NOT b.is_type AND b.destroyed_at IS NULL`, [a.mp.map_id, center.x - r, center.x + r, center.y - r, center.y + r]);
    shieldBs = bs.filter((bd: any) => shieldsBuilding(e.affects, me, bd));
  }
  if (affectsTargets(e)) {
    const r = e.target === 'area' ? e.radius : 0;
    const { rows: ps } = await db.query('SELECT * FROM positions WHERE map_id=$1 AND coord_x BETWEEN $2 AND $3 AND coord_y BETWEEN $4 AND $5 AND item_id IS NULL AND (character_id IS NOT NULL OR monsters_id IS NOT NULL OR summon_id IS NOT NULL)',
      [a.mp.map_id, center.x - r, center.x + r, center.y - r, center.y + r]);
    const all = (await Promise.all(ps.map((p: any) => loadTarget(db, p)))).filter(Boolean) as any[];
    targets = pickTargets(e, me, center, all, a.sm?.id, await peaceRaces(a.mp.map_id, me.race));
    if (isHarmful(e)) {   // personnages protégés par le bâtiment qu'ils occupent ; zones de paix des structures
      const { modeBlock, actorEnt } = await import('../game/attackModes.js'), mine = await modeBlock(db, actorEnt(me, a), null, 'spell'); if (mine && targets.some(t => !(t.kind === 'character' && t.id === me.id))) fail(403, mine);   // lanceur : sorts offensifs permis ?
      const ok = [], why: string[] = []; for (const t of targets) { const no = t.kind === 'character' && t.id === me.id ? null : await modeBlock(db, null, t, 'spell') ?? await raceBlock(db, a.mp.map_id, me, t); if (no) why.push(no); else ok.push(t); }
      if (targets.length && !ok.length) fail(403, why[0] ?? 'Cible protégée contre les sorts');
      const pz = await zoneAt(db, 'peace_radius', a.mp.map_id, a.mp.coord_x, a.mp.coord_y); if (pz) fail(403, peaceMsg('vous êtes', pz));
      targets = []; for (const t of ok) if ((t.kind === 'character' && t.id === me.id) || !(await zoneAt(db, 'peace_radius', a.mp.map_id, t.pos.coord_x, t.pos.coord_y, t.kind === 'building' ? t.id : 0))) targets.push(t);
      if (ok.length && !targets.length) fail(403, 'Attaque annulée : la cible est dans une zone de non-combat');
    }
    if (!targets.length && !e.summon && !shieldBs.length) fail(409, 'Aucune cible valable');   // bouclier : une structure alliée suffit
  }
  // Téléportation (migration 98) : destination vérifiée avant tout paiement ; son énergie remplace celle du sort (prorata, migration 99).
  const tp = e.teleport || e.worldTeleport ? b.teleport ?? fail(400, 'Choisissez sur la carte où vous téléporter') : null, energy = tp ? await planTeleport(db, a, e, sp.energy_cost ?? 0, tp) : sp.energy_cost ?? 0;
  const paid = await payCond(db, me, sp.conditions, `spell:${sp.id}`, sp.name);   // conditions : prix du lanceur (ressources, objets, PV, caractéristiques)
  await spendDivine(db, me, sp.divine_energy_cost ?? 0, a, payer);   // énergie divine : payée comme l'énergie (créature contrôlée : elle)
  await spend(db, me, a, energy, payer);
  const results: any[] = [];
  // Esquive (2026-12-04) : un sort offensif suit l'équation d'agilité contre un personnage, un monstre ou une invocation ; une structure n'esquive pas.
  const casterAgi = isHarmful(e) ? (await (await import('./combat.js')).attacker(db, me, a)).agility : 0;
  for (const t of targets) {
    const other = !(t.kind === 'character' && t.id === me.id), hit = isHarmful(e) && other ? hitChanceOn(casterAgi, t) : 100;
    if (isHarmful(e) && other && t.kind === 'monster') await (await import('../game/monsterAi.js')).noteThreat(db, t.id, me.id);   // migration 74
    if (hit < 100 && rng.roll() >= hit) { results.push({ target: t.name, effect: `esquive (${hit} % de toucher)` }); if (t.kind === 'character') await log(db, t.id, `Esquive le sort ${sp.name} de ${me.pseudo}`); continue; }
    results.push({ target: t.name, effect: await applyEffects(db, me, sp.id, e, t) });
  }
  for (const bd of shieldBs) { await (await import('../game/shields.js')).putShield(db, 'building', bd.id, sp.id, e.shield!.max, e.shield!.regen, e.durationH); results.push({ target: bd.name, effect: `bouclier ${e.shield!.max}${e.shield!.regen ? ` (+${e.shield!.regen}/h)` : ''}` }); }
  const made: { summonId?: number } = {};
  if (e.summon) results.push({ target: me.pseudo, effect: await castSummon(db, me, a.mp, { ...e.summon, durationH: e.durationH }, sp.id, !!b.ride && !a.sm, affectsTargets(e) ? undefined : { x: b.x, y: b.y }, e.range, made) });
  if (tp) { await doTeleport(db, me, a, tp); results.push({ target: a.sm?.name ?? me.pseudo, effect: `se téléporte en (${tp.x}, ${tp.y})${energy ? ` (−${energy} énergie)` : ''}` }); }
  await (await import('../game/upkeep.js')).startUpkeep(db, me.id, sp, e.durationH ?? 0, made.summonId ?? null);   // entretien par heure (migration 79)
  if (!affectsTargets(e) && !e.summon && !tp) results.push({ target: me.pseudo, effect: 'aucun effet' });
  // Dernier sort lancé par le personnage lui-même : condition de passage de rang (migration 9D).
  if (!a.sm && !String(sp.source).startsWith('capacité')) await db.query('UPDATE characters SET last_spell_id=$2, last_spell_at=now() WHERE id=$1', [me.id, sp.id]);
  // XP du sort (spells.xp_use) : une fois par lancer, pondérée par l'écart de rang avec la première cible autre que soi.
  const xpT = targets.find(t => !(t.kind === 'character' && t.id === me.id));   // lancé par une invocation qui gagne de l'XP : l'XP est la sienne (migration 80)
  const xp = a.sm && await summonEarns(db, a.sm) ? await gainSummonXp(db, a.sm, sp.xp_use ?? 0, xpT) : await gainXp(db, me.id, sp.xp_use ?? 0, xpT);
  await log(db, me.id, `${sp.name} : ${results.map(x => `${x.target} ${x.effect}`).join(' ; ')}${paid ? ` (prix : ${paid})` : ''}`.slice(0, 300));
  for (const t of targets) broadcast(a.mp.map_id, combatEvent(t.id, false));
  if (e.summon || !targets.length) broadcast(a.mp.map_id, { type: 'spell' });
  if (tp) { broadcast(a.mp.map_id, tp.mapId === a.mp.map_id ? { type: 'moved' } : { type: 'left', characterId: me.id }); if (tp.mapId !== a.mp.map_id) broadcast(tp.mapId, { type: 'moved' }); }
  return { ok: true, results, xp, paid: paid || undefined };
}));
/** Carte de téléportation d'un sort : départ, distance et énergie, mondes accessibles et leurs portes. */
def(spells, 'get', '/spells/{characterId}/teleport/{spellId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId'));
  const { rows: [sp] } = await db.query(`${CASTABLE} WHERE s.id=$2 LIMIT 1`, [me.id, P(c, 'spellId')]); if (!sp) fail(404, 'Sort inconnu');
  const e = Effects.parse(sp.effects ?? {}); if (!e.teleport && !e.worldTeleport) fail(409, 'Ce sort ne téléporte pas');
  return { name: sp.name, ...(await teleportInfo(db, await actor(db, me), e, sp.energy_cost ?? 0)) }; }));
def(spells, 'get', '/summons/{characterId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId'));
  return (await db.query(`SELECT s.*, p.coord_x x, p.coord_y y, (s.id=$2) controlled, (s.id=$3) ridden, (s.recalled_at IS NOT NULL) reserve, COALESCE(t.mountable, false) mountable
    FROM summons s LEFT JOIN positions p ON p.summon_id=s.id LEFT JOIN monsters t ON t.id=s.monster_id WHERE s.owner_id=$1 ORDER BY s.id`, [me.id, me.controlled_summon_id ?? -1, me.riding_summon_id ?? -1])).rows; }));
/** L'invocation est à lui, et sa race (ou un pacte) lui permet de s'en servir. */
async function mine(db: any, me: any, id: number) {
  const { rows: [s] } = await db.query('SELECT s.name, t.usable_by FROM summons s LEFT JOIN monsters t ON t.id=s.monster_id WHERE s.id=$1 AND s.owner_id=$2', [id, me.id]);
  if (!s) fail(404, 'Invocation introuvable'); await checkReserved(db, me, s.usable_by, s.name);
}
def(spells, 'post', '/summons/control', z.object({ characterId: z.number(), summonId: z.number().nullable() }), (c, b) => tx(async db => {      // prendre le contrôle / revenir au héros
  const me = await ownChar(db, c, b.characterId); if (b.summonId !== null) await mine(db, me, b.summonId);
  if (b.summonId !== null && b.summonId === me.riding_summon_id) fail(409, 'Vous êtes monté sur cette invocation : descendez pour la contrôler');
  if (b.summonId !== null && (await db.query('SELECT 1 FROM summons WHERE id=$1 AND recalled_at IS NOT NULL', [b.summonId])).rowCount) fail(409, 'Cette invocation est en réserve : faites-la revenir d\'abord');
  await db.query('UPDATE characters SET controlled_summon_id=$2 WHERE id=$1', [me.id, b.summonId]); return { ok: true };
}));
def(spells, 'post', '/summons/ride', z.object({ characterId: z.number(), summonId: z.number() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); if (me.controlled_summon_id) fail(409, 'Revenez d\'abord à votre héros');
  await ride(db, me, b.summonId); return { ok: true };
}));
/** Décoller / se poser (migration 78) : invocation du joueur dont le type combine le vol avec un autre déplacement. */
def(spells, 'post', '/summons/{id}/air', z.object({ characterId: z.number(), air: z.boolean() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId);
  const { rows: [s] } = await db.query('SELECT s.*, COALESCE(p.map_id, (SELECT map_id FROM positions WHERE character_id=$2)) map_id FROM summons s LEFT JOIN positions p ON p.summon_id=s.id WHERE s.id=$1 AND s.owner_id=$2', [P(c, 'id'), me.id]);
  if (!s) fail(404, 'Invocation introuvable'); if (s.recalled_at) fail(409, `${s.name} est en réserve`);
  const r = await setAirborne(db, 'summon', s.id, b.air);
  if (r.changed) { await log(db, me.id, `${s.name} ${b.air ? 'décolle' : 'se pose'}${r.cost ? ` (-${r.cost} énergie)` : ''}`); broadcast(s.map_id, { type: 'moved' }); }
  return { ok: true, airborne: b.air, cost: r.cost };
}));
/** Descendre : l'invocation reprend une case libre voisine du cavalier. Pas en eau profonde (le cavalier s'y noierait). */
def(spells, 'post', '/summons/dismount', z.object({ characterId: z.number() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), mp = await posOf(db, me.id);
  if (!me.riding_summon_id) fail(409, 'Vous n\'êtes pas monté');
  if (terrain(mp.coord_x, mp.coord_y, mp.map_id).kind === 'deep') fail(409, 'Impossible de descendre en eau profonde');
  // la monture RESTE sur la case ; le personnage descend sur une case libre voisine (au sol)
  const cell = await freeCell(db, mp.map_id, mp.coord_x, mp.coord_y, 1, false, { x: mp.coord_x, y: mp.coord_y });
  await db.query('UPDATE characters SET riding_summon_id=NULL WHERE id=$1', [me.id]);
  await db.query('UPDATE positions SET coord_x=$2, coord_y=$3 WHERE character_id=$1', [me.id, cell.x, cell.y]);
  await db.query('INSERT INTO positions(map_id,coord_x,coord_y,summon_id) VALUES ($1,$2,$3,$4)', [mp.map_id, mp.coord_x, mp.coord_y, me.riding_summon_id]);
  broadcast(mp.map_id, { type: 'moved' }); return { ok: true };
}));
/** Rappeler (migration 56) : l'invocation quitte la carte et passe en réserve ; vie, énergie et sorts sont gardés, le tick continue de
 *  la régénérer. Elle compte toujours dans la limite d'invocations. Montée : descendre d'abord. */
def(spells, 'post', '/summons/{id}/recall', z.object({ characterId: z.number() }), (c, b) => tx(async db => { const me = await ownChar(db, c, b.characterId);
  const { rows: [s] } = await db.query('SELECT s.*, p.map_id FROM summons s LEFT JOIN positions p ON p.summon_id=s.id WHERE s.id=$1 AND s.owner_id=$2', [P(c, 'id'), me.id]);
  if (!s) fail(404, 'Invocation introuvable'); if (s.recalled_at) fail(409, `${s.name} est déjà en réserve`);
  if (s.id === me.riding_summon_id) fail(409, 'Descendez d\'abord de votre monture');
  await db.query('DELETE FROM positions WHERE summon_id=$1', [s.id]); await db.query('UPDATE summons SET recalled_at=now() WHERE id=$1', [s.id]); await db.query('DELETE FROM spell_upkeeps WHERE summon_id=$1', [s.id]);
  if (me.controlled_summon_id === s.id) await db.query('UPDATE characters SET controlled_summon_id=NULL WHERE id=$1', [me.id]);
  await log(db, me.id, `Rappelle ${s.name}`); if (s.map_id) broadcast(s.map_id, { type: 'moved' }); return { ok: true };
}));
/** Faire revenir une invocation en réserve : posée sur une case libre à côté du héros, avec sa vie et son énergie (régénérées depuis). */
def(spells, 'post', '/summons/{id}/return', z.object({ characterId: z.number() }), (c, b) => tx(async db => { const me = await ownChar(db, c, b.characterId);
  const { rows: [s] } = await db.query('SELECT s.*, t.locomotion FROM summons s LEFT JOIN monsters t ON t.id=s.monster_id WHERE s.id=$1 AND s.owner_id=$2', [P(c, 'id'), me.id]);
  if (!s) fail(404, 'Invocation introuvable'); await mine(db, me, s.id); if (!s.recalled_at) fail(409, `${s.name} n'est pas en réserve`);
  const mp = await posOf(db, me.id), cell = await freeCell(db, mp.map_id, mp.coord_x, mp.coord_y, 1, isAirLoco(s.locomotion));
  await db.query('INSERT INTO positions(map_id,coord_x,coord_y,summon_id) VALUES ($1,$2,$3,$4)', [mp.map_id, cell.x, cell.y, s.id]);
  await db.query('UPDATE summons SET recalled_at=NULL WHERE id=$1', [s.id]);
  await log(db, me.id, `Fait revenir ${s.name}`); broadcast(mp.map_id, { type: 'moved' }); return { ok: true };
}));
/** Équipement d'une invocation (migration 61) : parties équipables de son type, équipement porté (propre / du type), sac du propriétaire. */
def(spells, 'get', '/summons/{id}/gear/{characterId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId'));
  const { rows: [sm] } = await db.query('SELECT s.*, t.name type_name, t.model, t.icon, t.locomotion FROM summons s LEFT JOIN monsters t ON t.id=s.monster_id WHERE s.id=$1 AND s.owner_id=$2', [P(c, 'id'), me.id]); if (!sm) fail(404, 'Invocation introuvable');
  const G = await import('../game/summonGear.js'), slots = await G.summonSlots(db, sm), st = await G.summonStats(db, sm);
  const worn = (await db.query(`SELECT si.slot, i.id, i.name, i.slot item_slot, i.rarity, i.armor, i.magic_armor, i.strength_bonus, i.agility_bonus, i.weapon_damage, i.two_handed, true own, GREATEST(0, EXTRACT(EPOCH FROM (si.equipped_at + make_interval(secs => $3::numeric * 3600) - now())))::int lock_seconds FROM summon_items si JOIN items i ON i.id=si.item_id WHERE si.summon_id=$1
    UNION ALL SELECT me.slot, i.id, i.name, i.slot, i.rarity, i.armor, i.magic_armor, i.strength_bonus, i.agility_bonus, i.weapon_damage, i.two_handed, false, 0 FROM monster_equips me JOIN items i ON i.id=me.item_id WHERE me.monster_id=$2`, [sm.id, sm.monster_id ?? -1, await G.summonLockH()])).rows;
  const bag = (await db.query(`SELECT i.id, i.name, i.slot, i.two_handed, i.rarity, i.armor, i.magic_armor, i.strength_bonus, i.agility_bonus, i.weapon_damage, sum(ci.qty)::int qty FROM character_items ci JOIN items i ON i.id=ci.item_id
    WHERE ci.character_id=$1 AND NOT ci.in_chest AND ci.equipped_slot IS NULL GROUP BY i.id ORDER BY i.name`, [me.id])).rows.map((i: any) => ({ ...i, fits: G.fitSlots(i, slots) }));
  return { summon: { id: sm.id, name: sm.name, type_name: sm.type_name, model: sm.model, icon: sm.icon, reserve: !!sm.recalled_at, hp_current: sm.hp_current, hp_max: sm.hp_max, energy_current: sm.energy_current, energy_max: sm.energy_max, recovery: sm.recovery, ...st, weapon: st.weapon?.name ?? null },
    slots, worn, bag, lockHours: await G.summonLockH() };
}));
def(spells, 'post', '/summons/{id}/equip', z.object({ characterId: z.number(), itemId: z.number().int(), slot: z.string().max(20) }), (c, b) => tx(async db => { const me = await ownChar(db, c, b.characterId);
  const { rows: [sm] } = await db.query('SELECT * FROM summons WHERE id=$1 AND owner_id=$2', [P(c, 'id'), me.id]); if (!sm) fail(404, 'Invocation introuvable');
  await (await import('../game/summonGear.js')).equipSummon(db, me, sm, b.itemId, b.slot); return { ok: true }; }));
def(spells, 'post', '/summons/{id}/unequip', z.object({ characterId: z.number(), slot: z.string().max(20) }), (c, b) => tx(async db => { const me = await ownChar(db, c, b.characterId);
  const { rows: [sm] } = await db.query('SELECT * FROM summons WHERE id=$1 AND owner_id=$2', [P(c, 'id'), me.id]); if (!sm) fail(404, 'Invocation introuvable');
  await (await import('../game/summonGear.js')).unequipSummon(db, me, sm, b.slot); return { ok: true }; }));
/** Ramasser un objet au sol (sa case ou une case voisine), dans le sac. */
def(spells, 'post', '/actions/pickup', z.object({ characterId: z.number(), itemId: z.number().int(), x: z.number().int(), y: z.number().int() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), mp = await posOf(db, me.id);
  if (Math.max(Math.abs(b.x - mp.coord_x), Math.abs(b.y - mp.coord_y)) > 1) fail(409, 'Approchez-vous (case voisine) pour ramasser');
  const r = await db.query('DELETE FROM positions WHERE id=(SELECT id FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3 AND item_id=$4 LIMIT 1) RETURNING item_id', [mp.map_id, b.x, b.y, b.itemId]);
  if (!r.rowCount) fail(404, 'Rien de tel au sol ici');
  if (await bagRoom(db, me.id) <= 0) fail(409, 'Sac plein');
  await db.query('INSERT INTO character_items(character_id,item_id,qty) VALUES ($1,$2,1)', [me.id, b.itemId]);
  const { rows: [it] } = await db.query('SELECT name FROM items WHERE id=$1', [b.itemId]); await log(db, me.id, `Ramasse ${it?.name ?? 'un objet'}`); broadcast(mp.map_id, { type: 'moved' });
  return { ok: true, name: it?.name };
}));
// Pas de « libérer » : une invocation se rappelle (réserve) ; elle disparaît à sa mort ou, sans équipement, reposée (spellSummon.forgetRested).
// Expérience des invocations (migration 80) : paliers et amélioration avec l'XP de l'invocation (type « gagne de l'XP »).
def(spells, 'get', '/summons/{id}/upgrades/{characterId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId'));
  return (await import('../game/summonXp.js')).summonUpgrades(db, P(c, 'id'), me.id); }));
def(spells, 'post', '/summons/{id}/upgrade/{stat}', z.object({ characterId: z.number() }), (c, b) => tx(async db => { const me = await ownChar(db, c, b.characterId);
  return (await import('../game/summonXp.js')).upgradeSummon(db, P(c, 'id'), me.id, c.req.param('stat')); }));
