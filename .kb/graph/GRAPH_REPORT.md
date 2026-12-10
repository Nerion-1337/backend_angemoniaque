# Graph Report - back  (2026-12-10)

## Corpus Check
- 218 files · ~168,184 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1127 nodes · 3647 edges · 48 communities (46 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4442f34b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- spells.ts
- routes/buildings.ts
- gates.ts
- content.ts
- db.ts
- terrain.ts
- with
- world2.ts
- forum.ts
- package.json
- monsterAi.ts
- security.ts
- rules.ts
- routes/auth.ts
- routes/shop.ts
- pool
- combat.ts
- combatlib.ts
- xp.ts
- entityLevels.ts
- bugReports.ts
- races.ts
- tileTypes.ts
- index.ts
- movement.ts
- guilds.ts
- admin/buildings.ts
- rankUp.ts
- admin/monsters.ts
- admin.ts
- attackModes.ts
- activation.ts
- ranking.ts
- fail
- summonXp.ts
- characters.ts
- monsterDetails.ts
- compilerOptions
- items.ts
- summonGear.ts
- structTypes.ts
- admin/entity.ts
- raceEvolution.ts
- airToggle.test.ts
- act
- AGENTS.md — ia_agent / back
- computeCharacterDamage

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 104 edges
3. `terrain()` - 55 edges
4. `log()` - 45 edges
5. `pool` - 40 edges
6. `router()` - 40 edges
7. `def()` - 38 edges
8. `P()` - 33 edges
9. `tx()` - 26 edges
10. `cfgAll()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `badCell()` --calls--> `isAirLoco()`  [EXTRACTED]
  src/routes/admin/bestiary.ts → src/game/layers.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (48 total, 2 thin omitted)

### Community 0 - "spells.ts"
Cohesion: 0.05
Nodes (82): @hono/zod-openapi, bagRoom(), bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots() (+74 more)

### Community 1 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (65): structureBonus(), loadTarget(), Target, checkBuildable(), zoneAt(), shieldsBuilding(), shieldTick(), affectsTargets() (+57 more)

### Community 2 - "gates.ts"
Cohesion: 0.05
Nodes (70): enforceCaps(), cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+62 more)

### Community 3 - "content.ts"
Cohesion: 0.06
Nodes (40): monsterDeath(), scheduleRespawn(), bumpContent(), cfgNum(), divineCap(), DEAD_MAP, deathLoss(), die() (+32 more)

### Community 4 - "db.ts"
Cohesion: 0.08
Nodes (11): ioredis, vitest, HttpError, actions, craft, divine, inventory, market (+3 more)

### Community 5 - "terrain.ts"
Cohesion: 0.07
Nodes (34): CODES, FEATURES, H, ROWS, W, FLY_LEVEL, heightParts(), levelAt() (+26 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 8 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 9 - "package.json"
Cohesion: 0.09
Nodes (29): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3, devDependencies (+21 more)

### Community 10 - "monsterAi.ts"
Cohesion: 0.13
Nodes (23): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST, Cell, cheb() (+15 more)

### Community 11 - "security.ts"
Cohesion: 0.14
Nodes (23): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+15 more)

### Community 12 - "rules.ts"
Cohesion: 0.11
Nodes (11): pathCost(), RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), pathEnergy(), routeEnergy(), StatRule (+3 more)

### Community 13 - "routes/auth.ts"
Cohesion: 0.14
Nodes (15): hono@^4, hono, WEAK, peek(), signToken(), authRoutes, bootstrapRole(), Log (+7 more)

### Community 14 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 15 - "pool"
Cohesion: 0.14
Nodes (16): pool, audit(), coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE, GRANT (+8 more)

### Community 16 - "combat.ts"
Cohesion: 0.21
Nodes (18): actorEnt(), targetAt(), effAir(), noteThreat(), summonLoco(), actorElevation(), attackRange(), dist3() (+10 more)

### Community 17 - "combatlib.ts"
Cohesion: 0.15
Nodes (5): applyDamage(), raceDmg(), structAttackedXp(), SHIFTS, shiftTimeFor()

### Community 18 - "xp.ts"
Cohesion: 0.19
Nodes (17): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), gainXp(), hitXp() (+9 more)

### Community 19 - "entityLevels.ts"
Cohesion: 0.20
Nodes (16): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+8 more)

### Community 20 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 21 - "races.ts"
Cohesion: 0.15
Nodes (14): checkActivation(), checkReq(), checkKit(), resourceExists(), checkSpawn(), COMBAT_XP, CombatDefaults, Look (+6 more)

### Community 22 - "tileTypes.ts"
Cohesion: 0.26
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 23 - "index.ts"
Cohesion: 0.19
Nodes (10): app, env, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket }, joinMap() (+2 more)

### Community 24 - "movement.ts"
Cohesion: 0.24
Nodes (11): BURN_HOURS, ignite(), actorAir(), stepEffects(), blockedMsg(), isWater(), mountPassives(), onLand() (+3 more)

### Community 25 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 26 - "admin/buildings.ts"
Cohesion: 0.22
Nodes (11): Activation, checkActivations(), Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable() (+3 more)

### Community 27 - "rankUp.ts"
Cohesion: 0.20
Nodes (13): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+5 more)

### Community 28 - "admin/monsters.ts"
Cohesion: 0.18
Nodes (11): assertRarity(), DEFAULT_RARITIES, rarities(), RarityKey, REQUIRED_RARITIES, RespawnLimit, Loot, Monster (+3 more)

### Community 29 - "admin.ts"
Cohesion: 0.15
Nodes (12): adminRoutes, faithPactRoutes, levelRoutes, spellRoutes, recipeRoutes, shopAdminRoutes, M, Rule (+4 more)

### Community 30 - "attackModes.ts"
Cohesion: 0.26
Nodes (10): checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind, BLOCKING (+2 more)

### Community 31 - "activation.ts"
Cohesion: 0.41
Nodes (10): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest(), harvestMissing() (+2 more)

### Community 32 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 33 - "fail"
Cohesion: 0.29
Nodes (8): assertCap(), checkEntityCost(), monsterOnMap(), guildOf(), fail(), checkCos(), member(), target()

### Community 34 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 35 - "characters.ts"
Cohesion: 0.24
Nodes (8): grantKit(), Kit, KitT, startRank(), characters, RESERVE, attackCost(), chestLimits()

### Community 36 - "monsterDetails.ts"
Cohesion: 0.18
Nodes (9): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, SUMMON_SQL, GROUP (+1 more)

### Community 37 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 38 - "items.ts"
Cohesion: 0.20
Nodes (8): Cond, USABLE_KINDS, checkFamily(), checkReach(), CORE_FAMILIES, Family, Item, itemRoutes

### Community 39 - "summonGear.ts"
Cohesion: 0.33
Nodes (8): equipLockH(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH(), summonSlots(), unequipSummon()

### Community 40 - "structTypes.ts"
Cohesion: 0.29
Nodes (9): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), templateOf() (+1 more)

### Community 41 - "admin/entity.ts"
Cohesion: 0.25
Nodes (8): kindOf(), requireRow(), TABLE, Cap, Cost, entityRoutes, Mod, refId()

### Community 42 - "raceEvolution.ts"
Cohesion: 0.46
Nodes (7): applySpec(), accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), spawnZone()

### Community 44 - "act"
Cohesion: 0.33
Nodes (5): act(), applyArmor(), computeHitChance(), hitChanceOn(), combatEvent()

### Community 45 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 46 - "computeCharacterDamage"
Cohesion: 0.67
Nodes (4): computeCharacterDamage(), gearStats(), summonStats(), attacker()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `spells.ts`, `routes/buildings.ts`, `gates.ts`, `content.ts`, `db.ts`, `forum.ts`, `routes/auth.ts`, `routes/shop.ts`, `pool`, `combat.ts`, `entityLevels.ts`, `bugReports.ts`, `races.ts`, `movement.ts`, `guilds.ts`, `admin/buildings.ts`, `rankUp.ts`, `admin/monsters.ts`, `admin.ts`, `attackModes.ts`, `activation.ts`, `ranking.ts`, `summonXp.ts`, `characters.ts`, `monsterDetails.ts`, `items.ts`, `summonGear.ts`, `structTypes.ts`, `admin/entity.ts`, `raceEvolution.ts`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05294208973761838 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `spells.ts`, `routes/buildings.ts`, `gates.ts`, `content.ts`, `terrain.ts`, `world2.ts`, `forum.ts`, `package.json`, `monsterAi.ts`, `security.ts`, `rules.ts`, `routes/auth.ts`, `routes/shop.ts`, `combat.ts`, `combatlib.ts`, `xp.ts`, `tileTypes.ts`, `index.ts`, `movement.ts`, `ranking.ts`, `fail`, `airToggle.test.ts`, `act`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05593803786574871 - nodes in this community are weakly interconnected._
- **Why does `log()` connect `spells.ts` to `routes/buildings.ts`, `gates.ts`, `content.ts`, `db.ts`, `characters.ts`, `summonGear.ts`, `monsterAi.ts`, `raceEvolution.ts`, `act`, `combat.ts`, `combatlib.ts`, `entityLevels.ts`, `guilds.ts`, `rankUp.ts`, `activation.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05134825014343087 - nodes in this community are weakly interconnected._
- **Should `content.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06400409626216078 - nodes in this community are weakly interconnected._