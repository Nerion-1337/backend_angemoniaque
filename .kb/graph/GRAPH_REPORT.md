# Graph Report - back  (2026-11-28)

## Corpus Check
- 159 files · ~112,492 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 837 nodes · 2574 edges · 28 communities (25 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25874d4a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- combat.ts
- fail
- routes/auth.ts
- gates.ts
- combatlib.ts
- db.ts
- with
- spells.ts
- terrain.ts
- game/deposits.ts
- package.json
- world2.ts
- forum.ts
- items.ts
- admin.ts
- rankUp.ts
- admin/deposits.ts
- admin/buildings.ts
- pool
- monsterDetails.ts
- compilerOptions
- races.ts
- levels.ts
- admin/entity.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 108 edges
2. `vitest` - 69 edges
3. `terrain()` - 43 edges
4. `router()` - 36 edges
5. `pool` - 35 edges
6. `def()` - 34 edges
7. `P()` - 29 edges
8. `log()` - 27 edges
9. `tx()` - 20 edges
10. `hourlyTick()` - 20 edges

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

## Communities (28 total, 3 thin omitted)

### Community 0 - "combat.ts"
Cohesion: 0.05
Nodes (71): BLOCKING, BURN_HOURS, ignite(), actorAir(), activeMount(), blockedMsg(), isWater(), mountPassives() (+63 more)

### Community 1 - "fail"
Cohesion: 0.08
Nodes (52): @hono/zod-openapi, bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+44 more)

### Community 2 - "routes/auth.ts"
Cohesion: 0.05
Nodes (51): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+43 more)

### Community 3 - "gates.ts"
Cohesion: 0.06
Nodes (57): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+49 more)

### Community 4 - "combatlib.ts"
Cohesion: 0.08
Nodes (34): applyDamage(), monsterDeath(), scheduleRespawn(), divineCap(), DEAD_MAP, deathLoss(), die(), grantDivine() (+26 more)

### Community 5 - "db.ts"
Cohesion: 0.09
Nodes (11): hono, vitest, actions, buildings, craft, divine, inventory, market (+3 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "spells.ts"
Cohesion: 0.10
Nodes (36): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), loadTarget(), Target, targetAt() (+28 more)

### Community 8 - "terrain.ts"
Cohesion: 0.09
Nodes (23): CODES, FEATURES, H, ROWS, W, RESOURCES, BY_CODE, CELLS (+15 more)

### Community 9 - "game/deposits.ts"
Cohesion: 0.13
Nodes (30): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll(), depositAt() (+22 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 11 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 12 - "forum.ts"
Cohesion: 0.12
Nodes (21): ANON, Cat, isStaff(), postDenied(), readDenied(), Viewer, Body, CAT_COLS (+13 more)

### Community 13 - "items.ts"
Cohesion: 0.12
Nodes (20): RespawnLimit, colsOf(), extras(), jsonable(), RARITIES, safeInsert(), safeUpdate(), URL_KIND (+12 more)

### Community 14 - "admin.ts"
Cohesion: 0.12
Nodes (19): audit(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, Edit, EDITABLE, GRANT (+11 more)

### Community 15 - "rankUp.ts"
Cohesion: 0.17
Nodes (15): applySpec(), bagOf(), checkReq(), Cond, CondT, hasReq(), missingFor(), Mode (+7 more)

### Community 16 - "admin/deposits.ts"
Cohesion: 0.16
Nodes (13): Activation, checkActivation(), KINDS, checkKit(), resourceExists(), check(), depositRoutes, KIND_FR (+5 more)

### Community 17 - "admin/buildings.ts"
Cohesion: 0.21
Nodes (13): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+5 more)

### Community 18 - "pool"
Cohesion: 0.27
Nodes (7): pool, bumpContent(), cfgNum(), invalidateTiles(), Tile, tileRoutes, mapUpgradePrice()

### Community 19 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 20 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 21 - "races.ts"
Cohesion: 0.20
Nodes (7): checkSpawn(), COMBAT_XP, CombatDefaults, Race, raceRoutes, RankDiff, SPAWN_COLS

### Community 22 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 23 - "admin/entity.ts"
Cohesion: 0.25
Nodes (8): kindOf(), requireRow(), TABLE, Cap, Cost, entityRoutes, Mod, refId()

### Community 25 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `combat.ts`, `routes/auth.ts`, `gates.ts`, `combatlib.ts`, `db.ts`, `spells.ts`, `game/deposits.ts`, `forum.ts`, `items.ts`, `admin.ts`, `rankUp.ts`, `admin/deposits.ts`, `admin/buildings.ts`, `pool`, `monsterDetails.ts`, `races.ts`, `admin/entity.ts`, `HttpError`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05056179775280899 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `combat.ts`, `fail`, `routes/auth.ts`, `gates.ts`, `combatlib.ts`, `spells.ts`, `terrain.ts`, `game/deposits.ts`, `package.json`, `world2.ts`, `forum.ts`, `pool`, `levels.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `fail` be split into smaller, more focused modules?**
  _Cohesion score 0.08058608058608059 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `combat.ts`, `fail`, `combatlib.ts`, `spells.ts`, `game/deposits.ts`, `world2.ts`, `levels.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `routes/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05443371378402107 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0642243328810493 - nodes in this community are weakly interconnected._