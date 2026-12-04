import { describe, test, expect, beforeAll } from 'vitest';
// Sur une tour (structure occupable) : pas de corps à corps ; arme à distance permise.
describe.skipIf(!process.env.DATABASE_URL)('Corps à corps impossible depuis une tour', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`mh${s}@x.fr`); T.a = (await call('/characters', { pseudo: `mh${s}`, race: 'human' }, T.tk)).j.id;
    T.btk = await login(`mi${s}@x.fr`); T.b = (await call('/characters', { pseudo: `mi${s}`, race: 'demon' }, T.btk)).j.id;
    for (let i = 0; i < 300 && !T.at; i++) { const x = 15 + ((s + i * 41) % 115), y = 15 + ((s * 7 + i * 3) % 115);
      if (!(await pool.query('SELECT 1 FROM positions WHERE map_id=3 AND coord_x BETWEEN $1 AND $2 AND coord_y BETWEEN $3 AND $4', [x - 3, x + 3, y - 3, y + 3])).rowCount) T.at = { x, y }; }
    const ty = (await call('/admin/content/buildings', { name: `Guet${s}`, kind: 'tower', is_type: true, occupiable: true }, T.adm)).j.id;
    await call('/admin/structures/place', { typeId: ty, mapId: 3, ...T.at }, T.adm);
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.a, T.at.x, T.at.y]);
    await pool.query('UPDATE positions SET map_id=3, coord_x=$2, coord_y=$3 WHERE character_id=$1', [T.b, T.at.x + 1, T.at.y]);
    await pool.query('UPDATE characters SET energy_current=100 WHERE id = ANY($1)', [[T.a, T.b]]);
  });
  test('sur la tour : corps à corps refusé (et annoncé par l\'aperçu) ; arme à distance : permise ; en bas : permis', async () => {
    const pv = (await call(`/combat/preview/${T.a}/${T.at.x + 1}/${T.at.y}`, undefined, T.tk)).j; expect(pv.melee_blocked).toMatch(/corps à corps/);
    const r = await call('/combat/attack', { characterId: T.a, targetCharacterId: T.b }, T.tk); expect(r.status).toBe(409); expect(r.j.error).toMatch(/corps à corps/);
    const bow = (await call('/admin/content/items', { name: `Arc${s}`, slot: 'weapon', weapon_damage: 2, reach: 2, ranged: true, two_handed: true }, T.adm)).j.id;
    await pool.query("INSERT INTO character_items(character_id,item_id,equipped_slot) VALUES ($1,$2,'weapon_main')", [T.a, bow]);
    expect((await call('/combat/attack', { characterId: T.a, targetCharacterId: T.b }, T.tk)).status).toBe(200);
    expect((await call('/combat/attack', { characterId: T.b, targetCharacterId: T.a }, T.btk)).status).not.toBe(409);   // depuis le sol : la règle ne vise que l'attaquant en hauteur
  });
});
