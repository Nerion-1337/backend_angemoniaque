---
title: Admin › Comptes : bloquer un compte, liens par email, activation visible et validable sans le lien
slug: account-admin
status: done
updated: 2026-12-23
files:
  - src/routes/admin/players.ts
  - src/middleware/auth.ts
symbols:
  - src/middleware/auth.ts:signToken
  - src/middleware/auth.ts:dbRole
tests:
  - test/integration/adminAccounts.test.ts
---
## Purpose
L'admin gère les comptes depuis Joueurs › Comptes (front card admin-accounts-ui) : blocage, lien de mot de passe, activation de l'email.

## Business rules
- GET /admin/accounts : + `verified_at`, `blocked_at`, `verify_link` ({sent, expires} du dernier lien d'activation non utilisé, ou null).
- POST /admin/accounts/{id}/block {blocked} : `accounts.blocked_at` (migration 93) ; au blocage, sessions ouvertes fermées (revokeSessions). Refusé pour son propre compte et pour un administrateur (retirer d'abord le rôle).
- Compte bloqué : signToken (point de passage unique de toute session : connexion, inscription, lien d'activation, Google) répond 403 « Compte bloqué… » ; dbRole le traite comme visiteur. À la connexion, le blocage n'est dit qu'après un mot de passe correct.
- POST /admin/accounts/{id}/mail {kind: reset|verify} : envoie le lien (mailLink) ; verify refusé (400) si l'email est déjà vérifié.
- POST /admin/accounts/{id}/verify : email validé sans le lien, liens d'activation en attente supprimés.
- Toutes ces actions sont tracées dans admin_audit (account.block, account.unblock, account.mail.*, account.verify).

## Pitfalls
- Débloquer ne rouvre pas les anciennes sessions (clé revoked: Redis, 72 h) : le joueur se reconnecte.
- signToken lit la base : toute nouvelle façon d'ouvrir une session doit passer par lui.
