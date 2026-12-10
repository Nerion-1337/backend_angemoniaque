# Graph Report - back  (2026-12-10)

## Corpus Check
- 225 files · ~211,232 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1203 nodes · 3831 edges · 50 communities (48 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0de4c401`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- routes/buildings.ts
- characters.ts
- train.py
- admin/faithPact.ts
- with
- fail
- movement.ts
- forum.ts
- world2.ts
- admin/buildings.ts
- monsterRl.ts
- monsterAi.ts
- admin.ts
- races.ts
- package.json
- routes/divine.ts
- spells.ts
- security.ts
- src_lib_route_z
- market.ts
- terrain.ts
- combat.ts
- tick.ts
- gates.ts
- log
- route.ts
- monsterDetails.ts
- xp.ts
- ws.ts
- entityLevels.ts
- bugReports.ts
- craft.ts
- routes/auth.ts
- attackModes.ts
- actions.ts
- map.ts
- ranking.ts
- summonGear.ts
- rules.test.ts
- compilerOptions
- clock.ts
- game/levels.ts
- world.test.ts
- AGENTS.md — ia_agent / back
- scripts
- factory.ts
- noiseAt
- upkeep.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 105 edges
3. `terrain()` - 55 edges
4. `log()` - 45 edges
5. `pool` - 40 edges
6. `router()` - 40 edges
7. `def()` - 38 edges
8. `P()` - 33 edges
9. `tx()` - 26 edges
10. `cfgAll()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `IA apprise des monstres (renforcement)` --references--> `rules_decide()`  [INFERRED]
  ml/README.md → ml/sim.py
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts

## Import Cycles
- 2-file cycle: `src/game/monsterAi.ts -> src/game/monsterRl.ts -> src/game/monsterAi.ts`

## Communities (50 total, 2 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (18): vitest, structureBonus(), applyDamage(), loadTarget(), raceDmg(), scheduleRespawn(), structAttackedXp(), targetAt() (+10 more)

### Community 1 - "routes/buildings.ts"
Cohesion: 0.05
Nodes (66): Target, shieldsBuilding(), shieldTick(), affectsTargets(), AllyCfg, allyCfgs(), applyEffects(), Base (+58 more)

### Community 2 - "characters.ts"
Cohesion: 0.06
Nodes (48): deleteCharacter(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+40 more)

### Community 3 - "train.py"
Cohesion: 0.08
Nodes (26): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, health(), hit_chance(), legal_moves() (+18 more)

### Community 4 - "admin/faithPact.ts"
Cohesion: 0.07
Nodes (40): enforceCaps(), cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT (+32 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "fail"
Cohesion: 0.10
Nodes (23): assertCap(), checkEntityCost(), monsterOnMap(), guildOf(), fail(), ownChar(), kindOf(), ownSummon() (+15 more)

### Community 7 - "movement.ts"
Cohesion: 0.14
Nodes (26): ignite(), actorAir(), freeMoves(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+18 more)

### Community 8 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 9 - "world2.ts"
Cohesion: 0.11
Nodes (25): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+17 more)

### Community 10 - "admin/buildings.ts"
Cohesion: 0.11
Nodes (23): Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), kindOf(), requireRow() (+15 more)

### Community 11 - "monsterRl.ts"
Cohesion: 0.15
Nodes (22): AiConfig, cheb(), decide(), Enemy, legitFoes(), Obs, pickTarget(), POLICY (+14 more)

### Community 12 - "monsterAi.ts"
Cohesion: 0.12
Nodes (24): act(), Action, AI_DEFAULTS, AiCfg, aiConfig(), ATTACK_COST, Cell, eu2() (+16 more)

### Community 13 - "admin.ts"
Cohesion: 0.10
Nodes (22): audit(), adminRoutes, coreRoutes, RESCATALOG, SCROLL, entityRoutes, faithPactRoutes, levelRoutes (+14 more)

### Community 14 - "races.ts"
Cohesion: 0.09
Nodes (23): checkActivation(), KINDS, shareTotals(), checkReq(), checkKit(), resourceExists(), check(), depositRoutes (+15 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+17 more)

### Community 16 - "routes/divine.ts"
Cohesion: 0.15
Nodes (18): monsterDeath(), cfgNum(), applySpec(), DEAD_MAP, deathLoss(), die(), grantDivine(), held() (+10 more)

### Community 17 - "spells.ts"
Cohesion: 0.18
Nodes (21): canToggleAir(), cellTaken(), isAirLoco(), landable(), setAirborne(), rng, CAPITAL, freeCell() (+13 more)

### Community 18 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 19 - "src_lib_route_z"
Cohesion: 0.15
Nodes (15): pool, bumpContent(), divineCap(), attachDivine(), RespawnLimit, bestiaryRoutes, InstAi, Place (+7 more)

### Community 20 - "market.ts"
Cohesion: 0.16
Nodes (15): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+7 more)

### Community 21 - "terrain.ts"
Cohesion: 0.12
Nodes (17): CODES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3, BY_CODE (+9 more)

### Community 22 - "combat.ts"
Cohesion: 0.20
Nodes (20): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+12 more)

### Community 23 - "tick.ts"
Cohesion: 0.19
Nodes (20): expireBuffs(), realmsOff(), realmSql(), realmStatus(), syncGates(), revertTempRanks(), divineHeld(), inCirculation() (+12 more)

### Community 24 - "gates.ts"
Cohesion: 0.14
Nodes (17): checkBuildable(), checkPactRealm(), checkPeace(), doors(), facing(), FACTIONS, FOREVER, pactRealm() (+9 more)

### Community 25 - "log"
Cohesion: 0.27
Nodes (16): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest() (+8 more)

### Community 26 - "route.ts"
Cohesion: 0.21
Nodes (13): def(), P(), router(), checkCos(), Cos, Image, shopAdminRoutes, Tile (+5 more)

### Community 27 - "monsterDetails.ts"
Cohesion: 0.13
Nodes (15): assertRarity(), DEFAULT_RARITIES, rarities(), RarityKey, REQUIRED_RARITIES, checkSummon(), LINK_TBL, monsterDetailRoutes (+7 more)

### Community 28 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 29 - "ws.ts"
Cohesion: 0.16
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 30 - "entityLevels.ts"
Cohesion: 0.18
Nodes (16): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+8 more)

### Community 31 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 32 - "craft.ts"
Cohesion: 0.17
Nodes (11): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), resName(), CAPS (+3 more)

### Community 33 - "routes/auth.ts"
Cohesion: 0.18
Nodes (9): hono, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg, googleAccount() (+1 more)

### Community 34 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 35 - "actions.ts"
Cohesion: 0.25
Nodes (10): takeCell(), cellRoll(), depositAt(), harvestQty(), pickShare(), regenDeposits(), takeFromDeposit(), trimLog() (+2 more)

### Community 36 - "map.ts"
Cohesion: 0.26
Nodes (11): CellStock, cellStock(), cellStockPublic(), depositPublic(), getPublicHealthState(), shieldState(), details(), mapRoutes (+3 more)

### Community 37 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 38 - "summonGear.ts"
Cohesion: 0.31
Nodes (9): bagRoom(), equipLockH(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH(), summonSlots() (+1 more)

### Community 39 - "rules.test.ts"
Cohesion: 0.18
Nodes (8): BURN_HOURS, stepEffects(), canUseDivineEnergy(), pathEnergy(), routeEnergy(), BURN_DAMAGE, find(), r

### Community 40 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 41 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 42 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 43 - "world.test.ts"
Cohesion: 0.29
Nodes (6): FEATURES, GROUPS, RES_BY_ID, RESOURCES, MAP_HUMAN, all()

### Community 44 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 45 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 46 - "factory.ts"
Cohesion: 0.53
Nodes (5): collectStock(), factoryTick(), harvestOnce(), stockTotal(), zoneResources()

### Community 47 - "noiseAt"
Cohesion: 0.40
Nodes (5): h0(), noiseAt(), procNoise(), noise2(), vAt()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `routes/buildings.ts`, `characters.ts`, `admin/faithPact.ts`, `movement.ts`, `forum.ts`, `admin/buildings.ts`, `admin.ts`, `races.ts`, `routes/divine.ts`, `spells.ts`, `src_lib_route_z`, `market.ts`, `combat.ts`, `gates.ts`, `log`, `route.ts`, `monsterDetails.ts`, `entityLevels.ts`, `bugReports.ts`, `craft.ts`, `routes/auth.ts`, `attackModes.ts`, `actions.ts`, `map.ts`, `ranking.ts`, `summonGear.ts`, `factory.ts`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05713278081467114 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `characters.ts`, `fail`, `movement.ts`, `forum.ts`, `world2.ts`, `monsterRl.ts`, `monsterAi.ts`, `package.json`, `routes/divine.ts`, `spells.ts`, `security.ts`, `src_lib_route_z`, `combat.ts`, `tick.ts`, `gates.ts`, `xp.ts`, `routes/auth.ts`, `actions.ts`, `ranking.ts`, `rules.test.ts`, `clock.ts`, `game/levels.ts`, `world.test.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050200803212851405 - nodes in this community are weakly interconnected._
- **Why does `pool` connect `src_lib_route_z` to `db.ts`, `characters.ts`, `admin/faithPact.ts`, `movement.ts`, `forum.ts`, `admin/buildings.ts`, `monsterAi.ts`, `admin.ts`, `races.ts`, `routes/divine.ts`, `tick.ts`, `route.ts`, `monsterDetails.ts`, `ws.ts`, `bugReports.ts`, `craft.ts`, `routes/auth.ts`, `actions.ts`, `map.ts`, `ranking.ts`, `clock.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06312098188194039 - nodes in this community are weakly interconnected._
- **Should `train.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07985480943738657 - nodes in this community are weakly interconnected._