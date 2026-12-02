# Graph Report - back  (2026-12-02)

## Corpus Check
- 166 files · ~118,073 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 855 nodes · 2660 edges · 27 communities (26 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6bae8840`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- characters.ts
- db.ts
- spells.ts
- gates.ts
- routes/buildings.ts
- routes/auth.ts
- with
- forum.ts
- fail
- items.ts
- package.json
- world2.ts
- terrain.ts
- route.ts
- admin.ts
- map.ts
- movement.ts
- admin/buildings.ts
- actions.ts
- monsterDetails.ts
- pool
- compilerOptions
- admin/deposits.ts
- world.test.ts
- AGENTS.md — ia_agent / back
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 111 edges
2. `vitest` - 74 edges
3. `terrain()` - 44 edges
4. `router()` - 36 edges
5. `pool` - 35 edges
6. `def()` - 34 edges
7. `log()` - 29 edges
8. `P()` - 29 edges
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

## Communities (27 total, 1 thin omitted)

### Community 0 - "characters.ts"
Cohesion: 0.05
Nodes (65): activeMount(), actor(), summonLoco(), bagOf(), Cond, CondT, hasReq(), missingFor() (+57 more)

### Community 1 - "db.ts"
Cohesion: 0.07
Nodes (18): hono, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK (+10 more)

### Community 2 - "spells.ts"
Cohesion: 0.07
Nodes (56): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), applyDamage(), loadTarget() (+48 more)

### Community 3 - "gates.ts"
Cohesion: 0.05
Nodes (62): regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs(), FAITH_DEFAULT (+54 more)

### Community 4 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (54): @hono/zod-openapi, activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagRoom() (+46 more)

### Community 5 - "routes/auth.ts"
Cohesion: 0.07
Nodes (40): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+32 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "forum.ts"
Cohesion: 0.09
Nodes (30): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, signToken() (+22 more)

### Community 8 - "fail"
Cohesion: 0.09
Nodes (28): checkActivation(), checkReq(), Requirements, checkKit(), resourceExists(), fail(), ownChar(), check() (+20 more)

### Community 9 - "items.ts"
Cohesion: 0.10
Nodes (27): colsOf(), extras(), jsonable(), kindOf(), RARITIES, requireRow(), safeInsert(), safeUpdate() (+19 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 11 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 12 - "terrain.ts"
Cohesion: 0.10
Nodes (21): CODES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3, BY_CODE (+13 more)

### Community 13 - "route.ts"
Cohesion: 0.18
Nodes (15): tx(), def(), P(), router(), broadcast(), Edit, EDITABLE, GRANT (+7 more)

### Community 14 - "admin.ts"
Cohesion: 0.13
Nodes (17): audit(), adminRoutes, bestiaryRoutes, buildingRoutes, coreRoutes, RESCATALOG, raceRoutes, Recipe (+9 more)

### Community 15 - "map.ts"
Cohesion: 0.20
Nodes (16): depositPublic(), getPublicHealthState(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest() (+8 more)

### Community 16 - "movement.ts"
Cohesion: 0.21
Nodes (14): BLOCKING, BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), mountPassives(), onLand() (+6 more)

### Community 17 - "admin/buildings.ts"
Cohesion: 0.18
Nodes (13): divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, checkActivations(), INHERIT, instanceBody(), J (+5 more)

### Community 18 - "actions.ts"
Cohesion: 0.30
Nodes (9): cellRoll(), depositAt(), harvestQty(), pickShare(), shareTotals(), takeFromDeposit(), trimLog(), actions (+1 more)

### Community 19 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 20 - "pool"
Cohesion: 0.36
Nodes (6): pool, bumpContent(), cfgAll(), divineCap(), attachDivine(), Place

### Community 21 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 22 - "admin/deposits.ts"
Cohesion: 0.22
Nodes (8): Activation, KINDS, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 23 - "world.test.ts"
Cohesion: 0.29
Nodes (6): FEATURES, GROUPS, RES_BY_ID, RESOURCES, MAP_HUMAN, all()

### Community 24 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 25 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `characters.ts`, `db.ts`, `spells.ts`, `gates.ts`, `routes/buildings.ts`, `routes/auth.ts`, `forum.ts`, `items.ts`, `route.ts`, `admin.ts`, `movement.ts`, `admin/buildings.ts`, `actions.ts`, `monsterDetails.ts`, `pool`, `admin/deposits.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05246913580246913 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `characters.ts`, `spells.ts`, `gates.ts`, `routes/buildings.ts`, `routes/auth.ts`, `forum.ts`, `package.json`, `world2.ts`, `map.ts`, `movement.ts`, `actions.ts`, `pool`, `world.test.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0675990675990676 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `characters.ts`, `spells.ts`, `routes/buildings.ts`, `world2.ts`, `terrain.ts`, `route.ts`, `map.ts`, `movement.ts`, `actions.ts`, `pool`, `world.test.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06982456140350878 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05442428730099963 - nodes in this community are weakly interconnected._