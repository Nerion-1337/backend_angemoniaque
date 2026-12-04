# Graph Report - back  (2026-12-04)

## Corpus Check
- 181 files · ~132,205 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 924 nodes · 2904 edges · 32 communities (31 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a7d6d24b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- routes/buildings.ts
- db.ts
- gates.ts
- characters.ts
- actions.ts
- with
- combatlib.ts
- admin/monsters.ts
- package.json
- world2.ts
- terrain.ts
- fail
- forum.ts
- route.ts
- security.ts
- admin/buildings.ts
- admin.ts
- rules.test.ts
- map.ts
- bugReports.ts
- guilds.ts
- movement.ts
- routes/auth.ts
- structActivation.ts
- compilerOptions
- ws.ts
- admin/deposits.ts
- clock.ts
- google.ts
- AGENTS.md — ia_agent / back
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 125 edges
2. `vitest` - 85 edges
3. `terrain()` - 46 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `log()` - 32 edges
8. `P()` - 31 edges
9. `tx()` - 22 edges
10. `hourlyTick()` - 22 edges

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

## Communities (32 total, 1 thin omitted)

### Community 0 - "routes/buildings.ts"
Cohesion: 0.05
Nodes (85): bagRoom(), ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), structureBonus() (+77 more)

### Community 1 - "db.ts"
Cohesion: 0.06
Nodes (18): hono, ioredis, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring() (+10 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (61): cfgAll(), cfgNum(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+53 more)

### Community 3 - "characters.ts"
Cohesion: 0.07
Nodes (51): activeMount(), actor(), mountPassives(), summonLoco(), bagOf(), Cond, CondT, hasReq() (+43 more)

### Community 4 - "actions.ts"
Cohesion: 0.09
Nodes (40): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestState() (+32 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "combatlib.ts"
Cohesion: 0.10
Nodes (26): applyDamage(), monsterDeath(), scheduleRespawn(), DEAD_MAP, deathLoss(), die(), grantDivine(), held() (+18 more)

### Community 7 - "admin/monsters.ts"
Cohesion: 0.08
Nodes (31): assertRarity(), DEFAULT_RARITIES, RarityKey, REQUIRED_RARITIES, RespawnLimit, colsOf(), extras(), jsonable() (+23 more)

### Community 8 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 9 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 10 - "terrain.ts"
Cohesion: 0.09
Nodes (24): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+16 more)

### Community 11 - "fail"
Cohesion: 0.11
Nodes (25): checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists(), startRank() (+17 more)

### Community 12 - "forum.ts"
Cohesion: 0.13
Nodes (22): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+14 more)

### Community 13 - "route.ts"
Cohesion: 0.14
Nodes (16): ownChar(), def(), P(), router(), coreRoutes, RESCATALOG, SCROLL, Edit (+8 more)

### Community 14 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 15 - "admin/buildings.ts"
Cohesion: 0.19
Nodes (12): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), reincarnateDue() (+4 more)

### Community 16 - "admin.ts"
Cohesion: 0.10
Nodes (19): bestiaryRoutes, buildingRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell (+11 more)

### Community 17 - "rules.test.ts"
Cohesion: 0.17
Nodes (15): pathCost(), RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), multisOf(), pathEnergy() (+7 more)

### Community 18 - "map.ts"
Cohesion: 0.22
Nodes (15): getPublicHealthState(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+7 more)

### Community 19 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 20 - "guilds.ts"
Cohesion: 0.13
Nodes (11): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), member(), need() (+3 more)

### Community 21 - "movement.ts"
Cohesion: 0.27
Nodes (11): BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), onLand(), spend(), spendDivine() (+3 more)

### Community 22 - "routes/auth.ts"
Cohesion: 0.19
Nodes (6): env, WEAK, peek(), authRoutes, Log, Reg

### Community 23 - "structActivation.ts"
Cohesion: 0.26
Nodes (11): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+3 more)

### Community 24 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 25 - "ws.ts"
Cohesion: 0.24
Nodes (8): app, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub, sockets, sub

### Community 26 - "admin/deposits.ts"
Cohesion: 0.22
Nodes (8): Activation, KINDS, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 27 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 28 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 29 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 30 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `routes/buildings.ts`, `db.ts`, `gates.ts`, `characters.ts`, `actions.ts`, `combatlib.ts`, `admin/monsters.ts`, `forum.ts`, `route.ts`, `admin/buildings.ts`, `admin.ts`, `map.ts`, `bugReports.ts`, `guilds.ts`, `movement.ts`, `routes/auth.ts`, `structActivation.ts`, `admin/deposits.ts`, `google.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050183150183150185 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `gates.ts`, `characters.ts`, `actions.ts`, `combatlib.ts`, `package.json`, `world2.ts`, `terrain.ts`, `forum.ts`, `security.ts`, `admin/buildings.ts`, `rules.test.ts`, `map.ts`, `movement.ts`, `clock.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06196213425129088 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `routes/buildings.ts`, `actions.ts`, `world2.ts`, `terrain.ts`, `route.ts`, `admin/buildings.ts`, `rules.test.ts`, `map.ts`, `movement.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06025039123630673 - nodes in this community are weakly interconnected._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._