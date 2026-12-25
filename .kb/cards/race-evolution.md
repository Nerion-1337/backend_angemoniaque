---
title: Races : création (sélectionnable), transformation sous conditions, couleur ; suppression de personnage ; admin promu à la connexion
slug: race-evolution
status: done
updated: 2026-12-24
files:
  - src/game/raceEvolution.ts
  - src/game/activation.ts
  - src/routes/characters.ts
  - src/routes/admin/races.ts
  - src/routes/auth.ts
  - src/routes/ranking.ts
symbols:
  - src/game/raceEvolution.ts:evolutions
  - src/game/raceEvolution.ts:evolve
  - src/game/raceEvolution.ts:deleteCharacter
tests:
  - test/integration/raceEvolution.test.ts
---
## Purpose
Une race peut être réservée à l'évolution ; un personnage y accède en remplissant une combinaison de conditions ; un joueur peut supprimer un personnage.

## Business rules
- Création : race `selectable = false` refusée (403) sauf admin ; listée « Accessible par évolution seulement ».
- Conditions (moteur `activation.ts`, groupes au choix) : objets, objets divins, sort, ressources, or, rang min / rangs, + `races` (race actuelle parmi) et `minXp` (XP TOTALE). `consume` retire objets/ressources/or.
- (98) Condition `death` (être mort en un lieu dans sa race actuelle) : voir `death-teleport`. Une transformation efface les morts gardées.
- Sans groupe : pas de transformation vers la race (défaut).
- Une option dont `races` est renseigné SANS la race actuelle n'est ni proposée ni utilisable ; race sans option restante → absente de /evolutions (le bouton « Transformation » disparaît) et 403 à /evolve.
- Couleur : `#rrggbb` (400 sinon), publique via GET /ranking/races (key, name, color des races actives).
- Évolution (POST /characters/{id}/evolve) : 1re option remplie, race changée (2026-12-10 : avatar, portrait et apparence 3D choisis remis à NULL → ceux par défaut de la nouvelle race ; les articles achetés restent acquis), 1er rang de la race (applySpec : caractéristiques ajustées), déplacé dans la zone d'apparition de la race, journal.
- GET /characters/{id}/evolutions : races accessibles, chaque option avec ce qui manque.
- Suppression (DELETE /characters/{id}, son compte seulement) : bonus de pactes / fidélités retirés aux deux parties (expireBuffs) puis pactes, fidélités, annonces du marché, objets, sorts, positions (et celles de ses invocations) supprimés ; objets divins rendus ; constructions sans propriétaire. Refus s'il dirige une guilde.
- Admin : plus d'amorçage à la connexion (audit, faille 4) ; premier admin par `src/scripts/makeAdmin.ts`.

## Gotchas
- Après une évolution, le compte peut avoir plusieurs races : la règle « une seule race par compte » bloque alors la création de nouveaux personnages.
- Pas de FK en cascade sur la plupart des tables liées aux personnages : toujours supprimer via `deleteCharacter`.

## Tests
`test/integration/raceEvolution.test.ts`.
