# Graph Report - back  (2026-12-24)

## Corpus Check
- 248 files · ~296,678 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1346 nodes · 4305 edges · 58 communities (56 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d1b0db81`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- characters.ts
- sim.py
- routes/buildings.ts
- db.ts
- terrain.ts
- routes/shop.ts
- fail
- movement.ts
- route.ts
- spellEffects.ts
- monsterRl.ts
- admin/buildings.ts
- combatlib.ts
- package.json
- rules.ts
- world2.ts
- forum.ts
- game/divine.ts
- monsterAi.ts
- google.ts
- routes/auth.ts
- admin/faithPact.ts
- admin.ts
- ws.ts
- pool
- market.ts
- tick.ts
- entityLevels.ts
- security.ts
- raceEvolution.ts
- map.ts
- spawn.ts
- pacts.ts
- game/deposits.ts
- with
- spells.ts
- gates.ts
- game/faithPact.ts
- log
- src_lib_route_z
- tx
- postgres
- logins.ts
- compilerOptions
- publish
- mail.ts
- layers.ts
- game/levels.ts
- middleware/auth.ts
- deploy
- test
- routes/monsters.ts
- airToggle.test.ts
- jobs
- craft.ts
- AGENTS.md — ia_agent / back
- factory.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 162 edges
2. `vitest` - 118 edges
3. `terrain()` - 60 edges
4. `log()` - 49 edges
5. `pool` - 43 edges
6. `router()` - 41 edges
7. `def()` - 39 edges
8. `P()` - 35 edges
9. `tx()` - 27 edges
10. `loadTarget()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `IA apprise des monstres (renforcement)` --references--> `rules_decide()`  [INFERRED]
  ml/README.md → ml/sim.py
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts

## Import Cycles
- 2-file cycle: `src/game/monsterAi.ts -> src/game/monsterRl.ts -> src/game/monsterAi.ts`

## Communities (58 total, 2 thin omitted)

### Community 0 - "characters.ts"
Cohesion: 0.05
Nodes (67): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+59 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 2 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (51): checkBuildable(), shieldsBuilding(), shieldTick(), affectsTargets(), ActElem, ActElemT, activateWith(), Activations (+43 more)

### Community 3 - "db.ts"
Cohesion: 0.11
Nodes (3): ioredis, vitest, HttpError

### Community 4 - "terrain.ts"
Cohesion: 0.07
Nodes (29): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+21 more)

### Community 5 - "routes/shop.ts"
Cohesion: 0.08
Nodes (36): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), STORAGE (+28 more)

### Community 6 - "fail"
Cohesion: 0.09
Nodes (32): Activation, checkActivation(), GroupT, WORLD, checkReq(), checkKit(), Kit, KitT (+24 more)

### Community 7 - "movement.ts"
Cohesion: 0.12
Nodes (33): ignite(), actorAir(), freeMoves(), blockedMsg(), isWater(), mountPassives(), onLand(), pathCost() (+25 more)

### Community 8 - "route.ts"
Cohesion: 0.09
Nodes (25): @hono/zod-openapi, def(), P(), router(), checkSummon(), LINK_TBL, requireMonster(), SLOTS (+17 more)

### Community 9 - "spellEffects.ts"
Cohesion: 0.11
Nodes (30): zoneAt(), act(), BoostSpell, castMonsterSpell(), monsterSpells(), spellFamily(), statGain(), ZoneSpell (+22 more)

### Community 10 - "monsterRl.ts"
Cohesion: 0.11
Nodes (30): Action, HEALTH_ORDER, Intel, legitFoes(), POLICY, POLICY, A, BOOST_MAX (+22 more)

### Community 11 - "admin/buildings.ts"
Cohesion: 0.09
Nodes (28): assertRarity(), RarityKey, RespawnLimit, checkActivations(), Building, buildingRoutes, linkPortal(), colsOf() (+20 more)

### Community 12 - "combatlib.ts"
Cohesion: 0.11
Nodes (11): structureBonus(), applyDamage(), loadTarget(), raceDmg(), scheduleRespawn(), structAttackedXp(), targetAt(), hourlyBuildingSpells() (+3 more)

### Community 13 - "package.json"
Cohesion: 0.08
Nodes (32): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+24 more)

### Community 14 - "rules.ts"
Cohesion: 0.10
Nodes (18): RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), multisOf(), pathEnergy(), routeEnergy() (+10 more)

### Community 15 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 16 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 17 - "game/divine.ts"
Cohesion: 0.11
Nodes (24): monsterDeath(), DEAD_MAP, grantDivine(), held(), KIND, refreshSurcharge(), required(), RESERVE (+16 more)

### Community 18 - "monsterAi.ts"
Cohesion: 0.11
Nodes (25): Target, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen (+17 more)

### Community 19 - "google.ts"
Cohesion: 0.13
Nodes (11): pg, env, WEAK, signToken(), baseUrl(), callbackUrl(), googleAccount(), googleCfg() (+3 more)

### Community 20 - "routes/auth.ts"
Cohesion: 0.12
Nodes (19): botCheck(), hit(), matches(), on(), rateLimit(), rateOn(), authRoutes, DUMMY (+11 more)

### Community 21 - "admin/faithPact.ts"
Cohesion: 0.17
Nodes (16): cfgAll(), PactCfg, pactCfg(), STATS, GateBonus, gateBonus(), pairKey(), raceBlock() (+8 more)

### Community 22 - "admin.ts"
Cohesion: 0.11
Nodes (17): adminRoutes, bestiaryRoutes, coreRoutes, faithPactRoutes, levelRoutes, monsterDetailRoutes, spellRoutes, playerRoutes (+9 more)

### Community 23 - "ws.ts"
Cohesion: 0.15
Nodes (13): app, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap() (+5 more)

### Community 24 - "pool"
Cohesion: 0.20
Nodes (11): pool, bumpContent(), audit(), InstAi, Place, TABLE, Cap, Cost (+3 more)

### Community 25 - "market.ts"
Cohesion: 0.17
Nodes (13): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, ITEM_CAT(), resSlots(), resStacks() (+5 more)

### Community 26 - "tick.ts"
Cohesion: 0.24
Nodes (17): cfgNum(), regenDeposits(), expireBuffs(), doors(), realmsOff(), realmSql(), realmStatus(), syncGates() (+9 more)

### Community 27 - "entityLevels.ts"
Cohesion: 0.18
Nodes (17): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+9 more)

### Community 28 - "security.ts"
Cohesion: 0.18
Nodes (16): b64(), COMMON, issueChallenge(), leadingZeroBits(), mem, passwordBits(), passwordClasses(), passwordProblems() (+8 more)

### Community 29 - "raceEvolution.ts"
Cohesion: 0.25
Nodes (16): activate(), describeActivation(), Group, groupMissing(), hasActivation(), applySpec(), checkHarvest(), harvestMissing() (+8 more)

### Community 30 - "map.ts"
Cohesion: 0.18
Nodes (15): CellStock, cellStock(), cellStockPublic(), takeCell(), toEnemy(), getPublicHealthState(), shieldState(), trimLog() (+7 more)

### Community 31 - "spawn.ts"
Cohesion: 0.22
Nodes (15): divineCap(), cellTaken(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), CAPITAL, freeCell() (+7 more)

### Community 32 - "pacts.ts"
Cohesion: 0.17
Nodes (13): enforceCaps(), defaultMaxPacts(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf() (+5 more)

### Community 33 - "game/deposits.ts"
Cohesion: 0.21
Nodes (14): Cond, CondT, hasCond(), missingCond(), payCond(), cellRoll(), depositPublic(), harvestQty() (+6 more)

### Community 34 - "with"
Cohesion: 0.12
Nodes (16): with, command_timeout, context, fingerprint, host, key, node-version, password (+8 more)

### Community 35 - "spells.ts"
Cohesion: 0.26
Nodes (14): bagRoom(), checkPeace(), peaceMsg(), isAirLoco(), castSummon(), copyBuilding(), ride(), maxSummons() (+6 more)

### Community 36 - "gates.ts"
Cohesion: 0.16
Nodes (13): deathLoss(), checkPactRealm(), facing(), FACTIONS, FOREVER, pactRealm(), Realm, REALM_LABEL (+5 more)

### Community 37 - "game/faithPact.ts"
Cohesion: 0.19
Nodes (14): applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg(), FaithCfgT (+6 more)

### Community 38 - "log"
Cohesion: 0.22
Nodes (11): extraSlots(), die(), collectStock(), guildOf(), isGuildCapital(), mergeChest(), onCapitalDestroyed(), onLeaveGuild() (+3 more)

### Community 39 - "src_lib_route_z"
Cohesion: 0.18
Nodes (10): RESCATALOG, SCROLL, account(), Edit, EDITABLE, GRANT, Res, STATS (+2 more)

### Community 40 - "tx"
Cohesion: 0.19
Nodes (7): BACK, COLOR, DATA_URL, PATHS, raceSvg(), tx(), ranking

### Community 41 - "postgres"
Cohesion: 0.17
Nodes (12): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, env, image, options, ports, image (+4 more)

### Community 42 - "logins.ts"
Cohesion: 0.24
Nodes (9): maxmind@5.1.1, maxmind, db(), isPrivateIp(), locate(), parseUA(), plainIp(), recordLogin() (+1 more)

### Community 43 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 44 - "publish"
Cohesion: 0.20
Nodes (10): steps, publish, contents, packages, if, needs, permissions, runs-on (+2 more)

### Community 45 - "mail.ts"
Cohesion: 0.31
Nodes (7): nodemailer@6.9.16, nodemailer, Mail, outbox, sendMail(), smtpOptions(), transport()

### Community 46 - "layers.ts"
Cohesion: 0.36
Nodes (5): BURN_HOURS, canToggleAir(), landable(), setAirborne(), stepEffects()

### Community 47 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 48 - "middleware/auth.ts"
Cohesion: 0.33
Nodes (7): admin(), auth(), bearer(), dbRole(), mod(), revoked(), staffOf()

### Community 49 - "deploy"
Cohesion: 0.25
Nodes (8): cancel-in-progress, group, concurrency, environment, if, needs, runs-on, deploy

### Community 50 - "test"
Cohesion: 0.25
Nodes (8): DATABASE_URL, PGPASSWORD, REDIS_URL, test, run, env, runs-on, steps

### Community 51 - "routes/monsters.ts"
Cohesion: 0.43
Nodes (4): assertCap(), checkEntityCost(), monsterOnMap(), monsters

### Community 53 - "jobs"
Cohesion: 0.29
Nodes (6): jobs, name, on, pull_request, push, branches

### Community 54 - "craft.ts"
Cohesion: 0.29
Nodes (3): checkCap(), craft, RACE_FR

### Community 55 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 56 - "factory.ts"
Cohesion: 0.60
Nodes (5): depositAt(), factoryTick(), harvestOnce(), stockTotal(), zoneResources()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `characters.ts`, `routes/buildings.ts`, `db.ts`, `routes/shop.ts`, `movement.ts`, `route.ts`, `admin/buildings.ts`, `rules.ts`, `forum.ts`, `game/divine.ts`, `google.ts`, `routes/auth.ts`, `admin/faithPact.ts`, `admin.ts`, `pool`, `market.ts`, `entityLevels.ts`, `raceEvolution.ts`, `map.ts`, `spawn.ts`, `pacts.ts`, `game/deposits.ts`, `spells.ts`, `gates.ts`, `game/faithPact.ts`, `log`, `src_lib_route_z`, `tx`, `middleware/auth.ts`, `routes/monsters.ts`, `craft.ts`, `factory.ts`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05443037974683544 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `characters.ts`, `routes/buildings.ts`, `terrain.ts`, `routes/shop.ts`, `movement.ts`, `spellEffects.ts`, `monsterRl.ts`, `combatlib.ts`, `package.json`, `rules.ts`, `world2.ts`, `forum.ts`, `game/divine.ts`, `monsterAi.ts`, `google.ts`, `ws.ts`, `pool`, `tick.ts`, `security.ts`, `game/deposits.ts`, `gates.ts`, `tx`, `logins.ts`, `mail.ts`, `layers.ts`, `game/levels.ts`, `routes/monsters.ts`, `airToggle.test.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `game/deposits.ts`, `routes/buildings.ts`, `spells.ts`, `db.ts`, `movement.ts`, `combatlib.ts`, `layers.ts`, `game/levels.ts`, `world2.ts`, `rules.ts`, `monsterAi.ts`, `airToggle.test.ts`, `craft.ts`, `factory.ts`, `pool`, `map.ts`, `spawn.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11390635918937805 - nodes in this community are weakly interconnected._