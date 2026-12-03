# Graph Report - back  (2026-12-03)

## Corpus Check
- 175 files · ~124,437 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 886 nodes · 2752 edges · 35 communities (31 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `91518188`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- gates.ts
- races.ts
- combatlib.ts
- routes/auth.ts
- db.ts
- with
- forum.ts
- routes/buildings.ts
- spells.ts
- admin/monsters.ts
- package.json
- terrain.ts
- characters.ts
- fail
- admin.ts
- terrain
- bugReports.ts
- route.ts
- combat.ts
- pool
- market.ts
- game/deposits.ts
- world2.ts
- movement.ts
- tileTypes.ts
- world2.test.ts
- spellSummon.ts
- compilerOptions
- monsterDetails.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- statCosts.ts
- depositAt
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 119 edges
2. `vitest` - 81 edges
3. `terrain()` - 44 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `P()` - 31 edges
8. `log()` - 29 edges
9. `tx()` - 22 edges
10. `cfgAll()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts

## Import Cycles
- None detected.

## Communities (35 total, 4 thin omitted)

### Community 0 - "gates.ts"
Cohesion: 0.05
Nodes (68): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+60 more)

### Community 1 - "races.ts"
Cohesion: 0.06
Nodes (55): activate(), Activation, checkActivation(), describeActivation(), Group, groupMissing(), GroupT, hasActivation() (+47 more)

### Community 2 - "combatlib.ts"
Cohesion: 0.07
Nodes (43): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), divineCap(), DEAD_MAP, deathLoss(), die() (+35 more)

### Community 3 - "routes/auth.ts"
Cohesion: 0.06
Nodes (41): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+33 more)

### Community 4 - "db.ts"
Cohesion: 0.09
Nodes (10): vitest, actions, craft, divine, inventory, mapRoutes, market, messages (+2 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "forum.ts"
Cohesion: 0.09
Nodes (30): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, signToken() (+22 more)

### Community 7 - "routes/buildings.ts"
Cohesion: 0.11
Nodes (27): checkBuildable(), ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe() (+19 more)

### Community 8 - "spells.ts"
Cohesion: 0.15
Nodes (26): ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), checkPeace(), peaceMsg() (+18 more)

### Community 9 - "admin/monsters.ts"
Cohesion: 0.10
Nodes (26): RarityKey, RespawnLimit, colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert() (+18 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 11 - "terrain.ts"
Cohesion: 0.10
Nodes (22): BURN_HOURS, CODES, FEATURES, H, ROWS, W, BURN_DAMAGE, BY_CODE (+14 more)

### Community 12 - "characters.ts"
Cohesion: 0.11
Nodes (23): canUseDivineEnergy(), computeCharacterDamage(), computeHitChance(), effectiveRank(), getPublicHealthState(), multisOf(), pathEnergy(), routeEnergy() (+15 more)

### Community 13 - "fail"
Cohesion: 0.13
Nodes (15): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ALL, checkPerms(), DEFAULT_RANKS, guilds (+7 more)

### Community 14 - "admin.ts"
Cohesion: 0.11
Nodes (19): adminRoutes, bestiaryRoutes, buildingRoutes, coreRoutes, RESCATALOG, SCROLL, entityRoutes, itemRoutes (+11 more)

### Community 15 - "terrain"
Cohesion: 0.13
Nodes (9): ioredis, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, terrain() (+1 more)

### Community 16 - "bugReports.ts"
Cohesion: 0.13
Nodes (13): hono, admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports (+5 more)

### Community 17 - "route.ts"
Cohesion: 0.34
Nodes (8): @hono/zod-openapi, ownChar(), tx(), def(), P(), router(), broadcast(), XY

### Community 18 - "combat.ts"
Cohesion: 0.23
Nodes (15): activeMount(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+7 more)

### Community 19 - "pool"
Cohesion: 0.22
Nodes (10): pool, bumpContent(), TILE_KINDS, audit(), Place, Recipe, recipeRoutes, scrollOf() (+2 more)

### Community 20 - "market.ts"
Cohesion: 0.20
Nodes (13): bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks() (+5 more)

### Community 21 - "game/deposits.ts"
Cohesion: 0.18
Nodes (13): cellRoll(), depositPublic(), harvestQty(), pickShare(), takeFromDeposit(), RES2_BY_ID, RARE3, RES3_BY_ID (+5 more)

### Community 22 - "world2.ts"
Cohesion: 0.15
Nodes (16): CELLS, COST, FRONTIER_X, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2() (+8 more)

### Community 23 - "movement.ts"
Cohesion: 0.26
Nodes (14): structureBonus(), ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+6 more)

### Community 24 - "tileTypes.ts"
Cohesion: 0.27
Nodes (12): KIND_COST, KIND_LABEL, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), tileCost() (+4 more)

### Community 25 - "world2.test.ts"
Cohesion: 0.22
Nodes (10): FEATURES2, H2, ROWS2, W2, RESOURCES2, SIDES, ZONES2, all() (+2 more)

### Community 26 - "spellSummon.ts"
Cohesion: 0.29
Nodes (9): loadTarget(), Target, targetAt(), isAirLoco(), castSummon(), copyBuilding(), ride(), triggerItemSpells() (+1 more)

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 28 - "monsterDetails.ts"
Cohesion: 0.20
Nodes (8): checkSummon(), LINK_TBL, requireMonster(), SLOTS, Spell, SUMMON_SQL, GROUP, MONSTER_SLOTS

### Community 30 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 31 - "statCosts.ts"
Cohesion: 0.33
Nodes (5): M, Rule, stat(), statCostRoutes, UPGRADABLE

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `gates.ts`, `races.ts`, `combatlib.ts`, `routes/auth.ts`, `db.ts`, `forum.ts`, `routes/buildings.ts`, `spells.ts`, `admin/monsters.ts`, `characters.ts`, `admin.ts`, `bugReports.ts`, `route.ts`, `combat.ts`, `pool`, `market.ts`, `game/deposits.ts`, `movement.ts`, `spellSummon.ts`, `monsterDetails.ts`, `statCosts.ts`, `HttpError`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05154320987654321 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `gates.ts`, `combatlib.ts`, `routes/auth.ts`, `forum.ts`, `routes/buildings.ts`, `spells.ts`, `package.json`, `terrain.ts`, `characters.ts`, `fail`, `terrain`, `bugReports.ts`, `combat.ts`, `pool`, `game/deposits.ts`, `movement.ts`, `tileTypes.ts`, `world2.test.ts`, `heightVision.test.ts`, `depositAt`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `races.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06041986687147977 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain` to `depositAt`, `combatlib.ts`, `routes/buildings.ts`, `spells.ts`, `terrain.ts`, `characters.ts`, `route.ts`, `pool`, `game/deposits.ts`, `world2.ts`, `movement.ts`, `tileTypes.ts`, `world2.test.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0711864406779661 - nodes in this community are weakly interconnected._
- **Should `routes/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06453634085213032 - nodes in this community are weakly interconnected._