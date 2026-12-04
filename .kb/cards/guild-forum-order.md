---
title: Guilde : ordre d'affichage et réorganisation du forum
slug: guild-forum-order
status: done
updated: 2026-12-04
files:
  - src/routes/guilds.ts
  - test/integration/guild-forum.test.ts
symbols:
  - src/routes/guilds.ts:guilds
tests:
  - test/integration/guild-forum.test.ts
---
## Purpose
Ordre d'affichage du forum de guilde (catégories, et sujets dans une catégorie), persistant et identique pour tous les membres.

## Business rules
- Réordonner les catégories exige `create_categories`, les sujets `create_topics` (migration 69 ; pas réservé au Chef : le rang Membre range les sujets par défaut, pas les catégories).
- L'ordre envoyé est complet : `sort_order = position` de chaque id ; un id d'une autre guilde est sans effet ; catégorie inconnue pour les sujets → 404.
- Affichage trié par `sort_order` puis id ; les nouveaux éléments arrivent en fin de liste (`max + 1`).
- L'ordre des sujets n'a de sens qu'à l'intérieur d'une catégorie.
- Une catégorie invisible pour un membre disparaît de sa liste sans décaler les autres.

## Gotchas
- Une requête de réordonnancement = n petits UPDATE dans une transaction : prévu pour l'échelle d'une guilde (≤ 200 ids).

## Tests
`test/integration/guild-forum.test.ts` (ordre initial par id, réordonnancement des catégories et sujets, Membre autorisé, rang sans droit 403, 404, ids étrangers ignorés).
