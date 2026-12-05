---
title: Invocations en réserve (rappel / retour / libération), invocations dans la fiche admin, règle « joueurs sur la carte »
slug: summon-reserve
status: done
updated: 2026-12-04
files:
  - src/routes/spells.ts
  - src/routes/admin/players.ts
  - src/routes/admin/faithPact.ts
  - src/routes/map.ts
  - src/routes/characters.ts
  - src/game/movement.ts
symbols:
  - src/game/movement.ts:mountPassives
tests:
  - test/integration/buildFromScroll.test.ts
  - test/integration/summonReserve.test.ts
---
## Purpose
Une invocation rappelée garde son état et revient plus tard ; l'admin édite les invocations d'un joueur ; une règle par race montre les autres joueurs sur la carte du monde.

## Business rules
- (2026-12-04) Une invocation équipée (équipement de son type OU propre, card summon-gear) n'est jamais oubliée au repos ; à sa mort son équipement propre tombe au sol.
- (2026-12-04) Plus de POST /summons/{id}/dismiss (« libérer ») : une invocation se rappelle ; elle disparaît à sa mort, ou en réserve sans équipement une fois reposée (spellSummon.forgetRested). Relancer son sort la ramène (card spell-summon).
- POST /summons/{id}/recall : quitte la carte (position supprimée), `recalled_at` posé ; vie, énergie, caractéristiques et sorts gardés. Déjà en réserve → 409 ; montée → 409 (descendre d'abord) ; contrôlée → le joueur revient sur son héros.
- En réserve : le tick la régénère comme les autres (`recovery` par heure, vie ET énergie) → elle revient avec sa vie et son énergie + la régénération des heures écoulées. Pas contrôlable (409), pas montable (pas de position). Compte TOUJOURS dans la limite d'invocations.
- POST /summons/{id}/return : posée sur une case libre voisine du héros (volante si son type vole) ; pas en réserve → 409.
- POST /summons/{id}/dismiss : libère (supprime) l'invocation, en réserve ou non.
- GET /summons/{c} et GET /characters/{id} : `reserve` par invocation ; GET /characters/{id} : `map_players` (la race du personnage voit les autres joueurs).
- Sorts individuels (`summon_spells`, actif / passif) en plus de ceux du type : actifs lançables quand l'invocation est contrôlée ou montée (CASTABLE) ; passifs de vue / portée comptés pour la monture (`mountPassives`).
- Admin : GET /admin/players/{id} → `summons` (type, réserve, position, sorts du type + individuels `own`, équipement du TYPE `monster_equips`) ; PUT /admin/players/{id}/summons/{sid} (caractéristiques absolues ≥ 0, nom) ; POST / DELETE …/spells. Invocation d'un autre joueur → 404.
- Règles générales : `map_players` (clés de race, game_config) dans GET / PUT /admin/content/rules (+ `races` pour les cases à cocher). GET /map/{m}/players?characterId : 403 si sa race n'y est pas, 404 si personnage d'autrui ; pseudo, race, x, y des AUTRES joueurs non bloqués de ce monde.

## Gotchas
- L'équipement d'une invocation est celui de son type (pas d'équipement par invocation) : rappel / retour n'y touchent pas.
- `test/integration/features.test.ts` compte TOUS les sorts de la base : il échoue si d'autres fichiers en ont créé avant lui (dépendance d'ordre, préexistante).

## Tests
`test/integration/summonReserve.test.ts`.
