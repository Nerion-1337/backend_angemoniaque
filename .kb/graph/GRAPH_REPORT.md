# Graph Report - back  (2026-12-04)

## Corpus Check
- 184 files · ~137,508 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 948 nodes · 2997 edges · 42 communities (38 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2df5370b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- combatlib.ts
- characters.ts
- gates.ts
- db.ts
- with
- terrain.ts
- fail
- world2.ts
- admin/buildings.ts
- package.json
- route.ts
- admin/faithPact.ts
- forum.ts
- races.ts
- routes/buildings.ts
- security.ts
- map.ts
- structZone.ts
- market.ts
- movement.ts
- spellEffects.ts
- spells.ts
- bugReports.ts
- ws.ts
- craft.ts
- actions.ts
- pool
- rankUp.ts
- google.ts
- structTypes.ts
- routes/auth.ts
- compilerOptions
- clock.ts
- spellTick.ts
- levels.ts
- actor
- buildingCell.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- combat-realtime.test.ts
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 127 edges
2. `vitest` - 87 edges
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
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (42 total, 4 thin omitted)

### Community 0 - "combatlib.ts"
Cohesion: 0.07
Nodes (53): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), applyDamage(), monsterDeath() (+45 more)

### Community 1 - "characters.ts"
Cohesion: 0.06
Nodes (56): equipLockH(), activeMount(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation() (+48 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (54): regenDeposits(), deathLoss(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+46 more)

### Community 3 - "db.ts"
Cohesion: 0.10
Nodes (4): vitest, adminRoutes, messages, ranking

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "terrain.ts"
Cohesion: 0.08
Nodes (25): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+17 more)

### Community 6 - "fail"
Cohesion: 0.09
Nodes (28): checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists(), startRank(), fail() (+20 more)

### Community 7 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 8 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (25): RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), requireRow() (+17 more)

### Community 9 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 10 - "route.ts"
Cohesion: 0.13
Nodes (20): audit(), def(), P(), router(), bestiaryRoutes, Place, RESCATALOG, SCROLL (+12 more)

### Community 11 - "admin/faithPact.ts"
Cohesion: 0.10
Nodes (24): cfgAll(), PactCfg, pactCfg(), GateBonus, assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+16 more)

### Community 12 - "forum.ts"
Cohesion: 0.13
Nodes (22): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+14 more)

### Community 13 - "races.ts"
Cohesion: 0.10
Nodes (21): Activation, checkActivation(), coreRoutes, depositRoutes, KIND_FR, named(), one(), Sector (+13 more)

### Community 14 - "routes/buildings.ts"
Cohesion: 0.15
Nodes (19): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+11 more)

### Community 15 - "security.ts"
Cohesion: 0.17
Nodes (18): botCheck(), clientIp(), COMMON, hit(), leadingZeroBits(), matches(), mem, on() (+10 more)

### Community 16 - "map.ts"
Cohesion: 0.20
Nodes (16): getPublicHealthState(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+8 more)

### Community 17 - "structZone.ts"
Cohesion: 0.25
Nodes (17): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+9 more)

### Community 18 - "market.ts"
Cohesion: 0.19
Nodes (13): @hono/zod-openapi, bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+5 more)

### Community 19 - "movement.ts"
Cohesion: 0.24
Nodes (13): BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), onLand(), pathCost(), spend() (+5 more)

### Community 20 - "spellEffects.ts"
Cohesion: 0.18
Nodes (13): Target, AllyCfg, allyCfgs(), Base, EffectsT, hasEffects(), isAlly(), isHarmful() (+5 more)

### Community 21 - "spells.ts"
Cohesion: 0.23
Nodes (15): checkBuildable(), checkPeace(), peaceMsg(), zoneAt(), isAirLoco(), Effects, isSelf(), castSummon() (+7 more)

### Community 22 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 23 - "ws.ts"
Cohesion: 0.19
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 24 - "craft.ts"
Cohesion: 0.16
Nodes (10): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), CAPS, POOLS (+2 more)

### Community 25 - "actions.ts"
Cohesion: 0.25
Nodes (12): cellRoll(), depositAt(), depositPublic(), harvestQty(), KINDS, pickShare(), resName(), shareTotals() (+4 more)

### Community 26 - "pool"
Cohesion: 0.23
Nodes (8): pool, bumpContent(), kindOf(), Cap, Cost, entityRoutes, Mod, Tile

### Community 27 - "rankUp.ts"
Cohesion: 0.20
Nodes (13): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+5 more)

### Community 28 - "google.ts"
Cohesion: 0.24
Nodes (9): hono, signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes (+1 more)

### Community 29 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 30 - "routes/auth.ts"
Cohesion: 0.20
Nodes (8): b64(), issueChallenge(), peek(), sign(), adminCookie(), authRoutes, Log, Reg

### Community 31 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 32 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 33 - "spellTick.ts"
Cohesion: 0.47
Nodes (6): loadTarget(), targetAt(), applyEffects(), triggerItemSpells(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 34 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 35 - "actor"
Cohesion: 0.32
Nodes (8): structureBonus(), actor(), mountPassives(), dist(), posOf(), near(), doorNear(), atCapital()

### Community 36 - "buildingCell.ts"
Cohesion: 0.38
Nodes (6): ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt()

### Community 38 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `combatlib.ts`, `characters.ts`, `gates.ts`, `db.ts`, `admin/buildings.ts`, `route.ts`, `admin/faithPact.ts`, `forum.ts`, `races.ts`, `routes/buildings.ts`, `map.ts`, `market.ts`, `movement.ts`, `spells.ts`, `bugReports.ts`, `craft.ts`, `actions.ts`, `pool`, `rankUp.ts`, `google.ts`, `structTypes.ts`, `routes/auth.ts`, `actor`, `buildingCell.ts`, `HttpError`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06522522522522523 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `combatlib.ts`, `characters.ts`, `gates.ts`, `terrain.ts`, `world2.ts`, `package.json`, `forum.ts`, `routes/buildings.ts`, `security.ts`, `map.ts`, `structZone.ts`, `movement.ts`, `spellEffects.ts`, `actions.ts`, `pool`, `google.ts`, `clock.ts`, `spellTick.ts`, `levels.ts`, `heightVision.test.ts`, `combat-realtime.test.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06034801925212884 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `combatlib.ts`, `characters.ts`, `levels.ts`, `heightVision.test.ts`, `world2.ts`, `combat-realtime.test.ts`, `route.ts`, `routes/buildings.ts`, `map.ts`, `movement.ts`, `spells.ts`, `craft.ts`, `actions.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06101190476190476 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10034013605442177 - nodes in this community are weakly interconnected._