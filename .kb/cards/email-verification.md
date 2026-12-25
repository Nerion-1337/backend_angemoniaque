---
title: Email vérifié à l'inscription, mot de passe oublié, fermeture des sessions
slug: email-verification
status: done
updated: 2026-12-24
files:
  - src/routes/auth.ts
  - src/lib/mail.ts
  - src/middleware/auth.ts
  - src/routes/google.ts
  - src/lib/security.ts
symbols:
  - src/routes/auth.ts:mailLink
  - src/routes/auth.ts:revokeSessions
  - src/routes/auth.ts:verifyOn
  - src/lib/mail.ts:sendMail
tests:
  - test/integration/emailVerify.test.ts
---
## Purpose
Un compte à mot de passe prouve la possession de son email avant de se connecter ; un mot de passe oublié se réinitialise par un lien envoyé à cette adresse.

## Business rules
- EMAIL_VERIFY ≠ 0 (sous Vitest : seulement si « 1 ») : /auth/register ne connecte plus, renvoie { verify: true } et envoie un lien #verify/<jeton> (48 h) ; /auth/login refuse un compte non vérifié (403, message commençant par « Email non vérifié »).
- Liens à usage unique : 32 octets aléatoires, empreinte SHA-256 seule en base (account_tokens), un nouveau lien annule le précédent du même type ; adresse = PUBLIC_URL (503 en production si absente), jamais un en-tête Host de la requête.
- /auth/verify connecte (session + cookie admin) ; /auth/verify/resend et /auth/forgot répondent { ok: true } que le compte existe ou non, et n'envoient pas plus de 3 emails par heure et par adresse ; débit IP : 5 demandes / h, 20 utilisations de lien / h.
- /auth/reset : mot de passe fort exigé AVANT de consommer le lien ; email marqué vérifié ; revokeSessions : clé Redis revoked:<compte> (72 h), le middleware refuse tout jeton émis avant (exp − 72 h < instant de révocation).
- Comptes Google (création, liaison par email) : email_verified_at posé (Google l'a vérifié).
- lib/mail : SMTP_HOST/PORT/USER/PASS, MAIL_FROM ; port 465 = TLS direct, sinon STARTTLS exigé ; sans SMTP_HOST, message écrit dans les journaux et gardé dans outbox (tests).
- (2026-12-24) Envoi : même code SMTP en dev et en prod (lib/mail.smtpOptions) ; dev et copie de test du serveur → Mailpit (SMTP_TLS=off, refusé quand NODE_ENV=production, où TLS est obligatoire) ; sous Vitest rien n'est jamais envoyé (outbox).

## Pitfalls
- Redis absent : la révocation est sans effet (jetons valides jusqu'à leur expiration).
- Le lien est dans le # de l'URL : il ne part ni dans les journaux Nginx ni dans le Referer.
