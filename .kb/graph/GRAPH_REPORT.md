# Graph Report - back  (2026-12-05)

## Corpus Check
- 199 files · ~149,851 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1014 nodes · 3216 edges · 43 communities (41 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `61474d30`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- routes/buildings.ts
- gates.ts
- market.ts
- db.ts
- with
- terrain.ts
- fail
- admin.ts
- characters.ts
- routes/auth.ts
- forum.ts
- world2.ts
- package.json
- admin/faithPact.ts
- spellSummon.ts
- items.ts
- admin/buildings.ts
- log
- combat.ts
- movement.ts
- monsterDetails.ts
- route.ts
- game/divine.ts
- spawn.ts
- bugReports.ts
- xp.ts
- tileTypes.ts
- ws.ts
- attackModes.ts
- combatlib.ts
- rankUp.ts
- google.ts
- ranking.ts
- compilerOptions
- admin/deposits.ts
- levels.ts
- routes/divine.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- scripts
- game/entity.ts
- batchDec4.test.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 134 edges
2. `vitest` - 94 edges
3. `terrain()` - 50 edges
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
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts

## Import Cycles
- None detected.

## Communities (43 total, 2 thin omitted)

### Community 0 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (62): Target, applyArmor(), shieldsBuilding(), affectsTargets(), AllyCfg, allyCfgs(), applyEffects(), Base (+54 more)

### Community 1 - "gates.ts"
Cohesion: 0.05
Nodes (64): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), cfgNum(), regenDeposits(), deathLoss(), applyBuff() (+56 more)

### Community 2 - "market.ts"
Cohesion: 0.07
Nodes (55): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestCols() (+47 more)

### Community 3 - "db.ts"
Cohesion: 0.09
Nodes (3): vitest, hourlySpellEffects(), HttpError

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "terrain.ts"
Cohesion: 0.08
Nodes (24): CODES, FEATURES, H, ROWS, W, RARE3, BY_CODE, CELLS (+16 more)

### Community 6 - "fail"
Cohesion: 0.08
Nodes (30): checkActivation(), checkReq(), checkKit(), Kit, resourceExists(), fail(), check(), checkFamily() (+22 more)

### Community 7 - "admin.ts"
Cohesion: 0.08
Nodes (29): GROUPS, RESOURCES, audit(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, SCROLL (+21 more)

### Community 8 - "characters.ts"
Cohesion: 0.11
Nodes (24): RES2_BY_ID, RES3_BY_ID, RESOURCES3, RES_BY_ID, canUseDivineEnergy(), computeHitChance(), hitChanceOn(), multisOf() (+16 more)

### Community 9 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 10 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 11 - "world2.ts"
Cohesion: 0.11
Nodes (25): FEATURES2, H2, ROWS2, W2, RESOURCES2, SIDES, ZONES2, CELLS (+17 more)

### Community 12 - "package.json"
Cohesion: 0.10
Nodes (26): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+18 more)

### Community 13 - "admin/faithPact.ts"
Cohesion: 0.11
Nodes (22): cfgAll(), FaithCfg, PactCfg, pactCfg(), GateBonus, gateBonus(), assertRarity(), DEFAULT_RARITIES (+14 more)

### Community 14 - "spellSummon.ts"
Cohesion: 0.15
Nodes (17): bagRoom(), castSummon(), copyBuilding(), ride(), summonCell(), buildFrom(), INHERIT, instanceBody() (+9 more)

### Community 15 - "items.ts"
Cohesion: 0.15
Nodes (18): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+10 more)

### Community 16 - "admin/buildings.ts"
Cohesion: 0.18
Nodes (12): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+4 more)

### Community 17 - "log"
Cohesion: 0.19
Nodes (16): enforceCaps(), equipLockH(), computeCharacterDamage(), gearStats(), maxSummons(), statBreakdown(), equipSummon(), fitSlots() (+8 more)

### Community 18 - "combat.ts"
Cohesion: 0.25
Nodes (14): summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt(), powered() (+6 more)

### Community 19 - "movement.ts"
Cohesion: 0.20
Nodes (15): BURN_HOURS, ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+7 more)

### Community 20 - "monsterDetails.ts"
Cohesion: 0.13
Nodes (15): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), CAPS, checkSummon() (+7 more)

### Community 21 - "route.ts"
Cohesion: 0.29
Nodes (10): @hono/zod-openapi, ownChar(), def(), P(), router(), Place, Tile, inventory (+2 more)

### Community 22 - "game/divine.ts"
Cohesion: 0.22
Nodes (12): monsterDeath(), applySpec(), DEAD_MAP, die(), grantDivine(), held(), refreshSurcharge(), required() (+4 more)

### Community 23 - "spawn.ts"
Cohesion: 0.24
Nodes (14): cellTaken(), isAirLoco(), accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), CAPITAL (+6 more)

### Community 24 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 25 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 26 - "tileTypes.ts"
Cohesion: 0.28
Nodes (12): KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS, tileCost() (+4 more)

### Community 27 - "ws.ts"
Cohesion: 0.20
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 28 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 29 - "combatlib.ts"
Cohesion: 0.25
Nodes (5): structureBonus(), applyDamage(), loadTarget(), scheduleRespawn(), targetAt()

### Community 30 - "rankUp.ts"
Cohesion: 0.20
Nodes (13): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+5 more)

### Community 31 - "google.ts"
Cohesion: 0.26
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 32 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 33 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 34 - "admin/deposits.ts"
Cohesion: 0.22
Nodes (8): Activation, KINDS, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 35 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 36 - "routes/divine.ts"
Cohesion: 0.36
Nodes (7): KIND, dist(), posOf(), divine, doorNear(), pubDoor(), atCapital()

### Community 38 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 39 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 40 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

### Community 41 - "batchDec4.test.ts"
Cohesion: 0.40
Nodes (3): shieldTick(), SHIFTS, shiftTimeFor()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `routes/buildings.ts`, `gates.ts`, `market.ts`, `db.ts`, `admin.ts`, `characters.ts`, `routes/auth.ts`, `forum.ts`, `admin/faithPact.ts`, `spellSummon.ts`, `items.ts`, `admin/buildings.ts`, `log`, `combat.ts`, `movement.ts`, `monsterDetails.ts`, `route.ts`, `game/divine.ts`, `spawn.ts`, `bugReports.ts`, `attackModes.ts`, `rankUp.ts`, `google.ts`, `ranking.ts`, `admin/deposits.ts`, `routes/divine.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05802469135802469 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `gates.ts`, `market.ts`, `terrain.ts`, `characters.ts`, `routes/auth.ts`, `forum.ts`, `world2.ts`, `package.json`, `admin/buildings.ts`, `combat.ts`, `movement.ts`, `game/divine.ts`, `xp.ts`, `tileTypes.ts`, `combatlib.ts`, `google.ts`, `ranking.ts`, `levels.ts`, `heightVision.test.ts`, `game/entity.ts`, `batchDec4.test.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050616050616050616 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `routes/buildings.ts`, `market.ts`, `levels.ts`, `db.ts`, `heightVision.test.ts`, `characters.ts`, `batchDec4.test.ts`, `world2.ts`, `spellSummon.ts`, `movement.ts`, `route.ts`, `spawn.ts`, `tileTypes.ts`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06519114688128773 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0936026936026936 - nodes in this community are weakly interconnected._