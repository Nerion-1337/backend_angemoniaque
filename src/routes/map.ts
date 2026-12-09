import { def, router, P } from '../lib/route.js'; import { pool, tx, fail } from '../lib/db.js'; import { cfgAll } from '../game/content.js'; import { terrain } from '../game/terrain.js'; import { zoneAt } from '../game/gates.js'; import { getPublicHealthState } from '../game/rules.js'; import { shieldState } from '../game/shields.js';
import { loadTiles, tilePublic, TILE_KINDS } from '../game/tileTypes.js'; import { depositAt, depositPublic } from '../game/deposits.js'; import { harvestNeeds, harvestMissing } from '../game/harvest.js'; import { ownChar } from '../lib/db.js'; import { cellStock, cellStockPublic } from '../game/cellStock.js';
export const mapRoutes = router();
const SEL = `SELECT p.coord_x x,p.coord_y y, p.air, CASE WHEN p.character_id IS NOT NULL THEN 'character' WHEN p.monsters_id IS NOT NULL THEN 'monster' WHEN p.summon_id IS NOT NULL THEN 'summon' WHEN p.building_id IS NOT NULL THEN 'building' ELSE 'item' END kind,
  COALESCE(ch.pseudo,mo.name,sm.name,b.name) name, ch.race, ch.id char_id, mo.id monster_id, sm.id summon_id, b.id building_id, b.kind building_kind, b.model building_model, b.icon building_icon, b.data->>'race' building_race, b.invulnerable, b.occupiable building_occupiable, CASE WHEN (b.data->>'guildCapital')::boolean THEN (b.data->>'guild_id')::int END building_guild, b.owner_id building_owner, bo.race building_owner_race,
  CASE WHEN b.bonus_radius > 0 AND EXISTS (SELECT 1 FROM entity_spells es WHERE es.kind='building' AND es.ref_id IN (b.id, b.type_id) AND es.mode IN ('passive','active')) THEN b.bonus_radius END zone, b.structure smax, COALESCE(b.structure_current, b.structure) shp, s.name rank_name, s.current_rank rank, g.name guild, COALESCE(ch.look, s.look, rc.look) look,
  ch.hp_current chp, ch.hp_max chpmax, mo.hp_current mhp, mo.hp_max mhpmax, mo.armor marmor, mo.magic_armor mmarmor, own.pseudo owner, mt.name mount_name, CASE WHEN mt.id IS NOT NULL THEN loco_air(mtt.locomotion, mt.airborne) END mount_flying, mtt.model mount_model, mtt.icon mount_icon, mtt.locomotion mount_loco, mtt.size mount_size,
  COALESCE(mo.model, mop.model, smo.model) model, COALESCE(mo.icon, mop.icon, smo.icon) icon, COALESCE(mop.locomotion, mo.locomotion, smo.locomotion) locomotion, COALESCE(mo.size, smo.size) size,
  COALESCE(p.air, false) flying,   -- couche réelle de la position (trigger pos_air_of : vol / sol, monture comprise)
  (SELECT json_build_object('e', sum(sh.energy), 'm', sum(sh.energy_max)) FROM shields sh WHERE (sh.until IS NULL OR sh.until > now()) AND sh.energy > 0
     AND ((sh.target_kind='character' AND sh.target_id=p.character_id) OR (sh.target_kind='monster' AND sh.target_id=p.monsters_id) OR (sh.target_kind='summon' AND sh.target_id=p.summon_id) OR (sh.target_kind='building' AND sh.target_id=p.building_id))) shield_raw
  FROM positions p LEFT JOIN characters ch ON ch.id=p.character_id LEFT JOIN specializations s ON s.id=ch.specialization_id LEFT JOIN races rc ON rc.key=ch.race LEFT JOIN guilds g ON g.id=ch.guild_id LEFT JOIN monsters mo ON mo.id=p.monsters_id
  LEFT JOIN summons sm ON sm.id=p.summon_id LEFT JOIN monsters smo ON smo.id=sm.monster_id LEFT JOIN characters own ON own.id=sm.owner_id LEFT JOIN buildings b ON b.id=p.building_id LEFT JOIN characters bo ON bo.id=b.owner_id LEFT JOIN summons mt ON mt.id=ch.riding_summon_id
  LEFT JOIN monsters mtt ON mtt.id=mt.monster_id LEFT JOIN monsters mop ON mop.id=NULLIF(mo.data->>'prototype','')::int`;
/** Structure invisible (migration 49, `buildings.visible = false`) : jamais renvoyée aux joueurs. */
const SEEN = `(p.building_id IS NULL OR b.visible)`;
/** Confidentialité : jamais les PV exacts d'un autre joueur, seulement son état de forme. */
const pub = (r: any) => { const { chp, chpmax, shield_raw, ...o } = r; const sh = shield_raw?.m ? { shield: shieldState(Number(shield_raw.e), Number(shield_raw.m)), shield_pct: Math.round(100 * Number(shield_raw.e) / Number(shield_raw.m)) } : {};
  return r.kind === 'character' ? { ...o, ...sh, health: getPublicHealthState(chp, chpmax) } : { ...o, ...sh }; };   // bouclier : état public (comme la santé)
/** Personnage public (propriétaire, maître, lié) : pseudo, race, rang (palier), guilde. */
const PERSON = `SELECT c.pseudo, c.race, s.name rank_name, s.current_rank rank, g.name guild FROM characters c LEFT JOIN specializations s ON s.id=c.specialization_id LEFT JOIN guilds g ON g.id=c.guild_id WHERE c.id=$1`;
const person = async (id: number | null) => (id ? (await pool.query(PERSON, [id])).rows[0] ?? null : null);
const names = async (sql: string, args: any[]) => (await pool.query(sql, args)).rows.map((r: any) => r.name);
/**
 * « Plus d'informations » (2026-12-04) : comme pour un joueur, un état global visible et, selon l'entité, l'équipement, le
 * propriétaire / maître avec sa race, son rang et sa guilde. Jamais les PV exacts d'un autre joueur.
 */
async function details(e: any) {
  if (e.kind === 'character') return { visibleGear: await names("SELECT i.name FROM character_items ci JOIN items i ON i.id=ci.item_id WHERE ci.character_id=$1 AND ci.equipped_slot IS NOT NULL ORDER BY i.name", [e.char_id]) };
  if (e.kind === 'monster') {
    const { rows: [m] } = await pool.query("SELECT mo.rank, mo.hp_current, mo.hp_max, NULLIF(mo.data->>'prototype','')::int proto, (SELECT character_id FROM character_monster WHERE monster_id=mo.id LIMIT 1) owner_id FROM monsters mo WHERE mo.id=$1", [e.monster_id]);
    return { health: getPublicHealthState(m?.hp_current ?? 0, m?.hp_max ?? 1), monster_rank: m?.rank ?? null, ownerInfo: await person(m?.owner_id ?? null),
      visibleGear: await names('SELECT DISTINCT i.name FROM monster_equips me JOIN items i ON i.id=me.item_id WHERE me.monster_id = ANY($1::int[]) ORDER BY i.name', [[e.monster_id, m?.proto ?? -1]]) };
  }
  if (e.kind === 'summon') {
    const { rows: [s] } = await pool.query('SELECT owner_id, monster_id, hp_current, hp_max FROM summons WHERE id=$1', [e.summon_id]);
    return { health: getPublicHealthState(s?.hp_current ?? 0, s?.hp_max ?? 1), ownerInfo: await person(s?.owner_id ?? null),
      visibleGear: await names('SELECT i.name FROM summon_items si JOIN items i ON i.id=si.item_id WHERE si.summon_id=$1 UNION SELECT i.name FROM monster_equips me JOIN items i ON i.id=me.item_id WHERE me.monster_id=$2 ORDER BY 1', [e.summon_id, s?.monster_id ?? -1]) };
  }
  if (e.kind === 'building') {
    const { rows: [b] } = await pool.query('SELECT owner_id, rarity, armor, magic_armor, structure, structure_current, invulnerable, bonus_radius, peace_radius FROM buildings WHERE id=$1', [e.building_id]);
    return { health: b?.invulnerable || !b?.structure ? null : getPublicHealthState(b.structure_current ?? b.structure, b.structure), ownerInfo: await person(b?.owner_id ?? null),
      rarity: b?.rarity, barmor: b?.armor ?? 0, bmagic: b?.magic_armor ?? 0, zone: b?.bonus_radius ?? 0, peace_radius: b?.peace_radius ?? 0 };
  }
  return {};
}
def(mapRoutes, 'get', '/map/{mapId}/area', null, async c => {
  const q = c.req.query(), x = +q.x, y = +q.y, r = Math.min(+q.r || 5, 25);
  return (await pool.query(`${SEL} WHERE p.map_id=$1 AND p.coord_x BETWEEN $2 AND $3 AND p.coord_y BETWEEN $4 AND $5 AND ${SEEN}`, [P(c, 'mapId'), x - r, x + r, y - r, y + r])).rows.map(pub);
});
def(mapRoutes, 'get', '/map/{mapId}/cell', null, async c => {
  // jusqu'à deux entités (une au sol, une dans les airs, migration 46) : `entities`, la première au sol ; `entity` = celle de `air` demandé, sinon la première
  const q = c.req.query(), x = +q.x, y = +q.y, all = (await pool.query(`${SEL} WHERE p.map_id=$1 AND p.coord_x=$2 AND p.coord_y=$3 AND p.item_id IS NULL AND ${SEEN} ORDER BY (p.building_id IS NOT NULL), p.air`, [P(c, 'mapId'), x, y])).rows.map(pub);
  const out: any = (q.air != null ? all.find((e: any) => e.air === (q.air === '1')) : null) ?? all[0] ?? null;
  if (q.details) for (const e of all) Object.assign(e, await details(e));
  await loadTiles(); const t = terrain(x, y, P(c, 'mapId'));
  const dep = await depositAt(pool, P(c, 'mapId'), x, y);
  return { x, y, terrain: t, tile: tilePublic(P(c, 'mapId'), t.kind), deposit: depositPublic(dep), cellStock: dep ? null : cellStockPublic(await cellStock(pool, P(c, 'mapId'), x, y, t.resourceId)), harvestNeeds: await harvestNeeds(pool, dep?.resource ?? t.resourceId),
    harvestMissing: q.characterId ? await harvestMissing(pool, await ownChar(pool, c, Number(q.characterId)), dep?.resource ?? t.resourceId) : undefined, peace: await zoneAt(pool, 'peace_radius', P(c, 'mapId'), x, y), entity: out, entities: all,
    ground: (await pool.query('SELECT i.id item_id, i.name, i.rarity, count(*)::int n FROM positions p JOIN items i ON i.id=p.item_id WHERE p.map_id=$1 AND p.coord_x=$2 AND p.coord_y=$3 GROUP BY i.id ORDER BY i.name', [P(c, 'mapId'), x, y])).rows };   // objets au sol (équipement d'une invocation morte)
});
/** Types de case du monde (nom, description, coût, sort passif) : carte de case + estimation d'énergie du front. */
def(mapRoutes, 'get', '/map/{mapId}/tile-types', null, async c => { await loadTiles(); const id = P(c, 'mapId'); return TILE_KINDS.map(k => tilePublic(id, k)); });
/** Autres joueurs sur la carte (règle « map_players », migration 56) : seulement si la race du personnage demandeur y figure. */
def(mapRoutes, 'get', '/map/{mapId}/players', null, c => tx(async db => {
  const id = Number(c.req.query('characterId')); if (!id) fail(400, 'characterId requis');
  const { rows: [ch] } = await db.query('SELECT id, race FROM characters WHERE id=$1 AND account_id=$2', [id, c.get('acc').sub]); if (!ch) fail(404, 'Personnage inconnu');
  if (!((await cfgAll()).map_players ?? []).includes(ch.race)) fail(403, 'Votre race ne voit pas les autres joueurs sur la carte');
  return (await db.query('SELECT ch.pseudo, ch.race, p.coord_x x, p.coord_y y FROM positions p JOIN characters ch ON ch.id=p.character_id WHERE p.map_id=$1 AND ch.id<>$2 AND NOT ch.blocked', [P(c, 'mapId'), id])).rows;
}));
/** Repères de la carte du monde : capitales (invulnérables) et portes — destructibles depuis la migration 48 —, jamais une structure invisible. */
def(mapRoutes, 'get', '/map/{mapId}/landmarks', null, async c => (await pool.query(`SELECT b.name,b.kind,p.coord_x x,p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id WHERE p.map_id=$1 AND (b.invulnerable OR b.kind='door') AND b.visible`, [P(c, 'mapId')])).rows);
/** Zones de paix du monde (structures, migration 48) : le jeu grise les attaques dedans ; nom caché pour une structure invisible. */
def(mapRoutes, 'get', '/map/{mapId}/zones', null, async c => (await pool.query(`SELECT b.id, CASE WHEN b.visible THEN b.name ELSE 'une structure' END name, p.coord_x x, p.coord_y y, b.peace_radius r
  FROM buildings b JOIN positions p ON p.building_id=b.id WHERE p.map_id=$1 AND b.peace_radius > 0`, [P(c, 'mapId')])).rows);
