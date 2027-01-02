import { Group, groupMissing } from './activation.js'; import { accessGroups } from './raceEvolution.js'; import { MODES, Requirements, hasReq } from './rankUp.js'; import { resName } from './deposits.js'; import { dethroneOn } from './rankPlace.js';
/**
 * Page publique « Races & rangs » (migration 9Q) : chaque race active, ses rangs, leurs caractéristiques et leurs conditions, lus en base à
 * chaque demande (un rang ajouté, retiré ou modifié en admin y apparaît aussitôt). Ce que l'admin masque n'est JAMAIS envoyé : la clé est
 * seulement listée dans `hidden`, pour afficher « gardé secret ». Race ou rang masqué en entier : absent, sans mention.
 */
export const RACE_HIDE = ['race', 'access', 'traits', 'stats', 'req', 'cap'] as const, RANK_HIDE = ['rank', 'stats', 'req', 'cap'] as const;
export const GUIDE_STATS = ['hp_max', 'recovery', 'energy_max', 'divine_energy_max', 'strength', 'agility', 'see', 'gain_xp_hour'] as const;
type Names = { items: Record<number, string>; spells: Record<number, string> };
/** Une voie de passage en clair (pure) : `cost` = donné ou payé, `need` = exigé sans être perdu. */
export function pathText(c: any, names: Names, xp: number | null, previous: string | null) {
  const item = (i: any) => `${names.items[i.itemId] ?? `objet n°${i.itemId}`} ×${i.qty}`, goods = [...c.items.map(item), ...Object.entries(c.resources).map(([k, q]) => `${resName(k)} ×${q}`)];
  const cost = [...(c.consume ? goods : []), c.energyCost ? `${c.energyCost} énergie` : '', c.divineEnergyCost ? `${c.divineEnergyCost} énergie divine` : ''].filter(Boolean);
  const need = [c.previousRank ? `être ${previous ? `au rang ${previous}` : 'au rang précédent'}` : 'être à un rang inférieur, quel qu’il soit', xp ? `${xp} XP` : '', ...(c.consume ? [] : goods), ...c.holdItems.map((i: any) => `posséder ${item(i)}`),
    c.spellId != null ? `lancer le sort « ${names.spells[c.spellId] ?? c.spellId} » dans les ${c.spellMinutes} min qui précèdent` : ''].filter(Boolean);
  return { cost, need, hours: c.durationH ?? null };
}
/** Données d'un rang, sans ce qui est masqué. */
function rankOut(s: any, r: any, prev: any, first: boolean, names: Names, raceName: (k: string) => string | null) {
  const hide = new Set<string>([...r.guide_hide, ...s.guide_hide]), hid = (k: string) => hide.has(k), out: any = { id: s.id, name: s.name, rank: s.current_rank, look: s.look ?? r.look, first, hidden: first ? RANK_HIDE.filter(k => hid(k) && k !== 'req') : RANK_HIDE.filter(hid) };
  if (!hid('stats')) out.stats = Object.fromEntries(GUIDE_STATS.map(k => [k, s[k] == null ? null : Number(s[k])]));
  if (!hid('cap')) out.cap = s.max_population_count != null ? { count: s.max_population_count } : { percent: Number(s.max_population_percent), ...(s.max_population_races ? { races: s.max_population_races.map(raceName) } : {}) };
  if (hid('req') || first) return out;
  const q = hasReq(s.requirements) ? Requirements.parse(s.requirements) : null, prevName = prev && !prev.guide_hide.includes('rank') ? prev.name : null;
  out.paths = MODES.filter(m => q?.[m]).map(m => ({ mode: m, ...pathText(q![m], names, s.prereq_xp, prevName) }));
  return out;
}
export async function raceGuide(db: any) {
  const { rows: races } = await db.query('SELECT * FROM races WHERE active ORDER BY selectable DESC, id'), { rows: specs } = await db.query('SELECT * FROM specializations ORDER BY current_rank, id');
  const named = async (t: 'items' | 'spells') => Object.fromEntries((await db.query(`SELECT id, name FROM ${t}`)).rows.map((x: any) => [x.id, x.name])), names = { items: await named('items'), spells: await named('spells') };
  const raceName = (k: string) => { const r = races.find((x: any) => x.key === k); return !r || r.guide_hide.includes('race') ? null : r.name; };   // une race masquée n'est pas nommée
  const nobody = { id: -1, resources: {}, gold: 0, specialization_id: null, race: null, xp_total: 0 }, out = [];
  for (const r of races) {
    const all = specs.filter((s: any) => s.race === r.key), hid = (k: string) => r.guide_hide.includes(k); if (!all.length || hid('race')) continue;
    const o: any = { key: r.key, name: r.name, color: r.color, text: r.guide_text, hidden: (['access', 'traits'] as const).filter(hid) };
    if (!hid('traits')) o.traits = { phys: r.phys_pct, magic: r.magic_pct };
    if (!hid('access')) {
      o.selectable = r.selectable; o.perAccount = r.max_per_account; o.total = r.max_total; o.access = [];
      for (const g of accessGroups(r)) o.access.push({ need: await groupMissing(db, nobody, Group.parse(g)), consume: !!g.consume });   // ce qui manquerait à un personnage démuni ; le lieu exact d'une mort n'y figure pas
    }
    o.ranks = all.map((s: any, i: number) => ({ s, prev: all.filter((p: any) => p.current_rank < s.current_rank).at(-1), first: i === 0 })).filter((x: any) => !x.s.guide_hide.includes('rank')).map((x: any) => rankOut(x.s, r, x.prev, x.first, names, raceName));
    out.push(o);
  }
  return { races: out, dethrone: await dethroneOn() };
}
