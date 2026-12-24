---
title: Admin › Comptes : bloquer, liens par email, activation, connexions (IP, appareil, localisation), tutoriel
slug: account-admin
status: done
updated: 2026-12-24
files:
  - src/routes/admin/players.ts
  - src/middleware/auth.ts
  - src/lib/logins.ts
  - src/routes/auth.ts
  - src/routes/tick.ts
symbols:
  - src/middleware/auth.ts:signToken
  - src/middleware/auth.ts:dbRole
  - src/lib/logins.ts:recordLogin
  - src/lib/logins.ts:parseUA
  - src/lib/logins.ts:locate
tests:
  - test/integration/adminAccounts.test.ts
  - test/logins.test.ts
---
## Purpose
L'admin gère les comptes depuis Joueurs › Comptes (front card admin-accounts-ui) : blocage, lien de mot de passe, activation de l'email.

## Business rules
- GET /admin/accounts : + `verified_at`, `blocked_at`, `verify_link` ({sent, expires} du dernier lien d'activation non utilisé, ou null).
- POST /admin/accounts/{id}/block {blocked} : `accounts.blocked_at` (migration 93) ; au blocage, sessions ouvertes fermées (revokeSessions). Refusé pour son propre compte et pour un administrateur (retirer d'abord le rôle).
- Compte bloqué : signToken (point de passage unique de toute session : connexion, inscription, lien d'activation, Google) répond 403 « Compte bloqué… » ; dbRole le traite comme visiteur. À la connexion, le blocage n'est dit qu'après un mot de passe correct.
- POST /admin/accounts/{id}/mail {kind: reset|verify} : envoie le lien (mailLink) ; verify refusé (400) si l'email est déjà vérifié.
- POST /admin/accounts/{id}/verify : email validé sans le lien, liens d'activation en attente supprimés.
- Connexions (migration 95, `account_logins`, une ligne par compte + IP + user-agent) : recordLogin à l'inscription (session ouverte), la connexion, le lien d'activation et chaque GET /auth/me (entrée en jeu) ; un même trio n'est recompté qu'après 10 min ; user-agent tronqué à 300 ; jamais bloquant (erreur ignorée). Purge des lignes vues il y a plus de 12 mois dans hourlyTick (purgeLogins).
- IP = `x-real-ip` posé par nginx (clientIp de lib/security), forme simple (préfixe ::ffff: retiré). Réseau privé, boucle locale ou IP inconnue = « local ».
- GET /admin/accounts : + `tutorial_done_at`, `shared_ip` (une IP PUBLIQUE de ce compte est aussi dans les connexions d'un autre compte ; local et plages privées exclus) ; filtre `?shared=1`.
- GET /admin/accounts/{id}/logins : 100 dernières lignes avec navigateur / système / appareil (parseUA : ordinateur, téléphone, tablette), localisation (locate) et `others` (autres comptes vus sur la même IP publique : id, email, bloqué).
- Localisation : base LOCALE DB-IP City Lite (`GEOIP_DB`, défaut /geo/dbip-city-lite.mmdb, monté depuis infra/geo, rechargée si le fichier change) lue par la dépendance `maxmind` ; aucune IP n'est envoyée à un tiers. Base absente : localisation null (« inconnue »), rien ne casse. Noms en français, sinon anglais. Licence CC BY 4.0 : le front cite « IP Geolocation by DB-IP ».
- POST /admin/accounts/{id}/tutorial : `tutorial_done_at = NULL`, le tutoriel se rouvre à la prochaine entrée en jeu (back card account-settings).
- Toutes ces actions sont tracées dans admin_audit (account.block, account.unblock, account.mail.*, account.verify, account.tutorial).

## Pitfalls
- Débloquer ne rouvre pas les anciennes sessions (clé revoked: Redis, 72 h) : le joueur se reconnecte.
- signToken lit la base : toute nouvelle façon d'ouvrir une session doit passer par lui (et appeler recordLogin).
- Hors nginx (tests, accès direct au port), x-real-ip manque : connexion notée « local ».
- Politique de confidentialité (legal_pages 'privacy') mise à jour par la migration 95 : changer la collecte = changer ce texte.
