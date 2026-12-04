# Graph Report - back  (2026-12-04)

## Corpus Check
- 179 files · ~129,583 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 913 nodes · 2851 edges · 41 communities (37 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6409363e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- spells.ts
- routes/buildings.ts
- routes/auth.ts
- db.ts
- with
- terrain.ts
- world2.ts
- package.json
- src_lib_route_z
- admin/buildings.ts
- route.ts
- game/faithPact.ts
- forum.ts
- admin/faithPact.ts
- gates.ts
- characters.ts
- rankUp.ts
- terrain
- rules.test.ts
- tick.ts
- routes/divine.ts
- bugReports.ts
- tileTypes.ts
- google.ts
- P
- guilds.ts
- game/deposits.ts
- pacts.ts
- fail
- activation.ts
- spawn.ts
- races.ts
- compilerOptions
- admin/deposits.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- spellTick.ts
- game/entity.ts
- integration/security.test.ts
- combat-realtime.test.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 121 edges
2. `vitest` - 84 edges
3. `terrain()` - 46 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `P()` - 31 edges
8. `log()` - 29 edges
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

## Communities (41 total, 4 thin omitted)

### Community 0 - "spells.ts"
Cohesion: 0.05
Nodes (77): ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), structureBonus(), ignite() (+69 more)

### Community 1 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (57): Target, applyArmor(), applyEffects(), Effects, EffectsT, hasEffects(), isAlly(), isHarmful() (+49 more)

### Community 2 - "routes/auth.ts"
Cohesion: 0.07
Nodes (41): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+33 more)

### Community 3 - "db.ts"
Cohesion: 0.09
Nodes (7): vitest, HttpError, adminRoutes, craft, market, messages, ranking

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "terrain.ts"
Cohesion: 0.09
Nodes (25): BURN_HOURS, CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID (+17 more)

### Community 6 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 7 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 8 - "src_lib_route_z"
Cohesion: 0.14
Nodes (19): pool, bumpContent(), audit(), bestiaryRoutes, Place, TABLE, Cap, Cost (+11 more)

### Community 9 - "admin/buildings.ts"
Cohesion: 0.11
Nodes (23): Activation, RarityKey, RespawnLimit, Building, buildingRoutes, colsOf(), extras(), jsonable() (+15 more)

### Community 10 - "route.ts"
Cohesion: 0.17
Nodes (17): @hono/zod-openapi, bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+9 more)

### Community 11 - "game/faithPact.ts"
Cohesion: 0.13
Nodes (21): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg() (+13 more)

### Community 12 - "forum.ts"
Cohesion: 0.16
Nodes (18): Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body, CAT_COLS (+10 more)

### Community 13 - "admin/faithPact.ts"
Cohesion: 0.12
Nodes (15): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), REQUIRED_RARITIES, COLS, faithPactRoutes, Rules (+7 more)

### Community 14 - "gates.ts"
Cohesion: 0.14
Nodes (18): deathLoss(), checkBuildable(), checkPactRealm(), checkPeace(), doors(), facing(), FACTIONS, FOREVER (+10 more)

### Community 15 - "characters.ts"
Cohesion: 0.17
Nodes (16): applySpec(), accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), spawn(), spawnZone() (+8 more)

### Community 16 - "rankUp.ts"
Cohesion: 0.14
Nodes (18): bagOf(), checkReq(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+10 more)

### Community 17 - "terrain"
Cohesion: 0.18
Nodes (8): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, terrain(), find()

### Community 18 - "rules.test.ts"
Cohesion: 0.18
Nodes (13): RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), multisOf(), pathEnergy(), routeEnergy() (+5 more)

### Community 19 - "tick.ts"
Cohesion: 0.24
Nodes (14): cfgNum(), regenDeposits(), expireBuffs(), realmsOff(), realmSql(), syncGates(), revertTempRanks(), expireSummons() (+6 more)

### Community 20 - "routes/divine.ts"
Cohesion: 0.21
Nodes (11): DEAD_MAP, grantDivine(), held(), KIND, refreshSurcharge(), required(), RESERVE, SPEC_STATS (+3 more)

### Community 21 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 22 - "tileTypes.ts"
Cohesion: 0.25
Nodes (13): KIND_COST, KIND_LABEL, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 23 - "google.ts"
Cohesion: 0.19
Nodes (11): ANON, signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount() (+3 more)

### Community 24 - "P"
Cohesion: 0.16
Nodes (12): P(), coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, ownSummon() (+4 more)

### Community 25 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 26 - "game/deposits.ts"
Cohesion: 0.24
Nodes (11): cellRoll(), depositAt(), depositPublic(), harvestQty(), KINDS, pickShare(), shareTotals(), takeFromDeposit() (+3 more)

### Community 27 - "pacts.ts"
Cohesion: 0.20
Nodes (11): defaultMaxPacts(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsOf(), pacts, parties() (+3 more)

### Community 28 - "fail"
Cohesion: 0.16
Nodes (14): fail(), ownChar(), linkPortal(), dup(), checkFamily(), checkReach(), checkSummon(), requireMonster() (+6 more)

### Community 29 - "activation.ts"
Cohesion: 0.40
Nodes (11): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), resName(), checkHarvest() (+3 more)

### Community 30 - "spawn.ts"
Cohesion: 0.28
Nodes (10): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), CAPITAL, freeCellRect(), hourlySpawns() (+2 more)

### Community 31 - "races.ts"
Cohesion: 0.20
Nodes (9): checkActivation(), checkSpawn(), COMBAT_XP, CombatDefaults, Race, raceRoutes, RankDiff, setSpawn() (+1 more)

### Community 32 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 33 - "admin/deposits.ts"
Cohesion: 0.29
Nodes (6): depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 35 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 36 - "spellTick.ts"
Cohesion: 0.67
Nodes (3): loadTarget(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 37 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `spells.ts`, `routes/buildings.ts`, `routes/auth.ts`, `db.ts`, `src_lib_route_z`, `admin/buildings.ts`, `route.ts`, `game/faithPact.ts`, `forum.ts`, `admin/faithPact.ts`, `gates.ts`, `characters.ts`, `rankUp.ts`, `routes/divine.ts`, `bugReports.ts`, `google.ts`, `P`, `guilds.ts`, `game/deposits.ts`, `pacts.ts`, `activation.ts`, `spawn.ts`, `races.ts`, `admin/deposits.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05297876726448155 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `spells.ts`, `routes/buildings.ts`, `routes/auth.ts`, `terrain.ts`, `world2.ts`, `package.json`, `src_lib_route_z`, `gates.ts`, `terrain`, `rules.test.ts`, `tick.ts`, `routes/divine.ts`, `tileTypes.ts`, `google.ts`, `game/deposits.ts`, `heightVision.test.ts`, `spellTick.ts`, `game/entity.ts`, `integration/security.test.ts`, `combat-realtime.test.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05924978687127025 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain` to `spells.ts`, `routes/buildings.ts`, `heightVision.test.ts`, `terrain.ts`, `world2.ts`, `combat-realtime.test.ts`, `src_lib_route_z`, `route.ts`, `rules.test.ts`, `tileTypes.ts`, `game/deposits.ts`, `spawn.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `routes/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06558441558441558 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08974358974358974 - nodes in this community are weakly interconnected._