import { def, router, z, P } from '../../lib/route.js'; import { pool, fail, tx } from '../../lib/db.js';
import { audit } from '../../lib/audit.js'; import { bumpContent } from '../../game/content.js';
import { terrain } from '../../game/terrain.js'; import { cellTaken, isAirLoco, canToggleAir, setAirborne } from '../../game/layers.js'; import { attachDivine } from '../../game/respawn.js'; import { BerserkWhen } from '../../game/monsterAi.js';
export const bestiaryRoutes = router();
/**
 * Statut bestiaire pour le dashboard (Étape 2 phase 2) :
 *  - instances : monstres actuellement placés sur les cartes (ancrés + sauvages du tick),
 *  - guardians : objets divins et leur monstre gardien / détenteur éventuel.
 */
def(bestiaryRoutes, 'get', '/admin/bestiary/status', null, async c => {
  const { rows: instances } = await pool.query(
    `SELECT m.id, m.name, m.hp_current, m.hp_max, p.id pos_id, p.map_id, p.coord_x x, p.coord_y y,
       (m.data->>'spawned')::boolean spawned, (m.data->>'placed')::boolean placed,
       (m.data->>'prototype')::int prototype, m.guards_item, m.gold_current gold,
       m.reincarnate_delay_h reincarnate_h, m.airborne, p.air, m.ai_enabled, m.ai_mode, m.ai_berserk_when, m.ai_home_x, m.ai_home_y, m.respawn, m.respawn_limits, m.divine_family, m.xp_reward, m.rank,
       (SELECT count(*)::int FROM divine_items di WHERE di.guardian_monster_id=m.id AND di.holder_character_id IS NULL) divine_carried,
       mr.due_at respawn_due_at,
       EXISTS (SELECT 1 FROM character_monster cm WHERE cm.monster_id=m.id) linked,
       (SELECT ch.pseudo FROM character_monster cm JOIN characters ch ON ch.id=cm.character_id
          WHERE cm.monster_id=m.id ORDER BY ch.id LIMIT 1) linked_pseudo
     FROM monsters m JOIN positions p ON p.monsters_id=m.id
     LEFT JOIN monster_respawns mr ON mr.monster_id=m.id
     ORDER BY m.id`);
  const { rows: guardians } = await pool.query(
    `SELECT di.id, di.kind, di.guardian_monster_id, gm.name guardian, di.holder_character_id, hc.pseudo holder
     FROM divine_items di LEFT JOIN monsters gm ON gm.id=di.guardian_monster_id
       LEFT JOIN characters hc ON hc.id=di.holder_character_id ORDER BY di.id`);
  return { instances, guardians };
});

// ── Placement spontané (Étape 2 phase 3) ─────────────────────────────────────
/**
 * Ajoute spontanément un monstre sur une carte : crée une instance (clone du prototype,
 * comme les sauvages du tick) avec les drops de mort choisis (or / objets / ressources /
 * divins — entrées monster_loot copiées) et la réincarnation différée (reincarnateH,
 * repli sur le prototype). L'instance est ancrée : elle régnère au lieu de disparaître.
 */
const Place = z.object({
  monsterId: z.number().int(), mapId: z.number().int(), x: z.number().int(), y: z.number().int(),
  gold: z.number().optional(), items: z.boolean().default(false), resources: z.boolean().default(false),
  divine: z.boolean().default(false), reincarnateH: z.number().int().min(0).optional()
});
/** Pose / déplacement : jamais sur l'eau ; volcan seulement pour un type volant ou insensible aux cases (migration 76). */
const badCell = (kind: string, m: any) => kind === 'shallow' || kind === 'deep' || (kind === 'volcano' && !m?.ground_immune && !isAirLoco(m?.locomotion));
def(bestiaryRoutes, 'post', '/admin/bestiary/place', Place, async (c, b) => {
  const { rows: [proto] } = await pool.query('SELECT * FROM monsters WHERE id=$1', [b.monsterId]);
  if (!proto) fail(404, 'Monstre inconnu');
  const { rows: [map] } = await pool.query('SELECT width, height FROM maps WHERE id=$1', [b.mapId]);
  if (!map) fail(404, 'Carte inconnue');
  if (b.x < 0 || b.y < 0 || b.x >= map.width || b.y >= map.height) fail(400, 'Hors de la carte');
  if (badCell(terrain(b.x, b.y, b.mapId).kind, proto)) fail(400, 'Case invadable (eau/volcan)');
  if (await cellTaken(pool, b.mapId, b.x, b.y, isAirLoco(proto.locomotion))) fail(409, 'Case occupée');   // un volant peut survoler un élément au sol
  let n = 1, name = `${proto.name} #${n}`;
  while ((await pool.query('SELECT 1 FROM monsters WHERE name=$1', [name])).rowCount) name = `${proto.name} #${++n}`;
  const recH = b.reincarnateH ?? proto.reincarnate_delay_h ?? 0;
  // Réapparition et objet divin porté : propres à CE monstre posé (migration 35), initialisés depuis le type puis réglés sur la carte.
  const { rows: [ins] } = await pool.query(
    `INSERT INTO monsters(name,hp_max,hp_current,recovery,see,strength,agility,energy_max,energy_current,range,armor,magic_armor,gold_current,guards_item,reincarnate_delay_h,data,
       respawn,respawn_limits,divine_family,xp_reward,rank,size,rarity,model,icon,locomotion,xp_hit,divine_energy_max,divine_energy_current)
     VALUES ($1,$2,$2,$3,$4,$5,$6,$7,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$26) RETURNING id`,
    [name, proto.hp_max, proto.recovery, proto.see, proto.strength, proto.agility, proto.energy_max,
     proto.range, proto.armor, proto.magic_armor ?? 0, b.gold ?? proto.gold_current ?? 0, proto.guards_item, recH,
     JSON.stringify({ placed: true, prototype: proto.id, behavior: proto.data?.behavior ?? 'passif' }),
     proto.respawn ?? true, JSON.stringify(proto.respawn_limits ?? []), proto.divine_family ?? null, proto.xp_reward ?? 0, proto.rank ?? 1, proto.size ?? 1, proto.rarity ?? 'commun', proto.model ?? null, proto.icon ?? null, proto.locomotion ?? ['land'], proto.xp_hit ?? 0, proto.divine_energy_max ?? 0]);
  if (proto.divine_family) await attachDivine(pool, { id: ins.id, divine_family: proto.divine_family });
  // Drops de mort : entrées du butin du prototype, filtrées par les choix (objets/ressources/divins).
  const { rows: loots } = await pool.query('SELECT * FROM monster_loot WHERE monster_id=$1', [proto.id]);
  let copies = 0;
  for (const l of loots) {
    const keep = (l.item_id && b.items) || (l.resource && b.resources) || (l.divine_id && b.divine);
    if (!keep) continue;
    await pool.query('INSERT INTO monster_loot(monster_id,item_id,divine_id,resource,drop_rate,qty_min,qty_max) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [ins.id, l.item_id ?? null, l.divine_id ?? null, l.resource ?? null, l.drop_rate, l.qty_min, l.qty_max]);
    copies++;
  }
  await pool.query('INSERT INTO positions(map_id,coord_x,coord_y,monsters_id) VALUES ($1,$2,$3,$4)', [b.mapId, b.x, b.y, ins.id]);
  await pool.query('UPDATE monsters SET ai_home_x=$2, ai_home_y=$3 WHERE id=$1', [ins.id, b.x, b.y]);   // point d'ancrage = case de pose (migration 77)
  await bumpContent(); await audit(c, 'monster.place', 'monster', ins.id, null, b);
  return { id: ins.id, name, mapId: b.mapId, x: b.x, y: b.y, gold: b.gold ?? proto.gold_current ?? 0, dropsCopied: copies };
});
/** Déplace une instance sur une case (même carte ou autre) : mêmes garde-fous que le
 *  placement (bornes, eau/volcan, case occupée) ; l'instance garde son butin et son équipement.
 *  `mapId` omis = reste sur sa carte actuelle. */
def(bestiaryRoutes, 'put', '/admin/bestiary/place/{posId}', z.object({ mapId: z.number().int().optional(), x: z.number().int(), y: z.number().int() }), async (c, b) => {
  const { rows: [p] } = await pool.query('SELECT * FROM positions WHERE id=$1', [P(c, 'posId')]);
  if (!p?.monsters_id) fail(404, 'Placement inconnu');
  const mapId = b.mapId ?? p.map_id;
  const { rows: [map] } = await pool.query('SELECT width, height FROM maps WHERE id=$1', [mapId]);
  if (!map) fail(404, 'Carte inconnue');
  if (b.x < 0 || b.y < 0 || b.x >= map.width || b.y >= map.height) fail(400, 'Hors de la carte');
  const { rows: [mo] } = await pool.query(`SELECT (m.ground_immune OR COALESCE(pr.ground_immune, false)) ground_immune, COALESCE(pr.locomotion, m.locomotion) locomotion
    FROM monsters m LEFT JOIN monsters pr ON pr.id=NULLIF(m.data->>'prototype','')::int WHERE m.id=$1`, [p.monsters_id]);
  if (badCell(terrain(b.x, b.y, mapId).kind, mo)) fail(400, 'Case invadable (eau/volcan)');
  if (await cellTaken(pool, mapId, b.x, b.y, p.air, p.id)) fail(409, 'Case occupée');   // même couche (sol / airs) que le monstre déplacé
  await pool.query('UPDATE positions SET map_id=$1, coord_x=$2, coord_y=$3 WHERE id=$4', [mapId, b.x, b.y, p.id]);
  if (mapId !== p.map_id) await pool.query('UPDATE monsters SET ai_home_x=$2, ai_home_y=$3 WHERE id=$1', [p.monsters_id, b.x, b.y]);   // autre carte : nouvel ancrage ; même carte : ancrage gardé
  await audit(c, 'monster.move', 'position', p.id, null, b);
  return { ok: true, mapId, x: b.x, y: b.y };
});
/** IA d'un monstre posé (migration 77) : attribuée ou non, point d'ancrage (centre des zones et case de réapparition), zones propres
 *  (null = celles du type). L'ancrage reste sur la carte du monstre, jamais sur l'eau (volcan : type volant ou insensible). */
const InstAi = z.object({ enabled: z.boolean(), homeX: z.number().int(), homeY: z.number().int(),
  airborne: z.boolean().optional(), aggro: z.number().int().min(0).max(50).nullable(), combat: z.number().int().min(0).max(50).nullable(), flee: z.number().int().min(0).max(50).nullable(), fleeHp: z.number().int().min(0).max(100).nullable(), mode: z.enum(['rules', 'learned', 'berserker']).optional(), berserkWhen: BerserkWhen.optional() });   // mode : règles, IA apprise (85), berserker (87) ; berserker automatique
def(bestiaryRoutes, 'put', '/admin/bestiary/ai/{monsterId}', InstAi, async (c, b) => {
  const { rows: [m] } = await pool.query(`SELECT m.id, p.map_id, mp.width w, mp.height h, (m.ground_immune OR COALESCE(pr.ground_immune, false)) ground_immune, COALESCE(pr.locomotion, m.locomotion) locomotion
    FROM monsters m JOIN positions p ON p.monsters_id=m.id JOIN maps mp ON mp.id=p.map_id LEFT JOIN monsters pr ON pr.id=NULLIF(m.data->>'prototype','')::int WHERE m.id=$1`, [P(c, 'monsterId')]);
  if (!m) fail(404, 'Monstre absent des cartes');
  if (b.homeX < 0 || b.homeY < 0 || b.homeX >= m.w || b.homeY >= m.h) fail(400, 'Ancrage hors de la carte');
  if (badCell(terrain(b.homeX, b.homeY, m.map_id).kind, m)) fail(400, 'Ancrage sur une case invadable (eau/volcan)');
  await pool.query('UPDATE monsters SET ai_enabled=$2, ai_home_x=$3, ai_home_y=$4, ai_aggro=$5, ai_combat=$6, ai_flee=$7, ai_flee_hp=$8, ai_mode=COALESCE($9, ai_mode), ai_berserk_when=COALESCE($10::jsonb, ai_berserk_when) WHERE id=$1',
    [m.id, b.enabled, b.homeX, b.homeY, b.aggro, b.combat, b.flee, b.fleeHp, b.mode ?? null, b.berserkWhen ? JSON.stringify(b.berserkWhen) : null]);
  if (b.airborne !== undefined && canToggleAir(m.locomotion)) await setAirborne(pool, 'monster', m.id, b.airborne);   // en vol / au sol (migration 78)
  await audit(c, 'monster.ai', 'monster', m.id, null, b); return { ok: true };
});
/** Retire un placement (case libérée) ; l'instance placée/sauvage est supprimée avec son butin. */
def(bestiaryRoutes, 'delete', '/admin/bestiary/place/{posId}', null, async c => {
  const p = await tx(async db => {   // tout ou rien : un monstre encore utilisé (gardien, lié à un joueur) garde sa case
    const { rows: [p] } = await db.query('SELECT * FROM positions WHERE id=$1', [P(c, 'posId')]);
    if (!p?.monsters_id) fail(404, 'Placement inconnu');
    const { rows: [m] } = await db.query('SELECT data FROM monsters WHERE id=$1', [p.monsters_id]), own = m && (m.data?.placed || m.data?.spawned);
    if (own && (await db.query('SELECT 1 FROM divine_items WHERE guardian_monster_id=$1', [p.monsters_id])).rowCount) fail(409, 'Ce monstre est gardien d\'objets divins');
    if (own && (await db.query('SELECT 1 FROM character_monster WHERE monster_id=$1', [p.monsters_id])).rowCount) fail(409, 'Ce monstre est lié à un joueur');
    await db.query('DELETE FROM positions WHERE id=$1', [p.id]);
    if (own) await db.query('DELETE FROM monsters WHERE id=$1', [p.monsters_id]);
    return p;
  });
  await bumpContent(); await audit(c, 'monster.unplace', 'position', p.id, null, null);
  return { ok: true };
});
