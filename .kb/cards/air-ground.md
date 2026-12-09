---
title: Vol / sol des créatures (décoller, se poser) ; en vol pas de corps à corps ; modes d'attaque du type = cavalier
slug: air-ground
status: done
updated: 2026-12-09
files:
  - src/game/layers.ts
  - src/game/attackModes.ts
  - src/game/movement.ts
  - src/game/reach.ts
  - src/routes/spells.ts
  - src/routes/map.ts
  - src/routes/characters.ts
  - src/routes/admin/bestiary.ts
  - src/routes/admin/monsters.ts
symbols:
  - src/game/layers.ts:effAir
  - src/game/layers.ts:setAirborne
  - src/game/attackModes.ts:restrictions
tests:
  - test/airLayer.test.ts
  - test/integration/airToggle.test.ts
  - test/integration/attackModes.test.ts
---
## Purpose
Une créature (monstre posé, invocation, monture) dont le type combine le vol avec la marche ou la nage passe d'un état à l'autre (migration 78).

## Business rules
- (2026-12-10) Carte (`map.ts`) : `flying` = `positions.air` (couche réelle tenue par `pos_air_of`), `mount_flying` = `loco_air` de la monture montée (null sans monture). Avant, un COALESCE s'arrêtait sur la branche « monture » (false, jamais NULL) : toute créature non montée et tout monstre posé s'affichaient au sol même en vol.
- Vol effectif = type avec 'air' ET (seulement volant OU `airborne`) : `effAir` (TS) ≡ `loco_air(locomotion, airborne)` (SQL). `airborne` (monsters, summons) défaut vrai = comportement d'avant.
- `positions.air` suit l'état (trigger `pos_air_of`, rafraîchi quand `airborne` change, cavalier compris).
- Décoller / se poser (`setAirborne`) : type combiné seulement (409 sinon) ; se poser sur l'eau demande un aquatique, sur la terre un terrestre ; case libre sur l'autre couche ; coût `monsters.air_toggle_cost` du TYPE, payé par la créature (409 si insuffisant) ; monstre posé sur un volcan → brûlé (sauf insensible).
- Joueur : `POST /summons/{id}/air` { characterId, air } (invocation à lui, pas en réserve, montée ou non). Admin : `PUT /admin/bestiary/ai/{id}` champ `airborne`.
- En vol : 1 énergie par case, insensible aux cases (couche des airs), hauteur de vol (portée / vision) ; au sol : coûts, dégâts et sorts des cases (stepCost, MOUNT_SQL `flying` = vol effectif).
- Attaques : toute entité en vol (`pos.air`) ne donne ni ne reçoit de corps à corps (« En vol ») ; au sol, tout. `attack_modes` du type de monstre ne s'applique plus qu'au CAVALIER monté sur une créature de ce type (plus à la créature, plus à l'invocation contrôlée).
- L'IA (partie 1) ne change pas d'état d'elle-même : réglé par l'admin.

## Gotchas
- Un type seulement volant vole toujours, quel que soit `airborne`.
- Une copie de monstre (posé / apparu) prend `air_toggle_cost` de son prototype.

## Tests
`test/airLayer.test.ts` ; `test/integration/airToggle.test.ts` (monture : coût, énergie insuffisante, couche du cavalier ; type non combiné ; monstre posé : en vol pas de corps à corps, au sol oui malgré les modes du type) ; `attackModes.test.ts` (modes du type pas sur la créature).
