# Graph Report - back  (2026-12-23)

## Corpus Check
- 240 files · ~288,760 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1307 nodes · 4162 edges · 53 communities (52 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7b15e6a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- monsterAi.ts
- routes/buildings.ts
- log
- sim.py
- pool
- route.ts
- fail
- terrain.ts
- world2.ts
- market.ts
- admin/monsters.ts
- forum.ts
- package.json
- security.ts
- routes/auth.ts
- spellSummon.ts
- game/faithPact.ts
- movement.ts
- characters.ts
- admin/faithPact.ts
- routes/shop.ts
- gates.ts
- xp.ts
- map.ts
- tick.ts
- entityLevels.ts
- admin/buildings.ts
- with
- ws.ts
- combat.ts
- tileTypes.ts
- game/deposits.ts
- pacts.ts
- google.ts
- attackModes.ts
- postgres
- layers.ts
- summonXp.ts
- compilerOptions
- publish
- middleware/auth.ts
- spells.ts
- clock.ts
- game/levels.ts
- deploy
- test
- jobs
- avatars.ts
- AGENTS.md — ia_agent / back
- scripts
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 157 edges
2. `vitest` - 113 edges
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

## Communities (53 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (28): ioredis, vitest, structureBonus(), applyDamage(), loadTarget(), raceDmg(), structAttackedXp(), targetAt() (+20 more)

### Community 1 - "monsterAi.ts"
Cohesion: 0.05
Nodes (73): Target, act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf() (+65 more)

### Community 2 - "routes/buildings.ts"
Cohesion: 0.05
Nodes (63): checkBuildable(), zoneAt(), shieldsBuilding(), shieldTick(), affectsTargets(), AllyCfg, allyCfgs(), applyEffects() (+55 more)

### Community 3 - "log"
Cohesion: 0.06
Nodes (57): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), monsterDeath() (+49 more)

### Community 4 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 5 - "pool"
Cohesion: 0.08
Nodes (36): pool, bumpContent(), isAirLoco(), audit(), badCell(), bestiaryRoutes, InstAi, Place (+28 more)

### Community 6 - "route.ts"
Cohesion: 0.09
Nodes (28): @hono/zod-openapi, tx(), def(), P(), router(), coreRoutes, RESCATALOG, SCROLL (+20 more)

### Community 7 - "fail"
Cohesion: 0.08
Nodes (34): checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists(), startRank() (+26 more)

### Community 8 - "terrain.ts"
Cohesion: 0.08
Nodes (28): CODES, FEATURES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3 (+20 more)

### Community 9 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 10 - "market.ts"
Cohesion: 0.12
Nodes (23): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+15 more)

### Community 11 - "admin/monsters.ts"
Cohesion: 0.10
Nodes (26): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+18 more)

### Community 12 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 13 - "package.json"
Cohesion: 0.10
Nodes (26): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, nodemailer@6.9.16, pg@^8, zod@^3 (+18 more)

### Community 14 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 15 - "routes/auth.ts"
Cohesion: 0.11
Nodes (17): Mail, outbox, sendMail(), transport(), peek(), authRoutes, DUMMY, Email (+9 more)

### Community 16 - "spellSummon.ts"
Cohesion: 0.15
Nodes (15): bagRoom(), equipLockH(), castSummon(), copyBuilding(), ride(), summonCell(), equipSummon(), fitSlots() (+7 more)

### Community 17 - "game/faithPact.ts"
Cohesion: 0.11
Nodes (19): cfgAll(), cfgNum(), Blessing, blessingCost(), FAITH_DEFAULT, faithCfg(), FaithCfgT, fmtWait() (+11 more)

### Community 18 - "movement.ts"
Cohesion: 0.19
Nodes (17): ignite(), actorAir(), blockedMsg(), isWater(), onLand(), pathCost(), spend(), spendDivine() (+9 more)

### Community 19 - "characters.ts"
Cohesion: 0.16
Nodes (16): enforceCaps(), deleteCharacter(), computeCharacterDamage(), UPGRADABLE, slotLimit(), slotState(), gearStats(), maxSummons() (+8 more)

### Community 20 - "admin/faithPact.ts"
Cohesion: 0.13
Nodes (12): FaithCfg, assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, COLS (+4 more)

### Community 21 - "routes/shop.ts"
Cohesion: 0.22
Nodes (15): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), tierPrice(), usable(), createCheckout() (+7 more)

### Community 22 - "gates.ts"
Cohesion: 0.16
Nodes (15): applyBuff(), checkPactRealm(), doors(), facing(), FACTIONS, FOREVER, pactRealm(), Realm (+7 more)

### Community 23 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 24 - "map.ts"
Cohesion: 0.20
Nodes (14): CellStock, cellStock(), cellStockPublic(), takeCell(), getPublicHealthState(), shieldState(), trimLog(), actions (+6 more)

### Community 25 - "tick.ts"
Cohesion: 0.24
Nodes (15): regenDeposits(), expireBuffs(), realmsOff(), realmSql(), syncGates(), revertTempRanks(), hourlySpawns(), respawnStructures() (+7 more)

### Community 26 - "entityLevels.ts"
Cohesion: 0.18
Nodes (16): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+8 more)

### Community 27 - "admin/buildings.ts"
Cohesion: 0.17
Nodes (14): RespawnLimit, buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate() (+6 more)

### Community 28 - "with"
Cohesion: 0.12
Nodes (16): with, command_timeout, context, fingerprint, host, key, node-version, password (+8 more)

### Community 29 - "ws.ts"
Cohesion: 0.17
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 30 - "combat.ts"
Cohesion: 0.33
Nodes (13): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+5 more)

### Community 31 - "tileTypes.ts"
Cohesion: 0.26
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 32 - "game/deposits.ts"
Cohesion: 0.24
Nodes (12): cellRoll(), depositAt(), depositPublic(), harvestQty(), KINDS, pickShare(), shareTotals(), takeFromDeposit() (+4 more)

### Community 33 - "pacts.ts"
Cohesion: 0.19
Nodes (12): CARD_SQL, defaultMaxPacts(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts (+4 more)

### Community 34 - "google.ts"
Cohesion: 0.21
Nodes (8): signToken(), adminCookie(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 35 - "attackModes.ts"
Cohesion: 0.26
Nodes (10): checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind, BLOCKING (+2 more)

### Community 36 - "postgres"
Cohesion: 0.17
Nodes (12): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, env, image, options, ports, image (+4 more)

### Community 37 - "layers.ts"
Cohesion: 0.29
Nodes (7): BURN_HOURS, canToggleAir(), cellTaken(), landable(), setAirborne(), stepEffects(), freeCellRect()

### Community 38 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 39 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 40 - "publish"
Cohesion: 0.20
Nodes (10): steps, publish, contents, packages, if, needs, permissions, runs-on (+2 more)

### Community 41 - "middleware/auth.ts"
Cohesion: 0.29
Nodes (8): hono@^4, hono, admin(), auth(), bearer(), dbRole(), mod(), revoked()

### Community 42 - "spells.ts"
Cohesion: 0.27
Nodes (9): actorEnt(), checkPeace(), peaceMsg(), actor(), mountPassives(), posOf(), fmtWait(), spells (+1 more)

### Community 43 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 44 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 45 - "deploy"
Cohesion: 0.25
Nodes (8): cancel-in-progress, group, concurrency, environment, if, needs, runs-on, deploy

### Community 46 - "test"
Cohesion: 0.25
Nodes (8): DATABASE_URL, PGPASSWORD, REDIS_URL, test, run, env, runs-on, steps

### Community 47 - "jobs"
Cohesion: 0.29
Nodes (6): jobs, name, on, pull_request, push, branches

### Community 48 - "avatars.ts"
Cohesion: 0.33
Nodes (5): BACK, COLOR, DATA_URL, PATHS, raceSvg()

### Community 49 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 50 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 51 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `routes/buildings.ts`, `log`, `pool`, `route.ts`, `market.ts`, `admin/monsters.ts`, `forum.ts`, `routes/auth.ts`, `spellSummon.ts`, `movement.ts`, `characters.ts`, `admin/faithPact.ts`, `routes/shop.ts`, `gates.ts`, `map.ts`, `entityLevels.ts`, `admin/buildings.ts`, `combat.ts`, `game/deposits.ts`, `pacts.ts`, `google.ts`, `attackModes.ts`, `summonXp.ts`, `spells.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055977608956417436 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `monsterAi.ts`, `routes/buildings.ts`, `log`, `pool`, `terrain.ts`, `world2.ts`, `forum.ts`, `package.json`, `security.ts`, `game/faithPact.ts`, `movement.ts`, `routes/shop.ts`, `gates.ts`, `xp.ts`, `tick.ts`, `combat.ts`, `tileTypes.ts`, `game/deposits.ts`, `google.ts`, `layers.ts`, `clock.ts`, `game/levels.ts`, `avatars.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05070028011204482 - nodes in this community are weakly interconnected._
- **Why does `@hono/zod-openapi` connect `route.ts` to `db.ts`, `market.ts`, `characters.ts`, `package.json`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05284810126582278 - nodes in this community are weakly interconnected._
- **Should `log` be split into smaller, more focused modules?**
  _Cohesion score 0.056943056943056944 - nodes in this community are weakly interconnected._