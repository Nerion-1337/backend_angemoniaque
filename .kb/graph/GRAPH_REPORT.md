# Graph Report - back  (2026-12-02)

## Corpus Check
- 169 files · ~120,097 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 868 nodes · 2691 edges · 27 communities (26 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a2d0b2b3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- spells.ts
- db.ts
- fail
- combat.ts
- gates.ts
- characters.ts
- routes/auth.ts
- with
- game/deposits.ts
- world2.ts
- routes/buildings.ts
- package.json
- terrain.ts
- items.ts
- market.ts
- rules.test.ts
- admin.ts
- src_lib_route_z
- route.ts
- pool
- admin/faithPact.ts
- compilerOptions
- world.test.ts
- core.ts
- admin/deposits.ts
- AGENTS.md — ia_agent / back

## God Nodes (most connected - your core abstractions)
1. `fail()` - 114 edges
2. `vitest` - 76 edges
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
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts

## Import Cycles
- None detected.

## Communities (27 total, 1 thin omitted)

### Community 0 - "spells.ts"
Cohesion: 0.06
Nodes (64): bagRoom(), ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), applyDamage() (+56 more)

### Community 1 - "db.ts"
Cohesion: 0.06
Nodes (22): hono, ioredis, vitest, terrain(), HttpError, admin(), auth(), bearer() (+14 more)

### Community 2 - "fail"
Cohesion: 0.05
Nodes (52): assertCap(), checkEntityCost(), monsterOnMap(), ANON, Cat, invisibleTo(), isStaff(), postDenied() (+44 more)

### Community 3 - "combat.ts"
Cohesion: 0.07
Nodes (50): structureBonus(), ignite(), actorAir(), FLY_LEVEL, heightParts(), levelAt(), memo, ring() (+42 more)

### Community 4 - "gates.ts"
Cohesion: 0.06
Nodes (51): applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs(), FAITH_DEFAULT, faithCfg() (+43 more)

### Community 5 - "characters.ts"
Cohesion: 0.06
Nodes (51): checkActivation(), applySpec(), deleteCharacter(), bagOf(), checkReq(), Cond, CondT, hasReq() (+43 more)

### Community 6 - "routes/auth.ts"
Cohesion: 0.07
Nodes (41): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+33 more)

### Community 7 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 8 - "game/deposits.ts"
Cohesion: 0.13
Nodes (28): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll() (+20 more)

### Community 9 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 10 - "routes/buildings.ts"
Cohesion: 0.10
Nodes (26): checkBuildable(), ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe() (+18 more)

### Community 11 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 12 - "terrain.ts"
Cohesion: 0.11
Nodes (21): CODES, FEATURES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3 (+13 more)

### Community 13 - "items.ts"
Cohesion: 0.15
Nodes (18): colsOf(), jsonable(), kindOf(), RARITIES, requireRow(), safeInsert(), safeUpdate(), TABLE (+10 more)

### Community 14 - "market.ts"
Cohesion: 0.16
Nodes (14): bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks(), stackOf() (+6 more)

### Community 15 - "rules.test.ts"
Cohesion: 0.19
Nodes (15): pathCost(), applyArmor(), canUseDivineEnergy(), computeCharacterDamage(), computeHitChance(), effectiveRank(), multisOf(), pathEnergy() (+7 more)

### Community 16 - "admin.ts"
Cohesion: 0.12
Nodes (16): adminRoutes, bestiaryRoutes, coreRoutes, entityRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster() (+8 more)

### Community 17 - "src_lib_route_z"
Cohesion: 0.18
Nodes (12): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, Building, buildingRoutes (+4 more)

### Community 18 - "route.ts"
Cohesion: 0.26
Nodes (11): @hono/zod-openapi, tx(), def(), P(), router(), Edit, EDITABLE, GRANT (+3 more)

### Community 19 - "pool"
Cohesion: 0.29
Nodes (6): pool, bumpContent(), Place, Recipe, recipeRoutes, TABLE

### Community 20 - "admin/faithPact.ts"
Cohesion: 0.25
Nodes (9): cfgAll(), FaithCfg, PactCfg, pactCfg(), GateBonus, COLS, faithPactRoutes, Rules (+1 more)

### Community 21 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 22 - "world.test.ts"
Cohesion: 0.22
Nodes (7): BURN_HOURS, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 23 - "core.ts"
Cohesion: 0.24
Nodes (7): audit(), RESCATALOG, M, Rule, stat(), statCostRoutes, UPGRADABLE

### Community 24 - "admin/deposits.ts"
Cohesion: 0.29
Nodes (6): depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 25 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `spells.ts`, `db.ts`, `combat.ts`, `gates.ts`, `characters.ts`, `routes/auth.ts`, `game/deposits.ts`, `routes/buildings.ts`, `items.ts`, `market.ts`, `admin.ts`, `src_lib_route_z`, `route.ts`, `pool`, `admin/faithPact.ts`, `core.ts`, `admin/deposits.ts`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061748195669607056 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `spells.ts`, `fail`, `combat.ts`, `gates.ts`, `characters.ts`, `routes/auth.ts`, `game/deposits.ts`, `world2.ts`, `routes/buildings.ts`, `package.json`, `rules.test.ts`, `pool`, `world.test.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058519793459552494 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `spells.ts`, `combat.ts`, `gates.ts`, `game/deposits.ts`, `world2.ts`, `routes/buildings.ts`, `terrain.ts`, `rules.test.ts`, `pool`, `world.test.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `fail` be split into smaller, more focused modules?**
  _Cohesion score 0.050921861281826165 - nodes in this community are weakly interconnected._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07115384615384615 - nodes in this community are weakly interconnected._