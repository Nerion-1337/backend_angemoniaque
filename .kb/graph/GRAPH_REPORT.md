# Graph Report - back  (2026-12-07)

## Corpus Check
- 208 files · ~158,931 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1076 nodes · 3458 edges · 55 communities (52 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5643afc2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- terrain.ts
- with
- pacts.ts
- package.json
- pool
- world2.ts
- routes/auth.ts
- forum.ts
- admin/buildings.ts
- gates.ts
- monsterAi.ts
- routes/buildings.ts
- rules.ts
- route.ts
- races.ts
- fail
- market.ts
- combatlib.ts
- routes/divine.ts
- log
- routes/shop.ts
- combat.ts
- spellEffects.ts
- spells.ts
- admin.ts
- ws.ts
- characters.ts
- bugReports.ts
- spawn.ts
- tileTypes.ts
- players.ts
- rankUp.ts
- xp.ts
- attackModes.ts
- movement.ts
- activation.ts
- map.ts
- actions.ts
- structActivation.ts
- compilerOptions
- structTypes.ts
- clock.ts
- levels.ts
- google.ts
- conditions.ts
- raceEvolution.ts
- structRepair.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- avatars.ts
- test/monsterDetails.test.ts
- factory.ts
- gatesRules.test.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 142 edges
2. `vitest` - 98 edges
3. `terrain()` - 54 edges
4. `log()` - 40 edges
5. `pool` - 39 edges
6. `router()` - 39 edges
7. `def()` - 37 edges
8. `P()` - 32 edges
9. `tx()` - 26 edges
10. `cfgAll()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts

## Import Cycles
- None detected.

## Communities (55 total, 3 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.08
Nodes (8): vitest, HttpError, adminRoutes, buildings, inventory, messages, monsters, spells

### Community 1 - "terrain.ts"
Cohesion: 0.07
Nodes (27): BURN_HOURS, CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID (+19 more)

### Community 2 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 3 - "pacts.ts"
Cohesion: 0.10
Nodes (28): Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfg, faithCfg(), FaithCfgT (+20 more)

### Community 4 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 5 - "pool"
Cohesion: 0.11
Nodes (21): pool, bumpContent(), cfgAll(), GateBonus, assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+13 more)

### Community 6 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 7 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 8 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 9 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (25): RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), kindOf() (+17 more)

### Community 10 - "gates.ts"
Cohesion: 0.14
Nodes (26): regenDeposits(), applyBuff(), expireBuffs(), checkPactRealm(), doors(), facing(), FACTIONS, FOREVER (+18 more)

### Community 11 - "monsterAi.ts"
Cohesion: 0.11
Nodes (25): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST, Cell, cheb() (+17 more)

### Community 12 - "routes/buildings.ts"
Cohesion: 0.16
Nodes (24): checkBuildable(), zoneAt(), affectsTargets(), SPELLS_OF, acts(), affected(), AFFECTS, AFFECTS_LABEL (+16 more)

### Community 13 - "rules.ts"
Cohesion: 0.10
Nodes (13): RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), multisOf(), pathEnergy(), routeEnergy() (+5 more)

### Community 14 - "route.ts"
Cohesion: 0.17
Nodes (18): @hono/zod-openapi, tx(), def(), P(), router(), badCell(), bestiaryRoutes, Place (+10 more)

### Community 15 - "races.ts"
Cohesion: 0.09
Nodes (23): Activation, checkActivation(), checkReq(), Requirements, checkKit(), resourceExists(), check(), depositRoutes (+15 more)

### Community 16 - "fail"
Cohesion: 0.12
Nodes (19): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), checkSummon(), god(), ALL (+11 more)

### Community 17 - "market.ts"
Cohesion: 0.14
Nodes (18): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+10 more)

### Community 18 - "combatlib.ts"
Cohesion: 0.17
Nodes (11): structureBonus(), applyDamage(), loadTarget(), targetAt(), shieldsBuilding(), shieldTick(), applyEffects(), hourlyBuildingSpells() (+3 more)

### Community 19 - "routes/divine.ts"
Cohesion: 0.16
Nodes (18): monsterDeath(), cfgNum(), DEAD_MAP, deathLoss(), die(), grantDivine(), held(), KIND (+10 more)

### Community 20 - "log"
Cohesion: 0.15
Nodes (15): bagRoom(), enforceCaps(), equipLockH(), maxSummons(), equipSummon(), fitSlots(), GROUP, reachable() (+7 more)

### Community 21 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 22 - "combat.ts"
Cohesion: 0.24
Nodes (17): perceive(), actor(), mountPassives(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach() (+9 more)

### Community 23 - "spellEffects.ts"
Cohesion: 0.16
Nodes (14): Target, AllyCfg, allyCfgs(), Base, EffectsT, hasEffects(), isAlly(), isHarmful() (+6 more)

### Community 24 - "spells.ts"
Cohesion: 0.22
Nodes (16): checkPeace(), peaceMsg(), isAirLoco(), act(), stepEffects(), applyArmor(), hitChanceOn(), Effects (+8 more)

### Community 25 - "admin.ts"
Cohesion: 0.13
Nodes (14): LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL, M (+6 more)

### Community 26 - "ws.ts"
Cohesion: 0.16
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 27 - "characters.ts"
Cohesion: 0.18
Nodes (13): monsterDamage(), computeCharacterDamage(), grantKit(), Kit, KitT, startRank(), gearStats(), statBreakdown() (+5 more)

### Community 28 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 29 - "spawn.ts"
Cohesion: 0.24
Nodes (13): divineCap(), cellTaken(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), CAPITAL, freeCell() (+5 more)

### Community 30 - "tileTypes.ts"
Cohesion: 0.26
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 31 - "players.ts"
Cohesion: 0.17
Nodes (12): audit(), coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, ownSummon() (+4 more)

### Community 32 - "rankUp.ts"
Cohesion: 0.20
Nodes (14): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+6 more)

### Community 33 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 34 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 35 - "movement.ts"
Cohesion: 0.31
Nodes (11): ignite(), actorAir(), blockedMsg(), isWater(), onLand(), pathCost(), spend(), spendDivine() (+3 more)

### Community 36 - "activation.ts"
Cohesion: 0.40
Nodes (11): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), resName(), checkHarvest() (+3 more)

### Community 37 - "map.ts"
Cohesion: 0.23
Nodes (11): CellStock, cellStock(), cellStockPublic(), takeCell(), depositPublic(), shieldState(), details(), mapRoutes (+3 more)

### Community 38 - "actions.ts"
Cohesion: 0.27
Nodes (9): cellRoll(), harvestQty(), KINDS, pickShare(), shareTotals(), takeFromDeposit(), trimLog(), actions (+1 more)

### Community 39 - "structActivation.ts"
Cohesion: 0.26
Nodes (11): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+3 more)

### Community 40 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 41 - "structTypes.ts"
Cohesion: 0.29
Nodes (9): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), templateOf() (+1 more)

### Community 42 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 43 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 44 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 45 - "conditions.ts"
Cohesion: 0.38
Nodes (6): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond()

### Community 46 - "raceEvolution.ts"
Cohesion: 0.52
Nodes (6): accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), spawnZone()

### Community 47 - "structRepair.ts"
Cohesion: 0.48
Nodes (5): partialRepair(), repairCost(), repairable(), repairOpts(), repairState()

### Community 49 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 50 - "avatars.ts"
Cohesion: 0.40
Nodes (4): COLOR, DATA_URL, PATHS, raceSvg()

### Community 52 - "factory.ts"
Cohesion: 0.60
Nodes (5): depositAt(), factoryTick(), harvestOnce(), stockTotal(), zoneResources()

### Community 53 - "gatesRules.test.ts"
Cohesion: 0.50
Nodes (4): d(), later, soon, world()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `pacts.ts`, `pool`, `routes/auth.ts`, `forum.ts`, `admin/buildings.ts`, `gates.ts`, `routes/buildings.ts`, `route.ts`, `races.ts`, `market.ts`, `routes/divine.ts`, `log`, `routes/shop.ts`, `combat.ts`, `spells.ts`, `admin.ts`, `characters.ts`, `bugReports.ts`, `spawn.ts`, `players.ts`, `rankUp.ts`, `attackModes.ts`, `movement.ts`, `activation.ts`, `map.ts`, `actions.ts`, `structActivation.ts`, `structTypes.ts`, `google.ts`, `conditions.ts`, `raceEvolution.ts`, `factory.ts`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08148148148148149 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `terrain.ts`, `package.json`, `pool`, `world2.ts`, `routes/auth.ts`, `forum.ts`, `gates.ts`, `monsterAi.ts`, `routes/buildings.ts`, `rules.ts`, `fail`, `combatlib.ts`, `routes/divine.ts`, `routes/shop.ts`, `combat.ts`, `spellEffects.ts`, `tileTypes.ts`, `xp.ts`, `movement.ts`, `actions.ts`, `clock.ts`, `levels.ts`, `structRepair.ts`, `heightVision.test.ts`, `avatars.ts`, `test/monsterDetails.test.ts`, `gatesRules.test.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `terrain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0730804810360777 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `movement.ts`, `map.ts`, `actions.ts`, `world2.ts`, `monsterAi.ts`, `levels.ts`, `routes/buildings.ts`, `route.ts`, `rules.ts`, `heightVision.test.ts`, `combatlib.ts`, `factory.ts`, `log`, `spells.ts`, `spawn.ts`, `tileTypes.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.04541062801932367 - nodes in this community are weakly interconnected._
- **Should `pacts.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09659090909090909 - nodes in this community are weakly interconnected._