import { test, expect } from 'vitest';
import { smtpOptions } from '../src/lib/mail';
test('SMTP : prod TLS obligatoire, Mailpit en clair hors production seulement, rien sans hôte ni sous Vitest', () => {
  expect(smtpOptions({})).toBeNull();
  expect(smtpOptions({ SMTP_HOST: 'mailpit', VITEST: 'true' })).toBeNull();
  expect(smtpOptions({ SMTP_HOST: 'smtp.hostinger.com', SMTP_PORT: '465', SMTP_USER: 'u', SMTP_PASS: 'p', NODE_ENV: 'production' })).toMatchObject({ secure: true, requireTLS: false, auth: { user: 'u' } });
  expect(smtpOptions({ SMTP_HOST: 'smtp.x', SMTP_PORT: '587', NODE_ENV: 'production' })).toMatchObject({ secure: false, requireTLS: true });
  expect(smtpOptions({ SMTP_HOST: 'mailpit', SMTP_PORT: '1025', SMTP_TLS: 'off' })).toMatchObject({ secure: false, requireTLS: false, auth: undefined });
  expect(smtpOptions({ SMTP_HOST: 'mailpit', SMTP_PORT: '1025', SMTP_TLS: 'off', NODE_ENV: 'production' })).toMatchObject({ requireTLS: true });   // jamais en clair en prod
});
test('jetons des liens masqués ; adresse seule ; version texte d’un HTML', async () => {
  const { maskLinks, bareAddr } = await import('../src/lib/mail'), { htmlToText } = await import('../src/routes/admin/emails');
  expect(maskLinks('https://a.eu/#reset/AbC-_0123456789xyzXYZ fin')).toBe('https://a.eu/#reset/[lien masqué] fin');
  expect(bareAddr('Augurion <No-Reply@a.eu>')).toBe('no-reply@a.eu'); expect(bareAddr('x@a.eu')).toBe('x@a.eu');
  expect(htmlToText('<style>p{}</style><p>A&amp;B</p><ul><li>un</li></ul><a href="https://x.fr">ici</a>')).toBe('A&B\n\n- un\nici (https://x.fr)');
});
