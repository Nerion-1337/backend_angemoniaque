import { OpenAPIHono } from '@hono/zod-openapi'; import { def, router, z, P } from '../lib/route.js'; import { tx, ownChar, posOf, fail, log, dist } from '../lib/db.js'; import { checkCap } from '../game/conditions.js';
import { cfgNum } from '../game/content.js'; import { bagRoom, bagState, chestState, resStacks, extraSlots, chestCols, type ChestKind } from '../game/bag.js'; import { resName } from '../game/deposits.js';
import { ITEM_CAT } from '../game/bag.js'; import { racesOf } from '../game/raceAccess.js';
export const market = router();
/** Coffre réglé par capitale (admin Structures, `data`) : taille de départ (`chestStart`, 10), capacité max (`chestMax`, aucune), or
 *  stockable par emplacement (`goldPerSlot`, 1000) ; coût d'un emplacement acheté (2026-11-29) : `slotCost` (500) × multiplicateur
 *  du palier (`slotMultis`, [1]) ; un palier = `slotStep` emplacements achetés (5) ; le dernier palier vaut pour la suite. */
export async function chestLimits(db: any, race: string, kind: ChestKind = 'race', guildId?: number | null) {
  // coffre de guilde (migration 68) : réglages de la capitale de cette guilde
  const { rows: [b] } = kind === 'guild' ? await db.query("SELECT data FROM buildings WHERE kind='capital' AND NOT is_type AND (data->>'guildCapital')::boolean AND (data->>'guild_id')::int=$1 LIMIT 1", [guildId ?? -1])
    : await db.query("SELECT data FROM buildings WHERE kind='capital' AND NOT is_type AND data->>'race'=$1 LIMIT 1", [race]);
  const n = (v: any) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.trunc(Number(v)) : null);
  const z = (v: any) => (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.trunc(Number(v)) : null);
  const multis = (Array.isArray(b?.data?.slotMultis) ? b.data.slotMultis : []).map(Number).filter((m: number) => Number.isFinite(m) && m > 0);
  return { start: n(b?.data?.chestStart) ?? 10, max: n(b?.data?.chestMax), goldPerSlot: z(b?.data?.goldPerSlot) ?? 1000, slotCost: z(b?.data?.slotCost) ?? 500,
    slotStep: n(b?.data?.slotStep) ?? 5, slotMultis: multis.length ? multis : [1] };
}
/** Prix du prochain emplacement (pur) : base × multiplicateur du palier, palier = emplacements déjà achetés / slotStep (le dernier vaut ensuite). */
export const slotPrice = (lim: { slotCost: number; slotStep: number; slotMultis: number[]; start: number }, size: number) =>
  Math.round(lim.slotCost * lim.slotMultis[Math.min(Math.floor(Math.max(0, size - lim.start) / lim.slotStep), lim.slotMultis.length - 1)]);
export const goldCap = (goldPerSlot: number, size: number) => goldPerSlot * size;
/** À 2 cases d'une capitale : sa race ou sa guilde. Renvoie laquelle (`want` : celle ouverte par le joueur ; sinon la race d'abord). */
export async function atCapital(db: any, ch: any, want?: ChestKind): Promise<ChestKind> {
  const mp = await posOf(db, ch.id); const { rows } = await db.query(`SELECT p.coord_x,p.coord_y,p.map_id, COALESCE((b.data->>'guildCapital')::boolean, false) g FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.kind='capital' AND (b.data->>'race'=$1 OR ((b.data->>'guildCapital')::boolean AND (b.data->>'guild_id')::int=$2))`, [ch.race, ch.guild_id ?? -1]);   // capitale de race ou de sa guilde
  const near = rows.filter((r: any) => r.map_id === mp.map_id && dist(mp, r) <= 2).map((r: any) => (r.g ? 'guild' : 'race') as ChestKind);
  const place = want ? near.find(k => k === want) : near.includes('race') ? 'race' : near[0];
  if (!place) fail(409, want === 'guild' ? 'Rendez-vous à la capitale de votre guilde' : 'Rendez-vous à la capitale de votre faction');
  return place!;
}
const Place = z.enum(['race', 'guild']).optional();   // capitale ouverte (fenêtre de capitale) : coffre et marché de celle-ci
const qPlace = (c: any) => (['race', 'guild'].includes(c.req.query('place')) ? c.req.query('place') : undefined) as ChestKind | undefined;
/** Boutique de l'hôtel de ville : objets en vente (shop) pour la race du personnage (shop_races vide = toutes). Un sort ne se vend
 *  pas (il s'apprend) : on vend son parchemin (migration 52). */
const FOR_RACE = `shop AND (shop_races='[]'::jsonb OR shop_races ?| $1::text[])`;
def(market, 'get', '/shop', null, async c => { const { pool } = await import('../lib/db.js');
  const cid = Number(c.req.query('characterId')); const race = cid ? await racesOf(pool, await ownChar(pool, c, cid)) : null;   // un Humain lié par un pacte y trouve aussi les articles de cette race
  const w = race ? FOR_RACE : 'shop', a = race ? [race] : [];
  return { items: (await pool.query(`SELECT id,name,slot,price,shop_stock stock,armor,weapon_damage,req_strength,rarity,durability, ${ITEM_CAT('items')} cat FROM items WHERE ${w} ORDER BY price`, a)).rows,
    mapUpgrade: { price: await mapUpgradePrice(pool, cid ? (await posOf(pool, cid)).map_id : 1) } }; });
/** Carte des ressources (migrations 32, 38) : la carte du monde met en valeur la ressource choisie. Achetée à l'Hôtel de ville, elle
 *  n'ouvre QUE le monde de cette capitale (`characters.map_worlds`) ; les autres mondes s'ouvrent par leur parchemin. Prix = celui du
 *  parchemin de carte des ressources de ce monde (catalogue Objets) ; sans parchemin, l'ancien réglage (500 par défaut). */
export const mapUpgradePrice = async (db: any, world: number) => {
  const { rows: [r] } = await db.query("SELECT price FROM items WHERE data->>'kind'='resource_map' AND (data->>'map_id')::int=$1 ORDER BY id LIMIT 1", [world]);
  return Number(r?.price ?? await cfgNum('map_upgrade_price', 500));
};
def(market, 'post', '/shop/map-upgrade', z.object({ characterId: z.number() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); await atCapital(db, me); const world = (await posOf(db, me.id)).map_id;
  if ((me.map_worlds ?? []).includes(world)) fail(409, 'Vous avez déjà la carte des ressources de ce monde');
  const price = await mapUpgradePrice(db, world); if (me.gold < price) fail(409, 'Or insuffisant');
  await db.query('UPDATE characters SET gold=gold-$2, map_worlds=array_append(map_worlds,$3) WHERE id=$1', [me.id, price, world]); await log(db, me.id, `Achète la carte des ressources du monde ${world} (${price} or)`); return { ok: true, world };
}));
def(market, 'post', '/shop/buy', z.object({ characterId: z.number(), itemId: z.number() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId); await atCapital(db, me);
  const { rows: [it] } = await db.query(`SELECT * FROM items WHERE id=$2 AND ${FOR_RACE}`, [await racesOf(db, me), b.itemId]); if (!it) fail(404, 'Article introuvable');
  await checkCap(db, 'item', it.id, me.id);   // plafond de détenteurs (migration 63)
  if (it.shop_stock <= 0) fail(409, 'Réserve de la faction épuisée'); if (me.gold < it.price) fail(409, 'Or insuffisant'); if (await bagRoom(db, me.id) <= 0) fail(409, 'Inventaire plein');
  // Réserve décomptée de façon atomique : deux acheteurs, une seule pièce → un seul passe.
  if (!(await db.query('UPDATE items SET shop_stock=shop_stock-1 WHERE id=$1 AND (shop_stock IS NULL OR shop_stock > 0)', [it.id])).rowCount) fail(409, 'Réserve de la faction épuisée');
  await db.query('UPDATE characters SET gold=gold-$2 WHERE id=$1', [me.id, it.price]); await db.query('INSERT INTO character_items(character_id,item_id) VALUES ($1,$2)', [me.id, it.id]); return { ok: true };
}));
/** Mettre en vente (marché de sa race) : un objet du sac (parchemins compris, jamais équipé) ou une quantité d'une ressource du sac.
 *  Un sort ne se vend pas : il est appris (vendre son parchemin). */
def(market, 'post', '/market/list', z.object({ characterId: z.number(), kind: z.enum(['item', 'resource']), refId: z.number().optional(), resource: z.string().max(60).optional(),
  qty: z.number().int().min(1).max(1e6).optional(), price: z.number().int().positive(), place: Place, guildOnly: z.boolean().optional() }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), place = await atCapital(db, me, b.place);
  if (b.guildOnly && place !== 'guild') fail(409, 'Une annonce réservée à la guilde se dépose à la capitale de guilde');
  const gid = b.guildOnly ? me.guild_id : null;   // migration 68 : null = toute la race
  if (b.kind === 'resource') {
    const qty = b.qty ?? 1, have = Number((await bagState(db, me.id)).resources[b.resource ?? '']) || 0;
    if (!b.resource || have < qty) fail(404, `Ressource insuffisante dans le sac (${have})`);
    await db.query('UPDATE characters SET resources=jsonb_set(resources, ARRAY[$2::text], to_jsonb(COALESCE((resources->>$2)::int,0) - $3)) WHERE id=$1', [me.id, b.resource, qty]);
    await db.query("INSERT INTO market_listings(seller_id,race,kind,res_key,qty,price,guild_id) VALUES ($1,$2,'resource',$3,$4,$5,$6)", [me.id, me.race, b.resource, qty, b.price, gid]); return { ok: true };
  }
  if (b.refId == null) fail(400, 'Objet manquant');
  // Un seul exemplaire part (une pile garde le reste, et sa pièce entamée) ; l'usure de l'outil suit l'annonce (migration 9K).
  const { rows: [l] } = await db.query('SELECT ctid::text, qty, uses_left FROM character_items WHERE character_id=$1 AND item_id=$2 AND equipped_slot IS NULL AND NOT in_chest LIMIT 1', [me.id, b.refId]);
  if (!l) fail(404, 'Objet non possédé (ou équipé)'); const pile = l.qty > 1;
  await db.query(pile ? 'UPDATE character_items SET qty=qty-1 WHERE ctid=$1::tid' : 'DELETE FROM character_items WHERE ctid=$1::tid', [l.ctid]);
  await db.query("INSERT INTO market_listings(seller_id,race,kind,ref_id,price,guild_id,uses_left) VALUES ($1,$2,'item',$3,$4,$5,$6)", [me.id, me.race, b.refId, b.price, gid, pile ? null : l.uses_left]); return { ok: true };
}));
/** Annonces visibles : celles ouvertes à la race ; à la capitale de guilde, aussi celles réservées à sa guilde. */
const VISIBLE = `l.race=$1 AND (l.guild_id IS NULL OR ($3 = 'guild' AND l.guild_id = $2))`;
def(market, 'get', '/market/{characterId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId')), place = await atCapital(db, me, qPlace(c));
  const { rows } = await db.query(`SELECT l.*, i.name, i.rarity, i.durability, LEAST(COALESCE(l.uses_left,i.durability),i.durability) uses_left, CASE WHEN l.kind='item' THEN ${ITEM_CAT('i')} ELSE 'ressource' END cat FROM market_listings l
    LEFT JOIN items i ON l.kind='item' AND i.id=l.ref_id WHERE NOT l.sold AND ${VISIBLE} AND l.kind IN ('item', 'resource') ORDER BY l.id`, [me.race, me.guild_id ?? -1, place]);
  return rows.map((l: any) => (l.kind === 'resource' ? { ...l, name: `${resName(l.res_key)} ×${l.qty}` } : l)); }));
def(market, 'post', '/market/{id}/buy', z.object({ characterId: z.number(), place: Place }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), place = await atCapital(db, me, b.place);
  const { rows: [l] } = await db.query(`SELECT * FROM market_listings l WHERE id=$4 AND NOT sold AND ${VISIBLE} FOR UPDATE`, [me.race, me.guild_id ?? -1, place, P(c, 'id')]); if (!l) fail(404, 'Annonce introuvable (même race ; réservée à une guilde : sa capitale de guilde)');
  if (me.gold < l.price) fail(409, 'Or insuffisant');
  if (l.kind === 'resource') {   // place dans le sac : piles de la ressource
    const bag = await bagState(db, me.id); if (bag.used + extraSlots(bag.resources, l.res_key, l.qty, bag.st) > bag.size) fail(409, 'Sac plein');
    await db.query('UPDATE characters SET resources=jsonb_set(COALESCE(resources, \'{}\'), ARRAY[$2::text], to_jsonb(COALESCE((resources->>$2)::int,0) + $3)) WHERE id=$1', [me.id, l.res_key, l.qty]);
  } else if (l.kind === 'item') { await checkCap(db, 'item', l.ref_id, me.id); if (await bagRoom(db, me.id) <= 0) fail(409, 'Sac plein'); await db.query('INSERT INTO character_items(character_id,item_id,uses_left) VALUES ($1,$2,$3)', [me.id, l.ref_id, l.uses_left]); }
  else fail(409, 'Annonce invalide');
  await db.query('UPDATE characters SET gold=gold-$2 WHERE id=$1', [me.id, l.price]); await db.query('UPDATE characters SET gold=gold+$2 WHERE id=$1', [l.seller_id, l.price]);
  await db.query('UPDATE market_listings SET sold=true WHERE id=$1', [l.id]); await log(db, me.id, `Achat marketplace #${l.id}`); return { ok: true };
}));
def(market, 'get', '/chest/{characterId}', null, c => tx(async db => { const me = await ownChar(db, c, P(c, 'characterId')), place = await atCapital(db, me, qPlace(c)), k = chestCols(place);
  const ch = await chestState(db, me.id, place);
  const lim = await chestLimits(db, me.race, place, me.guild_id);
  return { place, size: ch.size, base: me[k.size], paid: Number(me[k.paid] ?? 0), max: lim.max, used: ch.used, nextCost: slotPrice(lim, me[k.size]), gold: Number(me[k.gold] ?? 0), goldCap: goldCap(lim.goldPerSlot, ch.size), items: (await db.query(`SELECT i.id,i.name,i.rarity,i.durability,LEAST(COALESCE(ci.uses_left,i.durability),i.durability) uses_left, ${ITEM_CAT('i')} cat FROM character_items ci JOIN items i ON i.id=ci.item_id WHERE ci.character_id=$1 AND ci.in_chest AND ci.chest_kind=$2`, [me.id, place])).rows,
    resources: resStacks(ch.resources, ch.st) }; }));
/** Ressources entre sac et coffre (tout, ou `qty`) : place vérifiée en piles des deux côtés. */
def(market, 'post', '/chest/resource', z.object({ characterId: z.number(), resource: z.string().max(60), qty: z.number().int().min(1).optional(), to: z.enum(['chest', 'bag']), place: Place }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), place = await atCapital(db, me, b.place), toChest = b.to === 'chest';
  const from = toChest ? await bagState(db, me.id) : await chestState(db, me.id, place), dest = toChest ? await chestState(db, me.id, place) : await bagState(db, me.id);
  const have = Number(from.resources[b.resource]) || 0, qty = Math.min(have, b.qty ?? have);
  if (!qty) fail(404, `Aucune ressource « ${resName(b.resource)} » ${toChest ? 'dans le sac' : 'dans le coffre'}`);
  if (dest.used + extraSlots(dest.resources, b.resource, qty, dest.st) > dest.size) fail(409, toChest ? 'Coffre plein' : 'Sac plein');
  const cr = chestCols(place).res, [src, dst] = toChest ? ['resources', cr] : [cr, 'resources'];
  await db.query(`UPDATE characters SET ${src}=jsonb_set(${src}, ARRAY[$2::text], to_jsonb(COALESCE((${src}->>$2)::int,0) - $3)),
    ${dst}=jsonb_set(${dst}, ARRAY[$2::text], to_jsonb(COALESCE((${dst}->>$2)::int,0) + $3)) WHERE id=$1`, [me.id, b.resource, qty]);
  return { ok: true, qty };
}));
def(market, 'post', '/chest/expand', z.object({ characterId: z.number(), place: Place }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), place = await atCapital(db, me, b.place), k = chestCols(place), size = Number(me[k.size]);
  const lim = await chestLimits(db, me.race, place, me.guild_id), max = lim.max, cost = slotPrice(lim, size);   // coût par palier réglé par capitale
  if (max && size >= max) fail(409, `Coffre à sa capacité maximale (${max} emplacements achetés en or ; les places payantes s'ajoutent en plus)`);   // places payées hors limite (migration 97)
  if (me.gold < cost) fail(409, `Or insuffisant (${cost})`); await db.query(`UPDATE characters SET gold=gold-$2, ${k.size}=${k.size}+1 WHERE id=$1`, [me.id, cost]); return { size: size + 1, cost };
}));
/** Or du coffre (2026-11-28) : déposer (`amount` > 0) ou retirer (< 0), dans la limite de emplacements × or par emplacement. */
def(market, 'post', '/chest/gold', z.object({ characterId: z.number(), amount: z.number().int().min(-1e12).max(1e12).refine(v => v !== 0, 'Montant nul'), place: Place }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), place = await atCapital(db, me, b.place), k = chestCols(place);
  const { rows: [r] } = await db.query(`SELECT gold, ${k.gold} chest_gold, ${k.size} + ${k.paid} chest_size FROM characters WHERE id=$1 FOR UPDATE`, [me.id]), cap = goldCap((await chestLimits(db, me.race, place, me.guild_id)).goldPerSlot, r.chest_size);
  if (b.amount > 0 && Number(r.gold) < b.amount) fail(409, `Or insuffisant sur vous (${r.gold})`);
  if (b.amount < 0 && Number(r.chest_gold) < -b.amount) fail(409, `Or insuffisant dans le coffre (${r.chest_gold})`);
  if (b.amount > 0 && Number(r.chest_gold) + b.amount > cap) fail(409, `Coffre plein : ${cap} or au plus (${r.chest_size} emplacements)`);
  await db.query(`UPDATE characters SET gold=gold-$2, ${k.gold}=${k.gold}+$2 WHERE id=$1`, [me.id, b.amount]);
  await log(db, me.id, b.amount > 0 ? `Dépose ${b.amount} or au coffre` : `Retire ${-b.amount} or du coffre`);
  return { gold: Number(r.gold) - b.amount, chest_gold: Number(r.chest_gold) + b.amount, cap };
}));
def(market, 'post', '/chest/move', z.object({ characterId: z.number(), itemId: z.number(), to: z.enum(['chest', 'bag']), place: Place }), (c, b) => tx(async db => {
  const me = await ownChar(db, c, b.characterId), place = await atCapital(db, me, b.place), toChest = b.to === 'chest';
  if (toChest) { const ch = await chestState(db, me.id, place); if (ch.used >= ch.size) fail(409, 'Coffre plein'); }
  if (!toChest && await bagRoom(db, me.id) <= 0) fail(409, 'Inventaire plein');
  const r = await db.query(`UPDATE character_items SET in_chest=$3, chest_kind=$5 WHERE ctid=(SELECT ctid FROM character_items WHERE character_id=$1 AND item_id=$2 AND in_chest=$4 AND ($4 = false OR chest_kind=$5) AND equipped_slot IS NULL LIMIT 1)`, [me.id, b.itemId, toChest, !toChest, place]);
  if (!r.rowCount) fail(404, 'Objet introuvable'); return { ok: true };
}));
