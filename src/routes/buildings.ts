import { NEXT_SQL } from '../game/entityLevels.js';
import { def, router, z, P } from '../lib/route.js'; import { tx, ownChar, fail, log, dist } from '../lib/db.js'; import { buildFrom } from '../game/structTypes.js'; import { zoneCast, zoneEntry, canInteract, ownerOnly, SCOPES, SCOPE_LABEL, AFFECTS_LABEL } from '../game/structZone.js'; import { freeCell } from '../game/spawn.js';
import { actor, travel } from '../game/movement.js'; import { activate, hasActivation, describeActivation } from '../game/activation.js'; import { Activations, activateWith, describe, missing, consumed, maxTimes } from '../game/structActivation.js'; import { doors, facing, syncGates } from '../game/gates.js'; import { pubDoor } from './divine.js'; import { SPELLS_OF } from '../game/structTypes.js'; import { Effects, pickTargets, applyEffects } from '../game/spellEffects.js'; import { loadTarget } from '../game/combatlib.js'; import { castSummon } from '../game/spellSummon.js'; import { terrain } from '../game/terrain.js'; import { broadcast } from '../realtime/ws.js'; import { checkBuildable } from '../game/gates.js'; import { repairCost, partialRepair } from '../game/structRepair.js'; import { resName } from '../game/deposits.js';
export const buildings = router();
/**
 * État d'une structure vu depuis une case adjacente (migration 49) : activée (jusqu'à quand / définitivement), éléments d'activation
 * (libellé, ce qui manque), conditions supplémentaires ; porte des mondes : portes en face et franchissement.
 */
async function near(db: any, me: any, id: number) {
  const a = await actor(db, me), { rows: [bd] } = await db.query(`SELECT b.*, p.map_id, p.coord_x, p.coord_y, COALESCE(b.open_until='infinity', false) forever,
    COALESCE(b.open_until > now(), false) active, CASE WHEN b.open_until='infinity' THEN NULL ELSE GREATEST(0, EXTRACT(EPOCH FROM b.open_until - now()))::int END open_in_s
    FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.id=$1`, [id]);
  if (!bd || bd.map_id !== a.mp.map_id || dist(a.mp, bd) > 1) fail(409, 'Trop loin (case adjacente requise)');
  return { a, bd };
}
/**
 * Points de structure et réparation (migrations 53-54) : `repair` = combinaisons au choix, chacune { ressource: quantité d'une
 * réparation totale } ; coût de chaque combinaison au prorata des points manquants, et ce qui manque dans le sac.
 */
const repairOpts = (bd: any): Record<string, number>[] => (Array.isArray(bd.repair) ? bd.repair : bd.repair && Object.keys(bd.repair).length ? [bd.repair] : []).filter((o: any) => Object.keys(o ?? {}).length);
const repairable = (bd: any) => !bd.invulnerable && repairOpts(bd).length > 0;
function repairState(bd: any, me: any) {
  const max = Number(bd.structure) || 0, hp = bd.structure_current == null ? max : Number(bd.structure_current), have = me.resources ?? {};
  const options = (repairable(bd) ? repairOpts(bd) : []).map((o, index) => {
    const cost = Object.entries(repairCost(o, hp, max)).map(([k, q]) => ({ resource: k, name: resName(k), qty: q, have: Number(have[k]) || 0 }));
    const none = cost.filter(x => x.have <= 0).map(x => x.name), p = partialRepair(cost, max - hp);   // sans aucune unité d'une ressource : impossible ; sinon au prorata
    const why = none.length ? `Il vous faut au moins : ${none.join(', ')}` : p.points < 1 ? 'Pas assez de ressources pour réparer 1 point' : null;
    return { index, cost, missing: why, points: why ? 0 : p.points, partial: !why && p.points < max - hp ? p.spend : null };
  });
  return { hp, hp_max: max, recovery: Number(bd.recovery) || 0, invulnerable: !!bd.invulnerable, repairable: repairable(bd), repair_options: options };
}
const WORLD_DOOR = (bd: any) => bd.kind === 'door' && ['human', 'demon', 'angel'].includes(bd.realm);
def(buildings, 'get', '/buildings/{id}/state/{characterId}', null, c => tx(async db => {
  const me = await ownChar(db, c, P(c, 'characterId')), { bd } = await near(db, me, P(c, 'id'));
  await ownerOnly(db, bd, me);   // fenêtre : propriétaire seul (sans propriétaire : tous)
  const list = Activations.safeParse(bd.activations ?? []), els = list.success ? list.data : [];
  const raceOk = !WORLD_DOOR(bd) || me.race === bd.realm;
  const elements = []; for (const [i, e] of els.entries()) elements.push({ index: i, kind: e.kind, consume: consumed(e), hours: e.hours, max_times: maxTimes(e), label: await describe(db, e), missing: await missing(db, me, e) });
  const out: any = { id: bd.id, name: bd.name, kind: bd.kind, model: bd.model, icon: bd.icon, race: bd.data?.race ?? null, realm: bd.realm, leads_to: bd.leads_to, active: bd.active, forever: bd.forever, open_in_s: bd.active ? bd.open_in_s : 0,
    elements, can_activate: raceOk && (elements.length > 0 || hasActivation(bd)) && !bd.forever, race_note: raceOk ? null : `Seul un joueur de ce monde peut l'activer`,
    conditions: hasActivation(bd) ? await describeActivation(db, bd.activation) : null };
  Object.assign(out, await repairState(bd, me));
  // Caractéristiques et effets (fenêtre de la structure) ; portée : réglable par le propriétaire parmi les choix de l'admin
  const { rows: sl } = await db.query(`SELECT s.id, s.name, s.effects, es.mode, es.affects FROM entity_spells es JOIN buildings b ON ${SPELLS_OF} JOIN spells s ON s.id=es.spell_id
    WHERE es.kind='building' AND b.id=$1 AND es.mode IN ('passive','active') ORDER BY es.mode DESC, s.name`, [bd.id]);
  const { rows: [own] } = bd.owner_id ? await db.query('SELECT pseudo FROM characters WHERE id=$1', [bd.owner_id]) : { rows: [null] };
  Object.assign(out, { armor: bd.armor ?? 0, magic_armor: bd.magic_armor ?? 0, rarity: bd.rarity, zone: Number(bd.bonus_radius) || 0, peace_radius: bd.peace_radius ?? 0, occupiable: !!bd.occupiable,
    owner: own?.pseudo ?? null, is_owner: bd.owner_id === me.id, scope: bd.scope, scope_label: SCOPE_LABEL[bd.scope], scope_choices: bd.owner_id === me.id ? bd.scope_choices ?? [] : [],
    can_interact: await canInteract(db, bd, me),
    level: bd.level ?? 1, next_level: bd.owner_id === me.id && bd.type_id ? (await db.query(`SELECT ${NEXT_SQL('buildings', 't')} n FROM buildings t WHERE t.id=$1`, [bd.type_id])).rows[0]?.n ?? null : null,   // niveaux (migration 81)
    spells: sl.map((s: any) => ({ id: s.id, name: s.name, effects: s.effects, mode: s.mode, affects: s.affects, affects_label: AFFECTS_LABEL[s.affects] })) });
  // usine (migration 65) : récolte par case et par heure sur la zone, stock et capacité, ressources présentes dans la zone
  const prod = bd.data?.production ?? {};
  if (Object.keys(prod).length || Number(bd.storage_cap) > 0) { const F = await import('../game/factory.js'), cells = await F.zoneResources(db, bd.map_id, bd.coord_x, bd.coord_y, Math.max(0, Number(bd.bonus_radius) || 0));
    out.factory = { storage_cap: Number(bd.storage_cap) || 0, stock: bd.stock ?? {}, total: F.stockTotal(bd.stock ?? {}),
      harvest: Object.entries(prod).map(([k, q]) => ({ resource: k, name: resName(k), per_cell: Number(q), cells: cells[k]?.length ?? 0, per_hour: Number(q) * (cells[k]?.length ?? 0) })),
      stock_list: Object.entries(bd.stock ?? {}).map(([k, q]) => ({ resource: k, name: resName(k), qty: Number(q) })) }; }
  if (bd.portal_to) { const { rows: [t] } = await db.query('SELECT b.name, p.map_id, p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.id=$1', [bd.portal_to]);
    if (t) out.portal = { id: bd.portal_to, name: t.name, map_id: t.map_id, x: t.x, y: t.y, open: !(bd.activations ?? []).length || bd.active }; }
  if (bd.kind === 'door') {
    const all = await doors(db), d = all.find((x: any) => x.id === bd.id), face = bd.realm === 'dead' || bd.realm == null ? [] : facing(all, d);
    Object.assign(out, { door: true, facing: face.map(pubDoor), can_cross: bd.realm === 'dead' || bd.realm == null || face.some((f: any) => f.open) });
  }
  if (out.can_interact) out.shields = await (await import('../game/shields.js')).shieldsOf(db, 'building', bd.id);   // bouclier : état, régénération, durée (qui peut interagir)
  return out;
}));
/**
 * Activer une structure (case adjacente) : avec un élément d'activation (`element`, payé `times` fois) — la structure est activée
 * pour sa durée (porte des mondes : seulement par un joueur de son monde) — et / ou les conditions supplémentaires réglées (lot E,
 * consommées si prévu). Puis ses sorts « à activer » s'appliquent au profit de l'activateur (zone autour d'elle, camp relatif à
 * l'activateur ; invocations près de lui). Une porte se franchit par /divine/door.
 */
def(buildings, 'post', '/buildings/{id}/activate', z.object({ characterId: z.number(), element: z.number().int().min(0).optional(), times: z.number().int().min(1).max(100).optional() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), { a, bd } = await near(db, me, P(c, 'id'));
  const els = Activations.parse(bd.activations ?? []);
  if (!els.length && !hasActivation(bd)) fail(409, 'Cette structure ne s\'active pas');
  if (WORLD_DOOR(bd) && me.race !== bd.realm) fail(403, `Seul un joueur de ce monde peut activer ${bd.name}`);
  await ownerOnly(db, bd, me);
  const option = hasActivation(bd) ? await activate(db, me, bd) : -1;   // conditions supplémentaires (lot E)
  const until = els.length ? await activateWith(db, me, bd, b.element ?? 0, b.times ?? 1) : null;
  if (bd.kind === 'door') await syncGates(db);
  if (until) await log(db, me.id, `Active ${bd.name} ${until.forever ? 'définitivement' : `jusqu'au ${until.until!.toLocaleString('fr-FR')}`}`);
  // Sorts « après activation » (les siens, sinon ceux du type) : tous leurs effets sur la zone de la structure, selon chaque lien
  // (portée du propriétaire / les autres / tous) ; une invocation arrive près de l'activateur.
  const zc = await zoneCast(db, bd.id, me), results: any[] = [...zc.results];
  for (const s of zc.summons) results.push({ spell: s.spell, target: me.pseudo, effect: await castSummon(db, me, a.mp, s.summon) });
  broadcast(bd.map_id, { type: 'spell' });
  return { ok: true, option: option + 1, results, forever: until?.forever ?? false, until: until?.until ?? null };
}));
/**
 * Réparer une structure (case adjacente, migrations 53-54) : remise au maximum avec la combinaison choisie (`option`), au prorata
 * des points manquants ; ressources retirées du sac. Structure intacte, invulnérable ou sans réparation réglée : refus.
 */
def(buildings, 'post', '/buildings/{id}/repair', z.object({ characterId: z.number(), option: z.number().int().min(0).max(20).optional() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), { bd } = await near(db, me, P(c, 'id'));
  await ownerOnly(db, bd, me);
  if (!repairable(bd)) fail(409, `${bd.name} ne se répare pas`);
  const { rows: [r] } = await db.query('SELECT resources FROM characters WHERE id=$1 FOR UPDATE', [me.id]), st = repairState(bd, { ...me, resources: r.resources });
  if (st.hp >= st.hp_max) fail(409, `${bd.name} est intacte`);
  const o = st.repair_options[b.option ?? 0]; if (!o) fail(400, 'Combinaison de réparation inconnue');
  if (o.missing) fail(403, o.missing);
  const paid = o.partial ?? o.cost, hp = Math.min(st.hp_max, st.hp + o.points);   // réparation partielle : au prorata des ressources possédées
  for (const x of paid) if (x.qty > 0) await db.query('UPDATE characters SET resources=jsonb_set(resources, ARRAY[$2::text], to_jsonb((resources->>$2)::int - $3)) WHERE id=$1', [me.id, x.resource, x.qty]);
  await db.query('UPDATE buildings SET structure_current=$2 WHERE id=$1', [bd.id, hp >= st.hp_max ? null : hp]);
  await log(db, me.id, `Répare ${bd.name}${hp < st.hp_max ? ` : +${o.points} points (partielle)` : ''} (${paid.map(x => `${x.name} ×${x.qty}`).join(', ')})`);
  broadcast(bd.map_id, { type: 'built' });
  return { ok: true, hp, points: o.points, partial: hp < st.hp_max, paid };
}));
/** Portée de sa structure (propriétaire) : parmi les choix laissés par l'admin (`scope_choices`) ; devient individuelle (type). */
def(buildings, 'put', '/buildings/{id}/scope', z.object({ characterId: z.number(), scope: z.enum(SCOPES) }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), { rows: [bd] } = await db.query('SELECT * FROM buildings WHERE id=$1', [P(c, 'id')]);
  if (!bd || bd.owner_id !== me.id) fail(403, 'Seul le propriétaire règle la portée de sa structure');
  if (!(bd.scope_choices ?? []).includes(b.scope)) fail(400, `Portée non permise pour ${bd.name}`);
  await db.query(`UPDATE buildings SET scope=$2, overrides=CASE WHEN type_id IS NULL OR 'scope'=ANY(overrides) THEN overrides ELSE array_append(overrides,'scope') END WHERE id=$1`, [bd.id, b.scope]);
  await log(db, me.id, `${bd.name} : effets et interaction pour ${SCOPE_LABEL[b.scope]}`); return { ok: true, scope: b.scope };
}));
/** Portail relié (migration 61) : depuis une case voisine, vers une case libre à côté du portail lié ; activé s'il s'active ; portée. */
def(buildings, 'post', '/buildings/{id}/cross', z.object({ characterId: z.number() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), { a, bd } = await near(db, me, P(c, 'id'));
  if (a.sm) fail(409, 'Revenez à votre personnage pour traverser');
  if (!bd.portal_to) fail(409, `${bd.name} n'est relié à aucun portail`);
  if ((bd.activations ?? []).length && !bd.active) fail(403, `${bd.name} doit d'abord être activé`);
  await ownerOnly(db, bd, me);
  const { rows: [t] } = await db.query('SELECT b.name, p.map_id, p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.id=$1 AND b.destroyed_at IS NULL', [bd.portal_to]);
  if (!t) fail(409, 'Le portail relié n\'existe plus');
  const cell = await freeCell(db, t.map_id, t.x, t.y, 1);
  await db.query('UPDATE positions SET map_id=$2, coord_x=$3, coord_y=$4 WHERE character_id=$1', [me.id, t.map_id, cell.x, cell.y]);
  await zoneEntry(db, 'character', me.id);
  await log(db, me.id, `Traverse ${bd.name} vers ${t.name}`); broadcast(bd.map_id, { type: 'moved' }); if (t.map_id !== bd.map_id) broadcast(t.map_id, { type: 'moved' });
  return { ok: true, map_id: t.map_id, x: cell.x, y: cell.y, to: t.name };
}));
/** Usine : le propriétaire récupère son stock (tout, ou une ressource) depuis une case voisine. */
def(buildings, 'post', '/buildings/{id}/collect', z.object({ characterId: z.number(), resource: z.string().max(40).optional() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), { bd } = await near(db, me, P(c, 'id'));
  await ownerOnly(db, bd, me);
  return { ok: true, ...(await (await import('../game/factory.js')).collectStock(db, me, bd, b.resource)) };
}));
const BUILD_COST = 10;      // énergie de l'action (en plus du trajet) ; l'interaction avec un bâtiment coûte 0
def(buildings, 'post', '/buildings/place', z.object({ characterId: z.number(), kind: z.enum(['wall', 'tower', 'factory', 'totem']), x: z.number().int().optional(), y: z.number().int().optional(), totem: z.object({ stat: z.string(), delta: z.number(), radius: z.number() }).optional() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), a = await actor(db, me);
  const { rows: [sc] } = await db.query("SELECT ci.ctid::text, ci.qty, i.name FROM character_items ci JOIN items i ON i.id=ci.item_id WHERE ci.character_id=$1 AND i.slot='scroll' AND i.data->>'kind'=$2 AND NOT ci.in_chest LIMIT 1", [me.id, b.kind]);
  if (!sc) fail(403, 'Parchemin de construction requis');
  if (b.x === undefined || b.y === undefined) fail(400, 'Case cible requise');
  // sa propre case : seulement si le type de ce genre est occupable (on peut s'y tenir)
  const { rows: [ty0] } = await db.query('SELECT id, occupiable FROM buildings WHERE is_type AND level_of IS NULL AND kind=$1 ORDER BY id LIMIT 1', [b.kind]);
  const own = b.x === a.mp.coord_x && b.y === a.mp.coord_y;
  if (own && !ty0?.occupiable) fail(409, 'Cette structure n\'est pas occupable : bâtissez-la sur une case voisine');
  if (['shallow', 'deep', 'volcano'].includes(terrain(b.x, b.y, a.mp.map_id).kind) || (await db.query('SELECT 1 FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3 AND item_id IS NULL AND character_id IS DISTINCT FROM $4', [a.mp.map_id, b.x, b.y, me.id])).rowCount) fail(409, 'Case indisponible');
  await checkBuildable(db, a.mp.map_id, b.x, b.y);   // zone sans construction d'une structure (migration 48)
  const t = await travel(db, me, a, b, 1, BUILD_COST);
  if ((sc.qty ?? 1) > 1) await db.query('UPDATE character_items SET qty=qty-1 WHERE ctid=$1::tid', [sc.ctid]); else await db.query('DELETE FROM character_items WHERE ctid=$1::tid', [sc.ctid]);   // un exemplaire
  // Réglages par défaut : le type de structure de ce genre (admin Structures), sinon la structure historique minimale.
  const { rows: [ty] } = await db.query('SELECT id FROM buildings WHERE is_type AND level_of IS NULL AND kind=$1 ORDER BY id LIMIT 1', [b.kind]);
  if (ty) await buildFrom(db, ty.id, me.id, a.mp.map_id, b.x, b.y);
  else {
    const { rows: [bd] } = await db.query('INSERT INTO buildings(name,kind,owner_id,data) VALUES ($1,$2,$3,$4) RETURNING id', [b.kind, b.kind, me.id, JSON.stringify({ hp: 200, ...(b.totem ? { totem: b.totem } : {}) })]);
    await db.query('INSERT INTO positions(map_id,coord_x,coord_y,building_id) VALUES ($1,$2,$3,$4)', [a.mp.map_id, b.x, b.y, bd.id]);
  }
  await log(db, me.id, `Construit : ${b.kind}`); broadcast(a.mp.map_id, { type: 'built' }); return { ok: true, cost: t.cost + BUILD_COST };
}));
def(buildings, 'post', '/buildings/{id}/interact', z.object({ characterId: z.number() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), a = await actor(db, me);
  const { rows: [bd] } = await db.query('SELECT b.*,p.map_id,p.coord_x,p.coord_y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.id=$1', [P(c, 'id')]);
  if (!bd || bd.map_id !== a.mp.map_id || dist(a.mp, bd) > 1) fail(409, 'Trop loin (case adjacente requise)'); await ownerOnly(db, bd, me); return { id: bd.id, name: bd.name, kind: bd.kind, data: bd.data, activation: hasActivation(bd) ? bd.activation : null, activable: (bd.activations ?? []).length > 0 || hasActivation(bd) || repairable(bd) };
}));
