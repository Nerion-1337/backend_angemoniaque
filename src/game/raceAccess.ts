import { fail, log } from '../lib/db.js';
/**
 * « Qui peut s'en servir » (migration 9G) : objets, sorts et monstres invocables réservés à des races (`usable_by`, [] = tout le monde).
 * Un Humain lié par un pacte ACTIF accède aussi à tout ce qui est réservé à la race de l'autre partie, tant que le pacte dure.
 * `monstre` (objet) : l'invocation d'un joueur peut le porter.
 */
type Char = { id: number; race: string };
/** Races dont le personnage peut utiliser les éléments : la sienne, plus celles de ses pactes s'il est Humain. */
export async function racesOf(db: any, ch: Char): Promise<string[]> {
  if (ch.race !== 'human') return [ch.race];
  const { rows } = await db.query('SELECT DISTINCT e.race FROM pacts p JOIN characters e ON e.id=p.ethereal_id WHERE p.active AND p.human_id=$1', [ch.id]);
  return [...new Set([ch.race, ...rows.map((r: any) => r.race as string)])];
}
/** Réservé à d'autres (pure). */
export const reserved = (usableBy: unknown, races: string[]) => Array.isArray(usableBy) && usableBy.length > 0 && !usableBy.some(k => races.includes(k));
/** « Réservé : Ange, Démon » si l'élément est interdit au personnage, sinon null. */
export async function reservedFor(db: any, ch: Char, usableBy: unknown): Promise<string | null> {
  if (!Array.isArray(usableBy) || !usableBy.length || !reserved(usableBy, await racesOf(db, ch))) return null;
  const { rows } = await db.query('SELECT key, name FROM races WHERE key = ANY($1)', [usableBy]), extra: Record<string, string> = { monstre: 'Monstre', structure: 'Structure' };
  return `Réservé : ${usableBy.map(k => rows.find((r: any) => r.key === k)?.name ?? extra[k] ?? k).join(', ')}`;
}
export async function checkReserved(db: any, ch: Char, usableBy: unknown, name: string) { const no = await reservedFor(db, ch, usableBy); if (no) fail(403, `${name} — ${no}`); }
/** Pacte rompu : ce que le personnage n'a plus le droit d'utiliser est retiré aussitôt — équipement remis au sac (même verrouillé),
 *  invocations rappelées en réserve. Les sorts restent appris mais ne se lancent plus. */
export async function dropReserved(db: any, charId: number | null) {
  if (!charId) return;
  const { rows: [ch] } = await db.query('SELECT id, race FROM characters WHERE id=$1', [charId]); if (!ch) return;
  const races = await racesOf(db, ch), bad = "jsonb_array_length(x.usable_by) > 0 AND NOT x.usable_by ?| $2::text[]";
  const { rows: worn } = await db.query(`UPDATE character_items ci SET equipped_slot=NULL, equipped_at=NULL FROM items x WHERE x.id=ci.item_id AND ci.character_id=$1 AND ci.equipped_slot IS NOT NULL AND ${bad} RETURNING x.name`, [ch.id, races]);
  const { rows: sms } = await db.query(`SELECT s.id, s.name FROM summons s JOIN monsters x ON x.id=s.monster_id WHERE s.owner_id=$1 AND s.recalled_at IS NULL AND ${bad}`, [ch.id, races]);
  for (const s of sms) {
    await db.query('UPDATE characters SET controlled_summon_id=NULLIF(controlled_summon_id,$2), riding_summon_id=NULLIF(riding_summon_id,$2) WHERE id=$1', [ch.id, s.id]);
    await db.query('DELETE FROM positions WHERE summon_id=$1', [s.id]); await db.query('DELETE FROM spell_upkeeps WHERE summon_id=$1', [s.id]);
    await db.query('UPDATE summons SET recalled_at=now() WHERE id=$1', [s.id]);
  }
  if (worn.length + sms.length) await log(db, ch.id, `Pacte rompu : ${[...worn, ...sms].map((r: any) => r.name).join(', ')} ne vous obéit plus`.slice(0, 300));
}
