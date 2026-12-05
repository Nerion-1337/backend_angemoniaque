/**
 * Stock par case des ressources du terrain naturel (migration 70) : `resource_rules.cell_stock` (NULL = illimité, défaut) et
 * `cell_regen_per_h`. Une case jamais récoltée est pleine ; la régénération se calcule à la lecture, bornée au maximum.
 * Les secteurs (deposits) gardent leur propre stock : ce module ne les concerne pas.
 */
export type CellStock = { left: number; max: number; regenPerH: number; amount: number };
export async function cellStock(db: any, mapId: number, x: number, y: number, resource: string | null, lock = false): Promise<CellStock | null> {
  if (!resource) return null;
  const r = (await db.query('SELECT cell_stock, cell_regen_per_h FROM resource_rules WHERE resource=$1', [resource])).rows[0];
  if (!r?.cell_stock) return null;
  const row = (await db.query(`SELECT resource, amount, extract(epoch FROM now()-at)/3600 AS h FROM cell_stocks WHERE map_id=$1 AND x=$2 AND y=$3${lock ? ' FOR UPDATE' : ''}`, [mapId, x, y])).rows[0];
  const amount = row && row.resource === resource ? Math.min(r.cell_stock, row.amount + Number(row.h) * r.cell_regen_per_h) : r.cell_stock;
  return { left: Math.floor(amount + 1e-9), max: r.cell_stock, regenPerH: r.cell_regen_per_h, amount };
}
/** Retire `qty` du stock lu par cellStock (dans la même transaction). */
export async function takeCell(db: any, mapId: number, x: number, y: number, resource: string, s: CellStock, qty = 1) {
  await db.query(`INSERT INTO cell_stocks(map_id,x,y,resource,amount,at) VALUES ($1,$2,$3,$4,$5,now())
    ON CONFLICT (map_id,x,y) DO UPDATE SET resource=EXCLUDED.resource, amount=EXCLUDED.amount, at=EXCLUDED.at`, [mapId, x, y, resource, s.amount - qty]);
}
export const cellStockPublic = (s: CellStock | null) => (s ? { left: s.left, max: s.max, regenPerH: s.regenPerH } : null);
