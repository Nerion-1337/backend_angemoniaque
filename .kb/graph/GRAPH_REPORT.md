# Graph Report - back  (2026-12-23)

## Corpus Check
- 241 files · ~289,604 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1309 nodes · 4173 edges · 52 communities (50 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `04d724d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- sim.py
- market.ts
- characters.ts
- routes/buildings.ts
- monsterRl.ts
- monsterAi.ts
- package.json
- pool
- pacts.ts
- route.ts
- world2.ts
- spells.ts
- admin/buildings.ts
- forum.ts
- terrain.ts
- structZone.ts
- gates.ts
- admin/faithPact.ts
- fail
- races.ts
- routes/auth.ts
- security.ts
- movement.ts
- routes/divine.ts
- log
- spawn.ts
- combat.ts
- xp.ts
- tileTypes.ts
- with
- ws.ts
- admin/monsters.ts
- spellEffects.ts
- src_lib_route_z
- rules.test.ts
- attackModes.ts
- postgres
- google.ts
- compilerOptions
- publish
- clock.ts
- game/levels.ts
- middleware/auth.ts
- deploy
- test
- jobs
- avatars.ts
- gatesRules.test.ts
- AGENTS.md — ia_agent / back
- test/monsterDetails.test.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 160 edges
2. `vitest` - 114 edges
3. `terrain()` - 55 edges
4. `log()` - 47 edges
5. `pool` - 42 edges
6. `router()` - 41 edges
7. `def()` - 39 edges
8. `P()` - 34 edges
9. `tx()` - 26 edges
10. `loadTarget()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `IA apprise des monstres (renforcement)` --references--> `rules_decide()`  [INFERRED]
  ml/README.md → ml/sim.py
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts

## Import Cycles
- 2-file cycle: `src/game/monsterAi.ts -> src/game/monsterRl.ts -> src/game/monsterAi.ts`

## Communities (52 total, 2 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (20): hono, ioredis, vitest, structAttackedXp(), StatRule, hourlyBuildingSpells(), hourlySpellEffects(), terrain() (+12 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 2 - "market.ts"
Cohesion: 0.06
Nodes (60): describeActivation(), hasActivation(), bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots() (+52 more)

### Community 3 - "characters.ts"
Cohesion: 0.06
Nodes (49): deleteCharacter(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+41 more)

### Community 4 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (47): addLevel(), baseOf(), colsOf(), copyLinked(), LEVEL_TABLES, levelable(), LevelKind, levelsOf() (+39 more)

### Community 5 - "monsterRl.ts"
Cohesion: 0.08
Nodes (40): Action, AiConfig, cheb(), decide(), Enemy, eu2(), HEALTH_ORDER, Intel (+32 more)

### Community 6 - "monsterAi.ts"
Cohesion: 0.08
Nodes (40): raceDmg(), Target, checkPeace(), peaceMsg(), zoneAt(), act(), AI_DEFAULTS, AiCfg (+32 more)

### Community 7 - "package.json"
Cohesion: 0.07
Nodes (34): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, nodemailer@6.9.16, pg@^8 (+26 more)

### Community 8 - "pool"
Cohesion: 0.12
Nodes (22): pool, bumpContent(), dropLevel(), audit(), bestiaryRoutes, InstAi, Place, coreRoutes (+14 more)

### Community 9 - "pacts.ts"
Cohesion: 0.10
Nodes (28): applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfg, FaithCfgT (+20 more)

### Community 10 - "route.ts"
Cohesion: 0.11
Nodes (17): @hono/zod-openapi, tx(), def(), P(), router(), checkCos(), Cos, Image (+9 more)

### Community 11 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 12 - "spells.ts"
Cohesion: 0.13
Nodes (25): bagRoom(), cellTaken(), isAirLoco(), actor(), mountPassives(), Effects, isSelf(), castSummon() (+17 more)

### Community 13 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (26): checkActivations(), placeFromType(), Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable() (+18 more)

### Community 14 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 15 - "terrain.ts"
Cohesion: 0.10
Nodes (23): CODES, FEATURES, H, ROWS, W, GROUPS, RESOURCES, BURN_DAMAGE (+15 more)

### Community 16 - "structZone.ts"
Cohesion: 0.15
Nodes (22): structureBonus(), applyDamage(), loadTarget(), shieldsBuilding(), shieldTick(), affectsTargets(), applyEffects(), acts() (+14 more)

### Community 17 - "gates.ts"
Cohesion: 0.15
Nodes (26): regenDeposits(), expireBuffs(), faithCfg(), checkPactRealm(), doors(), FACTIONS, FOREVER, gateBonus() (+18 more)

### Community 18 - "admin/faithPact.ts"
Cohesion: 0.10
Nodes (22): cfgAll(), GateBonus, assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES (+14 more)

### Community 19 - "fail"
Cohesion: 0.12
Nodes (18): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), god(), ALL, checkPerms() (+10 more)

### Community 20 - "races.ts"
Cohesion: 0.10
Nodes (21): checkActivation(), checkReq(), checkKit(), resourceExists(), check(), depositRoutes, KIND_FR, named() (+13 more)

### Community 21 - "routes/auth.ts"
Cohesion: 0.12
Nodes (19): Mail, outbox, sendMail(), transport(), hit(), rateOn(), authRoutes, DUMMY (+11 more)

### Community 22 - "security.ts"
Cohesion: 0.14
Nodes (21): b64(), botCheck(), clientIp(), COMMON, issueChallenge(), leadingZeroBits(), matches(), mem (+13 more)

### Community 23 - "movement.ts"
Cohesion: 0.20
Nodes (14): BURN_HOURS, ignite(), actorAir(), canToggleAir(), landable(), setAirborne(), stepEffects(), blockedMsg() (+6 more)

### Community 24 - "routes/divine.ts"
Cohesion: 0.20
Nodes (14): monsterDeath(), cfgNum(), applySpec(), DEAD_MAP, grantDivine(), held(), KIND, refreshSurcharge() (+6 more)

### Community 25 - "log"
Cohesion: 0.19
Nodes (13): enforceCaps(), equipLockH(), die(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH() (+5 more)

### Community 26 - "spawn.ts"
Cohesion: 0.23
Nodes (15): activate(), Activation, Group, groupMissing(), GroupT, accessGroups(), evolutions(), evolve() (+7 more)

### Community 27 - "combat.ts"
Cohesion: 0.27
Nodes (15): targetAt(), effAir(), activeMount(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach() (+7 more)

### Community 28 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 29 - "tileTypes.ts"
Cohesion: 0.24
Nodes (14): freeMoves(), KIND_COST, KIND_LABEL, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest() (+6 more)

### Community 30 - "with"
Cohesion: 0.12
Nodes (16): with, command_timeout, context, fingerprint, host, key, node-version, password (+8 more)

### Community 31 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 32 - "admin/monsters.ts"
Cohesion: 0.19
Nodes (11): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, Loot, Monster (+3 more)

### Community 33 - "spellEffects.ts"
Cohesion: 0.20
Nodes (11): AllyCfg, allyCfgs(), Base, hasEffects(), isAlly(), keepTarget(), MONSTER_CAPS, pickTargets() (+3 more)

### Community 34 - "src_lib_route_z"
Cohesion: 0.16
Nodes (11): RESCATALOG, SCROLL, account(), Edit, EDITABLE, GRANT, ownSummon(), Res (+3 more)

### Community 35 - "rules.test.ts"
Cohesion: 0.19
Nodes (12): pathCost(), RARE3, RES3_BY_ID, RESOURCES3, RES_BY_ID, canUseDivineEnergy(), computeHitChance(), pathEnergy() (+4 more)

### Community 36 - "attackModes.ts"
Cohesion: 0.24
Nodes (10): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+2 more)

### Community 37 - "postgres"
Cohesion: 0.17
Nodes (12): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, env, image, options, ports, image (+4 more)

### Community 38 - "google.ts"
Cohesion: 0.23
Nodes (7): signToken(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 39 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 40 - "publish"
Cohesion: 0.20
Nodes (10): steps, publish, contents, packages, if, needs, permissions, runs-on (+2 more)

### Community 41 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 42 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 43 - "middleware/auth.ts"
Cohesion: 0.33
Nodes (7): admin(), auth(), bearer(), dbRole(), mod(), revoked(), staffOf()

### Community 44 - "deploy"
Cohesion: 0.25
Nodes (8): cancel-in-progress, group, concurrency, environment, if, needs, runs-on, deploy

### Community 45 - "test"
Cohesion: 0.25
Nodes (8): DATABASE_URL, PGPASSWORD, REDIS_URL, test, run, env, runs-on, steps

### Community 46 - "jobs"
Cohesion: 0.29
Nodes (6): jobs, name, on, pull_request, push, branches

### Community 47 - "avatars.ts"
Cohesion: 0.33
Nodes (5): BACK, COLOR, DATA_URL, PATHS, raceSvg()

### Community 48 - "gatesRules.test.ts"
Cohesion: 0.33
Nodes (6): deathLoss(), facing(), d(), later, soon, world()

### Community 49 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `market.ts`, `characters.ts`, `routes/buildings.ts`, `monsterAi.ts`, `pool`, `pacts.ts`, `route.ts`, `spells.ts`, `admin/buildings.ts`, `forum.ts`, `structZone.ts`, `gates.ts`, `admin/faithPact.ts`, `races.ts`, `routes/auth.ts`, `movement.ts`, `routes/divine.ts`, `log`, `spawn.ts`, `combat.ts`, `admin/monsters.ts`, `src_lib_route_z`, `attackModes.ts`, `google.ts`, `middleware/auth.ts`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0592396109637489 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `market.ts`, `characters.ts`, `routes/buildings.ts`, `monsterRl.ts`, `monsterAi.ts`, `package.json`, `pool`, `world2.ts`, `forum.ts`, `terrain.ts`, `structZone.ts`, `gates.ts`, `fail`, `security.ts`, `movement.ts`, `routes/divine.ts`, `combat.ts`, `xp.ts`, `tileTypes.ts`, `spellEffects.ts`, `rules.test.ts`, `google.ts`, `clock.ts`, `game/levels.ts`, `avatars.ts`, `gatesRules.test.ts`, `test/monsterDetails.test.ts`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `@hono/zod-openapi` connect `route.ts` to `db.ts`, `market.ts`, `characters.ts`, `package.json`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05578947368421053 - nodes in this community are weakly interconnected._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061581920903954805 - nodes in this community are weakly interconnected._