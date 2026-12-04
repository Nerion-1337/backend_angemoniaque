# Graph Report - back  (2026-12-04)

## Corpus Check
- 185 files · ~138,464 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 953 nodes · 3010 edges · 35 communities (34 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ceeb5263`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- routes/buildings.ts
- gates.ts
- combatlib.ts
- races.ts
- with
- spells.ts
- craft.ts
- package.json
- terrain.ts
- forum.ts
- admin.ts
- characters.ts
- security.ts
- content.ts
- items.ts
- routes/auth.ts
- route.ts
- fail
- combat.ts
- admin/buildings.ts
- world2.ts
- bugReports.ts
- pool
- movement.ts
- monsterDetails.ts
- world2.test.ts
- tileTypes.ts
- xp.ts
- game/deposits.ts
- compilerOptions
- clock.ts
- map.ts
- AGENTS.md — ia_agent / back

## God Nodes (most connected - your core abstractions)
1. `fail()` - 129 edges
2. `vitest` - 88 edges
3. `terrain()` - 46 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `log()` - 32 edges
8. `P()` - 31 edges
9. `tx()` - 22 edges
10. `hourlyTick()` - 22 edges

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

## Communities (35 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (21): ioredis, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK (+13 more)

### Community 1 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (62): ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), loadTarget(), affectsTargets() (+54 more)

### Community 2 - "gates.ts"
Cohesion: 0.05
Nodes (64): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+56 more)

### Community 3 - "combatlib.ts"
Cohesion: 0.07
Nodes (47): applyDamage(), monsterDeath(), scheduleRespawn(), Target, targetAt(), cfgNum(), equipLockH(), applySpec() (+39 more)

### Community 4 - "races.ts"
Cohesion: 0.07
Nodes (43): activate(), Activation, checkActivation(), describeActivation(), Group, groupMissing(), GroupT, hasActivation() (+35 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "spells.ts"
Cohesion: 0.15
Nodes (23): bagRoom(), assertCap(), checkEntityCost(), monsterOnMap(), cellTaken(), isAirLoco(), CAPITAL, freeCell() (+15 more)

### Community 7 - "craft.ts"
Cohesion: 0.12
Nodes (21): bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks(), stackOf() (+13 more)

### Community 8 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 9 - "terrain.ts"
Cohesion: 0.10
Nodes (23): BURN_HOURS, CODES, FEATURES, H, ROWS, W, BURN_DAMAGE, BY_CODE (+15 more)

### Community 10 - "forum.ts"
Cohesion: 0.13
Nodes (22): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+14 more)

### Community 11 - "admin.ts"
Cohesion: 0.10
Nodes (23): audit(), adminRoutes, buildingRoutes, coreRoutes, RESCATALOG, SCROLL, faithPactRoutes, itemRoutes (+15 more)

### Community 12 - "characters.ts"
Cohesion: 0.13
Nodes (21): applyArmor(), canUseDivineEnergy(), computeCharacterDamage(), computeHitChance(), multisOf(), pathEnergy(), routeEnergy(), StatRule (+13 more)

### Community 13 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 14 - "content.ts"
Cohesion: 0.14
Nodes (15): bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, reincarnateDue() (+7 more)

### Community 15 - "items.ts"
Cohesion: 0.13
Nodes (19): colsOf(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE, URL_KIND (+11 more)

### Community 16 - "routes/auth.ts"
Cohesion: 0.16
Nodes (13): hono, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg, baseUrl() (+5 more)

### Community 17 - "route.ts"
Cohesion: 0.24
Nodes (11): @hono/zod-openapi, tx(), def(), P(), router(), Recipe, recipeRoutes, scrollOf() (+3 more)

### Community 18 - "fail"
Cohesion: 0.16
Nodes (13): fail(), ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, joinRank(), lowestRank() (+5 more)

### Community 19 - "combat.ts"
Cohesion: 0.29
Nodes (14): activeMount(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+6 more)

### Community 20 - "admin/buildings.ts"
Cohesion: 0.17
Nodes (14): checkActivations(), buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate() (+6 more)

### Community 21 - "world2.ts"
Cohesion: 0.16
Nodes (15): CELLS, COST, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2(), pick() (+7 more)

### Community 22 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 23 - "pool"
Cohesion: 0.17
Nodes (11): app, env, WEAK, pool, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 24 - "movement.ts"
Cohesion: 0.25
Nodes (14): structureBonus(), ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+6 more)

### Community 25 - "monsterDetails.ts"
Cohesion: 0.15
Nodes (13): assertRarity(), DEFAULT_RARITIES, rarities(), RarityKey, REQUIRED_RARITIES, checkSummon(), LINK_TBL, requireMonster() (+5 more)

### Community 26 - "world2.test.ts"
Cohesion: 0.19
Nodes (12): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+4 more)

### Community 27 - "tileTypes.ts"
Cohesion: 0.28
Nodes (12): KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS, tileCost() (+4 more)

### Community 28 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 29 - "game/deposits.ts"
Cohesion: 0.22
Nodes (10): cellRoll(), depositAt(), pickShare(), shareTotals(), RARE3, RES3_BY_ID, RESOURCES3, GROUPS (+2 more)

### Community 30 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 31 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 32 - "map.ts"
Cohesion: 0.39
Nodes (7): depositPublic(), getPublicHealthState(), details(), mapRoutes, names(), person(), pub()

### Community 33 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `routes/buildings.ts`, `gates.ts`, `combatlib.ts`, `races.ts`, `spells.ts`, `craft.ts`, `forum.ts`, `admin.ts`, `characters.ts`, `content.ts`, `items.ts`, `routes/auth.ts`, `route.ts`, `combat.ts`, `admin/buildings.ts`, `bugReports.ts`, `movement.ts`, `monsterDetails.ts`, `game/deposits.ts`, `map.ts`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05880780539962577 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `gates.ts`, `combatlib.ts`, `spells.ts`, `package.json`, `terrain.ts`, `forum.ts`, `characters.ts`, `security.ts`, `content.ts`, `routes/auth.ts`, `combat.ts`, `movement.ts`, `world2.test.ts`, `tileTypes.ts`, `xp.ts`, `game/deposits.ts`, `clock.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06160506160506161 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `map.ts`, `routes/buildings.ts`, `spells.ts`, `craft.ts`, `terrain.ts`, `characters.ts`, `content.ts`, `world2.ts`, `movement.ts`, `world2.test.ts`, `tileTypes.ts`, `game/deposits.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05369369369369369 - nodes in this community are weakly interconnected._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06504494976203067 - nodes in this community are weakly interconnected._