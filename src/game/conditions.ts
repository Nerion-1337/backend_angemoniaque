import { z } from '../lib/route.js'; import { fail } from '../lib/db.js'; import { CAPS, POOLS } from './spellEffects.js'; import { resName } from './deposits.js';
/**
 * Conditions d'un sort (lancer) ou d'un objet (utiliser / équiper), migration 63 — un PRIX payé par le personnage, combinable :
 * - ressources (du sac) : consommées ou seulement possédées ;
 * - objets : possédés (sac ou portés) ou portés (équipés), consommés ou non ;
 * - dégâts subis : sans durée, instantanés ; avec durée, par heure pendant la durée (+ `instantDamage` au lancer) ; jamais mortels ;
 * - caractéristiques perdues : temporaires avec une durée, définitives sans.
 */
export const Cond = z.object({
  resources: z.array(z.object({ id: z.string().max(40), qty: z.number().int().min(1).max(1e6), consume: z.boolean().default(true) })).max(20).default([]),
  items: z.array(z.object({ itemId: z.number().int(), qty: z.number().int().min(1).max(999).default(1), mode: z.enum(['have', 'worn']).default('have'), consume: z.boolean().default(false) })).max(20).default([]),
  damage: z.number().int().min(0).max(1e6).default(0),
  instantDamage: z.number().int().min(0).max(1e6).default(0),
  durationH: z.number().min(0).max(8760).default(0),
  stats: z.array(z.object({ stat: z.enum([...CAPS, ...Object.keys(POOLS)] as [string, ...string[]]), value: z.number().int().min(1).max(1e6) })).max(16).default([])
}).default({});
export type CondT = z.infer<typeof Cond>;
export const hasCond = (c: any) => { const p = Cond.safeParse(c ?? {}); return p.success && (p.data.resources.length + p.data.items.length + p.data.stats.length > 0 || p.data.damage > 0 || p.data.instantDamage > 0); };
/** Ce qui manque au personnage (liste lisible ; vide = conditions remplies). Les dégâts et pertes ne bloquent jamais (PV min 1, valeur min 0). */
export async function missingCond(db: any, ch: any, raw: any) {
  const c = Cond.parse(raw ?? {}), out: string[] = [];
  for (const r of c.resources) if ((Number(ch.resources?.[r.id]) || 0) < r.qty) out.push(`${resName(r.id)} ×${r.qty - (Number(ch.resources?.[r.id]) || 0)}`);
  for (const it of c.items) {
    const { rows: [h] } = await db.query(`SELECT i.name, COALESCE(sum(ci.qty) FILTER (WHERE ${it.mode === 'worn' ? 'ci.equipped_slot IS NOT NULL' : 'NOT ci.in_chest'}), 0)::int n
      FROM items i LEFT JOIN character_items ci ON ci.item_id=i.id AND ci.character_id=$1 WHERE i.id=$2 GROUP BY i.name`, [ch.id, it.itemId]);
    if ((h?.n ?? 0) < it.qty) out.push(`${h?.name ?? `objet n°${it.itemId}`} ×${it.qty - (h?.n ?? 0)}${it.mode === 'worn' ? ' (porté)' : ''}`);
  }
  return out;
}
/** Vérifie puis paie les conditions (dans la transaction de l'action) ; renvoie un résumé lisible. `source` : origine des malus temporaires. */
export async function payCond(db: any, ch: any, raw: any, source: string, label: string) {
  if (!hasCond(raw)) return '';
  const lack = await missingCond(db, ch, raw); if (lack.length) fail(403, `${label} : il manque ${lack.join(', ')}`);
  const c = Cond.parse(raw ?? {}), out: string[] = [];
  for (const r of c.resources) if (r.consume) {
    await db.query("UPDATE characters SET resources=jsonb_set(resources, ARRAY[$2::text], to_jsonb((resources->>$2)::int - $3)) WHERE id=$1", [ch.id, r.id, r.qty]); out.push(`${resName(r.id)} ×${r.qty}`);
  }
  for (const it of c.items) if (it.consume) {
    let left = it.qty;
    const { rows } = await db.query(`SELECT ctid::text, qty FROM character_items WHERE character_id=$1 AND item_id=$2 AND ${it.mode === 'worn' ? 'equipped_slot IS NOT NULL' : 'NOT in_chest'} ORDER BY (equipped_slot IS NOT NULL)`, [ch.id, it.itemId]);
    for (const l of rows) { if (left <= 0) break; const take = Math.min(left, l.qty ?? 1); left -= take;
      if (take >= (l.qty ?? 1)) await db.query('DELETE FROM character_items WHERE ctid=$1::tid', [l.ctid]); else await db.query('UPDATE character_items SET qty=qty-$2 WHERE ctid=$1::tid', [l.ctid, take]); }
    out.push(`objet n°${it.itemId} ×${it.qty}`);
  }
  const dur = c.durationH > 0, now = dur ? c.instantDamage : c.damage;
  if (now > 0) { await db.query('UPDATE characters SET hp_current=GREATEST(1, hp_current-$2) WHERE id=$1', [ch.id, now]); out.push(`-${now} PV`); }
  if (dur && c.damage > 0) { await db.query("INSERT INTO spell_dots(target_kind,target_id,spell_id,caster_id,damage_per_h,heal_per_h,until) VALUES ('character',$1,$4,$1,$2,0,now()+make_interval(secs => $3::numeric * 3600)) ON CONFLICT (target_kind, target_id, spell_id) WHERE spell_id IS NOT NULL DO UPDATE SET damage_per_h=EXCLUDED.damage_per_h, heal_per_h=EXCLUDED.heal_per_h, caster_id=EXCLUDED.caster_id, until=EXCLUDED.until", [ch.id, c.damage, c.durationH, source.startsWith('spell:') ? Number(source.slice(6)) : null]);   /* sort d'origine (affiché au joueur) */ out.push(`-${c.damage} PV/h pendant ${c.durationH} h`); }
  for (const s of c.stats) {
    if (POOLS[s.stat]) { const [cur] = POOLS[s.stat]; await db.query(`UPDATE characters SET ${cur}=GREATEST(${s.stat === 'hp' ? 1 : 0}, ${cur}-$2) WHERE id=$1`, [ch.id, s.value]); }
    else {
      await db.query(`UPDATE characters SET ${s.stat}=GREATEST(0, ${s.stat}-$2) WHERE id=$1`, [ch.id, s.value]);
      for (const [, [cur, max]] of Object.entries(POOLS)) if (max === s.stat) await db.query(`UPDATE characters SET ${cur}=LEAST(${cur}, ${max}) WHERE id=$1`, [ch.id]);
      if (dur) await db.query("INSERT INTO temp_buffs(character_id,stat,delta,source,expires_at) VALUES ($1,$2,$3,$4,now()+make_interval(secs => $5::numeric * 3600))", [ch.id, s.stat, -s.value, source, c.durationH]);
    }
    out.push(`-${s.value} ${s.stat}${dur && !POOLS[s.stat] ? ` (${c.durationH} h)` : ''}`);
  }
  return out.join(', ');
}
/**
 * Plafond d'un sort / d'un objet (migration 63) : nombre de personnages qui le maîtrisent / le détiennent — fixe (`count`) ou en %
 * de tous les personnages (`percent`, arrondi à l'inférieur). Un personnage qui l'a déjà n'est jamais bloqué.
 */
export async function checkCap(db: any, kind: 'spell' | 'item', id: number, charId: number) {
  const { rows: [r] } = await db.query(`SELECT name, cap_mode, cap_value FROM ${kind === 'spell' ? 'spells' : 'items'} WHERE id=$1`, [id]);
  if (!r || r.cap_mode === 'none' || r.cap_value == null) return;
  const held = kind === 'spell' ? 'SELECT DISTINCT character_id FROM character_spells WHERE spell_id=$1' : 'SELECT DISTINCT character_id FROM character_items WHERE item_id=$1';
  const { rows: [h] } = await db.query(`SELECT count(*)::int n, bool_or(character_id=$2) mine FROM (${held}) x`, [id, charId]);
  if (h.mine) return;
  const total = r.cap_mode === 'percent' ? (await db.query('SELECT count(*)::int n FROM characters')).rows[0].n : 0;
  const max = r.cap_mode === 'percent' ? Math.floor(total * Number(r.cap_value) / 100) : Number(r.cap_value);
  if (h.n >= max) fail(409, `${r.name} : plafond atteint (${max} personnage(s) au plus${r.cap_mode === 'percent' ? `, ${Number(r.cap_value)} % des joueurs` : ''})`);
}
