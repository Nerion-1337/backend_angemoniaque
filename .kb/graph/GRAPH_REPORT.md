# Graph Report - back  (2026-11-29)

## Corpus Check
- 163 files · ~115,469 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 846 nodes · 2605 edges · 24 communities (23 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4435c08a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- spells.ts
- db.ts
- terrain.ts
- combat.ts
- tick.ts
- routes/auth.ts
- characters.ts
- actions.ts
- with
- forum.ts
- package.json
- routes/buildings.ts
- route.ts
- pool
- items.ts
- fail
- guilds.ts
- admin.ts
- xp.ts
- compilerOptions
- admin/deposits.ts
- AGENTS.md — ia_agent / back
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 108 edges
2. `vitest` - 72 edges
3. `terrain()` - 44 edges
4. `router()` - 36 edges
5. `pool` - 35 edges
6. `def()` - 34 edges
7. `P()` - 29 edges
8. `log()` - 27 edges
9. `hourlyTick()` - 21 edges
10. `tx()` - 20 edges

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

## Communities (24 total, 1 thin omitted)

### Community 0 - "spells.ts"
Cohesion: 0.05
Nodes (78): bagRoom(), ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), applyDamage() (+70 more)

### Community 1 - "db.ts"
Cohesion: 0.08
Nodes (13): hono, vitest, terrain(), HttpError, admin(), auth(), bearer(), dbRole() (+5 more)

### Community 2 - "terrain.ts"
Cohesion: 0.05
Nodes (53): FEATURES2, H2, ROWS2, W2, BURN_HOURS, CODES, FEATURES, H (+45 more)

### Community 3 - "combat.ts"
Cohesion: 0.07
Nodes (49): BLOCKING, ignite(), actorAir(), FLY_LEVEL, heightParts(), levelAt(), memo, ring() (+41 more)

### Community 4 - "tick.ts"
Cohesion: 0.07
Nodes (49): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+41 more)

### Community 5 - "routes/auth.ts"
Cohesion: 0.07
Nodes (40): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+32 more)

### Community 6 - "characters.ts"
Cohesion: 0.07
Nodes (43): applySpec(), pathCost(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode (+35 more)

### Community 7 - "actions.ts"
Cohesion: 0.09
Nodes (36): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestState() (+28 more)

### Community 8 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 9 - "forum.ts"
Cohesion: 0.09
Nodes (29): ANON, Cat, isStaff(), postDenied(), readDenied(), Viewer, signToken(), bootstrapRole() (+21 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (32): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+24 more)

### Community 11 - "routes/buildings.ts"
Cohesion: 0.11
Nodes (23): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+15 more)

### Community 12 - "route.ts"
Cohesion: 0.16
Nodes (18): audit(), def(), P(), router(), Place, RESCATALOG, Edit, EDITABLE (+10 more)

### Community 13 - "pool"
Cohesion: 0.15
Nodes (16): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+8 more)

### Community 14 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), jsonable(), kindOf(), RARITIES, requireRow(), safeInsert(), safeUpdate(), TABLE (+13 more)

### Community 15 - "fail"
Cohesion: 0.13
Nodes (18): checkActivation(), checkReq(), checkKit(), resourceExists(), fail(), check(), checkSpawn(), COMBAT_XP (+10 more)

### Community 16 - "guilds.ts"
Cohesion: 0.12
Nodes (13): ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank() (+5 more)

### Community 17 - "admin.ts"
Cohesion: 0.13
Nodes (14): adminRoutes, bestiaryRoutes, coreRoutes, faithPactRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster() (+6 more)

### Community 18 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 19 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 20 - "admin/deposits.ts"
Cohesion: 0.22
Nodes (8): Activation, KINDS, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 21 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 22 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `spells.ts`, `db.ts`, `combat.ts`, `tick.ts`, `routes/auth.ts`, `characters.ts`, `actions.ts`, `forum.ts`, `routes/buildings.ts`, `route.ts`, `pool`, `items.ts`, `guilds.ts`, `admin.ts`, `admin/deposits.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05177993527508091 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `spells.ts`, `terrain.ts`, `combat.ts`, `tick.ts`, `routes/auth.ts`, `characters.ts`, `actions.ts`, `forum.ts`, `package.json`, `routes/buildings.ts`, `pool`, `xp.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0763000852514919 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `spells.ts`, `terrain.ts`, `combat.ts`, `characters.ts`, `actions.ts`, `routes/buildings.ts`, `route.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `terrain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0506558118498417 - nodes in this community are weakly interconnected._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07475678443420379 - nodes in this community are weakly interconnected._