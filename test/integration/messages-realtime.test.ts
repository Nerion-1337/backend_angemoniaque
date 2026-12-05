import { describe, test, expect, beforeAll } from 'vitest'; import { Redis } from 'ioredis';
// Messagerie instantanée : un courrier (ou un message de guilde) prévient TOUS les clients connectés par un simple signal
// { type: 'chat', channel } sur `map:all` ; le signal ne contient ni le texte ni les personnages (chaque client relit sa propre boîte).
describe.skipIf(!process.env.DATABASE_URL || !process.env.REDIS_URL)('messagerie temps réel (WS/Redis)', () => {
  let app: any; const u = `m${Date.now() % 1e8}`;
  beforeAll(async () => { app = (await import('../../src/app')).app; });
  const call = (path: string, body?: any, t?: string) =>
    app.request(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  test('un courrier émet un signal « chat » sans contenu vers tous les clients', async () => {
    const tk = (await (await call('/auth/register', { email: `${u}@x.fr`, password: 'Lune-Brisee-2026!' })).json()).token;
    const a = (await (await call('/characters', { pseudo: `${u}a`, race: 'angel' }, tk)).json()).id;
    const bId = (await (await call('/characters', { pseudo: `${u}b`, race: 'angel' }, tk)).json()).id;
    const sub = new Redis(process.env.REDIS_URL); sub.on('error', () => {}); await sub.subscribe('map:all');
    const evt = new Promise<string>((res, rej) => { const t = setTimeout(() => rej(new Error('aucun signal sur map:all sous 5 s')), 5000);
      sub.on('message', (_c: string, m: string) => { clearTimeout(t); res(m); }); });
    const r = await call('/messages', { characterId: a, channel: 'mail', to: `${u}b`, body: 'Rendez-vous à la capitale' }, tk);
    expect(r.status).toBe(200);
    const m = await evt; await sub.quit();
    expect(JSON.parse(m)).toEqual({ type: 'chat', channel: 'mail' });
    const box = await (await call(`/messages/${bId}/mail`, undefined, tk)).json();   // la race de l'auteur colore son pseudo
    expect(box[0]).toMatchObject({ pseudo: `${u}a`, race: 'angel' });
  });
});
