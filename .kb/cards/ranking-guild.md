---
title: Classement filtré (race, palier, guilde) et présentation publique d'une guilde
slug: ranking-guild
status: done
updated: 2026-12-02
files:
  - src/routes/ranking.ts
symbols:
  - src/routes/ranking.ts:ranking
tests:
  - test/integration/rankingGuild.test.ts
---
## Purpose
Filtrer le classement et ouvrir la présentation d'une guilde depuis n'importe quel nom de guilde.

## Business rules
- GET /ranking : filtres combinables `race` (clés) et `rank` (paliers `current_rank`) — plusieurs valeurs séparées par des virgules, valeurs vides ignorées —, `guild` (nom ; `-` = sans guilde). La place `pos` reste la place GÉNÉRALE ; `around` ouvre la page du joueur DANS la liste filtrée ; `position` = place générale.
- `filters` : races, paliers (noms des rangs de ce palier), guildes présentes parmi les joueurs non bloqués.
- GET /ranking/guild?name= (public, sans compte) : nom, tag, logo, devise, description, membres non bloqués (pseudo, race, rang, rang de guilde, chef d'abord) ; jamais l'id ; inconnue → 404. La candidature reste POST /guilds/apply (compte + personnage sans guilde).

## Tests
`test/integration/rankingGuild.test.ts`.
