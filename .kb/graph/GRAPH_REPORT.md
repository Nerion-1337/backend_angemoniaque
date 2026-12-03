# Graph Report - back  (2026-12-03)

## Corpus Check
- 174 files · ~123,897 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 883 nodes · 2744 edges · 33 communities (30 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f54fc262`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tick.ts
- characters.ts
- gates.ts
- db.ts
- spells.ts
- with
- routes/buildings.ts
- terrain.ts
- pool
- movement.ts
- admin/buildings.ts
- package.json
- world2.ts
- forum.ts
- security.ts
- route.ts
- fail
- market.ts
- bugReports.ts
- guilds.ts
- admin/faithPact.ts
- routes/auth.ts
- monsterDetails.ts
- google.ts
- compilerOptions
- ws.ts
- clock.ts
- levels.ts
- admin/deposits.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 119 edges
2. `vitest` - 80 edges
3. `terrain()` - 44 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `P()` - 31 edges
8. `log()` - 29 edges
9. `tx()` - 22 edges
10. `cfgAll()` - 21 edges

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

## Communities (33 total, 3 thin omitted)

### Community 0 - "tick.ts"
Cohesion: 0.06
Nodes (59): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), divineCap(), regenDeposits(), applySpec(), DEAD_MAP (+51 more)

### Community 1 - "characters.ts"
Cohesion: 0.06
Nodes (61): activeMount(), actor(), mountPassives(), pathCost(), summonLoco(), actorElevation(), attackRange(), dist3() (+53 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (49): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfg (+41 more)

### Community 3 - "db.ts"
Cohesion: 0.08
Nodes (9): hono, ioredis, vitest, craft, inventory, mapRoutes, messages, monsters (+1 more)

### Community 4 - "spells.ts"
Cohesion: 0.09
Nodes (43): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), loadTarget(), Target (+35 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "routes/buildings.ts"
Cohesion: 0.09
Nodes (37): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll(), depositAt() (+29 more)

### Community 7 - "terrain.ts"
Cohesion: 0.09
Nodes (24): CODES, FEATURES, H, ROWS, W, RESOURCES, BY_CODE, CELLS (+16 more)

### Community 8 - "pool"
Cohesion: 0.11
Nodes (24): pool, bumpContent(), audit(), adminRoutes, bestiaryRoutes, Place, TABLE, coreRoutes (+16 more)

### Community 9 - "movement.ts"
Cohesion: 0.12
Nodes (27): BLOCKING, BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), onLand(), spend() (+19 more)

### Community 10 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (26): Activation, RarityKey, RespawnLimit, Building, buildingRoutes, colsOf(), extras(), jsonable() (+18 more)

### Community 11 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 12 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 13 - "forum.ts"
Cohesion: 0.14
Nodes (20): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+12 more)

### Community 14 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 15 - "route.ts"
Cohesion: 0.22
Nodes (13): @hono/zod-openapi, ownChar(), tx(), def(), P(), router(), Edit, EDITABLE (+5 more)

### Community 16 - "fail"
Cohesion: 0.14
Nodes (18): checkActivation(), assertCap(), checkEntityCost(), monsterOnMap(), checkReq(), checkKit(), resourceExists(), fail() (+10 more)

### Community 17 - "market.ts"
Cohesion: 0.16
Nodes (16): bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks() (+8 more)

### Community 18 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 19 - "guilds.ts"
Cohesion: 0.13
Nodes (11): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), member(), need() (+3 more)

### Community 20 - "admin/faithPact.ts"
Cohesion: 0.18
Nodes (10): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), REQUIRED_RARITIES, COLS, dup(), faithPactRoutes (+2 more)

### Community 21 - "routes/auth.ts"
Cohesion: 0.19
Nodes (6): env, WEAK, peek(), authRoutes, Log, Reg

### Community 22 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 23 - "google.ts"
Cohesion: 0.25
Nodes (10): signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg() (+2 more)

### Community 24 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 25 - "ws.ts"
Cohesion: 0.24
Nodes (8): app, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub, sockets, sub

### Community 26 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 27 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 28 - "admin/deposits.ts"
Cohesion: 0.29
Nodes (6): depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 30 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `tick.ts`, `characters.ts`, `gates.ts`, `db.ts`, `spells.ts`, `routes/buildings.ts`, `pool`, `movement.ts`, `admin/buildings.ts`, `forum.ts`, `route.ts`, `market.ts`, `bugReports.ts`, `guilds.ts`, `admin/faithPact.ts`, `routes/auth.ts`, `monsterDetails.ts`, `google.ts`, `admin/deposits.ts`, `HttpError`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06127206127206127 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `tick.ts`, `characters.ts`, `gates.ts`, `spells.ts`, `routes/buildings.ts`, `terrain.ts`, `pool`, `movement.ts`, `package.json`, `world2.ts`, `forum.ts`, `security.ts`, `fail`, `clock.ts`, `levels.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05719298245614035 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `tick.ts`, `characters.ts`, `db.ts`, `spells.ts`, `routes/buildings.ts`, `pool`, `movement.ts`, `world2.ts`, `route.ts`, `levels.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06390977443609022 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08417508417508418 - nodes in this community are weakly interconnected._