/**
 * Régénération et réparation des structures (migration 53).
 * `repair` = ressources d'une réparation totale (de 1 point au maximum) ; pour `missing` points manquants, chaque quantité est
 * réduite à la proportion missing / (max - 1), arrondie au supérieur (au moins 1 dès qu'il manque un point).
 */
export function repairCost(repair: Record<string, number> | null | undefined, cur: number, max: number): Record<string, number> {
  const missing = Math.max(0, max - cur); if (!missing) return {};
  const ratio = Math.min(1, missing / Math.max(1, max - 1));
  return Object.fromEntries(Object.entries(repair ?? {}).filter(([, q]) => Number(q) > 0).map(([k, q]) => [k, Math.max(1, Math.ceil(Number(q) * ratio))]));
}
/**
 * Réparation partielle (2026-12-04) : avec chaque ressource de la combinaison en main mais pas en quantité suffisante, on répare
 * en proportion de la ressource la plus juste : points = ⌊manquants × min(possédé / demandé)⌋ ; chaque ressource payée au prorata
 * de ces points (arrondi au supérieur, jamais plus que possédé). 0 point = impossible.
 */
export function partialRepair<T extends { resource: string; qty: number; have: number }>(cost: T[], missing: number) {
  const f = Math.min(1, ...cost.map(x => (x.qty > 0 ? x.have / x.qty : 1)));
  const points = Math.floor(missing * f + 1e-9);
  return { points, spend: cost.map(x => ({ ...x, qty: points >= missing ? x.qty : Math.min(x.have, Math.ceil(x.qty * points / missing - 1e-9)) })) };
}
/** Tick horaire : points de structure rendus (`recovery`/h) ; plein = `structure_current` NULL. */
export const regenStructures = (db: any) => db.query(`UPDATE buildings SET structure_current = CASE WHEN structure_current + recovery >= structure THEN NULL ELSE structure_current + recovery END
  WHERE structure_current IS NOT NULL AND recovery > 0 AND NOT is_type`);
