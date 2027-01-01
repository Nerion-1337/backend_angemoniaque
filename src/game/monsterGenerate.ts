/**
 * Création aléatoire de monstres (admin Monstres, migration 9L) : `count` monstres tirés au hasard parmi les types choisis, répartis à parts
 * égales entre les zones, chacun sur une case libre tirée au hasard. Mêmes règles qu'une pose à la main (eau : types aquatiques seulement,
 * un type qui ne fait que nager reste sur l'eau ; volcan : volants ou insensibles), plafonds du type respectés.
 */
import { terrain } from './terrain.js'; import { isAirLoco } from './layers.js';
export type Zone = { mapId: number; xMin: number; yMin: number; xMax: number; yMax: number };
type Cell = { x: number; y: number; kind: string };
const wet = (k: string) => k === 'shallow' || k === 'deep';
/** Ce type peut-il être créé sur ce type de case ? */
export const suits = (kind: string, t: any) => { const l: string[] = t.locomotion?.length ? t.locomotion : ['land'];
  return wet(kind) ? l.includes('water') : l.every(x => x === 'water') ? false : kind !== 'volcano' || !!t.ground_immune || isAirLoco(l); };
export const shuffle = <T>(a: T[], rnd = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export type Ctx = {
  /** Cases prises : « carte:x:y:0 » au sol, « carte:x:y:1 » dans les airs. */ taken: Set<string>;
  /** Cases interdites (zones de paix). */ banned?: (map: number, x: number, y: number) => boolean;
  /** Types de case retenus (vide = tous). */ kinds?: string[];
  /** Places restantes d'un type sur une carte (plafonds) ; la création en cours est déjà déduite par `onPlace`. */ room?: (typeId: number, map: number) => boolean; onPlace?: (typeId: number, map: number) => void;
  rnd?: () => number; kindAt?: (x: number, y: number, map: number) => string;
};
/** Tire les emplacements : [{ type, mapId, x, y }], moins de `count` s'il manque des cases ou si les plafonds sont atteints. */
export function drawPlaces(types: any[], zones: Zone[], count: number, c: Ctx) {
  const rnd = c.rnd ?? Math.random, kindAt = c.kindAt ?? ((x, y, m) => terrain(x, y, m).kind), out: { type: any; mapId: number; x: number; y: number }[] = [], dead = new Set<string>();
  const pools = zones.map(z => { const l: Cell[] = [];
    for (let y = z.yMin; y <= z.yMax; y++) for (let x = z.xMin; x <= z.xMax; x++) { const kind = kindAt(x, y, z.mapId);
      if (c.kinds?.length && !c.kinds.includes(kind)) continue; if (c.banned?.(z.mapId, x, y)) continue; l.push({ x, y, kind }); }
    return shuffle(l, rnd); });
  const pick = (t: any, zi: number) => {
    const key = `${t.id}:${zi}`, m = zones[zi].mapId, air = isAirLoco(t.locomotion) ? 1 : 0; if (dead.has(key) || c.room?.(t.id, m) === false) return null;
    const i = pools[zi].findIndex(p => suits(p.kind, t) && !c.taken.has(`${m}:${p.x}:${p.y}:${air}`)); if (i < 0) { dead.add(key); return null; }   // les cases ne se libèrent pas en cours de route
    const [p] = pools[zi].splice(i, 1); c.taken.add(`${m}:${p.x}:${p.y}:${air}`); c.onPlace?.(t.id, m); return { type: t, mapId: m, x: p.x, y: p.y };
  };
  for (let n = 0; n < count; n++) {
    let got: any = null;
    for (const t of shuffle([...types], rnd)) { for (let k = 0; k < zones.length && !got; k++) got = pick(t, (n + k) % zones.length); if (got) break; }
    if (!got) break; out.push(got);
  }
  return out;
}
/** Contexte lu en base : cases occupées, zones de paix, plafonds des types. */
export async function loadCtx(db: any, types: any[], maps: number[], avoidPeace: boolean): Promise<Ctx> {
  const taken = new Set<string>(), ids = types.map(t => t.id);
  for (const p of (await db.query('SELECT map_id m, coord_x x, coord_y y, air, building_id IS NOT NULL b FROM positions WHERE map_id=ANY($1::int[]) AND item_id IS NULL', [maps])).rows) {
    if (p.b || !p.air) taken.add(`${p.m}:${p.x}:${p.y}:0`); if (p.b || p.air) taken.add(`${p.m}:${p.x}:${p.y}:1`); }
  const peace = avoidPeace ? (await db.query('SELECT p.map_id m, p.coord_x x, p.coord_y y, b.peace_radius r FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.peace_radius > 0 AND p.map_id=ANY($1::int[])', [maps])).rows : [];
  const caps = (await db.query("SELECT ref_id, scope, value FROM entity_caps WHERE kind='monster' AND scope IN ('global','per_zone') AND ref_id=ANY($1::int[])", [ids])).rows, n = new Map<string, number>();
  const add = (t: number, m: number, k = 1) => { for (const key of [`${t}`, `${t}:${m}`]) n.set(key, (n.get(key) ?? 0) + k); };
  for (const r of (await db.query("SELECT NULLIF(m.data->>'prototype','')::int t, p.map_id m, count(*)::int n FROM monsters m JOIN positions p ON p.monsters_id=m.id WHERE NULLIF(m.data->>'prototype','')::int=ANY($1::int[]) GROUP BY 1, 2", [ids])).rows) add(r.t, r.m, r.n);
  return { taken, banned: (m, x, y) => peace.some((p: any) => p.m === m && Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) <= p.r), onPlace: (t, m) => add(t, m),
    room: (t, m) => caps.every((c: any) => c.ref_id !== t || (n.get(c.scope === 'global' ? `${t}` : `${t}:${m}`) ?? 0) < Number(c.value)) };
}
