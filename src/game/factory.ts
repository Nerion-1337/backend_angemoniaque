import { fail, log } from '../lib/db.js'; import { terrain } from './terrain.js'; import { depositAt, resName } from './deposits.js'; import { bagState, extraSlots } from './bag.js';
/**
 * Usines (migration 65) : chaque heure, une structure à propriétaire récolte dans sa ZONE (sa case + `bonus_radius`) les ressources
 * réglées (`data.production` = { ressource: quantité par case et par heure }) : sur chaque case où cette ressource se trouve (gisement
 * d'un secteur — dont le stock baisse — sinon ressource naturelle du terrain). Le tout va dans SON stockage (`stock`), limité à
 * `storage_cap` unités au total (0 = pas de stockage : rien n'est récolté). Le propriétaire le récupère dans son sac.
 * Les conditions de récolte d'une ressource (outil équipé… resource_rules.harvest) ne valent que pour les joueurs et monstres : jamais ici.
 */
export const stockTotal = (s: Record<string, number>) => Object.values(s ?? {}).reduce((n, q) => n + (Number(q) || 0), 0);
/** Ressources de la zone : { ressource: [cases] } (gisement prioritaire sur le terrain). */
export async function zoneResources(db: any, mapId: number, x: number, y: number, r: number) {
  const out: Record<string, { x: number; y: number; dep: any }[]> = {};
  for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
    const cx = x + dx, cy = y + dy; if (cx < 0 || cy < 0) continue;
    const dep = await depositAt(db, mapId, cx, cy), rid = dep ? dep.resource : terrain(cx, cy, mapId).resourceId;
    if (rid) (out[rid] ??= []).push({ x: cx, y: cy, dep });
  }
  return out;
}
/** Récolte d'une heure pour une usine ; renvoie le stock ajouté { ressource: quantité }. */
export async function harvestOnce(db: any, b: any) {
  const prod: Record<string, number> = b.data?.production ?? {}, cap = Number(b.storage_cap) || 0, stock: Record<string, number> = { ...(b.stock ?? {}) };
  if (!cap || !Object.keys(prod).length) return {};
  let room = cap - stockTotal(stock); const got: Record<string, number> = {};
  const cells = await zoneResources(db, b.map_id, b.x, b.y, Math.max(0, Number(b.bonus_radius) || 0));
  for (const [res, per] of Object.entries(prod)) for (const c of cells[res] ?? []) {
    if (room <= 0) break;
    let q = Math.min(Math.max(0, Number(per) || 0), room);
    if (c.dep) { const { rows: [d] } = await db.query('SELECT stock FROM deposit_resources WHERE id=$1 FOR UPDATE', [c.dep.id]); q = Math.min(q, Number(d?.stock) || 0); if (q > 0) await db.query('UPDATE deposit_resources SET stock=stock-$2 WHERE id=$1', [c.dep.id, q]); }
    if (q <= 0) continue;
    got[res] = (got[res] ?? 0) + q; stock[res] = (Number(stock[res]) || 0) + q; room -= q;
  }
  if (Object.keys(got).length) await db.query('UPDATE buildings SET stock=$2 WHERE id=$1', [b.id, JSON.stringify(stock)]);
  return got;
}
/** Tick horaire : toutes les usines posées à propriétaire. */
export async function factoryTick(db: any) {
  const { rows } = await db.query(`SELECT b.*, p.map_id, p.coord_x x, p.coord_y y FROM buildings b JOIN positions p ON p.building_id=b.id
    WHERE b.owner_id IS NOT NULL AND NOT b.is_type AND b.destroyed_at IS NULL AND b.storage_cap > 0 AND b.data->'production' IS NOT NULL AND b.data->'production' <> '{}'::jsonb`);
  for (const b of rows) await harvestOnce(db, b);
  return rows.length;
}
/** Le propriétaire récupère le stock (tout, ou une ressource) dans son sac ; ce qui ne tient pas reste dans l'usine. */
export async function collectStock(db: any, me: any, bd: any, only?: string) {
  const stock: Record<string, number> = { ...(bd.stock ?? {}) }, bag = await bagState(db, me.id), res: Record<string, number> = { ...(bag.resources ?? {}) };
  let used = bag.used; const taken: string[] = [];
  for (const [k, q0] of Object.entries(stock)) {
    if (only && k !== only) continue;
    let q = Number(q0) || 0; while (q > 0 && used + extraSlots(res, k, q, bag.st) > bag.size) q--;   // ce qui tient dans le sac
    if (!q) continue;
    used += extraSlots(res, k, q, bag.st); res[k] = (Number(res[k]) || 0) + q; stock[k] = (Number(stock[k]) || 0) - q; if (stock[k] <= 0) delete stock[k];
    taken.push(`${resName(k)} ×${q}`);
  }
  if (!taken.length) fail(409, Object.keys(bd.stock ?? {}).length ? 'Sac plein' : `${bd.name} : stock vide`);
  await db.query('UPDATE characters SET resources=$2 WHERE id=$1', [me.id, JSON.stringify(res)]);
  await db.query('UPDATE buildings SET stock=$2 WHERE id=$1', [bd.id, JSON.stringify(stock)]);
  await log(db, me.id, `Récupère dans ${bd.name} : ${taken.join(', ')}`);
  return { taken, stock };
}
