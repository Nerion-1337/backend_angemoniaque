# Graph Report - back  (2026-12-08)

## Corpus Check
- 210 files · ~161,053 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1084 nodes · 3497 edges · 46 communities (45 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `65c3ab23`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- gates.ts
- routes/buildings.ts
- characters.ts
- with
- routes/divine.ts
- monsterAi.ts
- fail
- world2.ts
- terrain.ts
- admin/buildings.ts
- forum.ts
- admin.ts
- combatlib.ts
- package.json
- market.ts
- security.ts
- spells.ts
- route.ts
- admin/monsters.ts
- ws.ts
- tileTypes.ts
- bugReports.ts
- map.ts
- xp.ts
- combat.ts
- attackModes.ts
- movement.ts
- craft.ts
- activation.ts
- rules.test.ts
- monsterDetails.ts
- compilerOptions
- game/deposits.ts
- layers.ts
- admin/deposits.ts
- clock.ts
- routes/auth.ts
- pool
- actions.ts
- actor
- AGENTS.md — ia_agent / back
- scripts
- avatars.ts
- factory.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 142 edges
2. `vitest` - 100 edges
3. `terrain()` - 55 edges
4. `log()` - 40 edges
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
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `guildOf()` --calls--> `fail()`  [EXTRACTED]
  src/game/guildCapital.ts → src/lib/db.ts

## Import Cycles
- None detected.

## Communities (46 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.05
Nodes (22): vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, StatRule (+14 more)

### Community 1 - "gates.ts"
Cohesion: 0.06
Nodes (67): cfgAll(), cfgNum(), regenDeposits(), deathLoss(), applyBuff(), Blessing, blessingCost(), CARD_SQL (+59 more)

### Community 2 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (61): affectsTargets(), AllyCfg, allyCfgs(), applyEffects(), Base, EffectsT, hasEffects(), isAlly() (+53 more)

### Community 3 - "characters.ts"
Cohesion: 0.05
Nodes (53): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+45 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "routes/divine.ts"
Cohesion: 0.08
Nodes (30): divineCap(), applySpec(), DEAD_MAP, grantDivine(), held(), KIND, refreshSurcharge(), required() (+22 more)

### Community 6 - "monsterAi.ts"
Cohesion: 0.10
Nodes (29): act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST, Cell (+21 more)

### Community 7 - "fail"
Cohesion: 0.11
Nodes (25): checkActivation(), assertCap(), checkEntityCost(), monsterOnMap(), checkReq(), checkKit(), Kit, KitT (+17 more)

### Community 8 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 9 - "terrain.ts"
Cohesion: 0.09
Nodes (24): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+16 more)

### Community 10 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (25): Activation, RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable() (+17 more)

### Community 11 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 12 - "admin.ts"
Cohesion: 0.09
Nodes (24): audit(), bestiaryRoutes, InstAi, Place, coreRoutes, RESCATALOG, SCROLL, itemRoutes (+16 more)

### Community 13 - "combatlib.ts"
Cohesion: 0.15
Nodes (23): bagRoom(), enforceCaps(), applyDamage(), loadTarget(), monsterDeath(), scheduleRespawn(), Target, targetAt() (+15 more)

### Community 14 - "package.json"
Cohesion: 0.10
Nodes (25): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+17 more)

### Community 15 - "market.ts"
Cohesion: 0.14
Nodes (17): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+9 more)

### Community 16 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 17 - "spells.ts"
Cohesion: 0.19
Nodes (19): checkPeace(), peaceMsg(), zoneAt(), cellTaken(), isAirLoco(), rng, freeCell(), Effects (+11 more)

### Community 18 - "route.ts"
Cohesion: 0.25
Nodes (13): @hono/zod-openapi, tx(), def(), P(), router(), checkCos(), Cos, Image (+5 more)

### Community 19 - "admin/monsters.ts"
Cohesion: 0.14
Nodes (11): assertRarity(), DEFAULT_RARITIES, rarities(), RarityKey, REQUIRED_RARITIES, Loot, Monster, monsterRoutes (+3 more)

### Community 20 - "ws.ts"
Cohesion: 0.16
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 21 - "tileTypes.ts"
Cohesion: 0.25
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 22 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 23 - "map.ts"
Cohesion: 0.17
Nodes (10): cellStockPublic(), getPublicHealthState(), shieldsBuilding(), shieldState(), shieldTick(), details(), mapRoutes, names() (+2 more)

### Community 24 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 25 - "combat.ts"
Cohesion: 0.34
Nodes (12): summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt(), powered() (+4 more)

### Community 26 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 27 - "movement.ts"
Cohesion: 0.30
Nodes (12): ignite(), actorAir(), blockedMsg(), isWater(), mountPassives(), onLand(), pathCost(), spend() (+4 more)

### Community 28 - "craft.ts"
Cohesion: 0.18
Nodes (9): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), POOLS, craft (+1 more)

### Community 29 - "activation.ts"
Cohesion: 0.41
Nodes (10): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest(), harvestMissing() (+2 more)

### Community 30 - "rules.test.ts"
Cohesion: 0.20
Nodes (10): pactAmount(), RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), pathEnergy(), routeEnergy() (+2 more)

### Community 31 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 32 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 33 - "game/deposits.ts"
Cohesion: 0.33
Nodes (8): resStacks(), cellRoll(), depositPublic(), harvestQty(), KINDS, pickShare(), resName(), takeFromDeposit()

### Community 34 - "layers.ts"
Cohesion: 0.33
Nodes (6): BURN_HOURS, canToggleAir(), effAir(), landable(), setAirborne(), BURN_DAMAGE

### Community 35 - "admin/deposits.ts"
Cohesion: 0.24
Nodes (8): shareTotals(), check(), depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 36 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 37 - "routes/auth.ts"
Cohesion: 0.22
Nodes (6): peek(), signToken(), authRoutes, Log, Reg, session()

### Community 38 - "pool"
Cohesion: 0.46
Nodes (3): pool, bumpContent(), Tile

### Community 39 - "actions.ts"
Cohesion: 0.36
Nodes (6): CellStock, cellStock(), takeCell(), trimLog(), actions, XY

### Community 40 - "actor"
Cohesion: 0.38
Nodes (7): structureBonus(), actor(), dist(), posOf(), near(), doorNear(), atCapital()

### Community 41 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 42 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 43 - "avatars.ts"
Cohesion: 0.40
Nodes (4): COLOR, DATA_URL, PATHS, raceSvg()

### Community 44 - "factory.ts"
Cohesion: 0.60
Nodes (5): depositAt(), factoryTick(), harvestOnce(), stockTotal(), zoneResources()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `gates.ts`, `routes/buildings.ts`, `characters.ts`, `routes/divine.ts`, `admin/buildings.ts`, `forum.ts`, `admin.ts`, `combatlib.ts`, `market.ts`, `spells.ts`, `route.ts`, `admin/monsters.ts`, `bugReports.ts`, `map.ts`, `combat.ts`, `attackModes.ts`, `movement.ts`, `craft.ts`, `activation.ts`, `monsterDetails.ts`, `game/deposits.ts`, `admin/deposits.ts`, `routes/auth.ts`, `pool`, `actions.ts`, `actor`, `factory.ts`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0533028745478774 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `gates.ts`, `routes/buildings.ts`, `characters.ts`, `routes/divine.ts`, `monsterAi.ts`, `fail`, `world2.ts`, `terrain.ts`, `forum.ts`, `combatlib.ts`, `package.json`, `security.ts`, `tileTypes.ts`, `xp.ts`, `combat.ts`, `movement.ts`, `rules.test.ts`, `game/deposits.ts`, `layers.ts`, `clock.ts`, `pool`, `avatars.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055501460564751706 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `game/deposits.ts`, `routes/buildings.ts`, `routes/divine.ts`, `monsterAi.ts`, `actions.ts`, `world2.ts`, `terrain.ts`, `factory.ts`, `admin.ts`, `spells.ts`, `tileTypes.ts`, `map.ts`, `movement.ts`, `craft.ts`, `rules.test.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05738615327656423 - nodes in this community are weakly interconnected._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052403846153846155 - nodes in this community are weakly interconnected._