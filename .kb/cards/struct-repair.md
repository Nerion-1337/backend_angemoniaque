---
title: Régénération horaire et réparation des structures contre des ressources
slug: struct-repair
status: done
updated: 2026-12-04
files:
  - src/game/structRepair.ts
  - src/routes/buildings.ts
  - src/routes/tick.ts
  - src/routes/admin/buildings.ts
  - src/game/structTypes.ts
symbols:
  - src/game/structRepair.ts:repairCost
  - src/game/structRepair.ts:regenStructures
tests:
  - test/structRepair.test.ts
  - test/integration/structRepair.test.ts
---
## Purpose
Comme les monstres et les joueurs, une structure a une régénération ; un joueur peut aussi la réparer avec des ressources.

## Business rules
- Tick horaire : `structure_current += recovery`, plein → NULL (structure posée seulement, pas un type).
- Réparation (POST `/buildings/{id}/repair` {option}, case adjacente) : combinaisons au choix (migration 54, `repair` = tableau) ; remise au maximum ; coût = réglage × manquants / (max − 1), arrondi au supérieur, au moins 1.
- Refus : invulnérable ou sans ressources réglées (409), intacte (409), ressources du sac insuffisantes (403, détail « ressource possédé/requis »).
- Ressources retirées du sac (`characters.resources`) ; journal « Répare X ».
- État (`/buildings/{id}/state`) : hp, hp_max, recovery, repairable, repair_options [{index, cost [{resource, name, qty, have}], missing}].
- `/interact` : `activable` vrai aussi pour une structure réparable (ouvre la fenêtre de structure).
- `recovery` et `repair` sont dans INHERIT (repair sérialisé JSON).

## Gotchas
- Capitale : l'interaction ouvre l'Hôtel de ville, pas la fenêtre de réparation.

## Tests
`test/structRepair.test.ts` (prorata), `test/integration/structRepair.test.ts` (admin, tick, route).
- (2026-12-04) Réparation partielle (`partialRepair`) : chaque ressource de la combinaison possédée (au moins 1) mais pas assez → points = ⌊manquants × min(possédé/demandé)⌋, chaque ressource payée au prorata (arrondi sup., ≤ possédé) ; 0 point = refus. État : `points`, `partial` (ce qui sera payé).
