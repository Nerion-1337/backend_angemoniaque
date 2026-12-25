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
