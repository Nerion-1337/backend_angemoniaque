/**
 * Monstres posés en nombre (migration 9L) : création aléatoire dans des zones, groupes (attacher, détacher, réglages communs à tous les
 * membres), et « Appliquer aux monstres posés » (réglages du type recopiés à la demande). Un groupe peut réunir plusieurs types ; il
 * disparaît avec son dernier membre (trigger). Les sauvages (règles d'apparition) n'entrent pas dans un groupe.
 */
import { def, router, z, P } from '../../lib/route.js'; import { pool, fail, tx } from '../../lib/db.js'; import { audit } from '../../lib/audit.js'; import { bumpContent } from '../../game/content.js';
import { TYPE_FIELDS, copySpells, nextNumber, placeMonster, requireType, statSets } from '../../game/monsterClone.js'; import { drawPlaces, loadCtx } from '../../game/monsterGenerate.js';
import { KIND_LABEL } from '../../game/terrain.js'; import { BerserkWhen } from '../../game/monsterAi.js'; import { Monster, Loot, checkLoot } from './monsters.js'; import { SLOTS, equipMonster } from './monsterDetails.js'; import { jsonable } from './common.js';
export const monsterGroupRoutes = router();
const Name = z.string().trim().min(1).max(80), Ids = z.array(z.number().int()).min(1).max(2000);
async function newGroup(db: any, name: string) {
  const { rows: [g] } = await db.query('INSERT INTO monster_groups(name) VALUES ($1) ON CONFLICT DO NOTHING RETURNING id, name', [name]);
  return g ?? fail(409, `Un groupe s'appelle déjà « ${name} »`);
}
async function group(db: any, id: number) { const { rows: [g] } = await db.query('SELECT id, name FROM monster_groups WHERE id=$1', [id]); return g ?? fail(404, 'Groupe inconnu'); }
const memberIds = async (db: any, id: number): Promise<number[]> => { await group(db, id); return (await db.query('SELECT id FROM monsters WHERE group_id=$1 ORDER BY id', [id])).rows.map((r: any) => r.id); };

// ── Création aléatoire ────────────────────────────────────────────────────────
const ZoneIn = z.object({ mapId: z.number().int(), xMin: z.number().int().optional(), yMin: z.number().int().optional(), xMax: z.number().int().optional(), yMax: z.number().int().optional() });   // sans bornes : toute la carte
const Generate = z.object({
  monsterIds: z.array(z.number().int()).min(1).max(30), count: z.number().int().min(1).max(500), zones: z.array(ZoneIn).min(1).max(30),
  kinds: z.array(z.enum(Object.keys(KIND_LABEL) as [string, ...string[]])).max(20).optional(), avoidPeace: z.boolean().default(true),
  groupId: z.number().int().optional(), groupName: z.string().trim().max(80).optional(),   // groupe existant, sinon nouveau (nom vide = automatique)
  respawn: z.boolean().optional(), reincarnateH: z.number().int().min(0).max(8760).optional(), ai: z.boolean().default(false), loot: z.boolean().default(false)
});
def(monsterGroupRoutes, 'post', '/admin/bestiary/generate', Generate, async (c, b) => {
  const r = await tx(async db => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('monster_generate'))");   // deux créations simultanées : l'une après l'autre
    const types: any[] = []; for (const id of [...new Set<number>(b.monsterIds)]) types.push(await requireType(db, id));
    const maps = new Map((await db.query('SELECT id, width w, height h FROM maps')).rows.map((m: any) => [m.id, m]));
    const zones = b.zones.map((q: z.infer<typeof ZoneIn>, i: number) => { const m: any = maps.get(q.mapId); if (!m) fail(404, 'Carte inconnue');
      const o = { mapId: q.mapId, xMin: Math.max(0, q.xMin ?? 0), yMin: Math.max(0, q.yMin ?? 0), xMax: Math.min(m.w - 1, q.xMax ?? m.w - 1), yMax: Math.min(m.h - 1, q.yMax ?? m.h - 1) };
      if (o.xMax < o.xMin || o.yMax < o.yMin) fail(400, `Zone ${i + 1} : hors de la carte`); return o; });
    const ctx = await loadCtx(db, types, [...new Set<number>(zones.map((q: any) => q.mapId))], b.avoidPeace), places = drawPlaces(types, zones, b.count, { ...ctx, kinds: b.kinds });
    if (!places.length) fail(409, 'Aucun monstre créé : aucune case libre ne convient à ces types dans ces zones, ou leur quantité maximale est atteinte');
    let g: any;
    if (b.groupId) g = await group(db, b.groupId);
    else if (b.groupName) g = await newGroup(db, b.groupName);
    else { const base = types.length > 1 ? 'Groupe mixte' : `Groupe ${types[0].name.slice(0, 60)}`; let k = 1; while ((await db.query('SELECT 1 FROM monster_groups WHERE lower(name)=lower($1)', [`${base} ${k}`])).rowCount) k++; g = await newGroup(db, `${base} ${k}`); }
    const num = new Map<number, number>(), byType: Record<string, number> = {}; for (const t of types) num.set(t.id, await nextNumber(db, t.name));
    for (const p of places) { const n = num.get(p.type.id)!; num.set(p.type.id, n + 1); byType[p.type.name] = (byType[p.type.name] ?? 0) + 1;
      await placeMonster(db, p.type, { mapId: p.mapId, x: p.x, y: p.y, n, respawn: b.respawn, reincarnateH: b.reincarnateH, ai: b.ai, groupId: g.id, items: b.loot, resources: b.loot, divineLoot: b.loot, divineItem: b.loot }); }
    return { group: g, created: places.length, asked: b.count, byType };
  });
  await bumpContent(); await audit(c, 'monster.generate', 'monster_group', r.group.id, null, { ...b, created: r.created }); return r;
});

// ── Groupes ───────────────────────────────────────────────────────────────────
def(monsterGroupRoutes, 'get', '/admin/bestiary/groups', null, async () =>
  (await pool.query('SELECT g.id, g.name, count(m.id)::int n FROM monster_groups g LEFT JOIN monsters m ON m.group_id=g.id GROUP BY g.id ORDER BY lower(g.name)')).rows);
/** Réglages d'un groupe : chaque champ envoyé est écrit sur TOUS ses membres ; les autres gardent leur valeur propre. */
const STATS = ['hp_max', 'recovery', 'energy_max', 'divine_energy_max', 'strength', 'agility', 'armor', 'magic_armor', 'range', 'see', 'xp_reward', 'xp_hit', 'gold_current'] as const;
const nn = z.number().int().min(0).max(1e9), zone = z.number().int().min(0).max(50).nullable();
const Settings = Monster.pick({ respawn: true, reincarnate_delay_h: true, respawn_limits: true }).extend({ ...Object.fromEntries(STATS.map(k => [k, nn.optional()])) as Record<typeof STATS[number], z.ZodOptional<typeof nn>>,
  ai_enabled: z.boolean().optional(), ai_mode: z.enum(['rules', 'learned', 'berserker']).optional(), ai_berserk_when: BerserkWhen.optional(),
  ai_aggro: zone.optional(), ai_combat: zone.optional(), ai_flee: zone.optional(), ai_flee_hp: z.number().int().min(0).max(100).nullable().optional() }).strict();
const FIELDS = Object.keys(Settings.shape);
def(monsterGroupRoutes, 'get', '/admin/bestiary/groups/{id}', null, async c => {
  const id = P(c, 'id'), g = await group(pool, id);
  const { rows: ms } = await pool.query(`SELECT m.id, m.name, ${FIELDS.map(f => `m.${f}`).join(',')}, COALESCE(t.name, regexp_replace(m.name, ' #[0-9]+$', '')) type_name FROM monsters m LEFT JOIN monsters t ON t.id=NULLIF(m.data->>'prototype','')::int WHERE m.group_id=$1 ORDER BY m.id`, [id]);
  const common: Record<string, any> = {}, mixed: string[] = [], types: Record<string, number> = {};   // mixed : réglages qui diffèrent d'un membre à l'autre
  for (const f of FIELDS) { const v = new Set(ms.map((m: any) => JSON.stringify(m[f]))); if (v.size > 1) mixed.push(f); else if (ms[0]) common[f] = ms[0][f]; }
  for (const m of ms) types[m.type_name] = (types[m.type_name] ?? 0) + 1;
  const loot = (await pool.query(`SELECT min(l.id) id, l.item_id, l.divine_id, l.resource, l.drop_rate, l.qty_min, l.qty_max, i.name item_name, di.kind divine_kind, di.id divine_ref, count(DISTINCT l.monster_id)::int n FROM monster_loot l JOIN monsters m ON m.id=l.monster_id
    LEFT JOIN items i ON i.id=l.item_id LEFT JOIN divine_items di ON di.id=l.divine_id WHERE m.group_id=$1 GROUP BY l.item_id, l.divine_id, l.resource, l.drop_rate, l.qty_min, l.qty_max, i.name, di.kind, di.id ORDER BY 1`, [id])).rows;
  const equips = (await pool.query(`SELECT e.slot, e.item_id, i.name item_name, count(*)::int n FROM monster_equips e JOIN monsters m ON m.id=e.monster_id JOIN items i ON i.id=e.item_id WHERE m.group_id=$1 GROUP BY e.slot, e.item_id, i.name ORDER BY e.slot, i.name`, [id])).rows;
  const slots = (await pool.query(`SELECT s.slot FROM monster_slots s JOIN monsters m ON s.monster_id=COALESCE(NULLIF(m.data->>'prototype','')::int, m.id) WHERE m.group_id=$1 GROUP BY s.slot HAVING count(DISTINCT m.id)=$2`, [id, ms.length])).rows.map((r: any) => r.slot);   // parties équipables de TOUS
  return { ...g, n: ms.length, types, common, mixed, loot, equips, slots };
});
/** Un monstre entre dans un seul groupe ; l'ancien groupe vidé disparaît. Posés seulement. */
async function attach(db: any, groupId: number, ids: number[]) {
  const { rowCount } = await db.query("SELECT 1 FROM monsters WHERE id=ANY($1::int[]) AND (data->>'placed')::boolean", [ids]);
  if (rowCount !== new Set(ids).size) fail(409, 'Seuls les monstres posés entrent dans un groupe (pas les sauvages des règles d\'apparition)');
  await db.query('UPDATE monsters SET group_id=$2 WHERE id=ANY($1::int[]) AND group_id IS DISTINCT FROM $2', [ids, groupId]);
}
def(monsterGroupRoutes, 'post', '/admin/bestiary/groups', z.object({ name: Name, monsterIds: Ids }), async (c, b) => {
  const g = await tx(async db => { const g = await newGroup(db, b.name); await attach(db, g.id, b.monsterIds); return g; });
  await audit(c, 'monster.group.create', 'monster_group', g.id, null, b); return g;
});
def(monsterGroupRoutes, 'post', '/admin/bestiary/groups/{id}/attach', z.object({ monsterIds: Ids }), async (c, b) => {
  const id = P(c, 'id'); await tx(async db => { await group(db, id); await attach(db, id, b.monsterIds); });
  await audit(c, 'monster.group.attach', 'monster_group', id, null, b); return { ok: true };
});
def(monsterGroupRoutes, 'post', '/admin/bestiary/detach', z.object({ monsterIds: Ids }), async (c, b) => {
  const { rowCount: n } = await pool.query('UPDATE monsters SET group_id=NULL WHERE id=ANY($1::int[]) AND group_id IS NOT NULL', [b.monsterIds]);
  await audit(c, 'monster.group.detach', 'monster_group', undefined, null, b); return { ok: true, n };
});
def(monsterGroupRoutes, 'put', '/admin/bestiary/groups/{id}', z.object({ name: Name.optional(), settings: Settings.optional() }), async (c, b) => {
  const id = P(c, 'id'), set = b.settings ?? {}, cols = FIELDS.filter(f => (set as any)[f] !== undefined);
  const n = await tx(async db => { await group(db, id);
    if (b.name) { if ((await db.query('SELECT 1 FROM monster_groups WHERE lower(name)=lower($1) AND id<>$2', [b.name, id])).rowCount) fail(409, `Un groupe s'appelle déjà « ${b.name} »`); await db.query('UPDATE monster_groups SET name=$2 WHERE id=$1', [id, b.name]); }
    return cols.length ? (await db.query(`UPDATE monsters m SET ${statSets(cols, f => `$${cols.indexOf(f) + 2}`)} WHERE m.group_id=$1`, [id, ...cols.map(f => jsonable((set as any)[f]))])).rowCount : 0; });
  await bumpContent(); await audit(c, 'monster.group.update', 'monster_group', id, null, b); return { ok: true, n };
});
/** Dissout le groupe : ses monstres restent sur les cartes, avec leurs réglages. */
def(monsterGroupRoutes, 'delete', '/admin/bestiary/groups/{id}', null, async c => {
  const id = P(c, 'id'), g = await group(pool, id); await pool.query('DELETE FROM monster_groups WHERE id=$1', [id]);
  await audit(c, 'monster.group.delete', 'monster_group', id, g, null); return { ok: true };
});
def(monsterGroupRoutes, 'post', '/admin/bestiary/groups/{id}/loot', Loot, async (c, b) => {
  const id = P(c, 'id'); await checkLoot(b); await group(pool, id);
  const { rowCount: n } = await pool.query('INSERT INTO monster_loot(monster_id,item_id,divine_id,resource,drop_rate,qty_min,qty_max) SELECT id,$2,$3,$4,$5,$6,$7 FROM monsters WHERE group_id=$1', [id, b.itemId ?? null, b.divineId ?? null, b.resource ?? null, b.dropRate, b.qtyMin, b.qtyMax]);
  await bumpContent(); await audit(c, 'monster.group.loot', 'monster_group', id, null, b); return { ok: true, n };
});
/** Retire ce butin (même contenu, même chance, même quantité que la ligne désignée) chez tous les membres. */
def(monsterGroupRoutes, 'delete', '/admin/bestiary/groups/{id}/loot/{lootId}', null, async c => {
  const id = P(c, 'id'), lootId = P(c, 'lootId');
  const { rowCount: n } = await pool.query(`DELETE FROM monster_loot l USING monster_loot r WHERE r.id=$2 AND r.monster_id IN (SELECT id FROM monsters WHERE group_id=$1) AND l.monster_id IN (SELECT id FROM monsters WHERE group_id=$1)
    AND (l.item_id, l.divine_id, l.resource, l.drop_rate, l.qty_min, l.qty_max) IS NOT DISTINCT FROM (r.item_id, r.divine_id, r.resource, r.drop_rate, r.qty_min, r.qty_max)`, [id, lootId]);
  if (!n) fail(404, 'Entrée de butin inconnue'); await bumpContent(); await audit(c, 'monster.group.loot.delete', 'monster_group', id, null, { lootId }); return { ok: true, n };
});
def(monsterGroupRoutes, 'post', '/admin/bestiary/groups/{id}/equips', z.object({ itemId: z.number().int(), slot: SLOTS }), async (c, b) => {   // tout ou rien : mêmes refus que pour un seul monstre
  const id = P(c, 'id'), n = await tx(async db => { const ids = await memberIds(db, id); for (const m of ids) await equipMonster(db, m, b); return ids.length; });
  await audit(c, 'monster.group.equip', 'monster_group', id, null, b); return { ok: true, n };
});
def(monsterGroupRoutes, 'delete', '/admin/bestiary/groups/{id}/equips/{slot}', null, async c => {
  const id = P(c, 'id'), slot = c.req.param('slot'), { rowCount: n } = await pool.query('DELETE FROM monster_equips WHERE slot=$2 AND monster_id IN (SELECT id FROM monsters WHERE group_id=$1)', [id, slot]);
  if (!n) fail(404, 'Équipement inconnu'); await audit(c, 'monster.group.equip.delete', 'monster_group', id, null, { slot }); return { ok: true, n };
});

// ── Réglages du type appliqués aux monstres déjà posés ────────────────────────
const SPELLSIG = (ref: string) => `(SELECT COALESCE(string_agg(concat_ws(':', s.spell_id, s.mode, s.target, s.radius), ',' ORDER BY s.spell_id, s.mode), '') FROM monster_spells s WHERE s.monster_id=${ref})`;
const diff = (f: string) => (f === 'spells' ? `${SPELLSIG('m.id')} <> ${SPELLSIG('t.id')}` : `m.${f} IS DISTINCT FROM t.${f}`);
const PARTS = [...TYPE_FIELDS, 'spells'] as const;
/** Réglages du type qui diffèrent sur au moins un monstre posé : { total, diffs: [{ field, n, ids }] }. */
def(monsterGroupRoutes, 'get', '/admin/content/monsters/{id}/apply', null, async c => {
  const t = await requireType(pool, P(c, 'id'));
  const { rows } = await pool.query(`SELECT m.id, ${PARTS.map(f => `${diff(f)} AS ${f}`).join(', ')} FROM monsters m JOIN monsters t ON t.id=$1 WHERE m.data->>'prototype'=$1::text ORDER BY m.id`, [t.id]);
  return { total: rows.length, diffs: PARTS.map(f => ({ field: f, ids: rows.filter((r: any) => r[f]).map((r: any) => r.id) })).filter(d => d.ids.length) };
});
/** Recopie les réglages choisis du type sur ses monstres posés (tous, ou ceux de `monsterIds`). Jamais la réapparition, le butin ni l'équipement : propres à chaque monstre. */
def(monsterGroupRoutes, 'post', '/admin/content/monsters/{id}/apply', z.object({ fields: z.array(z.enum(PARTS as unknown as [string, ...string[]])).min(1), monsterIds: Ids.optional() }), async (c, b) => {
  const t = await requireType(pool, P(c, 'id')), cols = TYPE_FIELDS.filter(f => b.fields.includes(f));
  const n = await tx(async db => {
    const ids = (await db.query("SELECT id FROM monsters WHERE data->>'prototype'=$1::text AND ($2::int[] IS NULL OR id=ANY($2::int[])) ORDER BY id FOR UPDATE", [t.id, b.monsterIds ?? null])).rows.map((r: any) => r.id);
    if (!ids.length) fail(409, 'Aucun monstre de ce type sur les cartes');
    if (cols.length) await db.query(`UPDATE monsters m SET ${statSets(cols, f => `t.${f}`)} FROM monsters t WHERE t.id=$1 AND m.id=ANY($2::int[])`, [t.id, ids])
      .catch((e: any) => { if (e.code === '23505') fail(409, 'Déplacement (vol / sol) : la case d\'un de ces monstres est déjà occupée sur cette couche ; déplacez-le d\'abord'); throw e; });
    if (b.fields.includes('spells')) await copySpells(db, t.id, ids);
    return ids.length;
  });
  await bumpContent(); await audit(c, 'monster.apply', 'monster', t.id, null, { ...b, n }); return { ok: true, n };
});
