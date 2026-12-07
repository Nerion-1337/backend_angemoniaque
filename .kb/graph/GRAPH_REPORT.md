# Graph Report - back  (2026-12-07)

## Corpus Check
- 208 files · ~158,025 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1071 nodes · 3436 edges · 52 communities (51 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0944c020`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- routes/buildings.ts
- with
- combatlib.ts
- movement.ts
- monsterAi.ts
- package.json
- world2.ts
- routes/auth.ts
- terrain.ts
- forum.ts
- market.ts
- admin/faithPact.ts
- routes/shop.ts
- admin/buildings.ts
- fail
- activation.ts
- ranking.ts
- combat.ts
- tick.ts
- gates.ts
- ws.ts
- bugReports.ts
- races.ts
- route.ts
- spells.ts
- rankUp.ts
- pacts.ts
- characters.ts
- rules.test.ts
- xp.ts
- attackModes.ts
- pool
- log
- players.ts
- admin.ts
- game/deposits.ts
- craft.ts
- monsterDetails.ts
- structTypes.ts
- compilerOptions
- items.ts
- clock.ts
- admin/deposits.ts
- google.ts
- spellTick.ts
- stats.ts
- AGENTS.md — ia_agent / back
- game/entity.ts
- statCosts.ts
- actions.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 142 edges
2. `vitest` - 98 edges
3. `terrain()` - 52 edges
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
- `guildOf()` --calls--> `fail()`  [EXTRACTED]
  src/game/guildCapital.ts → src/lib/db.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (52 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.05
Nodes (23): vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, StatRule (+15 more)

### Community 1 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (56): Target, shieldsBuilding(), shieldTick(), affectsTargets(), AllyCfg, allyCfgs(), applyEffects(), Base (+48 more)

### Community 2 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 3 - "combatlib.ts"
Cohesion: 0.09
Nodes (29): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), divineCap(), DEAD_MAP, deathLoss(), die() (+21 more)

### Community 4 - "movement.ts"
Cohesion: 0.11
Nodes (33): ignite(), CellStock, cellStock(), cellStockPublic(), takeCell(), actorAir(), blockedMsg(), isWater() (+25 more)

### Community 5 - "monsterAi.ts"
Cohesion: 0.11
Nodes (28): act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), Cell, cheb() (+20 more)

### Community 6 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 7 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 8 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 9 - "terrain.ts"
Cohesion: 0.10
Nodes (23): BURN_HOURS, CODES, FEATURES, H, ROWS, W, BURN_DAMAGE, BY_CODE (+15 more)

### Community 10 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 11 - "market.ts"
Cohesion: 0.13
Nodes (21): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+13 more)

### Community 12 - "admin/faithPact.ts"
Cohesion: 0.11
Nodes (26): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg() (+18 more)

### Community 13 - "routes/shop.ts"
Cohesion: 0.16
Nodes (21): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+13 more)

### Community 14 - "admin/buildings.ts"
Cohesion: 0.14
Nodes (18): RespawnLimit, Activations, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable() (+10 more)

### Community 15 - "fail"
Cohesion: 0.14
Nodes (16): fail(), ownChar(), ownSummon(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds (+8 more)

### Community 16 - "activation.ts"
Cohesion: 0.28
Nodes (15): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest() (+7 more)

### Community 17 - "ranking.ts"
Cohesion: 0.15
Nodes (11): COLOR, DATA_URL, PATHS, raceSvg(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+3 more)

### Community 18 - "combat.ts"
Cohesion: 0.26
Nodes (15): targetAt(), activeMount(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation() (+7 more)

### Community 19 - "tick.ts"
Cohesion: 0.25
Nodes (16): regenDeposits(), expireBuffs(), doors(), realmsOff(), realmSql(), realmStatus(), syncGates(), revertTempRanks() (+8 more)

### Community 20 - "gates.ts"
Cohesion: 0.16
Nodes (15): checkBuildable(), checkPactRealm(), checkPeace(), facing(), FACTIONS, FOREVER, pactRealm(), peaceMsg() (+7 more)

### Community 21 - "ws.ts"
Cohesion: 0.16
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 22 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 23 - "races.ts"
Cohesion: 0.15
Nodes (14): checkActivation(), checkReq(), checkKit(), resourceExists(), check(), checkSpawn(), COMBAT_XP, CombatDefaults (+6 more)

### Community 24 - "route.ts"
Cohesion: 0.40
Nodes (7): @hono/zod-openapi, tx(), def(), P(), router(), Place, Tile

### Community 25 - "spells.ts"
Cohesion: 0.34
Nodes (12): bagRoom(), cellTaken(), isAirLoco(), freeCell(), castSummon(), copyBuilding(), ride(), summonCell() (+4 more)

### Community 26 - "rankUp.ts"
Cohesion: 0.19
Nodes (14): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+6 more)

### Community 27 - "pacts.ts"
Cohesion: 0.19
Nodes (12): defaultMaxPacts(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts (+4 more)

### Community 28 - "characters.ts"
Cohesion: 0.19
Nodes (12): deleteCharacter(), multisOf(), statUpgradeCost(), upgradeTier(), grantKit(), Kit, KitT, startRank() (+4 more)

### Community 29 - "rules.test.ts"
Cohesion: 0.16
Nodes (12): RARE3, RES3_BY_ID, RESOURCES3, GROUPS, RES_BY_ID, RESOURCES, canUseDivineEnergy(), computeHitChance() (+4 more)

### Community 30 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 31 - "attackModes.ts"
Cohesion: 0.22
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 32 - "pool"
Cohesion: 0.23
Nodes (8): pool, bumpContent(), kindOf(), TABLE, Cap, Cost, entityRoutes, Mod

### Community 33 - "log"
Cohesion: 0.29
Nodes (10): enforceCaps(), equipLockH(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH(), summonSlots() (+2 more)

### Community 34 - "players.ts"
Cohesion: 0.22
Nodes (9): audit(), RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, Res, STATS (+1 more)

### Community 35 - "admin.ts"
Cohesion: 0.17
Nodes (11): adminRoutes, bestiaryRoutes, coreRoutes, playerRoutes, raceRoutes, Recipe, recipeRoutes, scrollOf() (+3 more)

### Community 36 - "game/deposits.ts"
Cohesion: 0.32
Nodes (9): cellRoll(), depositAt(), depositPublic(), pickShare(), shareTotals(), factoryTick(), harvestOnce(), stockTotal() (+1 more)

### Community 37 - "craft.ts"
Cohesion: 0.21
Nodes (8): actor(), spendDivine(), dist(), posOf(), near(), RACE_FR, doorNear(), atCapital()

### Community 38 - "monsterDetails.ts"
Cohesion: 0.17
Nodes (10): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+2 more)

### Community 39 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 40 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 41 - "items.ts"
Cohesion: 0.20
Nodes (8): Cond, USABLE_KINDS, checkFamily(), checkReach(), CORE_FAMILIES, Family, Item, itemRoutes

### Community 42 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 43 - "admin/deposits.ts"
Cohesion: 0.25
Nodes (7): KINDS, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 44 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 45 - "spellTick.ts"
Cohesion: 0.50
Nodes (4): loadTarget(), POOLS, hourlyBuildingSpells(), hourlySpellEffects()

### Community 46 - "stats.ts"
Cohesion: 0.38
Nodes (6): monsterDamage(), computeCharacterDamage(), gearStats(), statBreakdown(), summonStats(), attacker()

### Community 47 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 48 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

### Community 49 - "statCosts.ts"
Cohesion: 0.33
Nodes (5): M, Rule, stat(), statCostRoutes, UPGRADABLE

### Community 50 - "actions.ts"
Cohesion: 0.50
Nodes (4): harvestQty(), takeFromDeposit(), spend(), XY

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `routes/buildings.ts`, `combatlib.ts`, `movement.ts`, `routes/auth.ts`, `forum.ts`, `market.ts`, `admin/faithPact.ts`, `routes/shop.ts`, `admin/buildings.ts`, `activation.ts`, `ranking.ts`, `combat.ts`, `gates.ts`, `bugReports.ts`, `races.ts`, `route.ts`, `spells.ts`, `rankUp.ts`, `pacts.ts`, `characters.ts`, `attackModes.ts`, `pool`, `log`, `players.ts`, `admin.ts`, `game/deposits.ts`, `craft.ts`, `monsterDetails.ts`, `structTypes.ts`, `items.ts`, `admin/deposits.ts`, `google.ts`, `game/entity.ts`, `statCosts.ts`, `actions.ts`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051058046981168705 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `combatlib.ts`, `movement.ts`, `monsterAi.ts`, `package.json`, `world2.ts`, `routes/auth.ts`, `terrain.ts`, `forum.ts`, `routes/shop.ts`, `ranking.ts`, `combat.ts`, `tick.ts`, `gates.ts`, `rules.test.ts`, `xp.ts`, `pool`, `game/deposits.ts`, `clock.ts`, `spellTick.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05898021308980213 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `routes/buildings.ts`, `combatlib.ts`, `movement.ts`, `game/deposits.ts`, `monsterAi.ts`, `world2.ts`, `craft.ts`, `terrain.ts`, `actions.ts`, `route.ts`, `spells.ts`, `rules.test.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.04541062801932367 - nodes in this community are weakly interconnected._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09413067552602436 - nodes in this community are weakly interconnected._