# Graph Report - back  (2026-12-02)

## Corpus Check
- 165 files · ~117,215 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 854 nodes · 2657 edges · 32 communities (30 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `908aa1d2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- characters.ts
- db.ts
- gates.ts
- spells.ts
- actions.ts
- with
- combatlib.ts
- fail
- forum.ts
- terrain.ts
- security.ts
- items.ts
- package.json
- route.ts
- admin.ts
- routes/buildings.ts
- routes/auth.ts
- admin/buildings.ts
- world2.ts
- world2.test.ts
- pool
- startKit.ts
- ws.ts
- monsterDetails.ts
- compilerOptions
- admin/deposits.ts
- middleware/auth.ts
- AGENTS.md — ia_agent / back
- scripts
- game/entity.ts
- BURN_DAMAGE

## God Nodes (most connected - your core abstractions)
1. `fail()` - 111 edges
2. `vitest` - 73 edges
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

## Communities (32 total, 2 thin omitted)

### Community 0 - "characters.ts"
Cohesion: 0.05
Nodes (72): BLOCKING, ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives() (+64 more)

### Community 1 - "db.ts"
Cohesion: 0.07
Nodes (17): vitest, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), FLY_LEVEL, heightParts(), levelAt() (+9 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (61): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+53 more)

### Community 3 - "spells.ts"
Cohesion: 0.07
Nodes (54): bagRoom(), ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), loadTarget() (+46 more)

### Community 4 - "actions.ts"
Cohesion: 0.09
Nodes (40): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState() (+32 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "combatlib.ts"
Cohesion: 0.10
Nodes (30): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), applySpec(), DEAD_MAP, deathLoss(), die() (+22 more)

### Community 7 - "fail"
Cohesion: 0.09
Nodes (28): checkActivation(), checkReq(), checkKit(), resourceExists(), fail(), ownChar(), check(), checkSpawn() (+20 more)

### Community 8 - "forum.ts"
Cohesion: 0.13
Nodes (22): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+14 more)

### Community 9 - "terrain.ts"
Cohesion: 0.10
Nodes (21): CODES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3, BY_CODE (+13 more)

### Community 10 - "security.ts"
Cohesion: 0.14
Nodes (23): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+15 more)

### Community 11 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), extras(), jsonable(), RARITIES, requireRow(), safeInsert(), safeUpdate(), URL_KIND (+13 more)

### Community 12 - "package.json"
Cohesion: 0.11
Nodes (24): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3, devDependencies (+16 more)

### Community 13 - "route.ts"
Cohesion: 0.18
Nodes (16): @hono/zod-openapi, tx(), def(), P(), router(), Place, Edit, EDITABLE (+8 more)

### Community 14 - "admin.ts"
Cohesion: 0.12
Nodes (18): audit(), adminRoutes, bestiaryRoutes, buildingRoutes, coreRoutes, RESCATALOG, faithPactRoutes, monsterDetailRoutes (+10 more)

### Community 15 - "routes/buildings.ts"
Cohesion: 0.17
Nodes (17): checkBuildable(), ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe() (+9 more)

### Community 16 - "routes/auth.ts"
Cohesion: 0.15
Nodes (14): hono@^4, hono, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg (+6 more)

### Community 17 - "admin/buildings.ts"
Cohesion: 0.18
Nodes (14): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, INHERIT, instanceBody() (+6 more)

### Community 18 - "world2.ts"
Cohesion: 0.16
Nodes (15): CELLS, COST, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2(), pick() (+7 more)

### Community 19 - "world2.test.ts"
Cohesion: 0.19
Nodes (12): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+4 more)

### Community 20 - "pool"
Cohesion: 0.23
Nodes (8): pool, bumpContent(), kindOf(), TABLE, Cap, Cost, entityRoutes, Mod

### Community 21 - "startKit.ts"
Cohesion: 0.18
Nodes (10): FEATURES, GROUPS, RES_BY_ID, RESOURCES, grantKit(), Kit, KitT, startRank() (+2 more)

### Community 22 - "ws.ts"
Cohesion: 0.24
Nodes (8): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, joinMap(), leave(), sockets, sub

### Community 23 - "monsterDetails.ts"
Cohesion: 0.18
Nodes (9): checkSummon(), LINK_TBL, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL, GROUP (+1 more)

### Community 24 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 25 - "admin/deposits.ts"
Cohesion: 0.29
Nodes (6): depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 26 - "middleware/auth.ts"
Cohesion: 0.43
Nodes (5): admin(), auth(), bearer(), dbRole(), mod()

### Community 27 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 28 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 29 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `characters.ts`, `db.ts`, `gates.ts`, `spells.ts`, `actions.ts`, `combatlib.ts`, `forum.ts`, `items.ts`, `route.ts`, `admin.ts`, `routes/buildings.ts`, `routes/auth.ts`, `admin/buildings.ts`, `pool`, `startKit.ts`, `monsterDetails.ts`, `admin/deposits.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.054647599591419814 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `characters.ts`, `gates.ts`, `spells.ts`, `actions.ts`, `combatlib.ts`, `forum.ts`, `security.ts`, `package.json`, `routes/buildings.ts`, `routes/auth.ts`, `world2.test.ts`, `pool`, `startKit.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0687719298245614 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `characters.ts`, `spells.ts`, `actions.ts`, `terrain.ts`, `route.ts`, `routes/buildings.ts`, `world2.ts`, `world2.test.ts`, `startKit.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05821917808219178 - nodes in this community are weakly interconnected._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07067603160667252 - nodes in this community are weakly interconnected._