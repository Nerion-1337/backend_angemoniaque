# Graph Report - back  (2026-11-28)

## Corpus Check
- 159 files · ~113,470 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 839 nodes · 2580 edges · 29 communities (28 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3f20f70b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- spells.ts
- combat.ts
- db.ts
- gates.ts
- market.ts
- with
- combatlib.ts
- fail
- forum.ts
- world2.ts
- items.ts
- terrain.ts
- security.ts
- package.json
- admin.ts
- route.ts
- ws.ts
- pool
- tileTypes.ts
- admin/buildings.ts
- compilerOptions
- world.test.ts
- admin/deposits.ts
- clock.ts
- routes/auth.ts
- AGENTS.md — ia_agent / back
- scripts
- game/entity.ts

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
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (29 total, 1 thin omitted)

### Community 0 - "spells.ts"
Cohesion: 0.05
Nodes (72): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), loadTarget(), Target (+64 more)

### Community 1 - "combat.ts"
Cohesion: 0.05
Nodes (70): BLOCKING, ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives() (+62 more)

### Community 2 - "db.ts"
Cohesion: 0.07
Nodes (22): hono, vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK (+14 more)

### Community 3 - "gates.ts"
Cohesion: 0.06
Nodes (60): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+52 more)

### Community 4 - "market.ts"
Cohesion: 0.10
Nodes (37): @hono/zod-openapi, activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagRoom() (+29 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "combatlib.ts"
Cohesion: 0.10
Nodes (29): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), applySpec(), DEAD_MAP, deathLoss(), die() (+21 more)

### Community 7 - "fail"
Cohesion: 0.07
Nodes (30): checkActivation(), checkReq(), Requirements, checkKit(), resourceExists(), fail(), ownChar(), check() (+22 more)

### Community 8 - "forum.ts"
Cohesion: 0.09
Nodes (29): ANON, Cat, isStaff(), postDenied(), readDenied(), Viewer, signToken(), bootstrapRole() (+21 more)

### Community 9 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 10 - "items.ts"
Cohesion: 0.12
Nodes (23): colsOf(), extras(), jsonable(), kindOf(), RARITIES, requireRow(), safeInsert(), safeUpdate() (+15 more)

### Community 11 - "terrain.ts"
Cohesion: 0.11
Nodes (19): CODES, FEATURES, H, ROWS, W, BY_CODE, CELLS, DEAD (+11 more)

### Community 12 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 13 - "package.json"
Cohesion: 0.11
Nodes (23): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, zod@^3, devDependencies (+15 more)

### Community 14 - "admin.ts"
Cohesion: 0.10
Nodes (19): coreRoutes, entityRoutes, itemRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS (+11 more)

### Community 15 - "route.ts"
Cohesion: 0.20
Nodes (12): tx(), def(), P(), router(), bestiaryRoutes, Place, RESCATALOG, Edit (+4 more)

### Community 16 - "ws.ts"
Cohesion: 0.16
Nodes (11): pg@^8, pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, joinMap(), leave() (+3 more)

### Community 17 - "pool"
Cohesion: 0.25
Nodes (8): pool, bumpContent(), audit(), Recipe, recipeRoutes, scrollOf(), TABLE, Tile

### Community 18 - "tileTypes.ts"
Cohesion: 0.28
Nodes (12): KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS, tileCost() (+4 more)

### Community 19 - "admin/buildings.ts"
Cohesion: 0.24
Nodes (10): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, reincarnateDue(), checkActivations() (+2 more)

### Community 20 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 21 - "world.test.ts"
Cohesion: 0.22
Nodes (7): BURN_HOURS, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 22 - "admin/deposits.ts"
Cohesion: 0.25
Nodes (7): Activation, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 23 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 24 - "routes/auth.ts"
Cohesion: 0.29
Nodes (4): peek(), authRoutes, Log, Reg

### Community 25 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 26 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 27 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `spells.ts`, `combat.ts`, `db.ts`, `gates.ts`, `market.ts`, `combatlib.ts`, `forum.ts`, `items.ts`, `admin.ts`, `route.ts`, `pool`, `admin/buildings.ts`, `admin/deposits.ts`, `routes/auth.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.054392236976506636 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `spells.ts`, `combat.ts`, `gates.ts`, `market.ts`, `combatlib.ts`, `forum.ts`, `world2.ts`, `security.ts`, `package.json`, `pool`, `tileTypes.ts`, `world.test.ts`, `clock.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05362517099863201 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `spells.ts`, `combat.ts`, `market.ts`, `world2.ts`, `terrain.ts`, `route.ts`, `tileTypes.ts`, `world.test.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06561859193438141 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.057902973395931145 - nodes in this community are weakly interconnected._