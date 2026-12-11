/** Paliers de coût : `multis` (un multiplicateur par palier, nombre libre, migration 45), sinon les trois colonnes historiques. */
export type StatRule = { base_xp_cost: number; numb_up: number; multis?: (number | string)[] | null; multi_1?: number; multi_2?: number; multi_3?: number };
export const multisOf = (r: StatRule) => (r.multis?.length ? r.multis : [r.multi_1 ?? 1, r.multi_2 ?? 2, r.multi_3 ?? 3]).map(Number);
/** Palier atteint (1…n) après `purchased` achats ; le dernier palier vaut pour la suite. */
export const upgradeTier = (rule: StatRule, purchased: number) => Math.min(Math.floor(purchased / rule.numb_up), multisOf(rule).length - 1) + 1;
/** Coût XP du prochain point : base × multiplicateur du palier (hypothèse : palier = floor(achats / numb_up), plafonné à multi_3). */
export function statUpgradeCost(rule: StatRule, purchased: number): number {
  const m = multisOf(rule)[upgradeTier(rule, purchased) - 1];
  return Math.round(rule.base_xp_cost * m);
}
/** 8 directions, diagonales incluses : distance de Chebyshev × coût du terrain. */
export function pathEnergy(from: {x:number;y:number}, to: {x:number;y:number}, costPerCell = 1): number {
  return Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) * costPerCell;
}
/** Énergie totale d'un clic distant : trajet + action (interaction bâtiment = 0). */
export const totalEnergy = (path: number, action: number) => path + action;
/** Surcharge divine : rang effectif si on détient plus d'objets que requis (quota ignoré). */
export function effectiveRank(current: number, held: number, requiredByRank: Record<number, number>): number {
  let r = current; while (requiredByRank[r + 1] !== undefined && held > requiredByRank[r + 1]) r++; return r;
}
export const inVision = (c:{x:number;y:number}, p:{x:number;y:number}, see:number) => Math.max(Math.abs(c.x-p.x),Math.abs(c.y-p.y)) <= see;
/** Cases traversées de `a` vers `b` (diagonales d'abord), `a` exclue. */
export function walk(a: {x:number;y:number}, b: {x:number;y:number}) {
  const out: {x:number;y:number}[] = []; let { x, y } = a;
  while (x !== b.x || y !== b.y) { x += Math.sign(b.x - x); y += Math.sign(b.y - y); out.push({ x, y }); }
  return out;
}
export const routeEnergy = (a: any, b: any, cost: (x:number,y:number)=>number) => walk(a, b).reduce((s, c) => s + cost(c.x, c.y), 0);
// ---------- Règles reprises du dépôt (statCalculator) ----------
/** Dégâts = multiplicateur d'arme × (Force − Force requise des équipements) ; 1 à mains nues. */
export function computeCharacterDamage(strength: number, totalRequiredStrength: number, weaponMultiplier: number | null): number {
  if (!weaponMultiplier || weaponMultiplier <= 0) return 1;
  return Math.max(1, weaponMultiplier * Math.max(0, strength - totalRequiredStrength));
}
/** Les PV exacts d'un autre joueur ne sont jamais exposés : seulement son état de forme. */
export function getPublicHealthState(hp: number, hpMax: number): string {
  const r = hpMax > 0 ? (hp / hpMax) * 100 : 100;
  return r >= 75 ? 'En pleine forme' : r >= 50 ? 'Bon état' : r >= 25 ? 'Blessé' : 'Souffrant';
}
export function canUseDivineEnergy(race: string, rank: string): boolean {
  if (race === 'nephilim') return true;
  return ['divin', 'dieu', 'demi-dieu', 'seraphin', 'séraphin', 'titan'].includes((rank || '').toLowerCase());
}
/** Agilité : chance de toucher (l'esquive est le complément). À agilité égale : 50 %, bornée 10–95 %. */
export const computeHitChance = (attackerAgi: number, defenderAgi: number) => Math.max(10, Math.min(95, Math.round(100 * (attackerAgi + 5) / (attackerAgi + defenderAgi + 10))));
/** Tirage 0–100 des coups et des sorts (remplaçable par les tests d'intégration : `rng.roll = () => 0` = toujours touché). */
export const rng = { roll: () => Math.random() * 100 };
/** Chance de toucher une cible : une structure n'esquive jamais (100 %) ; personnages, monstres, invocations : équation d'agilité. */
export const hitChanceOn = (attackerAgi: number, t: { kind: string; agility?: number }) => (t.kind === 'building' ? 100 : computeHitChance(attackerAgi, t.agility ?? 0));
/** L'armure réduit DIRECTEMENT les dégâts : dégâts subis = dégâts − armure (minimum 1). Armure physique contre les attaques physiques, magique contre les sorts. */
export const applyArmor = (rawDamage: number, armor: number) => Math.max(1, rawDamage - armor);
/** Caractéristiques améliorables avec l'XP (liste fermée : la colonne est écrite telle quelle par l'amélioration). */
export const UPGRADABLE = ['hp_max', 'energy_max', 'divine_energy_max', 'recovery', 'see', 'range', 'strength', 'agility', 'armor', 'magic_armor'] as const;
