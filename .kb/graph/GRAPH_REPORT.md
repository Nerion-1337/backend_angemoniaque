# Graph Report - back  (2026-12-24)

## Corpus Check
- 242 files · ~289,806 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1311 nodes · 4178 edges · 56 communities (54 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b73a68e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- sim.py
- characters.ts
- gates.ts
- monsterRl.ts
- market.ts
- spellEffects.ts
- pool
- route.ts
- world2.ts
- movement.ts
- forum.ts
- map.ts
- fail
- routes/shop.ts
- package.json
- src_lib_route_z
- security.ts
- monsterAi.ts
- terrain.ts
- items.ts
- combatlib.ts
- structZone.ts
- ws.ts
- rules.test.ts
- guilds.ts
- spells.ts
- routes/buildings.ts
- xp.ts
- routes/auth.ts
- monsterDetails.ts
- with
- entityLevels.ts
- combat.ts
- pacts.ts
- postgres
- summonXp.ts
- structTypes.ts
- middleware/auth.ts
- compilerOptions
- publish
- layers.ts
- mail.ts
- clock.ts
- game/levels.ts
- deploy
- test
- admin/deposits.ts
- jobs
- avatars.ts
- shields.ts
- structRepair.ts
- AGENTS.md — ia_agent / back
- scripts
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 160 edges
2. `vitest` - 115 edges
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

## Communities (56 total, 2 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (20): ioredis, vitest, StatRule, hourlyBuildingSpells(), hourlySpellEffects(), terrain(), SHIFTS, shiftTimeFor() (+12 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 2 - "characters.ts"
Cohesion: 0.06
Nodes (60): activate(), describeActivation(), Group, groupMissing(), hasActivation(), cfgNum(), divineCap(), applySpec() (+52 more)

### Community 3 - "gates.ts"
Cohesion: 0.06
Nodes (62): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, expireBuffs(), FAITH_DEFAULT (+54 more)

### Community 4 - "monsterRl.ts"
Cohesion: 0.07
Nodes (40): Action, AiConfig, cheb(), decide(), Enemy, eu2(), HEALTH_ORDER, Intel (+32 more)

### Community 5 - "market.ts"
Cohesion: 0.08
Nodes (38): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+30 more)

### Community 6 - "spellEffects.ts"
Cohesion: 0.09
Nodes (35): raceDmg(), Target, act(), BoostSpell, castMonsterSpell(), MonsterSpells, monsterSpells(), spellFamily() (+27 more)

### Community 7 - "pool"
Cohesion: 0.09
Nodes (26): pool, audit(), adminRoutes, bestiaryRoutes, buildingRoutes, coreRoutes, RESCATALOG, SCROLL (+18 more)

### Community 8 - "route.ts"
Cohesion: 0.12
Nodes (13): @hono/zod-openapi, tx(), def(), P(), router(), Finding, Body, bugReports (+5 more)

### Community 9 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 10 - "movement.ts"
Cohesion: 0.13
Nodes (26): checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind, BLOCKING (+18 more)

### Community 11 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 12 - "map.ts"
Cohesion: 0.13
Nodes (24): CellStock, cellStock(), cellStockPublic(), takeCell(), freeMoves(), stepCost(), shieldState(), KIND_COST (+16 more)

### Community 13 - "fail"
Cohesion: 0.11
Nodes (25): checkActivation(), dropLevel(), checkReq(), checkKit(), Kit, KitT, resourceExists(), startRank() (+17 more)

### Community 14 - "routes/shop.ts"
Cohesion: 0.14
Nodes (22): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), tierPrice(), usable(), createCheckout() (+14 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (26): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+18 more)

### Community 16 - "src_lib_route_z"
Cohesion: 0.13
Nodes (17): Activation, GroupT, bumpContent(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+9 more)

### Community 17 - "security.ts"
Cohesion: 0.14
Nodes (23): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+15 more)

### Community 18 - "monsterAi.ts"
Cohesion: 0.13
Nodes (23): loadTarget(), targetAt(), AI_DEFAULTS, AiCfg, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen (+15 more)

### Community 19 - "terrain.ts"
Cohesion: 0.11
Nodes (19): CODES, FEATURES, H, ROWS, W, BY_CODE, CELLS, DEAD (+11 more)

### Community 20 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+13 more)

### Community 21 - "combatlib.ts"
Cohesion: 0.17
Nodes (15): bagRoom(), applyDamage(), monsterDeath(), scheduleRespawn(), structAttackedXp(), equipLockH(), equipSummon(), fitSlots() (+7 more)

### Community 22 - "structZone.ts"
Cohesion: 0.20
Nodes (19): affectsTargets(), acts(), affected(), AFFECTS, AFFECTS_LABEL, Aud, audOf(), AURA_STATS (+11 more)

### Community 23 - "ws.ts"
Cohesion: 0.14
Nodes (12): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+4 more)

### Community 24 - "rules.test.ts"
Cohesion: 0.13
Nodes (15): RARE3, RES3_BY_ID, RESOURCES3, GROUPS, RES_BY_ID, RESOURCES, canUseDivineEnergy(), computeHitChance() (+7 more)

### Community 25 - "guilds.ts"
Cohesion: 0.12
Nodes (14): ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank() (+6 more)

### Community 26 - "spells.ts"
Cohesion: 0.22
Nodes (14): actorEnt(), enforceCaps(), checkPeace(), peaceMsg(), zoneAt(), castSummon(), copyBuilding(), ride() (+6 more)

### Community 27 - "routes/buildings.ts"
Cohesion: 0.20
Nodes (15): checkBuildable(), ActElem, ActElemT, activateWith(), Activations, consumed(), describe(), maxTimes() (+7 more)

### Community 28 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 29 - "routes/auth.ts"
Cohesion: 0.14
Nodes (14): peek(), authRoutes, DUMMY, Email, linkAccount(), LINKS, Log, mailLink() (+6 more)

### Community 30 - "monsterDetails.ts"
Cohesion: 0.12
Nodes (14): checkCap(), Cond, CondT, RarityKey, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster() (+6 more)

### Community 31 - "with"
Cohesion: 0.12
Nodes (16): with, command_timeout, context, fingerprint, host, key, node-version, password (+8 more)

### Community 32 - "entityLevels.ts"
Cohesion: 0.19
Nodes (15): addLevel(), baseOf(), colsOf(), copyLinked(), LEVEL_TABLES, levelable(), LevelKind, levelsOf() (+7 more)

### Community 33 - "combat.ts"
Cohesion: 0.33
Nodes (13): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+5 more)

### Community 34 - "pacts.ts"
Cohesion: 0.23
Nodes (10): defaultMaxPacts(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), parties(), Role (+2 more)

### Community 35 - "postgres"
Cohesion: 0.17
Nodes (12): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, env, image, options, ports, image (+4 more)

### Community 36 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 37 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 38 - "middleware/auth.ts"
Cohesion: 0.25
Nodes (9): admin(), auth(), bearer(), dbRole(), mod(), revoked(), signToken(), staffOf() (+1 more)

### Community 39 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 40 - "publish"
Cohesion: 0.20
Nodes (10): steps, publish, contents, packages, if, needs, permissions, runs-on (+2 more)

### Community 41 - "layers.ts"
Cohesion: 0.33
Nodes (6): BURN_HOURS, canToggleAir(), cellTaken(), landable(), setAirborne(), stepEffects()

### Community 42 - "mail.ts"
Cohesion: 0.31
Nodes (7): nodemailer@6.9.16, nodemailer, Mail, outbox, sendMail(), smtpOptions(), transport()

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

### Community 47 - "admin/deposits.ts"
Cohesion: 0.29
Nodes (6): depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 48 - "jobs"
Cohesion: 0.29
Nodes (6): jobs, name, on, pull_request, push, branches

### Community 49 - "avatars.ts"
Cohesion: 0.33
Nodes (5): BACK, COLOR, DATA_URL, PATHS, raceSvg()

### Community 51 - "structRepair.ts"
Cohesion: 0.48
Nodes (5): partialRepair(), repairCost(), repairable(), repairOpts(), repairState()

### Community 52 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 53 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 54 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `characters.ts`, `gates.ts`, `market.ts`, `pool`, `route.ts`, `movement.ts`, `forum.ts`, `map.ts`, `routes/shop.ts`, `src_lib_route_z`, `items.ts`, `combatlib.ts`, `structZone.ts`, `guilds.ts`, `spells.ts`, `routes/buildings.ts`, `routes/auth.ts`, `monsterDetails.ts`, `entityLevels.ts`, `combat.ts`, `pacts.ts`, `summonXp.ts`, `structTypes.ts`, `middleware/auth.ts`, `admin/deposits.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06016731016731017 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `characters.ts`, `gates.ts`, `monsterRl.ts`, `market.ts`, `spellEffects.ts`, `world2.ts`, `forum.ts`, `map.ts`, `routes/shop.ts`, `package.json`, `security.ts`, `combatlib.ts`, `structZone.ts`, `ws.ts`, `rules.test.ts`, `xp.ts`, `combat.ts`, `layers.ts`, `mail.ts`, `clock.ts`, `game/levels.ts`, `avatars.ts`, `structRepair.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `@hono/zod-openapi` connect `route.ts` to `db.ts`, `characters.ts`, `market.ts`, `package.json`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055855855855855854 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055855855855855854 - nodes in this community are weakly interconnected._