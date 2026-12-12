# Graph Report - back  (2026-12-12)

## Corpus Check
- 235 files · ~285,701 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1263 nodes · 4078 edges · 47 communities (45 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `799cd22e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- sim.py
- spells.ts
- map.ts
- monsterAi.ts
- gates.ts
- with
- route.ts
- src_lib_route_z
- routes/auth.ts
- world2.ts
- fail
- terrain.ts
- admin/buildings.ts
- package.json
- pool
- forum.ts
- routes/shop.ts
- xp.ts
- routes/buildings.ts
- monsterDetails.ts
- structZone.ts
- game/divine.ts
- characters.ts
- google.ts
- movement.ts
- entityLevels.ts
- tileTypes.ts
- bugReports.ts
- ws.ts
- combat.ts
- structTypes.ts
- attackModes.ts
- log
- rankUp.ts
- races.ts
- summonXp.ts
- compilerOptions
- rules.test.ts
- clock.ts
- game/levels.ts
- admin/deposits.ts
- avatars.ts
- shields.ts
- structRepair.ts
- AGENTS.md — ia_agent / back

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 110 edges
3. `terrain()` - 55 edges
4. `log()` - 47 edges
5. `pool` - 41 edges
6. `router()` - 40 edges
7. `def()` - 38 edges
8. `P()` - 33 edges
9. `tx()` - 26 edges
10. `loadTarget()` - 25 edges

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

## Communities (47 total, 2 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.05
Nodes (32): ioredis, vitest, structureBonus(), applyDamage(), loadTarget(), scheduleRespawn(), targetAt(), regenDeposits() (+24 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 2 - "spells.ts"
Cohesion: 0.07
Nodes (54): bagRoom(), BURN_HOURS, raceDmg(), Target, canToggleAir(), cellTaken(), isAirLoco(), landable() (+46 more)

### Community 3 - "map.ts"
Cohesion: 0.07
Nodes (55): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState() (+47 more)

### Community 4 - "monsterAi.ts"
Cohesion: 0.06
Nodes (57): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen (+49 more)

### Community 5 - "gates.ts"
Cohesion: 0.06
Nodes (57): cfgAll(), deathLoss(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+49 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "route.ts"
Cohesion: 0.10
Nodes (25): @hono/zod-openapi, ITEM_CAT(), resStacks(), checkCap(), Cond, CondT, CAPS, POOLS (+17 more)

### Community 8 - "src_lib_route_z"
Cohesion: 0.07
Nodes (32): audit(), adminRoutes, coreRoutes, RESCATALOG, SCROLL, COLS, dup(), faithPactRoutes (+24 more)

### Community 9 - "routes/auth.ts"
Cohesion: 0.11
Nodes (27): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+19 more)

### Community 10 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 11 - "fail"
Cohesion: 0.10
Nodes (23): assertCap(), checkEntityCost(), monsterOnMap(), checkReq(), checkKit(), resourceExists(), fail(), ownChar() (+15 more)

### Community 12 - "terrain.ts"
Cohesion: 0.10
Nodes (24): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+16 more)

### Community 13 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (26): checkActivations(), placeFromType(), Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable() (+18 more)

### Community 14 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 15 - "pool"
Cohesion: 0.13
Nodes (17): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+9 more)

### Community 16 - "forum.ts"
Cohesion: 0.14
Nodes (21): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+13 more)

### Community 17 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 18 - "xp.ts"
Cohesion: 0.18
Nodes (18): structAttackedXp(), charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), gainXp() (+10 more)

### Community 19 - "routes/buildings.ts"
Cohesion: 0.17
Nodes (17): ActElem, ActElemT, activateWith(), Activations, consumed(), describe(), maxTimes(), missing() (+9 more)

### Community 20 - "monsterDetails.ts"
Cohesion: 0.12
Nodes (16): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, checkSummon(), LINK_TBL (+8 more)

### Community 21 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 22 - "game/divine.ts"
Cohesion: 0.20
Nodes (13): monsterDeath(), cfgNum(), DEAD_MAP, grantDivine(), held(), KIND, refreshSurcharge(), required() (+5 more)

### Community 23 - "characters.ts"
Cohesion: 0.16
Nodes (14): computeCharacterDamage(), UPGRADABLE, grantKit(), Kit, KitT, startRank(), gearStats(), statBreakdown() (+6 more)

### Community 24 - "google.ts"
Cohesion: 0.16
Nodes (9): signToken(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg(), googleRoutes (+1 more)

### Community 25 - "movement.ts"
Cohesion: 0.23
Nodes (15): ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand(), pathCost() (+7 more)

### Community 26 - "entityLevels.ts"
Cohesion: 0.18
Nodes (16): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+8 more)

### Community 27 - "tileTypes.ts"
Cohesion: 0.24
Nodes (14): freeMoves(), KIND_COST, KIND_LABEL, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest() (+6 more)

### Community 28 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 29 - "ws.ts"
Cohesion: 0.17
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 30 - "combat.ts"
Cohesion: 0.33
Nodes (13): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+5 more)

### Community 31 - "structTypes.ts"
Cohesion: 0.18
Nodes (12): guildOf(), mergeChest(), onLeaveGuild(), buildFrom(), INHERIT, instanceBody(), J, ownData() (+4 more)

### Community 32 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 33 - "log"
Cohesion: 0.27
Nodes (11): enforceCaps(), equipLockH(), maxSummons(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH() (+3 more)

### Community 34 - "rankUp.ts"
Cohesion: 0.20
Nodes (13): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+5 more)

### Community 35 - "races.ts"
Cohesion: 0.18
Nodes (10): checkActivation(), checkSpawn(), COMBAT_XP, CombatDefaults, Look, Race, raceRoutes, RankDiff (+2 more)

### Community 36 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 37 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 38 - "rules.test.ts"
Cohesion: 0.24
Nodes (8): RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), pathEnergy(), find(), r

### Community 39 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 40 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 41 - "admin/deposits.ts"
Cohesion: 0.29
Nodes (6): depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 42 - "avatars.ts"
Cohesion: 0.33
Nodes (5): BACK, COLOR, DATA_URL, PATHS, raceSvg()

### Community 44 - "structRepair.ts"
Cohesion: 0.48
Nodes (5): partialRepair(), repairCost(), repairable(), repairOpts(), repairState()

### Community 45 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `spells.ts`, `map.ts`, `gates.ts`, `route.ts`, `src_lib_route_z`, `routes/auth.ts`, `admin/buildings.ts`, `pool`, `forum.ts`, `routes/shop.ts`, `routes/buildings.ts`, `monsterDetails.ts`, `structZone.ts`, `game/divine.ts`, `characters.ts`, `google.ts`, `movement.ts`, `entityLevels.ts`, `bugReports.ts`, `combat.ts`, `structTypes.ts`, `attackModes.ts`, `log`, `rankUp.ts`, `races.ts`, `summonXp.ts`, `admin/deposits.ts`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0511727078891258 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `spells.ts`, `map.ts`, `monsterAi.ts`, `gates.ts`, `routes/auth.ts`, `world2.ts`, `fail`, `terrain.ts`, `package.json`, `pool`, `routes/shop.ts`, `xp.ts`, `structZone.ts`, `game/divine.ts`, `google.ts`, `movement.ts`, `tileTypes.ts`, `combat.ts`, `rules.test.ts`, `clock.ts`, `game/levels.ts`, `avatars.ts`, `structRepair.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `spells.ts`, `map.ts`, `monsterAi.ts`, `rules.test.ts`, `route.ts`, `game/levels.ts`, `world2.ts`, `terrain.ts`, `pool`, `routes/buildings.ts`, `movement.ts`, `tileTypes.ts`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07067603160667252 - nodes in this community are weakly interconnected._
- **Should `map.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06946386946386947 - nodes in this community are weakly interconnected._