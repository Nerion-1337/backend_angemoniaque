# Graph Report - back  (2026-12-03)

## Corpus Check
- 172 files · ~122,869 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 875 nodes · 2713 edges · 33 communities (32 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `74c8ab5d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- gates.ts
- app.ts
- characters.ts
- movement.ts
- with
- combatlib.ts
- routes/divine.ts
- spells.ts
- package.json
- game/deposits.ts
- races.ts
- forum.ts
- security.ts
- items.ts
- routes/auth.ts
- route.ts
- terrain.ts
- routes/buildings.ts
- pool
- fail
- world2.ts
- bugReports.ts
- ws.ts
- world2.test.ts
- admin/buildings.ts
- monsterDetails.ts
- compilerOptions
- world.test.ts
- P
- clock.ts
- AGENTS.md — ia_agent / back
- noiseAt

## God Nodes (most connected - your core abstractions)
1. `fail()` - 117 edges
2. `vitest` - 79 edges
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
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (33 total, 1 thin omitted)

### Community 0 - "gates.ts"
Cohesion: 0.06
Nodes (62): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+54 more)

### Community 1 - "app.ts"
Cohesion: 0.07
Nodes (13): ioredis, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK (+5 more)

### Community 2 - "characters.ts"
Cohesion: 0.07
Nodes (52): loadTarget(), targetAt(), activeMount(), pathCost(), summonLoco(), deleteCharacter(), actorElevation(), attackRange() (+44 more)

### Community 3 - "movement.ts"
Cohesion: 0.07
Nodes (43): bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks(), stackOf() (+35 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "combatlib.ts"
Cohesion: 0.09
Nodes (31): applyDamage(), monsterDeath(), scheduleRespawn(), Target, cfgNum(), applySpec(), DEAD_MAP, deathLoss() (+23 more)

### Community 6 - "routes/divine.ts"
Cohesion: 0.10
Nodes (30): bagRoom(), divineCap(), KIND, assertCap(), checkEntityCost(), monsterOnMap(), cellTaken(), isAirLoco() (+22 more)

### Community 7 - "spells.ts"
Cohesion: 0.13
Nodes (26): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), checkPeace(), peaceMsg(), zoneAt() (+18 more)

### Community 8 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3, devDependencies (+22 more)

### Community 9 - "game/deposits.ts"
Cohesion: 0.16
Nodes (25): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll() (+17 more)

### Community 10 - "races.ts"
Cohesion: 0.10
Nodes (24): checkActivation(), KINDS, shareTotals(), checkReq(), checkKit(), grantKit(), Kit, KitT (+16 more)

### Community 11 - "forum.ts"
Cohesion: 0.14
Nodes (20): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+12 more)

### Community 12 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 13 - "items.ts"
Cohesion: 0.12
Nodes (20): colsOf(), jsonable(), RARITIES, requireRow(), safeInsert(), safeUpdate(), URL_KIND, USABLE_KINDS (+12 more)

### Community 14 - "routes/auth.ts"
Cohesion: 0.13
Nodes (16): hono@^4, hono, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg (+8 more)

### Community 15 - "route.ts"
Cohesion: 0.13
Nodes (17): def(), router(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, depositRoutes, faithPactRoutes (+9 more)

### Community 16 - "terrain.ts"
Cohesion: 0.13
Nodes (15): CODES, FEATURES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3 (+7 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.19
Nodes (15): ActElem, ActElemT, activateWith(), Activations, consumed(), describe(), maxTimes(), missing() (+7 more)

### Community 18 - "pool"
Cohesion: 0.18
Nodes (12): pool, bumpContent(), audit(), kindOf(), TABLE, Cap, Cost, entityRoutes (+4 more)

### Community 19 - "fail"
Cohesion: 0.14
Nodes (15): fail(), ownChar(), scrollOf(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds (+7 more)

### Community 20 - "world2.ts"
Cohesion: 0.15
Nodes (16): CELLS, COST, FRONTIER_X, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2() (+8 more)

### Community 21 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 22 - "ws.ts"
Cohesion: 0.17
Nodes (11): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+3 more)

### Community 23 - "world2.test.ts"
Cohesion: 0.21
Nodes (11): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+3 more)

### Community 24 - "admin/buildings.ts"
Cohesion: 0.20
Nodes (12): RespawnLimit, checkActivations(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate() (+4 more)

### Community 25 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 26 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 27 - "world.test.ts"
Cohesion: 0.22
Nodes (7): BURN_HOURS, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 28 - "P"
Cohesion: 0.22
Nodes (8): P(), Edit, EDITABLE, GRANT, ownSummon(), playerRoutes, STATS, SUMMON_STATS

### Community 29 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 30 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 31 - "noiseAt"
Cohesion: 0.33
Nodes (6): h0(), humanCell(), inMap(), noiseAt(), procNoise(), vAt()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `gates.ts`, `app.ts`, `characters.ts`, `movement.ts`, `combatlib.ts`, `routes/divine.ts`, `spells.ts`, `game/deposits.ts`, `races.ts`, `forum.ts`, `items.ts`, `routes/auth.ts`, `route.ts`, `routes/buildings.ts`, `pool`, `bugReports.ts`, `ws.ts`, `admin/buildings.ts`, `monsterDetails.ts`, `P`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05693693693693694 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `app.ts` to `gates.ts`, `characters.ts`, `movement.ts`, `combatlib.ts`, `routes/divine.ts`, `spells.ts`, `package.json`, `game/deposits.ts`, `forum.ts`, `security.ts`, `routes/auth.ts`, `routes/buildings.ts`, `pool`, `world2.test.ts`, `world.test.ts`, `clock.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07343987823439878 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `app.ts` to `characters.ts`, `movement.ts`, `routes/divine.ts`, `spells.ts`, `game/deposits.ts`, `terrain.ts`, `routes/buildings.ts`, `world2.ts`, `world2.test.ts`, `world.test.ts`, `noiseAt`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0689484126984127 - nodes in this community are weakly interconnected._
- **Should `movement.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07393483709273183 - nodes in this community are weakly interconnected._