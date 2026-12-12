import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Carte du monde : capitales et portes (même destructibles, migration 48) sont des repères ; une structure invisible (migration 49) jamais.
describe.skipIf(!process.env.DATABASE_URL)('Repères de la carte du monde', () => {
  let app: any, pool: any; const T: any = {};
  const call = async (path: string, body?: any, tk?: string) => {
    const r = await app.request(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    const r = await call('/auth/login', { email: process.env.ADMIN_EMAIL ?? 'admin@ange.local', password: 'Lune-Brisee-2026!' }); T.tk = r.j.token;
  });
  test('portes destructibles affichées, structure invisible cachée', async () => {
    const { rows: [d] } = await pool.query("SELECT b.id, b.name, p.map_id FROM buildings b JOIN positions p ON p.building_id=b.id WHERE b.kind='door' AND NOT b.invulnerable AND b.visible LIMIT 1");
    expect(d).toBeTruthy();
    const lm = (await call(`/map/${d.map_id}/landmarks`, undefined, T.tk)).j;
    expect(lm.map((x: any) => x.name)).toContain(d.name);
    expect(lm.some((x: any) => x.kind === 'capital') || d.map_id !== 1).toBe(true);
    await pool.query('UPDATE buildings SET visible=false WHERE id=$1', [d.id]);
    try { expect((await call(`/map/${d.map_id}/landmarks`, undefined, T.tk)).j.map((x: any) => x.name)).not.toContain(d.name); }
    finally { await pool.query('UPDATE buildings SET visible=true WHERE id=$1', [d.id]); }
  });
});
