---
title: Page publique « Races & rangs » (#races) et éléments masqués par l'admin
slug: race-guide
status: done
updated: 2027-01-02
files:
  - src/game/raceGuide.ts
  - src/routes/ranking.ts
  - src/routes/admin/races.ts
symbols:
  - src/game/raceGuide.ts:raceGuide
  - src/game/raceGuide.ts:pathText
tests:
  - test/integration/raceGuide.test.ts
---
## Purpose
Présenter chaque race, ses rangs, leurs caractéristiques et leurs conditions, sans rien recopier : lu en base à chaque demande.

## Business rules
- `GET /ranking/guide` (public) : races actives ayant au moins un rang ; accès (création, transformation), dégâts reçus, rangs (caractéristiques, places, voies définitive / temporaire, montée par objets divins).
- Masqué (migration 9Q) : `races.guide_hide` (race, access, traits, stats, req, cap) vaut pour tous ses rangs ; `specializations.guide_hide` (rank, stats, req, cap) pour un seul. La donnée n'est JAMAIS envoyée, seule la clé figure dans `hidden` (« gardé secret ») ; `race` et `rank` : absents sans mention, et le rang suivant ne nomme pas un rang masqué.
- Le lieu exact d'une mort exigée n'est jamais donné. Rang le plus bas : « rang de départ », sans conditions.
- Objets divins : rang N atteint en détenant N objets depuis le rang N−1 (`divine.ts` `refreshSurcharge`), pour Humain, Démon, Ange.
- `PUT /admin/content/races/{id}/guide` { text, hide, ranks: { idRang: [...] } } (admin ; rang d'une autre race → 404).

## Gotchas
- Nouvelle condition de passage (rankUp.ts) ou d'accès (activation.ts) : l'ajouter aussi dans `pathText` / `groupMissing`.

## Tests
`test/integration/raceGuide.test.ts` ; front : `test/raceGuide.test.js`.
