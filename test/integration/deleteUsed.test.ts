import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Suppression (unitaire ou groupée) d'un élément encore utilisé : refus clair (409), jamais « Erreur interne ».
describe.skipIf(!process.env.DATABASE_URL)('Supprimer un sort ou un objet encore utilisé', () => {
  let app: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local');
    T.tk = await login(`du${s}@x.fr`); T.ch = (await call('/characters', { pseudo: `du${s}`, race: 'human' }, T.tk)).j.id;
  });
  test('sort appris : 409 avec la raison ; oublié : supprimé', async () => {
    const sp = (await call('/admin/content/spells', { name: `Du${s}`, energyCost: 0 }, T.adm)).j; expect(sp.id).toBeTruthy();
    expect((await call(`/admin/players/${T.ch}/grant`, { kind: 'spell', refId: sp.id }, T.adm)).status).toBe(200);
    const no = await call(`/admin/content/spells/${sp.id}`, undefined, T.adm, 'DELETE'); expect(no.status).toBe(409); expect(no.j.error).toMatch(/appris/);
    const { pool } = await import('../../src/lib/db'); await pool.query('DELETE FROM character_spells WHERE spell_id=$1', [sp.id]);
    expect((await call(`/admin/content/spells/${sp.id}`, undefined, T.adm, 'DELETE')).status).toBe(200);
  });
  test('monstre posé, gardien d’un objet divin : refusé et toujours sur sa case ; libéré : retiré', async () => {
    const { pool } = await import('../../src/lib/db'), ty = (await call('/admin/content/monsters', { name: `DuM${s}`, hp_max: 10 }, T.adm)).j.id; expect(ty).toBeTruthy();
    let pl: any; for (let i = 0; i < 40 && !pl?.id; i++) { const r = await call('/admin/bestiary/place', { monsterId: ty, mapId: 1, x: 20 + i, y: 40 }, T.adm); if (r.status === 200) pl = r.j; }
    const pos = async () => (await pool.query('SELECT id FROM positions WHERE monsters_id=$1', [pl.id])).rows[0]?.id, id = await pos(); expect(id).toBeTruthy();
    const { rows: [dv] } = await pool.query("INSERT INTO divine_items(kind,guardian_monster_id) SELECT key, $1 FROM divine_families LIMIT 1 RETURNING id", [pl.id]);
    const no = await call(`/admin/bestiary/place/${id}`, undefined, T.adm, 'DELETE'); expect(no.status).toBe(409); expect(no.j.error).toMatch(/gardien/); expect(await pos()).toBe(id);
    await pool.query('DELETE FROM divine_items WHERE id=$1', [dv.id]);
    expect((await call(`/admin/bestiary/place/${id}`, undefined, T.adm, 'DELETE')).status).toBe(200); expect(await pos()).toBeUndefined();
    expect((await call(`/admin/content/monsters/${ty}`, undefined, T.adm, 'DELETE')).status).toBe(200);
  });
  test('objet dont le niveau supérieur est détenu : 409, rien de supprimé', async () => {
    const { pool } = await import('../../src/lib/db');
    const a = (await call('/admin/content/items', { name: `DuA${s}` }, T.adm)).j.id, b = (await call('/admin/content/items', { name: `DuB${s}` }, T.adm)).j.id;
    await pool.query('UPDATE items SET level_of=$1, level=2 WHERE id=$2', [a, b]); await pool.query('INSERT INTO character_items(character_id,item_id) VALUES ($1,$2)', [T.ch, b]);
    const no = await call(`/admin/content/items/${a}`, undefined, T.adm, 'DELETE'); expect(no.status).toBe(409); expect(no.j.error).toMatch(/Encore utilisé/);
    expect((await pool.query('SELECT 1 FROM items WHERE id=$1', [a])).rowCount).toBe(1);
  });
});
