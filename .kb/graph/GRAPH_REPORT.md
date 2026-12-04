# Graph Report - back  (2026-12-04)

## Corpus Check
- 194 files · ~144,330 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 988 nodes · 3128 edges · 37 communities (34 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d0aa1e5e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- log
- spells.ts
- characters.ts
- db.ts
- with
- terrain.ts
- rules.test.ts
- routes/buildings.ts
- movement.ts
- package.json
- src_lib_route_z
- world2.ts
- admin/faithPact.ts
- route.ts
- monsterDetails.ts
- items.ts
- fail
- forum.ts
- admin/buildings.ts
- security.ts
- tick.ts
- gates.ts
- bugReports.ts
- ws.ts
- pacts.ts
- spellSummon.ts
- google.ts
- compilerOptions
- routes/auth.ts
- admin/deposits.ts
- clock.ts
- levels.ts
- raceEvolution.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 133 edges
2. `vitest` - 91 edges
3. `terrain()` - 49 edges
4. `log()` - 38 edges
5. `router()` - 37 edges
6. `pool` - 36 edges
7. `def()` - 35 edges
8. `P()` - 31 edges
9. `tx()` - 22 edges
10. `hourlyTick()` - 22 edges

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

## Communities (37 total, 3 thin omitted)

### Community 0 - "log"
Cohesion: 0.05
Nodes (68): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagRoom(), bagState() (+60 more)

### Community 1 - "spells.ts"
Cohesion: 0.06
Nodes (57): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), applyDamage(), loadTarget() (+49 more)

### Community 2 - "characters.ts"
Cohesion: 0.06
Nodes (59): enforceCaps(), activeMount(), actor(), summonLoco(), bagOf(), Cond, CondT, hasReq() (+51 more)

### Community 3 - "db.ts"
Cohesion: 0.09
Nodes (4): vitest, divine, messages, monsters

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "terrain.ts"
Cohesion: 0.08
Nodes (25): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+17 more)

### Community 6 - "rules.test.ts"
Cohesion: 0.09
Nodes (29): monsterDeath(), cfgNum(), DEAD_MAP, deathLoss(), die(), grantDivine(), held(), KIND (+21 more)

### Community 7 - "routes/buildings.ts"
Cohesion: 0.09
Nodes (31): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+23 more)

### Community 8 - "movement.ts"
Cohesion: 0.12
Nodes (28): BLOCKING, BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), mountPassives(), onLand() (+20 more)

### Community 9 - "package.json"
Cohesion: 0.08
Nodes (33): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+25 more)

### Community 10 - "src_lib_route_z"
Cohesion: 0.10
Nodes (25): audit(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE (+17 more)

### Community 11 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 12 - "admin/faithPact.ts"
Cohesion: 0.12
Nodes (25): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg() (+17 more)

### Community 13 - "route.ts"
Cohesion: 0.14
Nodes (19): ownChar(), posOf(), tx(), def(), P(), router(), broadcast(), doorNear() (+11 more)

### Community 14 - "monsterDetails.ts"
Cohesion: 0.09
Nodes (19): COLOR, DATA_URL, PATHS, raceSvg(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+11 more)

### Community 15 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+13 more)

### Community 16 - "fail"
Cohesion: 0.13
Nodes (19): checkActivation(), assertCap(), checkEntityCost(), monsterOnMap(), checkReq(), checkKit(), resourceExists(), fail() (+11 more)

### Community 17 - "forum.ts"
Cohesion: 0.15
Nodes (20): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+12 more)

### Community 18 - "admin/buildings.ts"
Cohesion: 0.16
Nodes (14): pool, bumpContent(), divineCap(), attachDivine(), RespawnLimit, Place, Building, buildingRoutes (+6 more)

### Community 19 - "security.ts"
Cohesion: 0.16
Nodes (19): b64(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches(), mem (+11 more)

### Community 20 - "tick.ts"
Cohesion: 0.19
Nodes (18): regenDeposits(), expireBuffs(), realmsOff(), realmSql(), syncGates(), revertTempRanks(), divineHeld(), inCirculation() (+10 more)

### Community 21 - "gates.ts"
Cohesion: 0.17
Nodes (14): checkBuildable(), checkPactRealm(), doors(), facing(), FACTIONS, FOREVER, pactRealm(), Realm (+6 more)

### Community 22 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 23 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 24 - "pacts.ts"
Cohesion: 0.19
Nodes (12): defaultMaxPacts(), fmtWait(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts (+4 more)

### Community 25 - "spellSummon.ts"
Cohesion: 0.33
Nodes (11): cellTaken(), isAirLoco(), CAPITAL, freeCell(), freeCellRect(), hourlySpawns(), spawn(), castSummon() (+3 more)

### Community 26 - "google.ts"
Cohesion: 0.21
Nodes (10): signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg() (+2 more)

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 28 - "routes/auth.ts"
Cohesion: 0.22
Nodes (7): botCheck(), on(), peek(), rateOn(), authRoutes, Log, Reg

### Community 29 - "admin/deposits.ts"
Cohesion: 0.25
Nodes (7): Activation, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 30 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 31 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 32 - "raceEvolution.ts"
Cohesion: 0.46
Nodes (7): applySpec(), accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), spawnZone()

### Community 34 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `log`, `spells.ts`, `characters.ts`, `db.ts`, `rules.test.ts`, `routes/buildings.ts`, `movement.ts`, `src_lib_route_z`, `admin/faithPact.ts`, `route.ts`, `monsterDetails.ts`, `items.ts`, `forum.ts`, `admin/buildings.ts`, `gates.ts`, `bugReports.ts`, `pacts.ts`, `spellSummon.ts`, `google.ts`, `routes/auth.ts`, `admin/deposits.ts`, `raceEvolution.ts`, `HttpError`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `log` be split into smaller, more focused modules?**
  _Cohesion score 0.05056179775280899 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `log`, `heightVision.test.ts`, `characters.ts`, `spells.ts`, `terrain.ts`, `rules.test.ts`, `routes/buildings.ts`, `movement.ts`, `package.json`, `world2.ts`, `fail`, `admin/buildings.ts`, `security.ts`, `tick.ts`, `gates.ts`, `google.ts`, `clock.ts`, `levels.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06317954745812518 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `log`, `spells.ts`, `heightVision.test.ts`, `rules.test.ts`, `routes/buildings.ts`, `movement.ts`, `world2.ts`, `admin/buildings.ts`, `spellSummon.ts`, `levels.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05829420970266041 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08888888888888889 - nodes in this community are weakly interconnected._