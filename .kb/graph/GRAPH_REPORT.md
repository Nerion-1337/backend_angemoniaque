# Graph Report - back  (2026-12-05)

## Corpus Check
- 197 files · ~148,887 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1008 nodes · 3199 edges · 42 communities (41 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `81ea18da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- combat.ts
- combatlib.ts
- admin/faithPact.ts
- characters.ts
- with
- market.ts
- gates.ts
- admin/buildings.ts
- forum.ts
- terrain.ts
- route.ts
- package.json
- security.ts
- fail
- spells.ts
- map.ts
- pool
- races.ts
- structZone.ts
- routes/buildings.ts
- routes/auth.ts
- monsterDetails.ts
- world2.ts
- spellEffects.ts
- items.ts
- bugReports.ts
- ws.ts
- spellTick.ts
- xp.ts
- world2.test.ts
- structActivation.ts
- ranking.ts
- admin/deposits.ts
- structTypes.ts
- compilerOptions
- world.test.ts
- clock.ts
- respawn.ts
- AGENTS.md — ia_agent / back
- scripts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 134 edges
2. `vitest` - 93 edges
3. `terrain()` - 49 edges
4. `log()` - 38 edges
5. `router()` - 37 edges
6. `pool` - 36 edges
7. `def()` - 35 edges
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
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts

## Import Cycles
- None detected.

## Communities (42 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.07
Nodes (8): vitest, StatRule, terrain(), SHIFTS, shiftTimeFor(), HttpError, Call, summonAndRide()

### Community 1 - "combat.ts"
Cohesion: 0.07
Nodes (54): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+46 more)

### Community 2 - "combatlib.ts"
Cohesion: 0.09
Nodes (34): enforceCaps(), applyDamage(), monsterDeath(), scheduleRespawn(), bumpContent(), cfgNum(), divineCap(), equipLockH() (+26 more)

### Community 3 - "admin/faithPact.ts"
Cohesion: 0.07
Nodes (43): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfg (+35 more)

### Community 4 - "characters.ts"
Cohesion: 0.08
Nodes (42): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), applySpec(), checkHarvest() (+34 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "market.ts"
Cohesion: 0.10
Nodes (32): bagRoom(), bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT() (+24 more)

### Community 7 - "gates.ts"
Cohesion: 0.11
Nodes (33): regenDeposits(), expireBuffs(), checkBuildable(), checkPactRealm(), checkPeace(), doors(), facing(), FACTIONS (+25 more)

### Community 8 - "admin/buildings.ts"
Cohesion: 0.11
Nodes (23): Activation, RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable() (+15 more)

### Community 9 - "forum.ts"
Cohesion: 0.13
Nodes (21): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+13 more)

### Community 10 - "terrain.ts"
Cohesion: 0.10
Nodes (22): CODES, FEATURES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3 (+14 more)

### Community 11 - "route.ts"
Cohesion: 0.18
Nodes (16): @hono/zod-openapi, checkCap(), ownChar(), tx(), def(), P(), router(), broadcast() (+8 more)

### Community 12 - "package.json"
Cohesion: 0.10
Nodes (26): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+18 more)

### Community 13 - "security.ts"
Cohesion: 0.15
Nodes (21): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+13 more)

### Community 14 - "fail"
Cohesion: 0.13
Nodes (15): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ALL, checkPerms(), DEFAULT_RANKS, guilds (+7 more)

### Community 15 - "spells.ts"
Cohesion: 0.21
Nodes (17): cellTaken(), isAirLoco(), CAPITAL, freeCell(), freeCellRect(), hourlySpawns(), spawn(), isSelf() (+9 more)

### Community 16 - "map.ts"
Cohesion: 0.18
Nodes (19): getPublicHealthState(), shieldState(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest() (+11 more)

### Community 17 - "pool"
Cohesion: 0.14
Nodes (16): pool, audit(), RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, ownSummon() (+8 more)

### Community 18 - "races.ts"
Cohesion: 0.12
Nodes (17): checkActivation(), checkReq(), checkKit(), resourceExists(), checkSpawn(), COMBAT_XP, CombatDefaults, Race (+9 more)

### Community 19 - "structZone.ts"
Cohesion: 0.24
Nodes (17): affectsTargets(), isHarmful(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS (+9 more)

### Community 20 - "routes/buildings.ts"
Cohesion: 0.16
Nodes (16): partialRepair(), repairCost(), AFFECTS_LABEL, canInteract(), ownerOnly(), SCOPE_LABEL, SCOPES, dist() (+8 more)

### Community 21 - "routes/auth.ts"
Cohesion: 0.15
Nodes (15): peek(), signToken(), adminCookie(), authRoutes, bootstrapRole(), Log, Reg, authUrl() (+7 more)

### Community 22 - "monsterDetails.ts"
Cohesion: 0.12
Nodes (16): adminRoutes, bestiaryRoutes, coreRoutes, entityRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster() (+8 more)

### Community 23 - "world2.ts"
Cohesion: 0.15
Nodes (16): CELLS, COST, FRONTIER_X, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2() (+8 more)

### Community 24 - "spellEffects.ts"
Cohesion: 0.18
Nodes (13): Target, AllyCfg, allyCfgs(), Base, Effects, EffectsT, hasEffects(), isAlly() (+5 more)

### Community 25 - "items.ts"
Cohesion: 0.14
Nodes (14): Cond, CondT, hasCond(), missingCond(), payCond(), CAPS, POOLS, USABLE_KINDS (+6 more)

### Community 26 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 27 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 28 - "spellTick.ts"
Cohesion: 0.24
Nodes (7): loadTarget(), shieldsBuilding(), shieldTick(), applyEffects(), triggerItemSpells(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 29 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 30 - "world2.test.ts"
Cohesion: 0.21
Nodes (11): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+3 more)

### Community 31 - "structActivation.ts"
Cohesion: 0.26
Nodes (11): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+3 more)

### Community 32 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 33 - "admin/deposits.ts"
Cohesion: 0.22
Nodes (9): KINDS, shareTotals(), check(), depositRoutes, KIND_FR, named(), one(), Sector (+1 more)

### Community 34 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 35 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 36 - "world.test.ts"
Cohesion: 0.22
Nodes (7): BURN_HOURS, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 37 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 38 - "respawn.ts"
Cohesion: 0.43
Nodes (5): attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), reincarnateDue()

### Community 39 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 40 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `combat.ts`, `combatlib.ts`, `admin/faithPact.ts`, `characters.ts`, `market.ts`, `gates.ts`, `admin/buildings.ts`, `forum.ts`, `route.ts`, `spells.ts`, `map.ts`, `pool`, `races.ts`, `structZone.ts`, `routes/buildings.ts`, `routes/auth.ts`, `monsterDetails.ts`, `items.ts`, `bugReports.ts`, `structActivation.ts`, `ranking.ts`, `admin/deposits.ts`, `structTypes.ts`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06641198942109904 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `combat.ts`, `combatlib.ts`, `market.ts`, `gates.ts`, `forum.ts`, `package.json`, `security.ts`, `fail`, `spells.ts`, `map.ts`, `structZone.ts`, `routes/buildings.ts`, `spellEffects.ts`, `spellTick.ts`, `xp.ts`, `world2.test.ts`, `ranking.ts`, `world.test.ts`, `clock.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07019230769230769 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `combat.ts`, `world.test.ts`, `market.ts`, `terrain.ts`, `route.ts`, `spells.ts`, `map.ts`, `routes/buildings.ts`, `world2.ts`, `world2.test.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08563134978229318 - nodes in this community are weakly interconnected._
- **Should `admin/faithPact.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06980392156862746 - nodes in this community are weakly interconnected._