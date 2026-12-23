---
title: Sécurité : anti-spam, anti-robot, mots de passe, accès admin
slug: security
status: done
updated: 2026-12-23
files:
  - src/lib/security.ts
  - src/middleware/auth.ts
  - src/routes/auth.ts
  - src/scripts/makeAdmin.ts
  - src/config/env.ts
  - src/app.ts
symbols:
  - src/lib/security.ts:rateLimit
  - src/lib/security.ts:verifyPow
  - src/lib/security.ts:passwordProblems
  - src/middleware/auth.ts:dbRole
  - src/routes/auth.ts:adminCookie
  - src/scripts/makeAdmin.ts:setRole
tests:
  - test/security.test.ts
  - test/integration/security.test.ts
---
## Purpose
Protections contre le spam et les robots, politique de mot de passe, et contrôle d'accès admin réellement vérifié côté serveur.

## Business rules
- (2026-12-16) Email vérifié avant la 1re connexion par mot de passe, mot de passe oublié par lien (1 h), sessions fermées après réinitialisation (Redis revoked:<compte>) : card email-verification. Routes publiques ajoutées : /auth/verify, /auth/verify/resend, /auth/forgot, /auth/reset, /agent/* (jeton propre, card server-agent-api).
- Jetons : signés avec JWT_SECRET (≥ 16 caractères, pas une valeur d'exemple) ; sinon secret aléatoire du processus, jamais un secret connu (`config/env.ts`).
- Un jeton portant un `scope` (ex. cookie des fichiers admin) est refusé comme jeton d'API (401).
- Admin et modérateur : rôle relu en base à chaque requête protégée (`dbRole`, mis en cache par requête) ; le rôle du jeton n'est jamais une preuve ; compte rétrogradé = refus immédiat (403). Création de personnage sans limite : seulement si le rôle EN BASE est admin.
- Premier administrateur : seulement par la commande serveur `src/scripts/makeAdmin.ts` (compte déjà inscrit ; `make dev-admin|prod-admin EMAIL=…`). Aucun compte ne devient admin par l'inscription, la connexion ou Google, même avec ADMIN_EMAIL et sans aucun admin (email jamais vérifié : audit, faille 4). ADMIN_EMAIL n'a plus de valeur par défaut et ne sert qu'à refuser le Google simulé.
- Cookie `ange_adm` (HttpOnly, SameSite=Strict, 12 h, portée « admin-assets ») posé à la connexion / inscription / restauration de session d'un admin, retiré sinon et à `/auth/logout` ; `GET /auth/admin-asset` répond 204 seulement si cookie valide ET compte admin en base (Nginx `auth_request` avant de servir le code admin).
- Limitation de débit (`rateLimit`, après l'authentification) : fenêtres fixes dans Redis (repli mémoire) ; IP = X-Real-IP de Nginx ; règles : global 900/min/IP, inscription 5/h/IP, connexion 15/5 min/IP, Google simulé 10/5 min, challenge 30/5 min, chat 15/min/compte, sujets de forum 3/5 min, réponses 6/min, signalements 10/h, guilde 8/min, écritures 240/min/compte (hors admin) ; 429 + Retry-After.
- Connexion : 8 échecs sur un même email en 15 min → 429 pour cet email jusqu'à la fin de la fenêtre (même avec le bon mot de passe).
- Inscription : champ piège `website` rempli → 400 ; preuve de travail (`/auth/challenge`, HMAC, 10 min, usage unique, `POW_BITS` = 16) ; mot de passe : 12 caractères, 3 types sur 4, pas de mot courant, de suite (1234, azer), de 4 caractères identiques ni de partie locale de l'email, ≥ 60 bits estimés.
- Protections RATE_LIMIT / BOT_CHECK : actives sauf « 0 » ; sous Vitest coupées sauf si un test les force à « 1 ».
- CORS : seule l'origine PUBLIC_URL est admise (aucune sinon : le front appelle /api sur la même origine).
- Chemins publics sans jeton : `/auth/(login|register|challenge|logout|admin-asset|google/…)`, `/ws` exactement, `/pay/webhook` ; `/openapi.json` (carte de toute l'API, routes admin comprises) est réservé à l'admin.
- Connexion : email inconnu → même calcul scrypt (empreinte factice) qu'un vrai compte : pas de différence de temps de réponse.
- Noms de colonnes dans le SQL : toujours une liste fermée (Zod `enum`, `UPGRADABLE`, CAPS, colonnes lues dans information_schema) ; valeurs toujours en paramètres `$n`.
- Textes des joueurs toujours bornés (`max`) : messages 1000, sujets / messages de guilde 10 000, pseudos 40.
- (2026-12-24) Compte bloqué (migration 93) : aucune session émise (signToken), rôle lu comme visiteur (dbRole), sessions fermées au blocage (card account-admin).

## Gotchas
- Tests d'intégration : `test/integration/_admin.ts` (importé en tête des fichiers qui utilisent l'admin) crée le compte admin des tests ; une config Vitest (setupFiles) est impossible, les sources sont en lecture seule dans la stack.
- Jetons de 72 h (décision du 2026-12-11) sans liste de révocation : changer de mot de passe ou se déconnecter n'invalide pas un jeton volé avant son échéance (le rôle admin, lui, est relu en base).
- Derrière un autre proxy, sans IP réelle transmise, tous les visiteurs partagent les limites par IP.
- Les comptes existants à mot de passe faible restent valides (la politique s'applique à l'inscription).

## Tests
`test/security.test.ts` (mot de passe, preuve de travail, règles) ; `test/integration/security.test.ts` (jeton falsifié, rôle du jeton ignoré, rétrogradation, jeton de portée, cookie admin, amorçage, mot de passe faible, champ piège, preuve de travail, débit, verrou de connexion, CORS).
