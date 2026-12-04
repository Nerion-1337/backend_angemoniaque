---
title: Équipement propre aux invocations, objets au sol, coût en énergie des objets
slug: summon-gear
status: done
updated: 2026-12-04
files:
  - src/routes/admin/faithPact.ts
  - src/game/content.ts
  - src/game/summonGear.ts
  - src/routes/spells.ts
  - src/routes/combat.ts
  - src/routes/inventory.ts
  - src/routes/map.ts
symbols:
  - src/game/summonGear.ts:fitSlots
  - src/game/summonGear.ts:summonStats
  - src/game/summonGear.ts:equipSummon
  - src/game/summonGear.ts:unequipSummon
  - src/game/summonGear.ts:dropSummonGear
  - src/routes/combat.ts:attackCost
tests:
  - test/integration/summonGear.test.ts
---
## Purpose
Migration 61 : le joueur équipe ses invocations depuis son sac ; à leur mort l'équipement tombe au sol ; chaque objet peut coûter de l'énergie.

## Business rules
- Verrou (migration 62) : une pièce posée sur une invocation ne se retire / remplace qu'après `summon_equip_lock_h` heures (règles générales, défaut 12, 0 = aucun) → 409 « Équipement verrouillé » ; GET …/gear → `lock_seconds` par pièce propre et `lockHours`. Personnage : `equip_lock_h` (inventaire, `lockHours`). Délais lus par `content.equipLockH`. GET / PUT /admin/content/rules : `equip_lock_h`, `summon_equip_lock_h` (0–720 h, décimales).
- `summon_items` (une pièce par emplacement) : seulement sur les parties équipables du type (`monster_slots`) et compatibles (mêmes règles que le personnage, arme à deux mains) ; 400 sinon ; emplacement occupé 409.
- Équiper / retirer : invocation montée ou sur une case voisine du héros, pas en réserve (409). Équiper retire UN exemplaire du sac ; retirer le rend au sac (sac plein : 409).
- Caractéristiques (`summonStats`) = invocation + son équipement + celui de son type : armure, armure magique, force, agilité ; dégâts = max(dégâts naturels, arme × (force − force requise)). Utilisées par loadTarget, l'attaque de l'invocation contrôlée et la fiche du personnage.
- GET /summons/{id}/gear/{characterId} : parties, porté (propre `own` / du type), sac avec `fits`. POST …/equip, …/unequip.
- Mort (combat) ou échéance d'une invocation temporaire : son équipement propre tombe au sol (`positions.item_id`, une ligne par objet), sur sa case ou celle de son cavalier. /map/{m}/cell → `ground` ; POST /actions/pickup (case voisine ou la sienne, sac plein 409).
- Une invocation équipée (type ou propre) n'est jamais oubliée au repos (forgetRested).
- `items.energy_cost` : énergie dépensée à l'utilisation (/inventory/use) ; arme portée : coût d'une attaque (`attackCost`, main principale d'abord), sinon 5 ; aussi pour l'arme d'une invocation contrôlée. GET /characters/{id} → `attack_cost`.

## Tests
`test/integration/summonGear.test.ts`.
