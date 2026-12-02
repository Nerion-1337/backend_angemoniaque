# Graph Report - back  (2026-12-02)

## Corpus Check
- 171 files · ~122,617 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 874 nodes · 2710 edges · 32 communities (31 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ae7121dc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- spells.ts
- app.ts
- combat.ts
- gates.ts
- routes/buildings.ts
- characters.ts
- with
- items.ts
- package.json
- terrain.ts
- forum.ts
- races.ts
- security.ts
- fail
- pool
- ws.ts
- world2.ts
- bugReports.ts
- world2.test.ts
- route.ts
- src_lib_route_z
- admin.ts
- admin/buildings.ts
- actions.ts
- world.test.ts
- google.ts
- compilerOptions
- routes/auth.ts
- clock.ts
- AGENTS.md — ia_agent / back
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 117 edges
2. `vitest` - 78 edges
3. `terrain()` - 44 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `P()` - 31 edges
8. `log()` - 29 edges
9. `tx()` - 22 edges
10. `hourlyTick()` - 21 edges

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

## Communities (32 total, 1 thin omitted)

### Community 0 - "spells.ts"
Cohesion: 0.05
Nodes (74): bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks() (+66 more)

### Community 1 - "app.ts"
Cohesion: 0.07
Nodes (16): hono, ioredis, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring() (+8 more)

### Community 2 - "combat.ts"
Cohesion: 0.07
Nodes (58): ignite(), depositPublic(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives() (+50 more)

### Community 3 - "gates.ts"
Cohesion: 0.06
Nodes (60): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+52 more)

### Community 4 - "routes/buildings.ts"
Cohesion: 0.08
Nodes (42): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), resName(), KIND (+34 more)

### Community 5 - "characters.ts"
Cohesion: 0.07
Nodes (41): applySpec(), accessGroups(), deleteCharacter(), evolutions(), evolve(), bagOf(), Cond, CondT (+33 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "items.ts"
Cohesion: 0.10
Nodes (27): colsOf(), extras(), jsonable(), kindOf(), RARITIES, requireRow(), safeInsert(), safeUpdate() (+19 more)

### Community 8 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 9 - "terrain.ts"
Cohesion: 0.10
Nodes (21): CODES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3, BY_CODE (+13 more)

### Community 10 - "forum.ts"
Cohesion: 0.14
Nodes (20): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+12 more)

### Community 11 - "races.ts"
Cohesion: 0.10
Nodes (21): checkActivation(), KINDS, checkReq(), checkKit(), resourceExists(), check(), depositRoutes, KIND_FR (+13 more)

### Community 12 - "security.ts"
Cohesion: 0.16
Nodes (19): b64(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches(), mem (+11 more)

### Community 13 - "fail"
Cohesion: 0.13
Nodes (16): fail(), ownChar(), dup(), scrollOf(), god(), ALL, checkPerms(), DEFAULT_RANKS (+8 more)

### Community 14 - "pool"
Cohesion: 0.23
Nodes (9): pool, bumpContent(), audit(), bestiaryRoutes, Place, RESCATALOG, Recipe, TABLE (+1 more)

### Community 15 - "ws.ts"
Cohesion: 0.16
Nodes (11): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+3 more)

### Community 16 - "world2.ts"
Cohesion: 0.16
Nodes (15): CELLS, COST, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2(), pick() (+7 more)

### Community 17 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 18 - "world2.test.ts"
Cohesion: 0.19
Nodes (12): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+4 more)

### Community 19 - "route.ts"
Cohesion: 0.21
Nodes (9): def(), P(), router(), Edit, EDITABLE, GRANT, ownSummon(), STATS (+1 more)

### Community 20 - "src_lib_route_z"
Cohesion: 0.18
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 21 - "admin.ts"
Cohesion: 0.17
Nodes (11): adminRoutes, coreRoutes, faithPactRoutes, playerRoutes, recipeRoutes, M, Rule, stat() (+3 more)

### Community 22 - "admin/buildings.ts"
Cohesion: 0.26
Nodes (9): Activation, divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, Building (+1 more)

### Community 23 - "actions.ts"
Cohesion: 0.30
Nodes (9): cellRoll(), depositAt(), harvestQty(), pickShare(), shareTotals(), takeFromDeposit(), trimLog(), actions (+1 more)

### Community 24 - "world.test.ts"
Cohesion: 0.20
Nodes (8): BURN_HOURS, FEATURES, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 25 - "google.ts"
Cohesion: 0.25
Nodes (10): signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg() (+2 more)

### Community 26 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 27 - "routes/auth.ts"
Cohesion: 0.22
Nodes (7): botCheck(), on(), peek(), rateOn(), authRoutes, Log, Reg

### Community 28 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 29 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 30 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `spells.ts`, `app.ts`, `combat.ts`, `gates.ts`, `routes/buildings.ts`, `characters.ts`, `items.ts`, `forum.ts`, `races.ts`, `pool`, `ws.ts`, `bugReports.ts`, `route.ts`, `src_lib_route_z`, `admin.ts`, `admin/buildings.ts`, `actions.ts`, `google.ts`, `routes/auth.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050637730820483534 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `app.ts` to `spells.ts`, `combat.ts`, `gates.ts`, `routes/buildings.ts`, `characters.ts`, `package.json`, `forum.ts`, `security.ts`, `pool`, `world2.test.ts`, `actions.ts`, `world.test.ts`, `clock.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06693306693306693 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `app.ts` to `spells.ts`, `combat.ts`, `routes/buildings.ts`, `terrain.ts`, `pool`, `world2.ts`, `world2.test.ts`, `actions.ts`, `world.test.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06659056316590563 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059076682316118935 - nodes in this community are weakly interconnected._