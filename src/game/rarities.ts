import { z } from 'zod'; import { cfgAll } from './content.js'; import { fail } from '../lib/db.js';
/**
 * Raretés réglables (admin Règles générales, config `rarities`) : clé (stockée sur objets, sorts, monstres), libellé, couleur.
 * L'ordre de la liste est l'ordre d'affichage. « commun » (valeur par défaut) et « divin » (familles divines) sont indispensables.
 */
export const DEFAULT_RARITIES = [
  { key: 'commun', label: 'Commun', color: '#b9c0cc' }, { key: 'rare', label: 'Rare', color: '#59b7ff' }, { key: 'epique', label: 'Épique', color: '#c678f5' },
  { key: 'legendaire', label: 'Légendaire', color: '#ffb347' }, { key: 'divin', label: 'Divin', color: '#ff5f7a' }, { key: 'unique', label: 'Unique', color: '#7ff5e1' },
];
export const REQUIRED_RARITIES = ['commun', 'divin'];
export const RarityKey = z.string().regex(/^[a-z][a-z0-9_]{1,19}$/, 'rareté : minuscules, chiffres, _ (2 à 20)');
export const Rarities = z.array(z.object({ key: RarityKey, label: z.string().trim().min(1).max(30), color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'couleur #rrggbb') }))
  .min(2).max(20)
  .refine(l => new Set(l.map(r => r.key)).size === l.length, 'Deux raretés ont la même clé')
  .refine(l => REQUIRED_RARITIES.every(k => l.some(r => r.key === k)), '« Commun » et « Divin » ne peuvent pas être supprimées');
export const rarities = async () => { const r = Rarities.safeParse((await cfgAll()).rarities); return r.success ? r.data : DEFAULT_RARITIES; };
/** Rareté envoyée par l'admin : absente = inchangée ; sinon doit exister. */
export const assertRarity = async (key?: string | null) => { if (key != null && !(await rarities()).some(r => r.key === key)) fail(400, `Rareté inconnue : ${key}`); };
