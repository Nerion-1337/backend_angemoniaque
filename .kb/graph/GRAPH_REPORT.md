# Graph Report - back  (2026-12-03)

## Corpus Check
- 172 files · ~123,085 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 876 nodes · 2716 edges · 31 communities (30 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32a12408`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.ts
- combat.ts
- spells.ts
- characters.ts
- routes/buildings.ts
- gates.ts
- with
- package.json
- admin/buildings.ts
- forum.ts
- route.ts
- admin.ts
- races.ts
- terrain.ts
- security.ts
- fail
- world2.ts
- bugReports.ts
- ws.ts
- world2.test.ts
- monsterDetails.ts
- pool
- google.ts
- compilerOptions
- world.test.ts
- routes/auth.ts
- clock.ts
- respawn.ts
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

## Communities (31 total, 1 thin omitted)

### Community 0 - "app.ts"
Cohesion: 0.06
Nodes (18): hono, ioredis, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring() (+10 more)

### Community 1 - "combat.ts"
Cohesion: 0.06
Nodes (63): structureBonus(), ignite(), targetAt(), actorAir(), activeMount(), actor(), blockedMsg(), isWater() (+55 more)

### Community 2 - "spells.ts"
Cohesion: 0.06
Nodes (60): bagRoom(), ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), loadTarget() (+52 more)

### Community 3 - "characters.ts"
Cohesion: 0.05
Nodes (57): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), applySpec(), DEAD_MAP, deathLoss(), die() (+49 more)

### Community 4 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (53): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestState() (+45 more)

### Community 5 - "gates.ts"
Cohesion: 0.06
Nodes (53): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfg (+45 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 8 - "admin/buildings.ts"
Cohesion: 0.11
Nodes (25): Activation, RespawnLimit, Building, buildingRoutes, colsOf(), extras(), jsonable(), RARITIES (+17 more)

### Community 9 - "forum.ts"
Cohesion: 0.14
Nodes (20): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+12 more)

### Community 10 - "route.ts"
Cohesion: 0.18
Nodes (14): @hono/zod-openapi, tx(), def(), P(), router(), Place, Edit, EDITABLE (+6 more)

### Community 11 - "admin.ts"
Cohesion: 0.11
Nodes (19): audit(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, depositRoutes, faithPactRoutes, raceRoutes (+11 more)

### Community 12 - "races.ts"
Cohesion: 0.11
Nodes (19): checkActivation(), KINDS, checkReq(), Requirements, checkKit(), resourceExists(), check(), KIND_FR (+11 more)

### Community 13 - "terrain.ts"
Cohesion: 0.13
Nodes (15): CODES, FEATURES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3 (+7 more)

### Community 14 - "security.ts"
Cohesion: 0.16
Nodes (19): b64(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches(), mem (+11 more)

### Community 15 - "fail"
Cohesion: 0.15
Nodes (14): fail(), ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank() (+6 more)

### Community 16 - "world2.ts"
Cohesion: 0.15
Nodes (16): CELLS, COST, FRONTIER_X, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2() (+8 more)

### Community 17 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 18 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 19 - "world2.test.ts"
Cohesion: 0.21
Nodes (11): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+3 more)

### Community 20 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 21 - "pool"
Cohesion: 0.25
Nodes (8): pool, bumpContent(), kindOf(), TABLE, Cap, Cost, entityRoutes, Mod

### Community 22 - "google.ts"
Cohesion: 0.25
Nodes (10): signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg() (+2 more)

### Community 23 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 24 - "world.test.ts"
Cohesion: 0.22
Nodes (7): BURN_HOURS, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 25 - "routes/auth.ts"
Cohesion: 0.22
Nodes (7): botCheck(), on(), peek(), rateOn(), authRoutes, Log, Reg

### Community 26 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 27 - "respawn.ts"
Cohesion: 0.43
Nodes (6): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), reincarnateDue()

### Community 28 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 29 - "noiseAt"
Cohesion: 0.33
Nodes (6): h0(), humanCell(), inMap(), noiseAt(), procNoise(), vAt()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `app.ts`, `combat.ts`, `spells.ts`, `characters.ts`, `routes/buildings.ts`, `gates.ts`, `admin/buildings.ts`, `forum.ts`, `route.ts`, `admin.ts`, `races.ts`, `bugReports.ts`, `monsterDetails.ts`, `pool`, `google.ts`, `routes/auth.ts`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06491398896462187 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `app.ts` to `combat.ts`, `spells.ts`, `characters.ts`, `routes/buildings.ts`, `gates.ts`, `package.json`, `forum.ts`, `security.ts`, `world2.test.ts`, `pool`, `world.test.ts`, `clock.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.060694579681921455 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `app.ts` to `combat.ts`, `spells.ts`, `routes/buildings.ts`, `route.ts`, `terrain.ts`, `world2.ts`, `world2.test.ts`, `world.test.ts`, `noiseAt`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06293706293706294 - nodes in this community are weakly interconnected._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053946053946053944 - nodes in this community are weakly interconnected._