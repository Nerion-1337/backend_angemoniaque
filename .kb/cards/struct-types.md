---
title: Types de structures et structures posées individualisables, apparence, or du coffre de la capitale, prix de la carte des ressources, cibles nulles
slug: struct-types
status: done
updated: 2026-11-28
files:
  - src/game/structTypes.ts
  - src/routes/admin/buildings.ts
  - src/routes/market.ts
  - src/routes/admin/deposits.ts
  - src/routes/combat.ts
  - src/routes/map.ts
  - src/game/gates.ts
  - src/game/spellTick.ts
  - src/routes/spells.ts
  - src/routes/buildings.ts
symbols:
  - src/game/structTypes.ts:instanceBody
  - src/game/structTypes.ts:propagate
  - src/game/structTypes.ts:placeFromType
  - src/routes/market.ts:chestLimits
  - src/routes/market.ts:mapUpgradePrice
tests:
  - test/integration/structTypes.test.ts
  - test/integration/equipMap.test.ts
---
## Purpose
Lot du 2026-11-28 (3, migration 50) : structures gérées comme les monstres (types + structures posées), coffre en or, corrections.

## Business rules
- Type (`is_type`, sans position) = réglages globaux ; structure posée (`type_id`) : chaque colonne héritable (`INHERIT`) suit le type sauf si elle est dans `overrides` ; `data` = données du type + `own_data` (clés propres, ex. `race` d'une capitale). Le nom est toujours propre.
- `PUT /admin/content/buildings/{id}` sur une structure posée : toute colonne héritable envoyée devient individuelle ; `inherit: [col | 'data']` remet la valeur du type. Sur un type : les colonnes modifiées sont recopiées sur ses structures posées (sauf individuelles) et `data` recomposée.
- `POST /admin/structures/place { typeId, mapId, x, y, name?, race? }` (case libre, 409 sinon) ; `PUT /admin/structures/{id}/position` la déplace (ou repose une structure détruite) sur une case libre ; `DELETE /admin/structures/{id}` retire une structure posée (position, sorts propres, ligne).
- Sorts d'une structure posée : les siens, sinon ceux de son type (`SPELLS_OF`).
- Reprise : types « Capitale » et « Porte » ; ce qui différait dans chaque capitale / porte est devenu individuel. Les types n'entrent jamais dans l'état des portes ni le coffre.
- Apparence (`model`) : clé du rendu 3D (`capital_<race>`, door, tower, wall, factory, totem), NULL = selon le type de construction ; renvoyée par la carte (`building_model`).
- Coffre (`data` de la capitale) : `goldPerSlot` (1000) → or stockable = emplacements × goldPerSlot ; `slotCost` (50) → emplacement suivant = slotCost × emplacements actuels. `POST /chest/gold { amount }` (> 0 dépôt, < 0 retrait ; 409 si or insuffisant ou coffre plein) ; `GET /chest` renvoie `gold`, `goldCap`, `nextCost`. L'or du coffre n'est pas perdu à la mort.
- Carte des ressources de l'Hôtel de ville : au prix du parchemin de carte des ressources du monde (items `resource_map`) ; réglage admin séparé supprimé.
- `/combat/attack` : identifiants de cible `null` acceptés (le jeu les envoie pour les autres types de cible). Attaque en zone de paix : « Attaque annulée : vous êtes / la cible est dans la zone de non-combat de … ».

## Gotchas
- `overrides` est un TEXT[] : écrit en littéral Postgres (`{a,b}`) car safeUpdate sérialise les tableaux en JSON.

## Tests
`test/integration/structTypes.test.ts` (reprise, héritage, individualisation, inherit, pose, retrait, apparence, coffre en or, cibles nulles) ; `equipMap.test.ts` (prix de la carte = parchemin).
