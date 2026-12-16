---
title: Compte du joueur (mot de passe), comptes en admin, races réservées absentes de la création
slug: account-settings
status: done
updated: 2026-12-16
files:
  - src/routes/auth.ts
  - src/routes/admin/players.ts
  - src/routes/characters.ts
symbols:
  -
tests:
  - test/integration/accountSettings.test.ts
---
## Purpose
Le joueur gère son compte ; l'admin voit tous les comptes, même sans personnage.

## Business rules
- (2026-12-16) Changer son mot de passe (/auth/password) ne ferme pas les autres sessions ; la réinitialisation par lien (/auth/reset) les ferme toutes (card email-verification).
- GET /auth/me : + `hasPassword`, `google` (mode de connexion).
- POST /auth/password {current, next} : compte à mot de passe seulement (Google → 400) ; mot de passe actuel exigé (403, échecs comptés avec ceux de la connexion : verrou 15 min après 8) ; nouveau fort (passwordProblems) et différent.
- GET /admin/accounts (q = email ou pseudo, pagination) : email, rôle, has_password, google, nombre et races des personnages.
- GET /admin/players?account=ID : personnages d'un compte.
- GET /characters/races : une race `selectable = false` n'est PAS listée (sauf admin).

## Tests
`test/integration/accountSettings.test.ts`.
