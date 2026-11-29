# Graph Report - back  (2026-11-29)

## Corpus Check
- 160 files · ~114,196 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 839 nodes · 2581 edges · 31 communities (30 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc133b52`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- combat.ts
- db.ts
- gates.ts
- routes/auth.ts
- actions.ts
- with
- items.ts
- package.json
- world2.ts
- forum.ts
- combatlib.ts
- fail
- terrain.ts
- spells.ts
- src_lib_route_z
- pool
- spellSummon.ts
- routes/buildings.ts
- admin/deposits.ts
- rankUp.ts
- tileTypes.ts
- route.ts
- spellEffects.ts
- monsterDetails.ts
- races.ts
- compilerOptions
- world.test.ts
- structTypes.ts
- routes/divine.ts
- AGENTS.md — ia_agent / back

## God Nodes (most connected - your core abstractions)
1. `fail()` - 108 edges
2. `vitest` - 70 edges
3. `terrain()` - 43 edges
4. `router()` - 36 edges
5. `pool` - 35 edges
6. `def()` - 34 edges
7. `P()` - 29 edges
8. `log()` - 27 edges
9. `tx()` - 20 edges
10. `hourlyTick()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (31 total, 1 thin omitted)

### Community 0 - "combat.ts"
Cohesion: 0.05
Nodes (70): BLOCKING, ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives() (+62 more)

### Community 1 - "db.ts"
Cohesion: 0.06
Nodes (22): hono, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK (+14 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (59): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+51 more)

### Community 3 - "routes/auth.ts"
Cohesion: 0.06
Nodes (48): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+40 more)

### Community 4 - "actions.ts"
Cohesion: 0.10
Nodes (35): @hono/zod-openapi, activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagRoom() (+27 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "items.ts"
Cohesion: 0.10
Nodes (27): colsOf(), extras(), jsonable(), kindOf(), RARITIES, requireRow(), safeInsert(), safeUpdate() (+19 more)

### Community 7 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 8 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 9 - "forum.ts"
Cohesion: 0.12
Nodes (21): ANON, Cat, isStaff(), postDenied(), readDenied(), Viewer, Body, CAT_COLS (+13 more)

### Community 10 - "combatlib.ts"
Cohesion: 0.17
Nodes (15): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), DEAD_MAP, deathLoss(), die(), grantDivine() (+7 more)

### Community 11 - "fail"
Cohesion: 0.12
Nodes (17): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), god(), ALL, checkPerms() (+9 more)

### Community 12 - "terrain.ts"
Cohesion: 0.11
Nodes (19): CODES, FEATURES, H, ROWS, W, BY_CODE, CELLS, DEAD (+11 more)

### Community 13 - "spells.ts"
Cohesion: 0.18
Nodes (19): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), loadTarget(), targetAt() (+11 more)

### Community 14 - "src_lib_route_z"
Cohesion: 0.15
Nodes (15): audit(), bestiaryRoutes, coreRoutes, RESCATALOG, Recipe, recipeRoutes, scrollOf(), TABLE (+7 more)

### Community 15 - "pool"
Cohesion: 0.19
Nodes (13): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+5 more)

### Community 16 - "spellSummon.ts"
Cohesion: 0.23
Nodes (15): Target, cellTaken(), isAirLoco(), CAPITAL, freeCell(), freeCellRect(), hourlySpawns(), spawn() (+7 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.19
Nodes (15): checkBuildable(), ActElem, ActElemT, activateWith(), Activations, consumed(), describe(), maxTimes() (+7 more)

### Community 18 - "admin/deposits.ts"
Cohesion: 0.16
Nodes (13): Activation, checkActivation(), checkReq(), checkKit(), resourceExists(), check(), depositRoutes, KIND_FR (+5 more)

### Community 19 - "rankUp.ts"
Cohesion: 0.20
Nodes (14): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+6 more)

### Community 20 - "tileTypes.ts"
Cohesion: 0.28
Nodes (12): KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS, tileCost() (+4 more)

### Community 21 - "route.ts"
Cohesion: 0.27
Nodes (9): tx(), def(), P(), router(), Edit, EDITABLE, GRANT, playerRoutes (+1 more)

### Community 22 - "spellEffects.ts"
Cohesion: 0.24
Nodes (11): CAPS, Effects, EffectsT, hasEffects(), isAlly(), isHarmful(), keepTarget(), pickTargets() (+3 more)

### Community 23 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 24 - "races.ts"
Cohesion: 0.18
Nodes (8): Requirements, checkSpawn(), COMBAT_XP, CombatDefaults, Race, raceRoutes, RankDiff, SPAWN_COLS

### Community 25 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 26 - "world.test.ts"
Cohesion: 0.22
Nodes (7): BURN_HOURS, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 27 - "structTypes.ts"
Cohesion: 0.32
Nodes (7): INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), val()

### Community 28 - "routes/divine.ts"
Cohesion: 0.43
Nodes (6): KIND, dist(), posOf(), divine, doorNear(), atCapital()

### Community 29 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `combat.ts`, `db.ts`, `gates.ts`, `routes/auth.ts`, `actions.ts`, `items.ts`, `forum.ts`, `combatlib.ts`, `spells.ts`, `src_lib_route_z`, `pool`, `spellSummon.ts`, `routes/buildings.ts`, `admin/deposits.ts`, `rankUp.ts`, `route.ts`, `spellEffects.ts`, `monsterDetails.ts`, `races.ts`, `structTypes.ts`, `routes/divine.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05362517099863201 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `combat.ts`, `gates.ts`, `routes/auth.ts`, `actions.ts`, `package.json`, `world2.ts`, `forum.ts`, `combatlib.ts`, `fail`, `spells.ts`, `pool`, `tileTypes.ts`, `spellEffects.ts`, `world.test.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06394027913015254 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `combat.ts`, `actions.ts`, `world2.ts`, `terrain.ts`, `spells.ts`, `pool`, `spellSummon.ts`, `routes/buildings.ts`, `tileTypes.ts`, `route.ts`, `world.test.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05955734406438632 - nodes in this community are weakly interconnected._
- **Should `routes/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059027777777777776 - nodes in this community are weakly interconnected._