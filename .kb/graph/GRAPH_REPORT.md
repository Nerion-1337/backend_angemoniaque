# Graph Report - back  (2026-12-03)

## Corpus Check
- 176 files · ~126,340 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 891 nodes · 2778 edges · 35 communities (29 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `61304ac5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- spells.ts
- characters.ts
- routes/buildings.ts
- gates.ts
- with
- db.ts
- terrain.ts
- router
- world2.ts
- package.json
- actions.ts
- movement.ts
- content.ts
- forum.ts
- route.ts
- items.ts
- fail
- security.ts
- bugReports.ts
- ws.ts
- guilds.ts
- admin/buildings.ts
- compilerOptions
- routes/auth.ts
- monsterDetails.ts
- clock.ts
- levels.ts
- google.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- game/entity.ts
- integration/security.test.ts
- combat-realtime.test.ts
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 120 edges
2. `vitest` - 82 edges
3. `terrain()` - 46 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `P()` - 31 edges
8. `log()` - 29 edges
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
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (35 total, 6 thin omitted)

### Community 0 - "spells.ts"
Cohesion: 0.06
Nodes (72): ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), structureBonus(), applyDamage() (+64 more)

### Community 1 - "characters.ts"
Cohesion: 0.06
Nodes (59): activeMount(), actor(), summonLoco(), deleteCharacter(), actorElevation(), attackRange(), dist3(), groundReach() (+51 more)

### Community 2 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (56): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), applySpec() (+48 more)

### Community 3 - "gates.ts"
Cohesion: 0.06
Nodes (52): applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs(), FAITH_DEFAULT, FaithCfg (+44 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "terrain.ts"
Cohesion: 0.09
Nodes (23): CODES, FEATURES, H, ROWS, W, RESOURCES, BY_CODE, CELLS (+15 more)

### Community 7 - "router"
Cohesion: 0.10
Nodes (28): pool, RARE3, RESOURCES3, audit(), router(), adminRoutes, bestiaryRoutes, Place (+20 more)

### Community 8 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 9 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 10 - "actions.ts"
Cohesion: 0.13
Nodes (23): bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks() (+15 more)

### Community 11 - "movement.ts"
Cohesion: 0.14
Nodes (25): BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), mountPassives(), onLand(), pathCost() (+17 more)

### Community 12 - "content.ts"
Cohesion: 0.13
Nodes (18): bumpContent(), cfgAll(), divineCap(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey (+10 more)

### Community 13 - "forum.ts"
Cohesion: 0.13
Nodes (22): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+14 more)

### Community 14 - "route.ts"
Cohesion: 0.14
Nodes (17): @hono/zod-openapi, ownChar(), tx(), def(), P(), depositRoutes, KIND_FR, Sector (+9 more)

### Community 15 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+13 more)

### Community 16 - "fail"
Cohesion: 0.13
Nodes (20): checkActivation(), checkReq(), checkKit(), resourceExists(), fail(), check(), syncDivine(), checkSpawn() (+12 more)

### Community 17 - "security.ts"
Cohesion: 0.16
Nodes (19): b64(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches(), mem (+11 more)

### Community 18 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 19 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 20 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 21 - "admin/buildings.ts"
Cohesion: 0.27
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), templateOf() (+2 more)

### Community 22 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 23 - "routes/auth.ts"
Cohesion: 0.22
Nodes (7): botCheck(), on(), peek(), rateOn(), authRoutes, Log, Reg

### Community 24 - "monsterDetails.ts"
Cohesion: 0.20
Nodes (8): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL

### Community 25 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 26 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 27 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 29 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 30 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `spells.ts`, `characters.ts`, `routes/buildings.ts`, `gates.ts`, `db.ts`, `router`, `actions.ts`, `movement.ts`, `content.ts`, `forum.ts`, `route.ts`, `items.ts`, `bugReports.ts`, `guilds.ts`, `admin/buildings.ts`, `routes/auth.ts`, `monsterDetails.ts`, `google.ts`, `game/entity.ts`, `HttpError`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055043859649122805 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `combat-realtime.test.ts`, `characters.ts`, `spells.ts`, `gates.ts`, `routes/buildings.ts`, `terrain.ts`, `world2.ts`, `package.json`, `actions.ts`, `movement.ts`, `content.ts`, `forum.ts`, `security.ts`, `clock.ts`, `levels.ts`, `heightVision.test.ts`, `game/entity.ts`, `integration/security.test.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.057297297297297295 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `spells.ts`, `combat-realtime.test.ts`, `routes/buildings.ts`, `characters.ts`, `router`, `world2.ts`, `actions.ts`, `movement.ts`, `route.ts`, `levels.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06433566433566433 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0597567424643046 - nodes in this community are weakly interconnected._