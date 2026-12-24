---
title: Mort en un lieu (transformation), races qui ne s'attaquent pas par carte, sorts de téléportation
slug: death-teleport
status: done
updated: 2026-12-24
files:
  - src/game/raceEvolution.ts
  - src/game/activation.ts
  - src/game/divine.ts
  - src/game/racePvp.ts
  - src/game/teleport.ts
  - src/game/terrain.ts
  - src/game/spellEffects.ts
  - src/routes/spells.ts
  - src/routes/combat.ts
  - src/routes/admin/faithPact.ts
symbols:
  - src/game/raceEvolution.ts:noteDeath
  - src/game/racePvp.ts:raceBlock
  - src/game/teleport.ts:planTeleport
  - src/game/teleport.ts:teleportInfo
  - src/game/teleport.ts:teleportCost
  - src/game/terrain.ts:DEAD_CIRCLE
tests:
  - test/integration/deathTeleport.test.ts
---
## Purpose
Lot du 2026-12-24 (migration 98) : mourir en un lieu ouvre une transformation (Spectre) ; l'admin choisit, par carte, les races qui peuvent s'attaquer ; sorts de téléportation sur la carte et entre les mondes.

## Business rules
- Condition `death` d'un groupe d'accès à une race : `{ mapId, x, y, radius }` ; x / y null = toute la carte ; sinon distance de Chebyshev ≤ `radius` (0 à 50). Admin : carte inconnue 404, un seul de x / y ou hors carte 400.
- Chaque mort (`die`) est gardée dans `character_deaths` (race au moment de la mort, carte, case AVANT le renvoi au Monde des Morts). La condition est remplie si une mort dans la race ACTUELLE correspond. La mort n'entraîne jamais la transformation : le joueur la déclenche (POST /characters/{id}/evolve), toutes ses morts gardées sont alors effacées.
- Le joueur ne voit jamais les coordonnées : « mourir dans le Monde des Morts, en un lieu précis » ; mourir au bon endroit écrit une ligne dans son journal.
- Spectre : Humain mort à 2 cases au plus de (21, 13), carte 3.
- `DEAD_CIRCLE` : dessin de terrain à ce même endroit (pierre seule, clairière, anneau d'arbres ouvert au sud-est) ; aucun nom, aucun repère. Déplacer la zone en admin ne déplace PAS le dessin.
- `race_pvp` (game_config, GET / PUT /admin/content/rules) : paires INTERDITES par carte, « race|race » triées ; absente = attaque permise. Dans les deux sens ; race|race = même race. Vaut pour les attaques et les sorts offensifs entre joueurs et leurs invocations (race du maître) ; 403, et `blocked` dans /combat/preview. Un sort de zone épargne seulement les cibles interdites. Pas concernés : monstres, structures (leurs sorts de zone compris).
- `effects.teleport { maxCells }` : même carte, énergie = ceil(energy_cost × distance / maxCells) (migration 99).
- `effects.worldTeleport { maps, energy }` : énergie = `energy_cost` si l'option est seule (`energy` ignoré) ; autre monde de la liste, à DOOR_RADIUS (20) cases au plus d'une porte posée et visible, ouverte ou non.
- Les deux : zone autour des portes = 20 + maxCells ; jusqu'à 20 cases d'une porte, énergie = `energy` SEULE ; au-delà, + prorata de `energy_cost` pour les cases en plus.
- `energy_cost` n'est jamais payé en plus : c'est le tarif. L'énergie divine reste due entière. Payeur : celui du sort (créature contrôlée ou monture pour une capacité).
- POST /spells/cast exige `teleport { mapId, x, y }` (400 sinon) ; case sur la carte, praticable, libre (409). Tout est vérifié avant paiement ; les autres effets du sort s'appliquent d'abord, depuis la case de départ. Créature contrôlée : même carte seulement.
- GET /spells/{perso}/teleport/{sort} : départ, coûts, mondes et portes pour la carte du jeu.

## Gotchas
- `terrain.ts` et front `src/lib/terrain.js` : le cercle est dans les deux, à garder identiques.
- Les monstres et les déclenchements automatiques (objet, structure, passif) ignorent la téléportation.
- Les morts d'avant la migration 98 ne sont pas connues.

## Tests
`test/integration/deathTeleport.test.ts` (coût, cercle, Spectre, lieu en admin, races par carte, téléportations).
