import { log } from '../lib/db.js';
/**
 * Usure des outils (migration 9K) : `items.durability` = nombre de récoltes avant destruction (vide ou 0 = inusable) ;
 * `character_items.uses_left` = ce qu'il reste à cet exemplaire (NULL = neuf). Sur une pile, la pièce en service s'use seule.
 */
export type Wear = { name: string; left: number; max: number; broken: boolean };
/** Use d'une utilisation chaque objet exigé (non consommé) : l'équipé d'abord, puis le plus usé. Brisé : retiré de l'inventaire. */
export async function wearTools(db: any, ch: { id: number }, items: { itemId: number }[]): Promise<Wear[]> {
  const out: Wear[] = [];
  for (const it of items) {
    const { rows: [l] } = await db.query(`SELECT ci.ctid::text, ci.qty, i.name, i.durability max, LEAST(COALESCE(ci.uses_left, i.durability), i.durability) AS left_n
      FROM character_items ci JOIN items i ON i.id=ci.item_id WHERE ci.character_id=$1 AND ci.item_id=$2 AND NOT ci.in_chest AND i.durability > 0
      ORDER BY ci.equipped_slot IS NULL, left_n LIMIT 1`, [ch.id, it.itemId]);
    if (!l) continue;
    const left = l.left_n - 1, broken = left < 1;
    if (!broken) await db.query('UPDATE character_items SET uses_left=$2 WHERE ctid=$1::tid', [l.ctid, left]);
    else if (l.qty > 1) await db.query('UPDATE character_items SET qty=qty-1, uses_left=NULL WHERE ctid=$1::tid', [l.ctid]);
    else await db.query('DELETE FROM character_items WHERE ctid=$1::tid', [l.ctid]);
    if (broken) await log(db, ch.id, `Outil brisé : ${l.name}`);
    out.push({ name: l.name, left: Math.max(0, left), max: l.max, broken });
  }
  return out;
}
