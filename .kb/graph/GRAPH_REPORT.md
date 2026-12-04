# Graph Report - back  (2026-12-04)

## Corpus Check
- 197 files · ~148,747 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1007 nodes · 3196 edges · 38 communities (35 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3e9efcc5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- rules.ts
- routes/divine.ts
- combat.ts
- market.ts
- db.ts
- with
- characters.ts
- terrain.ts
- world2.ts
- forum.ts
- admin/buildings.ts
- route.ts
- combatlib.ts
- gates.ts
- routes/buildings.ts
- admin/monsters.ts
- fail
- security.ts
- package.json
- routes/auth.ts
- admin.ts
- structZone.ts
- spellEffects.ts
- spells.ts
- terrain
- ws.ts
- pool
- races.ts
- monsterDetails.ts
- compilerOptions
- structTypes.ts
- clock.ts
- middleware/auth.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- scripts
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 134 edges
2. `vitest` - 93 edges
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
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts

## Import Cycles
- None detected.

## Communities (38 total, 3 thin omitted)

### Community 0 - "rules.ts"
Cohesion: 0.05
Nodes (59): enforceCaps(), cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT (+51 more)

### Community 1 - "routes/divine.ts"
Cohesion: 0.06
Nodes (53): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), monsterDeath(), scheduleRespawn() (+45 more)

### Community 2 - "combat.ts"
Cohesion: 0.07
Nodes (56): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+48 more)

### Community 3 - "market.ts"
Cohesion: 0.07
Nodes (49): @hono/zod-openapi, bagRoom(), bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots() (+41 more)

### Community 4 - "db.ts"
Cohesion: 0.10
Nodes (5): vitest, adminRoutes, messages, monsters, spells

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "characters.ts"
Cohesion: 0.07
Nodes (36): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+28 more)

### Community 7 - "terrain.ts"
Cohesion: 0.07
Nodes (26): BURN_HOURS, CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID (+18 more)

### Community 8 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 9 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 10 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (25): propagate(), Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), kindOf() (+17 more)

### Community 11 - "route.ts"
Cohesion: 0.13
Nodes (19): def(), P(), router(), RESCATALOG, SCROLL, Edit, EDITABLE, GRANT (+11 more)

### Community 12 - "combatlib.ts"
Cohesion: 0.14
Nodes (13): structureBonus(), applyDamage(), loadTarget(), targetAt(), computeCharacterDamage(), shieldsBuilding(), shieldTick(), POOLS (+5 more)

### Community 13 - "gates.ts"
Cohesion: 0.15
Nodes (25): regenDeposits(), expireBuffs(), checkPactRealm(), doors(), FACTIONS, FOREVER, gateBonus(), pactRealm() (+17 more)

### Community 14 - "routes/buildings.ts"
Cohesion: 0.14
Nodes (22): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+14 more)

### Community 15 - "admin/monsters.ts"
Cohesion: 0.10
Nodes (17): COLOR, DATA_URL, PATHS, raceSvg(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+9 more)

### Community 16 - "fail"
Cohesion: 0.12
Nodes (18): assertCap(), checkEntityCost(), monsterOnMap(), guildOf(), fail(), ownChar(), god(), ALL (+10 more)

### Community 17 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 18 - "package.json"
Cohesion: 0.11
Nodes (22): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3, devDependencies (+14 more)

### Community 19 - "routes/auth.ts"
Cohesion: 0.15
Nodes (14): hono@^4, hono, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg (+6 more)

### Community 20 - "admin.ts"
Cohesion: 0.11
Nodes (17): KINDS, shareTotals(), coreRoutes, check(), depositRoutes, KIND_FR, named(), one() (+9 more)

### Community 21 - "structZone.ts"
Cohesion: 0.24
Nodes (17): affectsTargets(), isHarmful(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS (+9 more)

### Community 22 - "spellEffects.ts"
Cohesion: 0.16
Nodes (15): Target, applyArmor(), AllyCfg, allyCfgs(), applyEffects(), Base, CAPS, EffectsT (+7 more)

### Community 23 - "spells.ts"
Cohesion: 0.23
Nodes (16): checkBuildable(), checkPeace(), peaceMsg(), zoneAt(), isAirLoco(), Effects, isSelf(), castSummon() (+8 more)

### Community 24 - "terrain"
Cohesion: 0.19
Nodes (9): ioredis, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, terrain() (+1 more)

### Community 25 - "ws.ts"
Cohesion: 0.17
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 26 - "pool"
Cohesion: 0.23
Nodes (9): pool, bumpContent(), audit(), bestiaryRoutes, Place, Recipe, recipeRoutes, scrollOf() (+1 more)

### Community 27 - "races.ts"
Cohesion: 0.15
Nodes (14): Activation, checkActivation(), checkReq(), checkKit(), resourceExists(), checkSpawn(), COMBAT_XP, CombatDefaults (+6 more)

### Community 28 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 29 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 30 - "structTypes.ts"
Cohesion: 0.29
Nodes (9): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), SPELLS_OF, templateOf() (+1 more)

### Community 31 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 32 - "middleware/auth.ts"
Cohesion: 0.36
Nodes (6): admin(), auth(), bearer(), dbRole(), mod(), staffOf()

### Community 34 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 35 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `rules.ts`, `routes/divine.ts`, `combat.ts`, `market.ts`, `db.ts`, `characters.ts`, `forum.ts`, `admin/buildings.ts`, `route.ts`, `gates.ts`, `routes/buildings.ts`, `admin/monsters.ts`, `routes/auth.ts`, `admin.ts`, `structZone.ts`, `spells.ts`, `pool`, `races.ts`, `monsterDetails.ts`, `structTypes.ts`, `middleware/auth.ts`, `HttpError`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Should `rules.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0502283105022831 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `rules.ts`, `routes/divine.ts`, `combat.ts`, `market.ts`, `characters.ts`, `terrain.ts`, `world2.ts`, `forum.ts`, `combatlib.ts`, `gates.ts`, `routes/buildings.ts`, `admin/monsters.ts`, `fail`, `security.ts`, `package.json`, `routes/auth.ts`, `structZone.ts`, `spellEffects.ts`, `terrain`, `pool`, `clock.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `routes/divine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061971830985915494 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain` to `rules.ts`, `routes/divine.ts`, `combat.ts`, `market.ts`, `heightVision.test.ts`, `terrain.ts`, `world2.ts`, `combatlib.ts`, `routes/buildings.ts`, `spells.ts`, `pool`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06625258799171843 - nodes in this community are weakly interconnected._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06734867860187553 - nodes in this community are weakly interconnected._