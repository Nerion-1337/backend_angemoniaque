# Graph Report - back  (2026-12-12)

## Corpus Check
- 233 files · ~285,040 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1261 nodes · 4069 edges · 52 communities (50 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `97307b8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sim.py
- db.ts
- monsterAi.ts
- spawn.ts
- with
- pool
- pool
- terrain.ts
- route.ts
- src_lib_route_z
- races.ts
- spellEffects.ts
- routes/auth.ts
- world2.ts
- package.json
- forum.ts
- movement.ts
- routes/buildings.ts
- combatlib.ts
- routes/shop.ts
- market.ts
- tick.ts
- structZone.ts
- guilds.ts
- xp.ts
- gates.ts
- ranking.ts
- monsterDetails.ts
- combat.ts
- game/faithPact.ts
- tileTypes.ts
- admin/faithPact.ts
- pacts.ts
- attackModes.ts
- shields.ts
- characters.ts
- entityLevels.ts
- monsterSpells.ts
- rules.test.ts
- world.test.ts
- spellSummon.ts
- compilerOptions
- google.ts
- layers.ts
- admin.ts
- game/levels.ts
- fail
- AGENTS.md — ia_agent / back
- world2.test.ts
- conditions.ts
- summonXp.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 108 edges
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

## Communities (52 total, 2 thin omitted)

### Community 0 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 1 - "db.ts"
Cohesion: 0.06
Nodes (23): hono, ioredis, vitest, StatRule, terrain(), SHIFTS, shiftTimeFor(), HttpError (+15 more)

### Community 2 - "monsterAi.ts"
Cohesion: 0.07
Nodes (55): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BOOST_HP (+47 more)

### Community 3 - "spawn.ts"
Cohesion: 0.16
Nodes (17): divineCap(), cellTaken(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, CAPITAL (+9 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "pool"
Cohesion: 0.14
Nodes (17): pool, bumpContent(), dropLevel(), LEVEL_TABLES, LevelKind, BerserkWhen, audit(), badCell() (+9 more)

### Community 6 - "pool"
Cohesion: 0.11
Nodes (24): Cond, Building, buildingRoutes, colsOf(), extras(), jsonable(), kindOf(), requireRow() (+16 more)

### Community 7 - "terrain.ts"
Cohesion: 0.12
Nodes (18): CODES, H, ROWS, W, BY_CODE, CELLS, DEAD, DEAD_RES (+10 more)

### Community 8 - "route.ts"
Cohesion: 0.26
Nodes (13): @hono/zod-openapi, ownChar(), tx(), def(), P(), router(), broadcast(), actions (+5 more)

### Community 9 - "src_lib_route_z"
Cohesion: 0.16
Nodes (11): coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, ownSummon(), playerRoutes (+3 more)

### Community 10 - "races.ts"
Cohesion: 0.18
Nodes (9): Requirements, checkSpawn(), COMBAT_XP, CombatDefaults, Look, Race, raceRoutes, RankDiff (+1 more)

### Community 11 - "spellEffects.ts"
Cohesion: 0.18
Nodes (14): AllyCfg, Base, Effects, hasEffects(), isAlly(), isHarmful(), keepTarget(), MONSTER_CAPS (+6 more)

### Community 12 - "routes/auth.ts"
Cohesion: 0.06
Nodes (42): app, env, WEAK, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket } (+34 more)

### Community 13 - "world2.ts"
Cohesion: 0.16
Nodes (15): CELLS, COST, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2(), pick() (+7 more)

### Community 14 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 15 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 16 - "movement.ts"
Cohesion: 0.24
Nodes (15): structureBonus(), ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+7 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.13
Nodes (23): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+15 more)

### Community 18 - "combatlib.ts"
Cohesion: 0.07
Nodes (43): applyDamage(), monsterDeath(), scheduleRespawn(), structAttackedXp(), cfgNum(), equipLockH(), applySpec(), DEAD_MAP (+35 more)

### Community 19 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 20 - "market.ts"
Cohesion: 0.06
Nodes (60): activate(), Activation, checkActivation(), describeActivation(), Group, groupMissing(), GroupT, hasActivation() (+52 more)

### Community 21 - "tick.ts"
Cohesion: 0.23
Nodes (17): regenDeposits(), expireBuffs(), checkPactRealm(), doors(), realmsOff(), realmSql(), realmStatus(), syncGates() (+9 more)

### Community 22 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 23 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 24 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 25 - "gates.ts"
Cohesion: 0.16
Nodes (14): checkBuildable(), checkPeace(), facing(), FACTIONS, FOREVER, pactRealm(), peaceMsg(), Realm (+6 more)

### Community 26 - "ranking.ts"
Cohesion: 0.15
Nodes (11): COLOR, DATA_URL, PATHS, raceSvg(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+3 more)

### Community 27 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 28 - "combat.ts"
Cohesion: 0.29
Nodes (14): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+6 more)

### Community 29 - "game/faithPact.ts"
Cohesion: 0.18
Nodes (15): applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg(), FaithCfgT (+7 more)

### Community 30 - "tileTypes.ts"
Cohesion: 0.14
Nodes (24): CellStock, cellStock(), cellStockPublic(), takeCell(), freeMoves(), getPublicHealthState(), shieldState(), KIND_COST (+16 more)

### Community 31 - "admin/faithPact.ts"
Cohesion: 0.19
Nodes (12): cfgAll(), PactCfg, pactCfg(), STATS, GateBonus, gateBonus(), CAPS, COLS (+4 more)

### Community 32 - "pacts.ts"
Cohesion: 0.21
Nodes (11): defaultMaxPacts(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts, parties() (+3 more)

### Community 33 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 35 - "characters.ts"
Cohesion: 0.16
Nodes (15): enforceCaps(), deleteCharacter(), computeCharacterDamage(), grantKit(), Kit, KitT, startRank(), gearStats() (+7 more)

### Community 36 - "entityLevels.ts"
Cohesion: 0.23
Nodes (13): addLevel(), baseOf(), colsOf(), copyLinked(), levelable(), levelsOf(), levelUp(), LINKED (+5 more)

### Community 37 - "monsterSpells.ts"
Cohesion: 0.14
Nodes (21): loadTarget(), raceDmg(), Target, targetAt(), act(), BoostSpell, castMonsterSpell(), MonsterSpells (+13 more)

### Community 38 - "rules.test.ts"
Cohesion: 0.18
Nodes (11): pactAmount(), RES2_BY_ID, SIDES, RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance() (+3 more)

### Community 39 - "world.test.ts"
Cohesion: 0.29
Nodes (6): FEATURES, GROUPS, RES_BY_ID, RESOURCES, MAP_HUMAN, all()

### Community 40 - "spellSummon.ts"
Cohesion: 0.11
Nodes (27): bagRoom(), checkCap(), isAirLoco(), allyCfgs(), castSummon(), copyBuilding(), ride(), buildFrom() (+19 more)

### Community 41 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 42 - "google.ts"
Cohesion: 0.23
Nodes (7): signToken(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 43 - "layers.ts"
Cohesion: 0.31
Nodes (6): BURN_HOURS, canToggleAir(), landable(), setAirborne(), stepEffects(), BURN_DAMAGE

### Community 44 - "admin.ts"
Cohesion: 0.16
Nodes (11): UPGRADABLE, adminRoutes, monsterRoutes, Cos, Image, shopAdminRoutes, M, Rule (+3 more)

### Community 45 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 46 - "fail"
Cohesion: 0.23
Nodes (10): assertCap(), checkEntityCost(), monsterOnMap(), fail(), linkPortal(), syncDivine(), scrollOf(), checkCos() (+2 more)

### Community 47 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 48 - "world2.test.ts"
Cohesion: 0.21
Nodes (10): FEATURES2, H2, ROWS2, W2, RESOURCES2, ZONES2, FRONTIER_X, all() (+2 more)

### Community 50 - "conditions.ts"
Cohesion: 0.43
Nodes (6): CondT, hasCond(), missingCond(), payCond(), expireMonsterBuffs(), shiftCap()

### Community 51 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `spawn.ts`, `pool`, `pool`, `route.ts`, `src_lib_route_z`, `races.ts`, `routes/auth.ts`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `combatlib.ts`, `routes/shop.ts`, `market.ts`, `tick.ts`, `structZone.ts`, `guilds.ts`, `gates.ts`, `ranking.ts`, `monsterDetails.ts`, `combat.ts`, `game/faithPact.ts`, `tileTypes.ts`, `admin/faithPact.ts`, `pacts.ts`, `attackModes.ts`, `characters.ts`, `entityLevels.ts`, `spellSummon.ts`, `google.ts`, `admin.ts`, `conditions.ts`, `summonXp.ts`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `monsterAi.ts`, `pool`, `spellEffects.ts`, `routes/auth.ts`, `package.json`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `combatlib.ts`, `routes/shop.ts`, `market.ts`, `tick.ts`, `structZone.ts`, `xp.ts`, `gates.ts`, `ranking.ts`, `combat.ts`, `tileTypes.ts`, `monsterSpells.ts`, `rules.test.ts`, `world.test.ts`, `google.ts`, `layers.ts`, `game/levels.ts`, `fail`, `world2.test.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055622188905547224 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `monsterAi.ts`, `spawn.ts`, `pool`, `rules.test.ts`, `terrain.ts`, `spellSummon.ts`, `route.ts`, `world.test.ts`, `layers.ts`, `game/levels.ts`, `world2.ts`, `movement.ts`, `routes/buildings.ts`, `world2.test.ts`, `market.ts`, `tileTypes.ts`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06597222222222222 - nodes in this community are weakly interconnected._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.04541062801932367 - nodes in this community are weakly interconnected._