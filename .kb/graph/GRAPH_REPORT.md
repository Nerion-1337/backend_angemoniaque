# Graph Report - back  (2026-12-09)

## Corpus Check
- 214 files · ~164,733 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1105 nodes · 3574 edges · 49 communities (45 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `988d673c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- log
- characters.ts
- combat.ts
- db.ts
- pacts.ts
- with
- terrain.ts
- fail
- monsterAi.ts
- package.json
- world2.ts
- forum.ts
- route.ts
- rules.ts
- pool
- security.ts
- spells.ts
- monsterDetails.ts
- items.ts
- combatlib.ts
- tick.ts
- structZone.ts
- guilds.ts
- game/divine.ts
- bugReports.ts
- admin/monsters.ts
- spellEffects.ts
- admin.ts
- routes/buildings.ts
- routes/auth.ts
- spawn.ts
- structActivation.ts
- structTypes.ts
- compilerOptions
- ws.ts
- raceEvolution.ts
- layers.ts
- clock.ts
- google.ts
- routes/divine.ts
- airToggle.test.ts
- AGENTS.md — ia_agent / back
- avatars.ts
- test/monsterDetails.test.ts
- game/entity.ts
- gatesRules.test.ts
- batchDec4.test.ts
- upkeep.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 145 edges
2. `vitest` - 102 edges
3. `terrain()` - 55 edges
4. `log()` - 43 edges
5. `pool` - 39 edges
6. `router()` - 39 edges
7. `def()` - 37 edges
8. `P()` - 32 edges
9. `tx()` - 26 edges
10. `cfgAll()` - 24 edges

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

## Communities (49 total, 4 thin omitted)

### Community 0 - "log"
Cohesion: 0.05
Nodes (62): activate(), describeActivation(), groupMissing(), hasActivation(), bagState(), chestCols(), ChestKind, chestState() (+54 more)

### Community 1 - "characters.ts"
Cohesion: 0.05
Nodes (60): bagRoom(), enforceCaps(), equipLockH(), monsterDamage(), bagOf(), Cond, CondT, hasReq() (+52 more)

### Community 2 - "combat.ts"
Cohesion: 0.07
Nodes (60): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+52 more)

### Community 3 - "db.ts"
Cohesion: 0.08
Nodes (11): hono, ioredis, vitest, HttpError, buildings, faiths, inventory, messages (+3 more)

### Community 4 - "pacts.ts"
Cohesion: 0.07
Nodes (44): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfgT (+36 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "terrain.ts"
Cohesion: 0.08
Nodes (26): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+18 more)

### Community 7 - "fail"
Cohesion: 0.10
Nodes (29): Activation, checkActivation(), GroupT, checkReq(), checkKit(), Kit, KitT, resourceExists() (+21 more)

### Community 8 - "monsterAi.ts"
Cohesion: 0.11
Nodes (27): raceDmg(), act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST (+19 more)

### Community 9 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 10 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 11 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 12 - "route.ts"
Cohesion: 0.17
Nodes (18): @hono/zod-openapi, tx(), def(), P(), router(), RESCATALOG, SCROLL, Edit (+10 more)

### Community 13 - "rules.ts"
Cohesion: 0.09
Nodes (11): pactAmount(), RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), pathEnergy(), routeEnergy() (+3 more)

### Community 14 - "pool"
Cohesion: 0.14
Nodes (16): pool, bumpContent(), FaithCfg, audit(), bestiaryRoutes, InstAi, Place, COLS (+8 more)

### Community 15 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 16 - "spells.ts"
Cohesion: 0.15
Nodes (19): Target, checkBuildable(), checkPeace(), facing(), FACTIONS, FOREVER, peaceMsg(), Realm (+11 more)

### Community 17 - "monsterDetails.ts"
Cohesion: 0.11
Nodes (16): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, checkSummon(), LINK_TBL (+8 more)

### Community 18 - "items.ts"
Cohesion: 0.13
Nodes (19): colsOf(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE, URL_KIND (+11 more)

### Community 19 - "combatlib.ts"
Cohesion: 0.20
Nodes (11): structureBonus(), applyDamage(), loadTarget(), structAttackedXp(), targetAt(), shieldsBuilding(), applyEffects(), timed() (+3 more)

### Community 20 - "tick.ts"
Cohesion: 0.20
Nodes (19): regenDeposits(), faithCfg(), checkPactRealm(), doors(), realmsOff(), realmSql(), realmStatus(), syncGates() (+11 more)

### Community 21 - "structZone.ts"
Cohesion: 0.24
Nodes (17): affectsTargets(), isHarmful(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS (+9 more)

### Community 22 - "guilds.ts"
Cohesion: 0.12
Nodes (14): ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank() (+6 more)

### Community 23 - "game/divine.ts"
Cohesion: 0.22
Nodes (13): monsterDeath(), cfgNum(), DEAD_MAP, deathLoss(), die(), grantDivine(), held(), refreshSurcharge() (+5 more)

### Community 24 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 25 - "admin/monsters.ts"
Cohesion: 0.17
Nodes (12): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, extras(), Loot (+4 more)

### Community 26 - "spellEffects.ts"
Cohesion: 0.20
Nodes (12): AllyCfg, Base, Effects, EffectsT, hasEffects(), isAlly(), isSelf(), keepTarget() (+4 more)

### Community 27 - "admin.ts"
Cohesion: 0.14
Nodes (13): adminRoutes, buildingRoutes, coreRoutes, entityRoutes, playerRoutes, raceRoutes, recipeRoutes, M (+5 more)

### Community 28 - "routes/buildings.ts"
Cohesion: 0.25
Nodes (10): partialRepair(), repairCost(), AFFECTS_LABEL, canInteract(), ownerOnly(), SCOPE_LABEL, SCOPES, repairable() (+2 more)

### Community 29 - "routes/auth.ts"
Cohesion: 0.19
Nodes (6): env, WEAK, peek(), authRoutes, Log, Reg

### Community 30 - "spawn.ts"
Cohesion: 0.31
Nodes (10): cellTaken(), isAirLoco(), CAPITAL, freeCell(), freeCellRect(), hourlySpawns(), respawnStructures(), spawn() (+2 more)

### Community 31 - "structActivation.ts"
Cohesion: 0.29
Nodes (10): ActElem, ActElemT, activateWith(), Activations, consumed(), describe(), maxTimes(), missing() (+2 more)

### Community 32 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 33 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 34 - "ws.ts"
Cohesion: 0.24
Nodes (8): app, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub, sockets, sub

### Community 35 - "raceEvolution.ts"
Cohesion: 0.36
Nodes (9): Group, applySpec(), expireBuffs(), accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace() (+1 more)

### Community 36 - "layers.ts"
Cohesion: 0.36
Nodes (5): BURN_HOURS, canToggleAir(), landable(), setAirborne(), BURN_DAMAGE

### Community 37 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 38 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 39 - "routes/divine.ts"
Cohesion: 0.36
Nodes (7): KIND, dist(), posOf(), divine, doorNear(), pubDoor(), atCapital()

### Community 41 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 42 - "avatars.ts"
Cohesion: 0.40
Nodes (4): COLOR, DATA_URL, PATHS, raceSvg()

### Community 44 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

### Community 45 - "gatesRules.test.ts"
Cohesion: 0.40
Nodes (5): pactRealm(), d(), later, soon, world()

### Community 46 - "batchDec4.test.ts"
Cohesion: 0.40
Nodes (3): shieldTick(), SHIFTS, shiftTimeFor()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `log`, `characters.ts`, `combat.ts`, `db.ts`, `pacts.ts`, `forum.ts`, `route.ts`, `pool`, `spells.ts`, `monsterDetails.ts`, `items.ts`, `tick.ts`, `structZone.ts`, `guilds.ts`, `game/divine.ts`, `bugReports.ts`, `admin/monsters.ts`, `admin.ts`, `routes/buildings.ts`, `routes/auth.ts`, `spawn.ts`, `structActivation.ts`, `structTypes.ts`, `raceEvolution.ts`, `google.ts`, `routes/divine.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Should `log` be split into smaller, more focused modules?**
  _Cohesion score 0.05450165612767239 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `log`, `characters.ts`, `combat.ts`, `pacts.ts`, `terrain.ts`, `monsterAi.ts`, `package.json`, `world2.ts`, `forum.ts`, `rules.ts`, `pool`, `security.ts`, `combatlib.ts`, `tick.ts`, `structZone.ts`, `game/divine.ts`, `spellEffects.ts`, `routes/buildings.ts`, `layers.ts`, `clock.ts`, `airToggle.test.ts`, `avatars.ts`, `test/monsterDetails.test.ts`, `game/entity.ts`, `gatesRules.test.ts`, `batchDec4.test.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05109218807848945 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `log`, `combat.ts`, `db.ts`, `monsterAi.ts`, `airToggle.test.ts`, `world2.ts`, `rules.ts`, `pool`, `batchDec4.test.ts`, `spells.ts`, `routes/buildings.ts`, `spawn.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06659056316590563 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07894736842105263 - nodes in this community are weakly interconnected._