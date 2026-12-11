# Graph Report - back  (2026-12-11)

## Corpus Check
- 229 files · ~283,598 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1254 nodes · 3994 edges · 46 communities (44 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `426f271e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sim.py
- structZone.ts
- combat.ts
- monsterAi.ts
- movement.ts
- db.ts
- pool
- route.ts
- with
- log
- package.json
- terrain.ts
- spells.ts
- world2.ts
- forum.ts
- combatlib.ts
- security.ts
- fail
- routes/auth.ts
- entityLevels.ts
- races.ts
- routes/buildings.ts
- guilds.ts
- admin/faithPact.ts
- characters.ts
- tick.ts
- game/faithPact.ts
- admin/buildings.ts
- bugReports.ts
- game/deposits.ts
- pacts.ts
- gates.ts
- rankUp.ts
- routes/shop.ts
- admin/shop.ts
- activation.ts
- ranking.ts
- summonXp.ts
- compilerOptions
- game/levels.ts
- airToggle.test.ts
- routes/monsters.ts
- structRepair.ts
- AGENTS.md — ia_agent / back
- factory.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 105 edges
3. `terrain()` - 55 edges
4. `log()` - 47 edges
5. `pool` - 40 edges
6. `router()` - 40 edges
7. `def()` - 38 edges
8. `P()` - 33 edges
9. `tx()` - 26 edges
10. `loadTarget()` - 25 edges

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

## Communities (46 total, 2 thin omitted)

### Community 0 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 1 - "structZone.ts"
Cohesion: 0.06
Nodes (59): loadTarget(), Target, targetAt(), zoneAt(), act(), BoostSpell, castMonsterSpell(), MonsterSpells (+51 more)

### Community 2 - "combat.ts"
Cohesion: 0.06
Nodes (57): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+49 more)

### Community 3 - "monsterAi.ts"
Cohesion: 0.07
Nodes (54): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BOOST_HP (+46 more)

### Community 4 - "movement.ts"
Cohesion: 0.07
Nodes (48): BURN_HOURS, ignite(), CellStock, cellStock(), cellStockPublic(), takeCell(), actorAir(), canToggleAir() (+40 more)

### Community 5 - "db.ts"
Cohesion: 0.08
Nodes (13): hono, ioredis, vitest, HttpError, actions, buildings, craft, divine (+5 more)

### Community 6 - "pool"
Cohesion: 0.07
Nodes (35): pool, monsterDeath(), scheduleRespawn(), bumpContent(), cfgNum(), divineCap(), DEAD_MAP, deathLoss() (+27 more)

### Community 7 - "route.ts"
Cohesion: 0.08
Nodes (38): @hono/zod-openapi, UPGRADABLE, SHIFTS, shiftTimeFor(), audit(), def(), P(), router() (+30 more)

### Community 8 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 9 - "log"
Cohesion: 0.09
Nodes (32): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+24 more)

### Community 10 - "package.json"
Cohesion: 0.06
Nodes (37): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, devDependencies (+29 more)

### Community 11 - "terrain.ts"
Cohesion: 0.08
Nodes (26): structureBonus(), CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID (+18 more)

### Community 12 - "spells.ts"
Cohesion: 0.11
Nodes (30): bagRoom(), checkCap(), harvestQty(), takeFromDeposit(), checkPeace(), peaceMsg(), cellTaken(), isAirLoco() (+22 more)

### Community 13 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 14 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 15 - "combatlib.ts"
Cohesion: 0.11
Nodes (5): applyDamage(), raceDmg(), structAttackedXp(), StatRule, gainXp()

### Community 16 - "security.ts"
Cohesion: 0.14
Nodes (23): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+15 more)

### Community 17 - "fail"
Cohesion: 0.15
Nodes (21): fail(), colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate() (+13 more)

### Community 18 - "routes/auth.ts"
Cohesion: 0.13
Nodes (15): env, WEAK, peek(), signToken(), authRoutes, bootstrapRole(), DUMMY, Log (+7 more)

### Community 19 - "entityLevels.ts"
Cohesion: 0.17
Nodes (18): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+10 more)

### Community 20 - "races.ts"
Cohesion: 0.14
Nodes (16): checkActivation(), checkReq(), Requirements, checkKit(), Kit, KitT, resourceExists(), checkSpawn() (+8 more)

### Community 21 - "routes/buildings.ts"
Cohesion: 0.19
Nodes (16): checkBuildable(), actor(), ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed() (+8 more)

### Community 22 - "guilds.ts"
Cohesion: 0.12
Nodes (14): ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank() (+6 more)

### Community 23 - "admin/faithPact.ts"
Cohesion: 0.16
Nodes (15): zod@^3, zod, cfgAll(), PactCfg, pactCfg(), assertRarity(), DEFAULT_RARITIES, Rarities (+7 more)

### Community 24 - "characters.ts"
Cohesion: 0.17
Nodes (15): Activation, accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), MODES, spawn() (+7 more)

### Community 25 - "tick.ts"
Cohesion: 0.26
Nodes (15): regenDeposits(), expireBuffs(), doors(), realmsOff(), realmSql(), realmStatus(), syncGates(), expireSummons() (+7 more)

### Community 26 - "game/faithPact.ts"
Cohesion: 0.17
Nodes (15): applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg(), FaithCfgT (+7 more)

### Community 27 - "admin/buildings.ts"
Cohesion: 0.17
Nodes (14): RespawnLimit, buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate() (+6 more)

### Community 28 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 29 - "game/deposits.ts"
Cohesion: 0.19
Nodes (12): cellRoll(), depositPublic(), KINDS, pickShare(), shareTotals(), check(), depositRoutes, KIND_FR (+4 more)

### Community 30 - "pacts.ts"
Cohesion: 0.17
Nodes (13): defaultMaxPacts(), fmtWait(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf() (+5 more)

### Community 31 - "gates.ts"
Cohesion: 0.16
Nodes (13): checkPactRealm(), facing(), FACTIONS, FOREVER, GateBonus, gateBonus(), pactRealm(), Realm (+5 more)

### Community 32 - "rankUp.ts"
Cohesion: 0.22
Nodes (13): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, nextRank() (+5 more)

### Community 33 - "routes/shop.ts"
Cohesion: 0.26
Nodes (12): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+4 more)

### Community 34 - "admin/shop.ts"
Cohesion: 0.27
Nodes (10): createCheckout(), signWebhook(), stripeCfg(), stripeReady(), testMode(), verifyWebhook(), checkCos(), Cos (+2 more)

### Community 35 - "activation.ts"
Cohesion: 0.41
Nodes (10): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest(), harvestMissing() (+2 more)

### Community 36 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 37 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 38 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 39 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 41 - "routes/monsters.ts"
Cohesion: 0.52
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

### Community 42 - "structRepair.ts"
Cohesion: 0.48
Nodes (5): partialRepair(), repairCost(), repairable(), repairOpts(), repairState()

### Community 43 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 44 - "factory.ts"
Cohesion: 0.60
Nodes (5): depositAt(), factoryTick(), harvestOnce(), stockTotal(), zoneResources()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `structZone.ts`, `combat.ts`, `movement.ts`, `db.ts`, `pool`, `route.ts`, `log`, `spells.ts`, `forum.ts`, `routes/auth.ts`, `entityLevels.ts`, `races.ts`, `routes/buildings.ts`, `guilds.ts`, `admin/faithPact.ts`, `characters.ts`, `game/faithPact.ts`, `admin/buildings.ts`, `bugReports.ts`, `game/deposits.ts`, `pacts.ts`, `gates.ts`, `rankUp.ts`, `routes/shop.ts`, `admin/shop.ts`, `activation.ts`, `ranking.ts`, `summonXp.ts`, `routes/monsters.ts`, `factory.ts`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `structZone.ts`, `combat.ts`, `monsterAi.ts`, `movement.ts`, `pool`, `package.json`, `terrain.ts`, `world2.ts`, `forum.ts`, `combatlib.ts`, `security.ts`, `tick.ts`, `game/deposits.ts`, `gates.ts`, `admin/shop.ts`, `ranking.ts`, `game/levels.ts`, `airToggle.test.ts`, `routes/monsters.ts`, `structRepair.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `structZone.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061052631578947365 - nodes in this community are weakly interconnected._
- **Why does `log()` connect `log` to `rankUp.ts`, `structZone.ts`, `combat.ts`, `activation.ts`, `monsterAi.ts`, `db.ts`, `pool`, `routes/monsters.ts`, `factory.ts`, `spells.ts`, `combatlib.ts`, `entityLevels.ts`, `routes/buildings.ts`, `guilds.ts`, `characters.ts`, `tick.ts`, `game/faithPact.ts`, `pacts.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059676044330775786 - nodes in this community are weakly interconnected._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06597222222222222 - nodes in this community are weakly interconnected._