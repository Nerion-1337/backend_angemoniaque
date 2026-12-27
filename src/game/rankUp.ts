import { z } from '../lib/route.js'; import { fail, log } from '../lib/db.js';
import { applySpec } from './divine.js'; import { resourceExists } from './startKit.js'; import { resName } from './deposits.js';
/**
 * Passage de rang par conditions (specializations.requirements, migrations 21 et 24) : DEUX voies indépendantes, chacune
 * facultative — définitive (`permanent`) et temporaire (`temporary`, avec durée). Chaque voie a ses objets (dans le SAC),
 * ressources, coût en énergie, règle de consommation, rang précédent exigé ou non, objets à posséder et sort à lancer juste avant ; XP prérequis (`prereq_xp`) et quota de population communs.
 * Le joueur choisit la voie. Rang temporaire : caractéristiques d'avant mémorisées dans characters.temp_rank et rétablies
 * par le tick à l'échéance.
 */
const Cond = z.object({
  items: z.array(z.object({ itemId: z.number().int(), qty: z.number().int().min(1).max(9999).default(1) })).max(20).default([]),
  resources: z.record(z.number().int().min(1).max(1e6)).default({}),
  energyCost: z.number().int().min(0).max(1000).default(0),
  divineEnergyCost: z.number().int().min(0).max(1000).default(0),
  consume: z.boolean().default(true),
  /** Rang précédent exigé (défaut) ; faux : ouvert depuis n'importe quel rang inférieur de la race. */
  previousRank: z.boolean().default(true),
  /** Objets à posséder, jamais consommés : sac, équipés ou pièces divines détenues (pas le coffre). */
  holdItems: z.array(z.object({ itemId: z.number().int(), qty: z.number().int().min(1).max(9999).default(1) })).max(20).default([]),
  /** Sort à lancer juste avant : dernier sort lancé par le personnage, il y a `spellMinutes` minutes au plus (migration 9D). */
  spellId: z.number().int().nullable().default(null),
  spellMinutes: z.number().int().min(1).max(1440).default(5)
});
export const Requirements = z.object({
  permanent: Cond.nullable().default(null),
  temporary: Cond.extend({ durationH: z.number().int().min(1).max(8760).default(24) }).nullable().default(null)
}).strict();   // strict : l'ancien format { mode, items… } est refusé (400) au lieu d'être vidé en silence
export const MODES = ['permanent', 'temporary'] as const;
export type Mode = typeof MODES[number];
export type ReqT = z.infer<typeof Requirements>;
type CondT = z.infer<typeof Cond>;
export const SNAP = ['specialization_id', 'hp_max', 'recovery', 'see', 'strength', 'agility', 'energy_max', 'divine_energy_max'] as const;
export const hasReq = (r: any) => !!r && (!!r.permanent || !!r.temporary);
type Owned = { bag: Record<number, number>; all: Record<number, number>; names: { items: Record<number, string>; spells: Record<number, string>; resources: Record<string, string> } };
/** Le sort exigé est le DERNIER sort lancé par le personnage, il y a `spellMinutes` minutes au plus (pure). */
export const justCast = (c: CondT, ch: any, now = Date.now()) =>
  ch.last_spell_id === c.spellId && !!ch.last_spell_at && now - new Date(ch.last_spell_at).getTime() <= c.spellMinutes * 60_000;
/** Ce qui manque (pure) : objets (sac et pièces divines détenues), objets à posséder (équipés compris, en plus de ceux consommés), ressources, énergie, XP, sort. */
export function missingFor(req: CondT, ch: any, own: Owned, prereqXp: number | null) {
  const out: string[] = [], name = (id: number) => own.names.items[id] ?? `objet n°${id}`;
  for (const it of req.items) if ((own.bag[it.itemId] ?? 0) < it.qty) out.push(`${name(it.itemId)} ×${it.qty - (own.bag[it.itemId] ?? 0)}`);
  for (const it of req.holdItems) {
    const need = it.qty + (req.consume ? req.items.filter(x => x.itemId === it.itemId).reduce((n, x) => n + x.qty, 0) : 0);
    if ((own.all[it.itemId] ?? 0) < need) out.push(`posséder ${name(it.itemId)} ×${it.qty}`);
  }
  for (const [k, q] of Object.entries(req.resources)) if ((ch.resources?.[k] ?? 0) < q) out.push(`${resName(k)} ×${q - (ch.resources?.[k] ?? 0)}`);
  if (req.energyCost > (ch.energy_current ?? 0)) out.push(`énergie ${req.energyCost}`);
  if (req.divineEnergyCost > (ch.divine_energy_current ?? 0)) out.push(`énergie divine ${req.divineEnergyCost}`);
  if (prereqXp != null && (ch.xp ?? 0) < prereqXp) out.push(`${prereqXp} XP`);
  if (req.spellId != null && !justCast(req, ch)) out.push(`lancer le sort « ${own.names.spells[req.spellId] ?? req.spellId} » juste avant (${req.spellMinutes} min au plus, sans autre sort entre les deux)`);
  return out;
}
export async function checkReq(db: any, req: ReqT) {
  const both = [req.permanent, req.temporary].filter(Boolean) as CondT[];
  const r = { items: both.flatMap(c => [...c.items, ...c.holdItems]), resources: { ...req.permanent?.resources, ...req.temporary?.resources } };
  const ids = [...new Set(r.items.map(i => i.itemId))];
  if (ids.length) { const { rows } = await db.query('SELECT id FROM items WHERE id=ANY($1)', [ids]); const bad = ids.filter(i => !rows.some((x: any) => x.id === i)); if (bad.length) fail(404, `Objet(s) inconnu(s) : ${bad.join(', ')}`); }
  const sp = [...new Set(both.flatMap(c => c.spellId ?? []))];
  if (sp.length) { const { rows } = await db.query('SELECT id FROM spells WHERE id=ANY($1)', [sp]); const bad = sp.filter(i => !rows.some((x: any) => x.id === i)); if (bad.length) fail(404, `Sort inconnu : ${bad.join(', ')}`); }
  const badRes = Object.keys(r.resources).filter(k => !resourceExists(k)); if (badRes.length) fail(404, `Ressource(s) inconnue(s) : ${badRes.join(', ')}`);
}
/** Objets du personnage, hors coffre : `bag` = sac + pièces divines détenues (peuvent être consommées) ; `all` = équipés en plus. */
async function ownedOf(db: any, cid: number, reqs: ReqT[]): Promise<Owned> {
  const { rows } = await db.query(`SELECT item_id, COALESCE(sum(qty) FILTER (WHERE NOT worn),0)::int bag, sum(qty)::int n FROM (
    SELECT item_id, qty, equipped_slot IS NOT NULL worn FROM character_items WHERE character_id=$1 AND NOT in_chest
    UNION ALL SELECT item_id, 1, false FROM divine_items WHERE holder_character_id=$1 AND item_id IS NOT NULL) o GROUP BY item_id`, [cid]);
  const cs = reqs.flatMap(r => MODES.map(m => r[m])).filter(Boolean) as CondT[];
  const named = async (table: 'items' | 'spells', ids: number[]) => Object.fromEntries((await db.query(`SELECT id, name FROM ${table} WHERE id=ANY($1)`, [ids])).rows.map((r: any) => [r.id, r.name]));
  return { bag: Object.fromEntries(rows.map((r: any) => [r.item_id, r.bag])), all: Object.fromEntries(rows.map((r: any) => [r.item_id, r.n])),
    names: { items: await named('items', cs.flatMap(c => [...c.items, ...c.holdItems].map(i => i.itemId))), spells: await named('spells', cs.flatMap(c => c.spellId ?? [])),
      resources: Object.fromEntries(cs.flatMap(c => Object.keys(c.resources)).map(k => [k, resName(k)])) } };
}
/**
 * Rangs accessibles depuis le rang actuel, avec ce qui manque par voie : le palier suivant de la race (le plus proche au-dessus, les
 * numéros peuvent sauter : 2, 4, 6), puis les paliers plus hauts, seulement par les voies qui n'exigent pas le rang précédent.
 */
export async function rankOptions(db: any, ch: any) {
  const { rows } = await db.query('SELECT s.* FROM specializations s WHERE s.race=$1 AND s.current_rank>(SELECT current_rank FROM specializations WHERE id=$2) ORDER BY s.current_rank, s.id', [ch.race, ch.specialization_id]);
  const found = rows.map((next: any) => {
    const direct = next.current_rank === rows[0].current_rank, req = hasReq(next.requirements) ? Requirements.parse(next.requirements) : null;
    if (req && !direct) for (const m of MODES) if (req[m]?.previousRank) req[m] = null;
    return { next, direct, req: hasReq(req) ? req : null };
  }).filter((o: any) => o.direct || o.req) as { next: any; direct: boolean; req: ReqT | null }[];
  const own = await ownedOf(db, ch.id, found.flatMap(o => o.req ?? []));
  return { names: own.names, options: found.map(o => {
    const missing: Partial<Record<Mode, string[]>> = {};
    for (const m of MODES) if (o.req?.[m]) missing[m] = missingFor(o.req[m]!, ch, own, o.next.prereq_xp);
    return { ...o, missing: o.req ? missing : null };
  }) };
}
/** Refus de supprimer un objet ou un sort exigé par un passage de rang (il deviendrait impossible). */
export async function assertNotInRanks(db: any, kind: 'item' | 'spell', id: number) {
  const { rows } = await db.query("SELECT name, race, requirements FROM specializations WHERE requirements <> '{}'::jsonb");
  const hit = rows.find((s: any) => MODES.some(m => { const c = s.requirements?.[m]; return c && (kind === 'spell' ? c.spellId === id : [...(c.items ?? []), ...(c.holdItems ?? [])].some((i: any) => i.itemId === id)); }));
  if (hit) fail(409, `Exigé pour le passage au rang « ${hit.name} » (${hit.race}) : retirez-le d'abord de ses conditions`);
}
/** Retire `qty` exemplaires d'un objet : du sac (lignes empilées), puis des pièces divines détenues (rendues, sans détenteur). */
async function takeItems(db: any, cid: number, itemId: number, qty: number) {
  let left = qty;
  const { rows } = await db.query('SELECT ctid::text, qty FROM character_items WHERE character_id=$1 AND item_id=$2 AND NOT in_chest AND equipped_slot IS NULL', [cid, itemId]);
  for (const r of rows) { if (!left) break; const take = Math.min(left, r.qty); left -= take;
    if (take === r.qty) await db.query('DELETE FROM character_items WHERE ctid=$1::tid', [r.ctid]); else await db.query('UPDATE character_items SET qty=qty-$2 WHERE ctid=$1::tid', [r.ctid, take]); }
  if (left) await db.query('UPDATE divine_items SET holder_character_id=NULL WHERE id IN (SELECT id FROM divine_items WHERE holder_character_id=$1 AND item_id=$2 ORDER BY id LIMIT $3)', [cid, itemId, left]);
}
export async function rankUp(db: any, ch: any, mode: Mode = 'permanent', rankId?: number) {
  if (ch.temp_rank) fail(409, 'Un rang temporaire est déjà en cours');
  const { options } = await rankOptions(db, ch);
  if (!options.length) fail(409, 'Rang maximal');
  const n = rankId == null ? options[0] : options.find(o => o.next.id === rankId);
  if (!n) fail(409, 'Ce rang n’est pas accessible depuis votre rang actuel');
  if (!n!.req) fail(409, 'Aucune condition de passage définie pour ce rang');
  const { next } = n!, req = n!.req![mode] as any, missing = n!.missing![mode];
  if (!req) fail(409, `Pas de passage ${mode === 'temporary' ? 'temporaire' : 'définitif'} pour ce rang`);
  if (missing!.length) fail(409, `Conditions manquantes : ${missing!.join(', ')}`);
  const { rows: [q] } = await db.query('SELECT (SELECT count(*)::int FROM characters) total, (SELECT count(*)::int FROM characters WHERE specialization_id=$1) cur', [next.id]);
  if (q.cur + 1 > Math.ceil(next.max_population_percent / 100 * q.total)) fail(409, 'Quota de population atteint');
  if (req!.energyCost || req!.divineEnergyCost) await db.query('UPDATE characters SET energy_current=energy_current-$2, divine_energy_current=divine_energy_current-$3 WHERE id=$1', [ch.id, req!.energyCost, req!.divineEnergyCost]);
  if (req!.consume) {
    for (const it of req!.items) await takeItems(db, ch.id, it.itemId, it.qty);
    for (const [k, v] of Object.entries(req!.resources))
      await db.query('UPDATE characters SET resources=jsonb_set(resources, ARRAY[$2::text], to_jsonb(COALESCE((resources->>$2)::int,0) - $3)) WHERE id=$1', [ch.id, k, v]);
  }
  if (req!.spellId != null) await db.query('UPDATE characters SET last_spell_id=NULL, last_spell_at=NULL WHERE id=$1', [ch.id]);   // un lancer ne sert qu'à un passage
  if (mode === 'temporary') {
    const { rows: [snap] } = await db.query(`SELECT ${SNAP.join(',')} FROM characters WHERE id=$1`, [ch.id]);
    await db.query("UPDATE characters SET temp_rank=jsonb_build_object('until', now()+make_interval(hours=>$2), 'stats', $3::jsonb) WHERE id=$1", [ch.id, req!.durationH, JSON.stringify(snap)]);
  }
  await applySpec(db, ch.id, next.id);
  await log(db, ch.id, `Devient ${next.name}${mode === 'temporary' ? ` pour ${req!.durationH} h` : ''}`);
  return { ok: true, rank: next.name, temporary: mode === 'temporary', hours: mode === 'temporary' ? req!.durationH : null };
}
/** Tick : rang temporaire échu → retour au rang d'avant, comme toute descente (base du palier retirée, points achetés pendant
 *  le rang temporaire conservés, réserves ramenées sous les maximums). */
export async function revertTempRanks(db: any) {
  const { rows } = await db.query("SELECT id, temp_rank FROM characters WHERE temp_rank IS NOT NULL AND (temp_rank->>'until')::timestamptz <= now()");
  for (const r of rows) {
    const prev = Number(r.temp_rank.stats?.specialization_id);
    if (Number.isInteger(prev) && prev > 0) await applySpec(db, r.id, prev);
    await db.query('UPDATE characters SET temp_rank=NULL WHERE id=$1', [r.id]);
    await log(db, r.id, 'Fin du rang temporaire');
  }
  return rows.length;
}
