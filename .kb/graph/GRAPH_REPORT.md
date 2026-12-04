# Graph Report - back  (2026-12-04)

## Corpus Check
- 183 files · ~135,894 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 944 nodes · 2968 edges · 36 communities (34 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3cd15762`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- characters.ts
- db.ts
- combatlib.ts
- gates.ts
- craft.ts
- with
- route.ts
- package.json
- admin/buildings.ts
- forum.ts
- terrain.ts
- spells.ts
- races.ts
- security.ts
- admin/faithPact.ts
- structZone.ts
- routes/buildings.ts
- fail
- spellEffects.ts
- monsterDetails.ts
- world2.ts
- bugReports.ts
- ws.ts
- world2.test.ts
- admin/monsters.ts
- spellTick.ts
- startKit.ts
- structTypes.ts
- compilerOptions
- routes/auth.ts
- clock.ts
- google.ts
- AGENTS.md — ia_agent / back
- game/entity.ts
- BURN_DAMAGE

## God Nodes (most connected - your core abstractions)
1. `fail()` - 127 edges
2. `vitest` - 86 edges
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

## Communities (36 total, 2 thin omitted)

### Community 0 - "characters.ts"
Cohesion: 0.05
Nodes (75): BLOCKING, ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives() (+67 more)

### Community 1 - "db.ts"
Cohesion: 0.06
Nodes (15): vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, hourlySpellEffects() (+7 more)

### Community 2 - "combatlib.ts"
Cohesion: 0.05
Nodes (63): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), applyDamage(), monsterDeath() (+55 more)

### Community 3 - "gates.ts"
Cohesion: 0.06
Nodes (53): regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs(), FAITH_DEFAULT (+45 more)

### Community 4 - "craft.ts"
Cohesion: 0.08
Nodes (37): bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks() (+29 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "route.ts"
Cohesion: 0.10
Nodes (29): audit(), def(), router(), adminRoutes, bestiaryRoutes, Place, coreRoutes, RESCATALOG (+21 more)

### Community 7 - "package.json"
Cohesion: 0.08
Nodes (33): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+25 more)

### Community 8 - "admin/buildings.ts"
Cohesion: 0.11
Nodes (24): Activation, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), kindOf() (+16 more)

### Community 9 - "forum.ts"
Cohesion: 0.13
Nodes (22): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+14 more)

### Community 10 - "terrain.ts"
Cohesion: 0.10
Nodes (21): CODES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3, BY_CODE (+13 more)

### Community 11 - "spells.ts"
Cohesion: 0.20
Nodes (20): checkPeace(), peaceMsg(), cellTaken(), isAirLoco(), CAPITAL, freeCell(), freeCellRect(), hourlySpawns() (+12 more)

### Community 12 - "races.ts"
Cohesion: 0.12
Nodes (18): checkActivation(), checkReq(), checkKit(), resourceExists(), check(), KIND_FR, named(), one() (+10 more)

### Community 13 - "security.ts"
Cohesion: 0.16
Nodes (19): b64(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches(), mem (+11 more)

### Community 14 - "admin/faithPact.ts"
Cohesion: 0.16
Nodes (14): pool, bumpContent(), cfgAll(), PactCfg, pactCfg(), GateBonus, Rarities, combatDefaults() (+6 more)

### Community 15 - "structZone.ts"
Cohesion: 0.19
Nodes (18): structureBonus(), loadTarget(), affectsTargets(), affected(), AFFECTS, AFFECTS_LABEL, Aud, audOf() (+10 more)

### Community 16 - "routes/buildings.ts"
Cohesion: 0.18
Nodes (16): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+8 more)

### Community 17 - "fail"
Cohesion: 0.14
Nodes (16): fail(), ownChar(), P(), ownSummon(), god(), ALL, checkPerms(), DEFAULT_RANKS (+8 more)

### Community 18 - "spellEffects.ts"
Cohesion: 0.16
Nodes (15): Target, AllyCfg, allyCfgs(), applyEffects(), Base, EffectsT, hasEffects(), isAlly() (+7 more)

### Community 19 - "monsterDetails.ts"
Cohesion: 0.14
Nodes (14): Cond, assertRarity(), DEFAULT_RARITIES, rarities(), RarityKey, REQUIRED_RARITIES, checkSummon(), LINK_TBL (+6 more)

### Community 20 - "world2.ts"
Cohesion: 0.16
Nodes (15): CELLS, COST, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2(), pick() (+7 more)

### Community 21 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 22 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 23 - "world2.test.ts"
Cohesion: 0.19
Nodes (12): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+4 more)

### Community 24 - "admin/monsters.ts"
Cohesion: 0.19
Nodes (11): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, Loot, Monster (+3 more)

### Community 25 - "spellTick.ts"
Cohesion: 0.24
Nodes (11): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), checkBuildable(), zoneAt(), Effects (+3 more)

### Community 26 - "startKit.ts"
Cohesion: 0.18
Nodes (10): FEATURES, GROUPS, RES_BY_ID, RESOURCES, grantKit(), Kit, KitT, startRank() (+2 more)

### Community 27 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 28 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 29 - "routes/auth.ts"
Cohesion: 0.22
Nodes (7): botCheck(), on(), peek(), rateOn(), authRoutes, Log, Reg

### Community 30 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 31 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 32 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 33 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `characters.ts`, `db.ts`, `combatlib.ts`, `gates.ts`, `craft.ts`, `route.ts`, `admin/buildings.ts`, `forum.ts`, `spells.ts`, `races.ts`, `admin/faithPact.ts`, `routes/buildings.ts`, `monsterDetails.ts`, `bugReports.ts`, `admin/monsters.ts`, `spellTick.ts`, `startKit.ts`, `structTypes.ts`, `routes/auth.ts`, `google.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051535087719298246 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `characters.ts`, `game/entity.ts`, `combatlib.ts`, `gates.ts`, `craft.ts`, `package.json`, `forum.ts`, `security.ts`, `admin/faithPact.ts`, `structZone.ts`, `routes/buildings.ts`, `spellEffects.ts`, `world2.test.ts`, `startKit.ts`, `clock.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06435498089920658 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `characters.ts`, `craft.ts`, `route.ts`, `terrain.ts`, `spells.ts`, `routes/buildings.ts`, `world2.ts`, `world2.test.ts`, `startKit.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05462962962962963 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06246799795186892 - nodes in this community are weakly interconnected._