import './_admin';
import { describe, test, expect, beforeAll } from 'vitest';
// Migration 55 : signalements de bug (images vérifiées sur les octets, 3 max, 2 Mo max), historique, « vu », fil joueur ↔ équipe.
describe.skipIf(!process.env.DATABASE_URL)('Signalements de bug', () => {
  let app: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, r, j: r.headers.get('content-type')?.includes('json') ? await r.json().catch(() => null) : null };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a7a80000000049454e44ae426082', 'hex').toString('base64');
  beforeAll(async () => {
    app = (await import('../../src/app')).app;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.tk = await login(`bug${s}@x.fr`); T.other = await login(`bug2${s}@x.fr`);
  });

  test('envoi : description, images vérifiées (format réel, 3 max, 2 Mo max)', async () => {
    expect((await call('/reports', { body: 'court' }, T.tk)).status).toBe(400);
    expect((await call('/reports', { body: 'La carte ne se charge pas.', images: [{ mime: 'image/png', data: Buffer.from('<svg/>').toString('base64') }] }, T.tk)).status).toBe(400);   // faux PNG
    expect((await call('/reports', { body: 'La carte ne se charge pas.', images: [1, 2, 3, 4].map(() => ({ mime: 'image/png', data: PNG })) }, T.tk)).status).toBe(400);   // 4 images
    const big = Buffer.concat([Buffer.from(PNG, 'base64'), Buffer.alloc(2 * 1024 * 1024)]).toString('base64');
    expect((await call('/reports', { body: 'La carte ne se charge pas.', images: [{ mime: 'image/png', data: big }] }, T.tk)).status).toBe(413);
    const r = await call('/reports', { body: 'La carte ne se charge pas après une mort.', context: { page: 'jeu', ecran: '1920x1080' }, images: [{ mime: 'image/jpeg', data: PNG }] }, T.tk);
    expect(r.status, JSON.stringify(r.j)).toBe(200); T.id = r.j.id;
  });

  test('historique, image réservée à l’auteur et à l’équipe, signalement d’autrui introuvable', async () => {
    const mine = (await call('/reports', undefined, T.tk)).j; expect(mine.reports[0]).toMatchObject({ id: T.id, status: 'new', images: 1, unread: 0 });
    const d = (await call(`/reports/${T.id}`, undefined, T.tk)).j; expect(d.images[0].mime).toBe('image/png');   // type lu sur les octets, pas l'annonce
    const img = await call(`/reports/images/${d.images[0].id}`, undefined, T.tk); expect(img.status).toBe(200); expect(img.r.headers.get('content-type')).toBe('image/png');
    expect((await call(`/reports/images/${d.images[0].id}`, undefined, T.other)).status).toBe(404);
    expect((await call(`/reports/images/${d.images[0].id}`, undefined, T.adm)).status).toBe(200);
    expect((await call(`/reports/${T.id}`, undefined, T.other)).status).toBe(404);
    expect((await call('/mod/bugs', undefined, T.tk)).status).toBe(403);
  });

  test('équipe : ouverture = « vu », réponse non lue côté joueur, réponse du joueur, clôture', async () => {
    expect((await call('/mod/bugs', undefined, T.adm)).j.reports.find((r: any) => r.id === T.id)).toMatchObject({ status: 'new', email: `bug${s}@x.fr` });
    expect((await call(`/mod/bugs/${T.id}`, undefined, T.adm)).j).toMatchObject({ status: 'seen', context: { page: 'jeu' } });
    expect((await call(`/mod/bugs/${T.id}/messages`, { body: 'Quel navigateur utilisez-vous ?' }, T.adm)).status).toBe(200);
    let mine = (await call('/reports', undefined, T.tk)).j; expect(mine.unread).toBe(1); expect(mine.reports[0]).toMatchObject({ status: 'seen', unread: 1 });
    const d = (await call(`/reports/${T.id}`, undefined, T.tk)).j; expect(d.messages.map((m: any) => [m.staff, m.body])).toEqual([[true, 'Quel navigateur utilisez-vous ?']]);
    expect((await call('/reports', undefined, T.tk)).j.unread).toBe(0);   // lu à l'ouverture
    expect((await call(`/reports/${T.id}/messages`, { body: 'Firefox 140.' }, T.tk)).status).toBe(200);
    expect((await call('/mod/bugs', undefined, T.adm)).j.reports.find((r: any) => r.id === T.id).unread).toBe(1);
    expect((await call(`/mod/bugs/${T.id}`, { status: 'closed' }, T.adm, 'PUT')).status).toBe(200);
    expect((await call(`/reports/${T.id}/messages`, { body: 'Encore ?' }, T.tk)).status).toBe(409);
    expect((await call('/mod/bugs', undefined, T.adm)).j.reports.some((r: any) => r.id === T.id)).toBe(false);   // clos : hors de la liste ouverte
    expect((await call('/mod/bugs?status=closed', undefined, T.adm)).j.reports.some((r: any) => r.id === T.id)).toBe(true);
  });
});
