# Graph Report - back  (2026-12-24)

## Corpus Check
- 248 files · ~296,599 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1346 nodes · 4303 edges · 57 communities (52 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `68eee18b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- market.ts
- sim.py
- spells.ts
- monsterAi.ts
- log
- db.ts
- movement.ts
- pool
- terrain.ts
- admin/buildings.ts
- route.ts
- package.json
- src_lib_route_z
- world2.ts
- forum.ts
- fail
- combatlib.ts
- routes/shop.ts
- google.ts
- routes/auth.ts
- structZone.ts
- admin/faithPact.ts
- tick.ts
- combat.ts
- ws.ts
- xp.ts
- security.ts
- routes/buildings.ts
- pacts.ts
- characters.ts
- with
- entityLevels.ts
- game/faithPact.ts
- gates.ts
- attackModes.ts
- postgres
- logins.ts
- ranking.ts
- rules.test.ts
- summonXp.ts
- structTypes.ts
- compilerOptions
- publish
- rules.ts
- monsterDetails.ts
- mail.ts
- game/levels.ts
- middleware/auth.ts
- deploy
- test
- spellTick.ts
- airToggle.test.ts
- jobs
- shields.ts
- structRepair.ts
- AGENTS.md — ia_agent / back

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

## Communities (57 total, 5 thin omitted)

### Community 0 - "market.ts"
Cohesion: 0.05
Nodes (65): activate(), describeActivation(), Group, groupMissing(), hasActivation(), bagState(), chestCols(), ChestKind (+57 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 2 - "spells.ts"
Cohesion: 0.06
Nodes (63): bagRoom(), Target, divineCap(), checkPeace(), peaceMsg(), zoneAt(), canToggleAir(), cellTaken() (+55 more)

### Community 3 - "monsterAi.ts"
Cohesion: 0.06
Nodes (55): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen (+47 more)

### Community 4 - "log"
Cohesion: 0.07
Nodes (43): monsterDeath(), equipLockH(), applySpec(), DEAD_MAP, die(), grantDivine(), held(), KIND (+35 more)

### Community 5 - "db.ts"
Cohesion: 0.11
Nodes (3): ioredis, vitest, HttpError

### Community 6 - "movement.ts"
Cohesion: 0.08
Nodes (38): BURN_HOURS, ignite(), actorAir(), freeMoves(), stepEffects(), blockedMsg(), isWater(), mountPassives() (+30 more)

### Community 7 - "pool"
Cohesion: 0.08
Nodes (33): pool, bumpContent(), dropLevel(), audit(), adminRoutes, bestiaryRoutes, InstAi, Place (+25 more)

### Community 8 - "terrain.ts"
Cohesion: 0.08
Nodes (26): CODES, FEATURES, H, ROWS, W, BURN_DAMAGE, BY_CODE, CELLS (+18 more)

### Community 9 - "admin/buildings.ts"
Cohesion: 0.08
Nodes (33): assertRarity(), RarityKey, RespawnLimit, checkActivations(), Building, buildingRoutes, linkPortal(), colsOf() (+25 more)

### Community 10 - "route.ts"
Cohesion: 0.10
Nodes (24): @hono/zod-openapi, tx(), def(), P(), router(), ownSummon(), checkCos(), Cos (+16 more)

### Community 11 - "package.json"
Cohesion: 0.08
Nodes (32): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+24 more)

### Community 12 - "src_lib_route_z"
Cohesion: 0.10
Nodes (26): Activation, checkActivation(), GroupT, WORLD, checkReq(), checkKit(), Kit, KitT (+18 more)

### Community 13 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 14 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 15 - "fail"
Cohesion: 0.12
Nodes (20): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), account(), god(), ALL (+12 more)

### Community 16 - "combatlib.ts"
Cohesion: 0.12
Nodes (9): structureBonus(), applyDamage(), loadTarget(), raceDmg(), scheduleRespawn(), structAttackedXp(), targetAt(), SHIFTS (+1 more)

### Community 17 - "routes/shop.ts"
Cohesion: 0.16
Nodes (22): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), STORAGE (+14 more)

### Community 18 - "google.ts"
Cohesion: 0.13
Nodes (11): pg, env, WEAK, signToken(), baseUrl(), callbackUrl(), googleAccount(), googleCfg() (+3 more)

### Community 19 - "routes/auth.ts"
Cohesion: 0.12
Nodes (19): botCheck(), hit(), matches(), on(), rateLimit(), rateOn(), authRoutes, DUMMY (+11 more)

### Community 20 - "structZone.ts"
Cohesion: 0.20
Nodes (19): affectsTargets(), acts(), affected(), AFFECTS, AFFECTS_LABEL, Aud, audOf(), AURA_STATS (+11 more)

### Community 21 - "admin/faithPact.ts"
Cohesion: 0.17
Nodes (16): cfgAll(), PactCfg, pactCfg(), STATS, GateBonus, gateBonus(), pairKey(), raceBlock() (+8 more)

### Community 22 - "tick.ts"
Cohesion: 0.23
Nodes (18): cfgNum(), regenDeposits(), expireBuffs(), checkPactRealm(), doors(), realmsOff(), realmSql(), realmStatus() (+10 more)

### Community 23 - "combat.ts"
Cohesion: 0.24
Nodes (17): effAir(), actor(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation() (+9 more)

### Community 24 - "ws.ts"
Cohesion: 0.15
Nodes (13): app, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap() (+5 more)

### Community 25 - "xp.ts"
Cohesion: 0.19
Nodes (17): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), gainXp(), hitXp() (+9 more)

### Community 26 - "security.ts"
Cohesion: 0.18
Nodes (16): b64(), COMMON, issueChallenge(), leadingZeroBits(), mem, passwordBits(), passwordClasses(), passwordProblems() (+8 more)

### Community 27 - "routes/buildings.ts"
Cohesion: 0.20
Nodes (15): checkBuildable(), ActElem, ActElemT, activateWith(), Activations, consumed(), describe(), maxTimes() (+7 more)

### Community 28 - "pacts.ts"
Cohesion: 0.17
Nodes (13): enforceCaps(), defaultMaxPacts(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf() (+5 more)

### Community 29 - "characters.ts"
Cohesion: 0.16
Nodes (14): enemyIntel(), monsterDamage(), perceive(), deleteCharacter(), computeCharacterDamage(), UPGRADABLE, grantKit(), gearStats() (+6 more)

### Community 30 - "with"
Cohesion: 0.12
Nodes (16): with, command_timeout, context, fingerprint, host, key, node-version, password (+8 more)

### Community 31 - "entityLevels.ts"
Cohesion: 0.19
Nodes (15): addLevel(), baseOf(), colsOf(), copyLinked(), LEVEL_TABLES, levelable(), LevelKind, levelsOf() (+7 more)

### Community 32 - "game/faithPact.ts"
Cohesion: 0.19
Nodes (14): applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg(), FaithCfgT (+6 more)

### Community 33 - "gates.ts"
Cohesion: 0.16
Nodes (12): deathLoss(), facing(), FACTIONS, FOREVER, pactRealm(), Realm, REALM_LABEL, CAPS (+4 more)

### Community 34 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 35 - "postgres"
Cohesion: 0.17
Nodes (12): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, env, image, options, ports, image (+4 more)

### Community 36 - "logins.ts"
Cohesion: 0.24
Nodes (9): maxmind@5.1.1, maxmind, db(), isPrivateIp(), locate(), parseUA(), plainIp(), recordLogin() (+1 more)

### Community 37 - "ranking.ts"
Cohesion: 0.21
Nodes (6): BACK, COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 38 - "rules.test.ts"
Cohesion: 0.22
Nodes (9): RARE3, RES3_BY_ID, RESOURCES3, canUseDivineEnergy(), computeHitChance(), pathEnergy(), routeEnergy(), find() (+1 more)

### Community 39 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 40 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 41 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 42 - "publish"
Cohesion: 0.20
Nodes (10): steps, publish, contents, packages, if, needs, permissions, runs-on (+2 more)

### Community 44 - "monsterDetails.ts"
Cohesion: 0.20
Nodes (8): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL

### Community 45 - "mail.ts"
Cohesion: 0.31
Nodes (7): nodemailer@6.9.16, nodemailer, Mail, outbox, sendMail(), smtpOptions(), transport()

### Community 46 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 47 - "middleware/auth.ts"
Cohesion: 0.33
Nodes (7): admin(), auth(), bearer(), dbRole(), mod(), revoked(), staffOf()

### Community 48 - "deploy"
Cohesion: 0.25
Nodes (8): cancel-in-progress, group, concurrency, environment, if, needs, runs-on, deploy

### Community 49 - "test"
Cohesion: 0.25
Nodes (8): DATABASE_URL, PGPASSWORD, REDIS_URL, test, run, env, runs-on, steps

### Community 52 - "jobs"
Cohesion: 0.29
Nodes (6): jobs, name, on, pull_request, push, branches

### Community 54 - "structRepair.ts"
Cohesion: 0.48
Nodes (5): partialRepair(), repairCost(), repairable(), repairOpts(), repairState()

### Community 55 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `market.ts`, `spells.ts`, `log`, `db.ts`, `movement.ts`, `pool`, `admin/buildings.ts`, `route.ts`, `src_lib_route_z`, `forum.ts`, `routes/shop.ts`, `google.ts`, `routes/auth.ts`, `structZone.ts`, `admin/faithPact.ts`, `tick.ts`, `combat.ts`, `routes/buildings.ts`, `pacts.ts`, `characters.ts`, `entityLevels.ts`, `game/faithPact.ts`, `gates.ts`, `attackModes.ts`, `ranking.ts`, `summonXp.ts`, `structTypes.ts`, `monsterDetails.ts`, `middleware/auth.ts`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05277777777777778 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `market.ts`, `spells.ts`, `monsterAi.ts`, `log`, `movement.ts`, `pool`, `terrain.ts`, `package.json`, `world2.ts`, `forum.ts`, `fail`, `combatlib.ts`, `routes/shop.ts`, `google.ts`, `structZone.ts`, `tick.ts`, `combat.ts`, `ws.ts`, `xp.ts`, `security.ts`, `gates.ts`, `logins.ts`, `ranking.ts`, `rules.test.ts`, `rules.ts`, `mail.ts`, `game/levels.ts`, `spellTick.ts`, `airToggle.test.ts`, `structRepair.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `market.ts`, `spells.ts`, `monsterAi.ts`, `db.ts`, `movement.ts`, `pool`, `rules.test.ts`, `rules.ts`, `world2.ts`, `game/levels.ts`, `combatlib.ts`, `spellTick.ts`, `airToggle.test.ts`, `routes/buildings.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `spells.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06322624743677376 - nodes in this community are weakly interconnected._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06448412698412699 - nodes in this community are weakly interconnected._