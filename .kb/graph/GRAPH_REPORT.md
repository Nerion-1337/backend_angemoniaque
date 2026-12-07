# Graph Report - back  (2026-12-07)

## Corpus Check
- 208 files · ~158,265 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1072 nodes · 3437 edges · 45 communities (44 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `29c0ba88`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- gates.ts
- market.ts
- characters.ts
- with
- combatlib.ts
- package.json
- admin/monsters.ts
- world2.ts
- routes/auth.ts
- forum.ts
- terrain.ts
- fail
- spells.ts
- admin.ts
- monsterAi.ts
- structZone.ts
- pool
- combat.ts
- movement.ts
- spellTick.ts
- monsterDetails.ts
- route.ts
- bugReports.ts
- spellEffects.ts
- craft.ts
- tileTypes.ts
- ws.ts
- routes/buildings.ts
- xp.ts
- guilds.ts
- attackModes.ts
- structActivation.ts
- ranking.ts
- compilerOptions
- routes/divine.ts
- admin/deposits.ts
- rules.test.ts
- clock.ts
- google.ts
- act
- AGENTS.md — ia_agent / back
- game/entity.ts
- computeCharacterDamage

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
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (45 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.05
Nodes (17): vitest, FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, StatRule (+9 more)

### Community 1 - "gates.ts"
Cohesion: 0.05
Nodes (70): enforceCaps(), cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+62 more)

### Community 2 - "market.ts"
Cohesion: 0.07
Nodes (57): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState() (+49 more)

### Community 3 - "characters.ts"
Cohesion: 0.08
Nodes (43): applySpec(), deleteCharacter(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode (+35 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "combatlib.ts"
Cohesion: 0.11
Nodes (24): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), equipLockH(), DEAD_MAP, deathLoss(), die() (+16 more)

### Community 6 - "package.json"
Cohesion: 0.08
Nodes (32): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+24 more)

### Community 7 - "admin/monsters.ts"
Cohesion: 0.09
Nodes (27): RarityKey, colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate() (+19 more)

### Community 8 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 9 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 10 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 11 - "terrain.ts"
Cohesion: 0.10
Nodes (23): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+15 more)

### Community 12 - "fail"
Cohesion: 0.11
Nodes (26): checkActivation(), guildOf(), checkReq(), Requirements, checkKit(), grantKit(), Kit, KitT (+18 more)

### Community 13 - "spells.ts"
Cohesion: 0.17
Nodes (24): bagRoom(), checkPeace(), peaceMsg(), cellTaken(), isAirLoco(), CAPITAL, freeCell(), freeCellRect() (+16 more)

### Community 14 - "admin.ts"
Cohesion: 0.11
Nodes (21): audit(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, SCROLL, faithPactRoutes, monsterDetailRoutes (+13 more)

### Community 15 - "monsterAi.ts"
Cohesion: 0.13
Nodes (23): Target, Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST, Cell (+15 more)

### Community 16 - "structZone.ts"
Cohesion: 0.24
Nodes (17): affectsTargets(), isHarmful(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS (+9 more)

### Community 17 - "pool"
Cohesion: 0.20
Nodes (12): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+4 more)

### Community 18 - "combat.ts"
Cohesion: 0.23
Nodes (16): targetAt(), noteThreat(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation() (+8 more)

### Community 19 - "movement.ts"
Cohesion: 0.21
Nodes (15): BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), mountPassives(), onLand(), pathCost() (+7 more)

### Community 20 - "spellTick.ts"
Cohesion: 0.19
Nodes (10): loadTarget(), checkBuildable(), zoneAt(), perceive(), shieldsBuilding(), shieldTick(), applyEffects(), triggerItemSpells() (+2 more)

### Community 21 - "monsterDetails.ts"
Cohesion: 0.13
Nodes (15): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), checkSummon(), LINK_TBL (+7 more)

### Community 22 - "route.ts"
Cohesion: 0.26
Nodes (11): @hono/zod-openapi, tx(), def(), P(), router(), checkCos(), Cos, Image (+3 more)

### Community 23 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 24 - "spellEffects.ts"
Cohesion: 0.18
Nodes (12): AllyCfg, allyCfgs(), Base, EffectsT, hasEffects(), isAlly(), keepTarget(), pickTargets() (+4 more)

### Community 25 - "craft.ts"
Cohesion: 0.15
Nodes (11): INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF, templateOf() (+3 more)

### Community 26 - "tileTypes.ts"
Cohesion: 0.25
Nodes (13): KIND_COST, KIND_LABEL, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 27 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 28 - "routes/buildings.ts"
Cohesion: 0.23
Nodes (11): partialRepair(), repairCost(), AFFECTS_LABEL, canInteract(), ownerOnly(), SCOPE_LABEL, SCOPES, buildings (+3 more)

### Community 29 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 30 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 31 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 32 - "structActivation.ts"
Cohesion: 0.26
Nodes (11): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+3 more)

### Community 33 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 34 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 35 - "routes/divine.ts"
Cohesion: 0.29
Nodes (9): structureBonus(), actor(), dist(), posOf(), near(), divine, doorNear(), pubDoor() (+1 more)

### Community 36 - "admin/deposits.ts"
Cohesion: 0.24
Nodes (8): shareTotals(), check(), depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 37 - "rules.test.ts"
Cohesion: 0.24
Nodes (8): pactAmount(), RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), pathEnergy(), find(), r

### Community 38 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 39 - "google.ts"
Cohesion: 0.33
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 40 - "act"
Cohesion: 0.33
Nodes (5): act(), applyArmor(), computeHitChance(), hitChanceOn(), combatEvent()

### Community 41 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 42 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

### Community 43 - "computeCharacterDamage"
Cohesion: 0.50
Nodes (5): monsterDamage(), computeCharacterDamage(), gearStats(), summonStats(), attacker()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `gates.ts`, `market.ts`, `characters.ts`, `combatlib.ts`, `admin/monsters.ts`, `routes/auth.ts`, `forum.ts`, `spells.ts`, `admin.ts`, `structZone.ts`, `pool`, `combat.ts`, `movement.ts`, `spellTick.ts`, `monsterDetails.ts`, `route.ts`, `bugReports.ts`, `craft.ts`, `routes/buildings.ts`, `guilds.ts`, `attackModes.ts`, `structActivation.ts`, `ranking.ts`, `routes/divine.ts`, `admin/deposits.ts`, `google.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053737373737373736 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `gates.ts`, `market.ts`, `characters.ts`, `combatlib.ts`, `package.json`, `world2.ts`, `routes/auth.ts`, `forum.ts`, `terrain.ts`, `monsterAi.ts`, `structZone.ts`, `pool`, `combat.ts`, `movement.ts`, `spellTick.ts`, `spellEffects.ts`, `tileTypes.ts`, `routes/buildings.ts`, `xp.ts`, `ranking.ts`, `rules.test.ts`, `clock.ts`, `act`, `game/entity.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05182072829131653 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `market.ts`, `rules.test.ts`, `world2.ts`, `terrain.ts`, `spells.ts`, `monsterAi.ts`, `pool`, `movement.ts`, `craft.ts`, `tileTypes.ts`, `routes/buildings.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06627175120325805 - nodes in this community are weakly interconnected._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07673469387755102 - nodes in this community are weakly interconnected._