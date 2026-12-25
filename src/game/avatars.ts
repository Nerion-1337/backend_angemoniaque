/**
 * Avatars (2026-12-04) : l'image du joueur, sinon l'avatar par défaut de sa race (image réglée en admin Races & rangs), sinon un
 * avatar DESSINÉ du jeu pour la race (SVG : silhouette à la couleur de la race et emblème — couronne, cornes, auréole, cristal).
 */
const PATHS: Record<string, string> = {
  human: '<path d="M42 30 l6 -12 6 8 6 -10 6 10 6 -8 6 12 z" fill="#f4d58a" stroke="#7a5a1c" stroke-width="2"/>',   // couronne (pointe centrale en x = 60, axe de la tête)
  demon: '<path d="M36 44 C28 30 30 18 40 12 C38 24 42 32 46 38 z M84 44 C92 30 90 18 80 12 C82 24 78 32 74 38 z" fill="#2b1110" stroke="#ff8a5c" stroke-width="2"/>',   // cornes
  angel: '<ellipse cx="60" cy="16" rx="22" ry="6" fill="none" stroke="#fff2b0" stroke-width="4"/>',   // auréole
  nephilim: '<path d="M60 4 l9 14 -9 14 -9 -14 z" fill="#d9c6ff" stroke="#6a4bb8" stroke-width="2"/><ellipse cx="60" cy="18" rx="24" ry="6" fill="none" stroke="#b28cff" stroke-width="2" stroke-dasharray="10 6"/>',   // cristal, auréole brisée
};
/** Dessiné DERRIÈRE la tête et le buste : capuche du Spectre (pointe au-dessus de la tête, pans qui descendent derrière les épaules).
 *  Un seul contour : la tête et le buste la recouvrent, sans second trait autour de la tête. */
const BACK: Record<string, string> = {
  spectre: '<path d="M30 104 C26 60 38 24 60 10 C82 24 94 60 90 104 z" fill="#1b1b1f" stroke="#8f97a6" stroke-width="2.5"/>',
};
const COLOR: Record<string, string> = { human: '#d9b47a', demon: '#ec623c', angel: '#bfe4ff', nephilim: '#b28cff', spectre: '#292929' };
export function raceSvg(race: string, color?: string) {
  const c = /^#[0-9a-f]{6}$/i.test(color ?? '') ? color! : COLOR[race] ?? '#9a8a6a';
  // race très sombre (ex. Spectre, noir) : contour pâle pour que la silhouette reste visible ; le fond part de ce contour, comme les autres races
  const lum = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).reduce((a, v, i) => a + v * [0.299, 0.587, 0.114][i], 0) / 255, line = lum < 0.2 ? '#8f97a6' : c;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="g" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${line}" stop-opacity=".55"/><stop offset="1" stop-color="#14101a"/></radialGradient></defs>
<rect width="120" height="120" rx="18" fill="url(#g)"/>${BACK[race] ?? ''}<circle cx="60" cy="50" r="20" fill="#1d1724" stroke="${line}" stroke-width="3"/>
<path d="M22 118 C24 86 40 74 60 74 C80 74 96 86 98 118 z" fill="#1d1724" stroke="${line}" stroke-width="3"/>${PATHS[race] ?? ''}</svg>`;
}
export const DATA_URL = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/;
