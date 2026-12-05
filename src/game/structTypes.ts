import { fail } from '../lib/db.js';
/**
 * Types de structures (migration 50), comme les monstres : un TYPE (`is_type`, sans position) porte les réglages globaux ; une
 * structure POSÉE (`type_id`) les suit, sauf les colonnes listées dans `overrides` et les clés de `own_data` (individuelles).
 * Les colonnes effectives restent sur chaque structure posée (aucun lecteur ne change) : le type est recopié à chaque modification.
 */
export const INHERIT = ['kind', 'invulnerable', 'visible', 'structure', 'xp_hit', 'armor', 'size', 'occupiable', 'bonus_armor', 'bonus_magic_armor', 'bonus_see',
  'bonus_range', 'bonus_radius', 'occupant_attack', 'prerequisites', 'activation', 'activations', 'peace_radius', 'nobuild_radius', 'respawn', 'respawn_delay_h', 'respawn_limits',
  'realm', 'leads_to', 'model', 'icon', 'recovery', 'repair', 'magic_armor', 'rarity', 'scope', 'scope_choices', 'storage_cap'] as const;
const J = new Set(['occupant_attack', 'prerequisites', 'activation', 'activations', 'respawn_limits', 'repair']);
export const val = (k: string, v: any) => (J.has(k) && v != null ? JSON.stringify(v) : v);
/** Clés de `data` propres à la structure posée (pur) : celles qui diffèrent du type. */
export const ownData = (data: any, typeData: any) =>
  Object.fromEntries(Object.entries(data ?? {}).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify((typeData ?? {})[k])));
/**
 * Modification d'une structure posée rattachée à un type : chaque colonne héritable envoyée devient individuelle ; `inherit`
 * remet les colonnes listées (et `data` : toutes ses clés) sur la valeur du type. Renvoie le corps à écrire.
 */
export async function instanceBody(db: any, cur: any, b: any) {
  const { rows: [ty] } = await db.query('SELECT * FROM buildings WHERE id=$1', [cur.type_id]); if (!ty) return b;
  const inherit: string[] = b.inherit ?? [], out: any = { ...b }; delete out.inherit;
  const ov = new Set<string>(cur.overrides ?? []);
  for (const k of INHERIT) if (b[k] !== undefined) ov.add(k);
  for (const k of inherit) if ((INHERIT as readonly string[]).includes(k)) { ov.delete(k); out[k] = ty[k]; }
  let own = cur.own_data ?? {};
  if (inherit.includes('data')) { own = {}; out.data = ty.data ?? {}; }
  else if (b.data !== undefined) { own = ownData(b.data, ty.data); out.data = { ...(ty.data ?? {}), ...own }; }
  return { ...out, overrides: `{${[...ov].join(',')}}`, own_data: own };   // littéral de tableau Postgres (safeUpdate sérialise les tableaux en JSON)
}
/** Recopie les réglages modifiés d'un type sur ses structures posées (sauf valeurs individuelles). */
export async function propagate(db: any, typeId: number, keys: string[]) {
  for (const k of keys) if ((INHERIT as readonly string[]).includes(k))
    await db.query(`UPDATE buildings b SET ${k}=t.${k} FROM buildings t WHERE t.id=$1 AND b.type_id=t.id AND NOT ($2 = ANY(b.overrides))`, [typeId, k]);
  if (keys.includes('data')) await db.query(`UPDATE buildings b SET data = COALESCE(t.data, '{}') || b.own_data FROM buildings t WHERE t.id=$1 AND b.type_id=t.id`, [typeId]);
}
/** Pose une structure d'un type (admin) : copie des réglages du type, nom propre, race (capitale) individuelle. */
export async function placeFromType(db: any, typeId: number, mapId: number, x: number, y: number, name?: string, race?: string) {
  const { rows: [ty] } = await db.query('SELECT * FROM buildings WHERE id=$1 AND is_type', [typeId]); if (!ty) fail(404, 'Type de structure inconnu');
  const own = race ? { race } : {}, cols = [...INHERIT];
  const { rows: [b] } = await db.query(`INSERT INTO buildings(name, type_id, data, own_data, ${cols.join(',')}) VALUES ($1, $2, $3, $4, ${cols.map((_, i) => `$${i + 5}`).join(',')}) RETURNING *`,
    [name || ty.name, ty.id, JSON.stringify({ ...(ty.data ?? {}), ...own }), JSON.stringify(own), ...cols.map(k => val(k, ty[k]))]);
  await db.query('INSERT INTO positions(map_id,coord_x,coord_y,building_id) VALUES ($1,$2,$3,$4)', [mapId, x, y, b.id]);
  return b;
}
/**
 * Modèle d'une construction de joueur (parchemin, sort) : réglages EFFECTIFS. Modèle = un type (ses réglages), une structure posée
 * d'un type (le type, sauf ses valeurs individuelles) ou une structure sans type (ses propres valeurs).
 */
export async function templateOf(db: any, templateId: number) {
  const { rows: [tpl] } = await db.query('SELECT * FROM buildings WHERE id=$1', [templateId]); if (!tpl) fail(404, 'Bâtiment modèle inconnu');
  const ty = tpl.is_type ? tpl : tpl.type_id ? (await db.query('SELECT * FROM buildings WHERE id=$1 AND is_type', [tpl.type_id])).rows[0] ?? null : null;
  const ov: string[] = ty && !tpl.is_type ? tpl.overrides ?? [] : [], own = ty && !tpl.is_type ? tpl.own_data ?? {} : {};
  const eff: any = Object.fromEntries(INHERIT.map(k => [k, ty && !ov.includes(k) ? ty[k] : tpl[k]]));
  return { tpl, ty, ov, own, eff, data: ty ? { ...(ty.data ?? {}), ...own } : tpl.data ?? {} };
}
/** Pose une structure de joueur depuis un modèle (`templateOf`) : rattachée au type (elle suivra ses modifications), au propriétaire. */
export async function buildFrom(db: any, templateId: number, ownerId: number, mapId: number, x: number, y: number) {
  const { tpl, ty, ov, own, eff, data } = await templateOf(db, templateId), cols = [...INHERIT];
  if (eff.kind === 'capital' && data?.guildCapital) { const gid = await (await import('./guildCapital.js')).guildOf(db, ownerId); data.guild_id = gid; (own as any).guild_id = gid; }   // capitale de guilde : la guilde du bâtisseur
  const { rows: [b] } = await db.query(`INSERT INTO buildings(name, owner_id, type_id, overrides, own_data, data, ${cols.join(',')}) VALUES ($1,$2,$3,$4,$5,$6, ${cols.map((_, i) => `$${i + 7}`).join(',')}) RETURNING id, name`,
    [tpl.name, ownerId, ty?.id ?? null, ov, JSON.stringify(own), JSON.stringify(data), ...cols.map(k => val(k, eff[k]))]);
  if (!tpl.is_type) await db.query("INSERT INTO entity_spells(kind,ref_id,spell_id,mode) SELECT 'building',$2,spell_id,mode FROM entity_spells WHERE kind='building' AND ref_id=$1", [tpl.id, b.id]);   // sorts propres du modèle posé ; ceux du type : SPELLS_OF
  await db.query('INSERT INTO positions(map_id,coord_x,coord_y,building_id) VALUES ($1,$2,$3,$4)', [mapId, x, y, b.id]);
  return b;
}
/** Sorts d'une structure : les siens, sinon ceux de son type (SQL : condition de jointure entity_spells es ↔ buildings b). */
export const SPELLS_OF = `(es.ref_id=b.id OR (es.ref_id=b.type_id AND NOT EXISTS (SELECT 1 FROM entity_spells o WHERE o.kind='building' AND o.ref_id=b.id)))`;
