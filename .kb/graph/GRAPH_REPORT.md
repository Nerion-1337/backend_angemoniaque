# Graph Report - back  (2026-12-02)

## Corpus Check
- 170 files · ~121,918 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 872 nodes · 2706 edges · 31 communities (30 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `016ccf41`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- tick.ts
- spells.ts
- routes/auth.ts
- gates.ts
- routes/buildings.ts
- with
- world2.ts
- package.json
- admin/buildings.ts
- terrain.ts
- characters.ts
- races.ts
- route.ts
- movement.ts
- market.ts
- admin.ts
- fail
- pool
- forumAccess.test.ts
- startKit.ts
- xp.ts
- combat.ts
- tileTypes.ts
- compilerOptions
- forum.ts
- levels.ts
- admin/entity.ts
- items.ts
- AGENTS.md — ia_agent / back

## God Nodes (most connected - your core abstractions)
1. `fail()` - 116 edges
2. `vitest` - 77 edges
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
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts

## Import Cycles
- None detected.

## Communities (31 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (24): hono, ioredis, vitest, terrain(), HttpError, admin(), auth(), bearer() (+16 more)

### Community 1 - "tick.ts"
Cohesion: 0.06
Nodes (59): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), divineCap(), regenDeposits(), applySpec(), DEAD_MAP (+51 more)

### Community 2 - "spells.ts"
Cohesion: 0.07
Nodes (51): bagRoom(), ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), loadTarget() (+43 more)

### Community 3 - "routes/auth.ts"
Cohesion: 0.06
Nodes (49): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+41 more)

### Community 4 - "gates.ts"
Cohesion: 0.07
Nodes (48): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfg (+40 more)

### Community 5 - "routes/buildings.ts"
Cohesion: 0.09
Nodes (40): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll(), depositAt() (+32 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 8 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 9 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (24): Activation, Building, buildingRoutes, colsOf(), extras(), jsonable(), RARITIES, safeInsert() (+16 more)

### Community 10 - "terrain.ts"
Cohesion: 0.11
Nodes (20): CODES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3, BY_CODE (+12 more)

### Community 11 - "characters.ts"
Cohesion: 0.14
Nodes (20): pathCost(), canUseDivineEnergy(), computeCharacterDamage(), computeHitChance(), effectiveRank(), multisOf(), pathEnergy(), routeEnergy() (+12 more)

### Community 12 - "races.ts"
Cohesion: 0.11
Nodes (20): checkActivation(), checkReq(), checkKit(), resourceExists(), check(), depositRoutes, KIND_FR, named() (+12 more)

### Community 13 - "route.ts"
Cohesion: 0.20
Nodes (13): @hono/zod-openapi, tx(), def(), P(), router(), Place, Edit, EDITABLE (+5 more)

### Community 14 - "movement.ts"
Cohesion: 0.19
Nodes (18): BLOCKING, ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives() (+10 more)

### Community 15 - "market.ts"
Cohesion: 0.15
Nodes (15): bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks(), stackOf() (+7 more)

### Community 16 - "admin.ts"
Cohesion: 0.15
Nodes (14): audit(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, monsterDetailRoutes, spellRoutes, M (+6 more)

### Community 17 - "fail"
Cohesion: 0.15
Nodes (14): fail(), ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank() (+6 more)

### Community 18 - "pool"
Cohesion: 0.16
Nodes (11): pool, bumpContent(), COLS, dup(), faithPactRoutes, Rules, Tier, Recipe (+3 more)

### Community 19 - "forumAccess.test.ts"
Cohesion: 0.18
Nodes (14): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, catRow() (+6 more)

### Community 20 - "startKit.ts"
Cohesion: 0.14
Nodes (12): BURN_HOURS, FEATURES, GROUPS, RES_BY_ID, RESOURCES, grantKit(), Kit, KitT (+4 more)

### Community 21 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 22 - "combat.ts"
Cohesion: 0.37
Nodes (11): actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt(), powered(), targetElevation() (+3 more)

### Community 23 - "tileTypes.ts"
Cohesion: 0.26
Nodes (11): KIND_COST, KIND_LABEL, invalidateTiles(), key(), setTilesForTest(), TILE_KINDS, tileCost(), tileHpDelta() (+3 more)

### Community 24 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 25 - "forum.ts"
Cohesion: 0.22
Nodes (7): Body, CAT_COLS, CatBody, needLogin(), Title, tosVersion(), viewerOf()

### Community 26 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 27 - "admin/entity.ts"
Cohesion: 0.25
Nodes (8): kindOf(), requireRow(), TABLE, Cap, Cost, entityRoutes, Mod, refId()

### Community 28 - "items.ts"
Cohesion: 0.25
Nodes (6): checkFamily(), checkReach(), CORE_FAMILIES, Family, Item, itemRoutes

### Community 29 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `tick.ts`, `spells.ts`, `routes/auth.ts`, `gates.ts`, `routes/buildings.ts`, `admin/buildings.ts`, `characters.ts`, `races.ts`, `route.ts`, `movement.ts`, `market.ts`, `admin.ts`, `pool`, `forumAccess.test.ts`, `startKit.ts`, `combat.ts`, `forum.ts`, `admin/entity.ts`, `items.ts`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055381400208986416 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `tick.ts`, `spells.ts`, `routes/auth.ts`, `gates.ts`, `routes/buildings.ts`, `world2.ts`, `package.json`, `characters.ts`, `movement.ts`, `pool`, `forumAccess.test.ts`, `startKit.ts`, `xp.ts`, `combat.ts`, `tileTypes.ts`, `levels.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `tick.ts`, `spells.ts`, `routes/buildings.ts`, `world2.ts`, `terrain.ts`, `characters.ts`, `route.ts`, `movement.ts`, `startKit.ts`, `tileTypes.ts`, `levels.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.068997668997669 - nodes in this community are weakly interconnected._
- **Should `routes/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.057692307692307696 - nodes in this community are weakly interconnected._