import { test, expect } from 'vitest';
process.env.GEOIP_DB = '/nonexistent/geo.mmdb';   // base absente : localisation null, jamais d'erreur
const { parseUA, isPrivateIp, locate } = await import('../src/lib/logins');
test('user-agent → navigateur, système, appareil', () => {
  expect(parseUA('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36')).toEqual({ browser: 'Chrome', os: 'Windows', device: 'ordinateur' });
  expect(parseUA('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0')).toMatchObject({ browser: 'Edge' });
  expect(parseUA('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1')).toEqual({ browser: 'Safari', os: 'iOS', device: 'téléphone' });
  expect(parseUA('Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36')).toEqual({ browser: 'Samsung Internet', os: 'Android', device: 'téléphone' });
  expect(parseUA('Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36')).toMatchObject({ device: 'tablette' });
  expect(parseUA('Mozilla/5.0 (Macintosh; Intel Mac OS X 14.6; rv:133.0) Gecko/20100101 Firefox/133.0')).toEqual({ browser: 'Firefox', os: 'macOS', device: 'ordinateur' });
  expect(parseUA('')).toEqual({ browser: 'Inconnu', os: '—', device: '—' });
});
test('IP privées et localisation sans base', async () => {
  for (const ip of ['local', '10.1.2.3', '192.168.1.10', '172.20.0.5', '127.0.0.1', '::1', '::ffff:192.168.0.2', 'fd12:3456::1']) expect(isPrivateIp(ip)).toBe(true);
  for (const ip of ['8.8.8.8', '172.32.0.1', '2a01:cb00::1']) expect(isPrivateIp(ip)).toBe(false);
  expect(await locate('192.168.1.10')).toEqual({ local: true });
  expect(await locate('8.8.8.8')).toBeNull();
  expect(await locate('pas-une-ip')).toBeNull();
});
