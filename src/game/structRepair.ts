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
/** Tick horaire : points de structure rendus (`recovery`/h) ; plein = `structure_current` NULL. */
export const regenStructures = (db: any) => db.query(`UPDATE buildings SET structure_current = CASE WHEN structure_current + recovery >= structure THEN NULL ELSE structure_current + recovery END
  WHERE structure_current IS NOT NULL AND recovery > 0 AND NOT is_type`);
