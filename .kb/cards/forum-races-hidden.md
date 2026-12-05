---
title: Forum : catégorie invisible pour les races non autorisées
slug: forum-races-hidden
status: done
updated: 2026-12-02
files:
  - src/game/forumAccess.ts
  - src/routes/forum.ts
symbols:
  - src/game/forumAccess.ts:invisibleTo
tests:
  - test/forumAccess.test.ts
---
## Purpose
En plus de réserver une catégorie à des races, pouvoir la cacher entièrement aux autres.

## Business rules
- `invisibleTo` : non staff, `races_hidden`, liste de races non vide et aucune race du compte dedans.
- Invisible : absente de GET /forum, 404 sur la catégorie et ses sujets (au lieu de 403).

## Tests
`test/forumAccess.test.ts`.
