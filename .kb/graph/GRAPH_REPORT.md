# Graph Report - back  (2026-12-02)

## Corpus Check
- 168 files · ~119,774 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 866 nodes · 2686 edges · 28 communities (27 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `85652ef2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- spells.ts
- combat.ts
- gates.ts
- routes/auth.ts
- with
- routes/buildings.ts
- characters.ts
- package.json
- forum.ts
- items.ts
- route.ts
- fail
- terrain.ts
- pool
- market.ts
- world2.ts
- guilds.ts
- admin.ts
- admin/buildings.ts
- world2.test.ts
- world.test.ts
- compilerOptions
- admin/deposits.ts
- core.ts
- AGENTS.md — ia_agent / back
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 114 edges
2. `vitest` - 75 edges
3. `terrain()` - 44 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `P()` - 30 edges
8. `log()` - 29 edges
9. `tx()` - 21 edges
10. `hourlyTick()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (28 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (25): hono, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK (+17 more)

### Community 1 - "spells.ts"
Cohesion: 0.06
Nodes (66): bagRoom(), ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), structureBonus() (+58 more)

### Community 2 - "combat.ts"
Cohesion: 0.06
Nodes (63): ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+55 more)

### Community 3 - "gates.ts"
Cohesion: 0.05
Nodes (62): regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs(), FAITH_DEFAULT (+54 more)

### Community 4 - "routes/auth.ts"
Cohesion: 0.06
Nodes (48): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+40 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "routes/buildings.ts"
Cohesion: 0.10
Nodes (36): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll(), depositAt() (+28 more)

### Community 7 - "characters.ts"
Cohesion: 0.08
Nodes (38): applySpec(), accessGroups(), deleteCharacter(), evolutions(), evolve(), bagOf(), Cond, CondT (+30 more)

### Community 8 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 9 - "forum.ts"
Cohesion: 0.13
Nodes (22): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+14 more)

### Community 10 - "items.ts"
Cohesion: 0.12
Nodes (22): colsOf(), extras(), jsonable(), kindOf(), RARITIES, requireRow(), safeInsert(), safeUpdate() (+14 more)

### Community 11 - "route.ts"
Cohesion: 0.14
Nodes (17): @hono/zod-openapi, audit(), def(), router(), Place, Edit, EDITABLE, GRANT (+9 more)

### Community 12 - "fail"
Cohesion: 0.14
Nodes (20): checkActivation(), checkReq(), checkKit(), Kit, KitT, resourceExists(), fail(), check() (+12 more)

### Community 13 - "terrain.ts"
Cohesion: 0.12
Nodes (18): CODES, H, ROWS, W, BY_CODE, CELLS, DEAD, DEAD_RES (+10 more)

### Community 14 - "pool"
Cohesion: 0.16
Nodes (14): pool, bumpContent(), cfgAll(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers() (+6 more)

### Community 15 - "market.ts"
Cohesion: 0.19
Nodes (12): bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks(), stackOf() (+4 more)

### Community 16 - "world2.ts"
Cohesion: 0.15
Nodes (16): CELLS, COST, FRONTIER_X, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2() (+8 more)

### Community 17 - "guilds.ts"
Cohesion: 0.12
Nodes (13): ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank() (+5 more)

### Community 18 - "admin.ts"
Cohesion: 0.13
Nodes (14): adminRoutes, bestiaryRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell (+6 more)

### Community 19 - "admin/buildings.ts"
Cohesion: 0.20
Nodes (12): Activation, checkActivations(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate() (+4 more)

### Community 20 - "world2.test.ts"
Cohesion: 0.21
Nodes (11): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+3 more)

### Community 21 - "world.test.ts"
Cohesion: 0.20
Nodes (8): BURN_HOURS, FEATURES, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 22 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 23 - "admin/deposits.ts"
Cohesion: 0.25
Nodes (7): KINDS, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 24 - "core.ts"
Cohesion: 0.33
Nodes (5): RARE3, RES3_BY_ID, RESOURCES3, coreRoutes, RESCATALOG

### Community 25 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 26 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `spells.ts`, `combat.ts`, `gates.ts`, `routes/auth.ts`, `routes/buildings.ts`, `characters.ts`, `forum.ts`, `items.ts`, `route.ts`, `pool`, `market.ts`, `guilds.ts`, `admin.ts`, `admin/buildings.ts`, `admin/deposits.ts`, `core.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056179775280898875 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `spells.ts`, `combat.ts`, `gates.ts`, `routes/auth.ts`, `routes/buildings.ts`, `characters.ts`, `package.json`, `forum.ts`, `pool`, `world2.test.ts`, `world.test.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06128702757916241 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `spells.ts`, `combat.ts`, `routes/buildings.ts`, `route.ts`, `terrain.ts`, `world2.ts`, `world2.test.ts`, `world.test.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059319482083709726 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05442428730099963 - nodes in this community are weakly interconnected._