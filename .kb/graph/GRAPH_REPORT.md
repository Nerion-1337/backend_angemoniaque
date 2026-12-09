# Graph Report - back  (2026-12-09)

## Corpus Check
- 212 files · ~162,919 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1092 nodes · 3530 edges · 47 communities (44 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2cf0e11b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- routes/buildings.ts
- market.ts
- with
- spells.ts
- monsterAi.ts
- admin/monsters.ts
- routes/auth.ts
- forum.ts
- router
- package.json
- fail
- src_lib_route_z
- pacts.ts
- terrain.ts
- races.ts
- combatlib.ts
- routes/shop.ts
- pool
- combat.ts
- activation.ts
- gates.ts
- admin/faithPact.ts
- movement.ts
- world2.ts
- bugReports.ts
- tick.ts
- tileTypes.ts
- xp.ts
- ws.ts
- rankUp.ts
- guilds.ts
- world2.test.ts
- attackModes.ts
- burn.ts
- rules.test.ts
- ranking.ts
- admin/deposits.ts
- characters.ts
- compilerOptions
- clock.ts
- google.ts
- AGENTS.md — ia_agent / back
- scripts
- upkeep.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 142 edges
2. `vitest` - 101 edges
3. `terrain()` - 55 edges
4. `log()` - 43 edges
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
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `guildOf()` --calls--> `fail()`  [EXTRACTED]
  src/game/guildCapital.ts → src/lib/db.ts

## Import Cycles
- None detected.

## Communities (47 total, 3 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.05
Nodes (22): vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, StatRule (+14 more)

### Community 1 - "routes/buildings.ts"
Cohesion: 0.05
Nodes (70): loadTarget(), structAttackedXp(), Target, targetAt(), shieldsBuilding(), shieldTick(), affectsTargets(), AllyCfg (+62 more)

### Community 2 - "market.ts"
Cohesion: 0.08
Nodes (42): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+34 more)

### Community 3 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 4 - "spells.ts"
Cohesion: 0.10
Nodes (36): bagRoom(), enforceCaps(), equipLockH(), canToggleAir(), cellTaken(), isAirLoco(), landable(), setAirborne() (+28 more)

### Community 5 - "monsterAi.ts"
Cohesion: 0.09
Nodes (34): raceDmg(), act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST (+26 more)

### Community 6 - "admin/monsters.ts"
Cohesion: 0.09
Nodes (29): Cond, assertRarity(), RarityKey, colsOf(), extras(), jsonable(), kindOf(), requireRow() (+21 more)

### Community 7 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 8 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 9 - "router"
Cohesion: 0.10
Nodes (24): audit(), router(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, SCROLL, faithPactRoutes (+16 more)

### Community 10 - "package.json"
Cohesion: 0.10
Nodes (27): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+19 more)

### Community 11 - "fail"
Cohesion: 0.19
Nodes (19): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), posOf(), tx(), def() (+11 more)

### Community 12 - "src_lib_route_z"
Cohesion: 0.11
Nodes (17): checkCap(), CondT, hasCond(), missingCond(), payCond(), CAPS, POOLS, checkSummon() (+9 more)

### Community 13 - "pacts.ts"
Cohesion: 0.12
Nodes (21): applyBuff(), Blessing, CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfgT, fmtWait(), godIncome() (+13 more)

### Community 14 - "terrain.ts"
Cohesion: 0.11
Nodes (19): CODES, H, ROWS, W, BY_CODE, CELLS, DEAD, DEAD_RES (+11 more)

### Community 15 - "races.ts"
Cohesion: 0.11
Nodes (20): checkActivation(), checkReq(), checkKit(), Kit, KitT, resourceExists(), checkSpawn(), COMBAT_XP (+12 more)

### Community 16 - "combatlib.ts"
Cohesion: 0.21
Nodes (17): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), DEAD_MAP, deathLoss(), die(), grantDivine() (+9 more)

### Community 17 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 18 - "pool"
Cohesion: 0.17
Nodes (12): pool, bumpContent(), divineCap(), attachDivine(), RespawnLimit, checkActivations(), placeFromType(), InstAi (+4 more)

### Community 19 - "combat.ts"
Cohesion: 0.23
Nodes (18): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+10 more)

### Community 20 - "activation.ts"
Cohesion: 0.26
Nodes (16): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest() (+8 more)

### Community 21 - "gates.ts"
Cohesion: 0.16
Nodes (16): checkBuildable(), checkPactRealm(), checkPeace(), facing(), FACTIONS, FOREVER, pactRealm(), peaceMsg() (+8 more)

### Community 22 - "admin/faithPact.ts"
Cohesion: 0.18
Nodes (15): cfgAll(), FaithCfg, PactCfg, pactCfg(), STATS, GateBonus, gateBonus(), DEFAULT_RARITIES (+7 more)

### Community 23 - "movement.ts"
Cohesion: 0.24
Nodes (15): structureBonus(), ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+7 more)

### Community 24 - "world2.ts"
Cohesion: 0.15
Nodes (15): CELLS, COST, FRONTIER_X, ihash(), inMap(), lerpHex(), MAP_ANGDEM, pick() (+7 more)

### Community 25 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 26 - "tick.ts"
Cohesion: 0.27
Nodes (14): regenDeposits(), expireBuffs(), faithCfg(), doors(), realmsOff(), realmSql(), syncGates(), deleteCharacter() (+6 more)

### Community 27 - "tileTypes.ts"
Cohesion: 0.26
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 28 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 29 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 30 - "rankUp.ts"
Cohesion: 0.20
Nodes (14): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, nextRank() (+6 more)

### Community 31 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 32 - "world2.test.ts"
Cohesion: 0.21
Nodes (11): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+3 more)

### Community 33 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 34 - "burn.ts"
Cohesion: 0.18
Nodes (8): BURN_HOURS, FEATURES, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 35 - "rules.test.ts"
Cohesion: 0.20
Nodes (10): blessingCost(), RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), pathEnergy(), routeEnergy() (+2 more)

### Community 36 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 37 - "admin/deposits.ts"
Cohesion: 0.22
Nodes (9): KINDS, shareTotals(), check(), depositRoutes, KIND_FR, named(), one(), Sector (+1 more)

### Community 38 - "characters.ts"
Cohesion: 0.24
Nodes (9): MODES, multisOf(), statUpgradeCost(), upgradeTier(), grantKit(), startRank(), characters, RESERVE (+1 more)

### Community 39 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 40 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 41 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 42 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 43 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `routes/buildings.ts`, `market.ts`, `spells.ts`, `admin/monsters.ts`, `routes/auth.ts`, `forum.ts`, `router`, `src_lib_route_z`, `pacts.ts`, `races.ts`, `combatlib.ts`, `routes/shop.ts`, `pool`, `combat.ts`, `activation.ts`, `gates.ts`, `admin/faithPact.ts`, `movement.ts`, `bugReports.ts`, `tick.ts`, `rankUp.ts`, `guilds.ts`, `attackModes.ts`, `ranking.ts`, `admin/deposits.ts`, `characters.ts`, `google.ts`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05190440627333831 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `market.ts`, `spells.ts`, `monsterAi.ts`, `routes/auth.ts`, `forum.ts`, `package.json`, `fail`, `combatlib.ts`, `routes/shop.ts`, `pool`, `combat.ts`, `gates.ts`, `movement.ts`, `tick.ts`, `tileTypes.ts`, `xp.ts`, `world2.test.ts`, `burn.ts`, `rules.test.ts`, `ranking.ts`, `clock.ts`, `test/monsterDetails.test.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050061050061050064 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `world2.test.ts`, `routes/buildings.ts`, `market.ts`, `rules.test.ts`, `spells.ts`, `monsterAi.ts`, `burn.ts`, `src_lib_route_z`, `terrain.ts`, `pool`, `movement.ts`, `world2.ts`, `tileTypes.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07532467532467532 - nodes in this community are weakly interconnected._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.04541062801932367 - nodes in this community are weakly interconnected._