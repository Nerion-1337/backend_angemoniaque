# Graph Report - back  (2026-12-12)

## Corpus Check
- 234 files · ~285,339 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1262 nodes · 4074 edges · 54 communities (50 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3f92628e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sim.py
- db.ts
- monsterAi.ts
- combatlib.ts
- with
- src_lib_route_z
- pool
- terrain.ts
- map.ts
- activation.ts
- rankUp.ts
- spellEffects.ts
- security.ts
- world2.ts
- package.json
- forum.ts
- movement.ts
- routes/buildings.ts
- game/divine.ts
- routes/shop.ts
- game/deposits.ts
- tick.ts
- structZone.ts
- guilds.ts
- ws.ts
- gates.ts
- ranking.ts
- monsterDetails.ts
- log
- game/faithPact.ts
- tileTypes.ts
- admin/faithPact.ts
- pacts.ts
- bugReports.ts
- shields.ts
- characters.ts
- entityLevels.ts
- monsterSpells.ts
- rules.test.ts
- structTypes.ts
- spells.ts
- compilerOptions
- google.ts
- layers.ts
- routes/auth.ts
- clock.ts
- airToggle.test.ts
- AGENTS.md — ia_agent / back
- scripts
- factory.ts
- summonXp.ts
- integration/security.test.ts
- zoneAt

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 109 edges
3. `terrain()` - 55 edges
4. `log()` - 47 edges
5. `router()` - 40 edges
6. `def()` - 38 edges
7. `pool` - 38 edges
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
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts

## Import Cycles
- 2-file cycle: `src/game/monsterAi.ts -> src/game/monsterRl.ts -> src/game/monsterAi.ts`

## Communities (54 total, 4 thin omitted)

### Community 0 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 1 - "db.ts"
Cohesion: 0.12
Nodes (3): ioredis, vitest, HttpError

### Community 2 - "monsterAi.ts"
Cohesion: 0.06
Nodes (55): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BOOST_HP (+47 more)

### Community 3 - "combatlib.ts"
Cohesion: 0.13
Nodes (14): structureBonus(), applyDamage(), loadTarget(), structAttackedXp(), Target, targetAt(), StatRule, expireSummons() (+6 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "src_lib_route_z"
Cohesion: 0.06
Nodes (42): pool, bumpContent(), BerserkWhen, RESOURCES2, UPGRADABLE, audit(), adminRoutes, badCell() (+34 more)

### Community 6 - "pool"
Cohesion: 0.08
Nodes (30): RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), kindOf() (+22 more)

### Community 7 - "terrain.ts"
Cohesion: 0.07
Nodes (30): CODES, FEATURES, H, ROWS, W, FLY_LEVEL, heightParts(), levelAt() (+22 more)

### Community 8 - "map.ts"
Cohesion: 0.20
Nodes (14): CellStock, cellStock(), cellStockPublic(), takeCell(), getPublicHealthState(), shieldState(), trimLog(), actions (+6 more)

### Community 9 - "activation.ts"
Cohesion: 0.23
Nodes (18): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), applySpec() (+10 more)

### Community 10 - "rankUp.ts"
Cohesion: 0.20
Nodes (13): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+5 more)

### Community 11 - "spellEffects.ts"
Cohesion: 0.17
Nodes (14): AllyCfg, allyCfgs(), Base, Effects, expireMonsterBuffs(), hasEffects(), isAlly(), keepTarget() (+6 more)

### Community 12 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 13 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, SIDES, ZONES2, CELLS (+18 more)

### Community 14 - "package.json"
Cohesion: 0.11
Nodes (22): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, devDependencies (+14 more)

### Community 15 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 16 - "movement.ts"
Cohesion: 0.32
Nodes (11): ignite(), actorAir(), blockedMsg(), isWater(), mountPassives(), onLand(), pathCost(), stepCost() (+3 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.13
Nodes (23): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+15 more)

### Community 18 - "game/divine.ts"
Cohesion: 0.08
Nodes (29): monsterDeath(), scheduleRespawn(), divineCap(), DEAD_MAP, deathLoss(), die(), grantDivine(), held() (+21 more)

### Community 19 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 20 - "game/deposits.ts"
Cohesion: 0.13
Nodes (21): checkActivation(), cellRoll(), depositPublic(), harvestQty(), KINDS, pickShare(), resName(), shareTotals() (+13 more)

### Community 21 - "tick.ts"
Cohesion: 0.24
Nodes (16): cfgNum(), regenDeposits(), expireBuffs(), doors(), realmsOff(), realmSql(), syncGates(), revertTempRanks() (+8 more)

### Community 22 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 23 - "guilds.ts"
Cohesion: 0.12
Nodes (18): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), god(), ALL, checkPerms() (+10 more)

### Community 24 - "ws.ts"
Cohesion: 0.16
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 25 - "gates.ts"
Cohesion: 0.17
Nodes (13): applyBuff(), checkPactRealm(), facing(), FACTIONS, FOREVER, pactRealm(), Realm, REALM_LABEL (+5 more)

### Community 26 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 27 - "monsterDetails.ts"
Cohesion: 0.10
Nodes (21): ITEM_CAT(), resStacks(), checkCap(), Cond, CondT, hasCond(), missingCond(), payCond() (+13 more)

### Community 28 - "log"
Cohesion: 0.21
Nodes (13): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), resSlots(), stackOf() (+5 more)

### Community 29 - "game/faithPact.ts"
Cohesion: 0.19
Nodes (13): Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, faithCfg(), FaithCfgT, fmtWait(), godIncome() (+5 more)

### Community 30 - "tileTypes.ts"
Cohesion: 0.27
Nodes (12): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+4 more)

### Community 31 - "admin/faithPact.ts"
Cohesion: 0.13
Nodes (20): zod@^3, zod, cfgAll(), FaithCfg, PactCfg, pactCfg(), STATS, GateBonus (+12 more)

### Community 32 - "pacts.ts"
Cohesion: 0.21
Nodes (11): defaultMaxPacts(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts, parties() (+3 more)

### Community 33 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 35 - "characters.ts"
Cohesion: 0.05
Nodes (63): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+55 more)

### Community 36 - "entityLevels.ts"
Cohesion: 0.20
Nodes (16): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+8 more)

### Community 37 - "monsterSpells.ts"
Cohesion: 0.16
Nodes (19): raceDmg(), act(), BoostSpell, castMonsterSpell(), MonsterSpells, monsterSpells(), spellFamily(), statGain() (+11 more)

### Community 38 - "rules.test.ts"
Cohesion: 0.18
Nodes (11): RARE3, RES3_BY_ID, RESOURCES3, GROUPS, RES_BY_ID, canUseDivineEnergy(), computeHitChance(), pathEnergy() (+3 more)

### Community 39 - "structTypes.ts"
Cohesion: 0.23
Nodes (11): copyBuilding(), buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate() (+3 more)

### Community 40 - "spells.ts"
Cohesion: 0.12
Nodes (27): @hono/zod-openapi, bagRoom(), isAirLoco(), actor(), spendDivine(), castSummon(), ride(), dist() (+19 more)

### Community 41 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 42 - "google.ts"
Cohesion: 0.24
Nodes (9): checkCos(), Cos, Image, shopAdminRoutes, baseUrl(), callbackUrl(), googleAccount(), googleCfg() (+1 more)

### Community 43 - "layers.ts"
Cohesion: 0.31
Nodes (6): BURN_HOURS, canToggleAir(), landable(), setAirborne(), stepEffects(), BURN_DAMAGE

### Community 44 - "routes/auth.ts"
Cohesion: 0.18
Nodes (7): peek(), signToken(), authRoutes, DUMMY, Log, Reg, session()

### Community 45 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 47 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 48 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 50 - "factory.ts"
Cohesion: 0.60
Nodes (5): depositAt(), factoryTick(), harvestOnce(), stockTotal(), zoneResources()

### Community 51 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 53 - "zoneAt"
Cohesion: 0.50
Nodes (4): checkBuildable(), checkPeace(), peaceMsg(), zoneAt()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `guilds.ts` to `db.ts`, `combatlib.ts`, `src_lib_route_z`, `pool`, `map.ts`, `activation.ts`, `rankUp.ts`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `game/divine.ts`, `routes/shop.ts`, `game/deposits.ts`, `structZone.ts`, `gates.ts`, `ranking.ts`, `monsterDetails.ts`, `log`, `game/faithPact.ts`, `admin/faithPact.ts`, `pacts.ts`, `bugReports.ts`, `characters.ts`, `entityLevels.ts`, `structTypes.ts`, `spells.ts`, `google.ts`, `routes/auth.ts`, `factory.ts`, `summonXp.ts`, `zoneAt`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `monsterAi.ts`, `combatlib.ts`, `src_lib_route_z`, `terrain.ts`, `spellEffects.ts`, `security.ts`, `world2.ts`, `package.json`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `game/divine.ts`, `routes/shop.ts`, `game/deposits.ts`, `tick.ts`, `structZone.ts`, `guilds.ts`, `gates.ts`, `ranking.ts`, `tileTypes.ts`, `characters.ts`, `monsterSpells.ts`, `rules.test.ts`, `layers.ts`, `clock.ts`, `airToggle.test.ts`, `integration/security.test.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.116701607267645 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `db.ts`, `monsterAi.ts`, `combatlib.ts`, `src_lib_route_z`, `rules.test.ts`, `map.ts`, `spells.ts`, `layers.ts`, `world2.ts`, `airToggle.test.ts`, `movement.ts`, `routes/buildings.ts`, `factory.ts`, `game/divine.ts`, `game/deposits.ts`, `tileTypes.ts`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0601404741000878 - nodes in this community are weakly interconnected._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12698412698412698 - nodes in this community are weakly interconnected._