import { test, expect } from 'vitest'; import fs from 'node:fs';
import { googleCfg } from '../src/routes/google.js';
// Audit de sécurité, faille 3 : la connexion Google SIMULÉE (email seul, sans preuve) n'est jamais ouverte en production, et le
// déploiement continu passe par le fichier de production (GOOGLE_MOCK=0) avec une action SSH figée sur un commit.
const withEnv = (vars: Record<string, string | undefined>, fn: () => void) => {
  const old = Object.fromEntries(Object.keys(vars).map(k => [k, process.env[k]]));
  for (const [k, v] of Object.entries(vars)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  try { fn(); } finally { for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; }
};
test('Google simulé : jamais en production, même sans GOOGLE_MOCK ; ouvert en développement', () => {
  const none = { GOOGLE_CLIENT_ID: undefined, GOOGLE_CLIENT_SECRET: undefined, GOOGLE_MOCK: undefined };
  withEnv({ ...none, NODE_ENV: 'production' }, () => expect(googleCfg().mode).toBe('off'));
  withEnv({ ...none, NODE_ENV: 'development' }, () => expect(googleCfg().mode).toBe('mock'));
  withEnv({ ...none, NODE_ENV: 'development', GOOGLE_MOCK: '0' }, () => expect(googleCfg().mode).toBe('off'));
  withEnv({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'sec', NODE_ENV: 'production' }, () => expect(googleCfg().mode).toBe('google'));
});
const infra = (f: string) => { try { return fs.readFileSync(new URL(`../../infra/${f}`, import.meta.url), 'utf8'); } catch { return null; } };
test.skipIf(infra('.github/workflows/cd.yml') === null)('déploiement continu : fichier de production, action SSH figée, GOOGLE_MOCK=0 partout', () => {
  const cd = infra('.github/workflows/cd.yml')!;
  expect(cd).toMatch(/update\.sh prod/); expect(cd).not.toMatch(/docker compose up/);
  expect(cd).toMatch(/appleboy\/ssh-action@[0-9a-f]{40}/);
  for (const f of ['docker-compose.yml', 'docker-compose.prod.yml']) expect(infra(f), f).toMatch(/GOOGLE_MOCK: "0"/);
});
