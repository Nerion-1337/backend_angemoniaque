# Graph Report - back  (2026-12-24)

## Corpus Check
- 245 files · ~293,160 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1329 nodes · 4231 edges · 55 communities (49 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `455bcd89`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- market.ts
- sim.py
- db.ts
- characters.ts
- routes/buildings.ts
- movement.ts
- monsterRl.ts
- terrain.ts
- admin/buildings.ts
- monsterAi.ts
- structZone.ts
- package.json
- world2.ts
- combat.ts
- forum.ts
- route.ts
- fail
- spells.ts
- src_lib_route_z
- races.ts
- combatlib.ts
- google.ts
- pool
- routes/auth.ts
- game/faithPact.ts
- spawn.ts
- routes/divine.ts
- admin/faithPact.ts
- tick.ts
- ws.ts
- security.ts
- spellEffects.ts
- xp.ts
- with
- pacts.ts
- craft.ts
- postgres
- logins.ts
- monsterDetails.ts
- compilerOptions
- publish
- mail.ts
- game/levels.ts
- middleware/auth.ts
- deploy
- test
- gatesRules.test.ts
- airToggle.test.ts
- jobs
- avatars.ts
- AGENTS.md — ia_agent / back
- batchDec4.test.ts
- upkeep.ts
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 160 edges
2. `vitest` - 117 edges
3. `terrain()` - 55 edges
4. `log()` - 48 edges
5. `pool` - 43 edges
6. `router()` - 41 edges
7. `def()` - 39 edges
8. `P()` - 35 edges
9. `loadTarget()` - 26 edges
10. `tx()` - 26 edges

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

## Communities (55 total, 6 thin omitted)

### Community 0 - "market.ts"
Cohesion: 0.06
Nodes (65): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState() (+57 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 3 - "characters.ts"
Cohesion: 0.06
Nodes (53): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+45 more)

### Community 4 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (48): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+40 more)

### Community 5 - "movement.ts"
Cohesion: 0.08
Nodes (39): BURN_HOURS, ignite(), actorAir(), canToggleAir(), effAir(), landable(), setAirborne(), freeMoves() (+31 more)

### Community 6 - "monsterRl.ts"
Cohesion: 0.08
Nodes (40): Action, AiConfig, cheb(), decide(), Enemy, eu2(), HEALTH_ORDER, Intel (+32 more)

### Community 7 - "terrain.ts"
Cohesion: 0.08
Nodes (24): ioredis, CODES, FEATURES, H, ROWS, W, RESOURCES, BY_CODE (+16 more)

### Community 8 - "admin/buildings.ts"
Cohesion: 0.08
Nodes (30): RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), kindOf() (+22 more)

### Community 9 - "monsterAi.ts"
Cohesion: 0.10
Nodes (31): raceDmg(), Target, act(), AI_DEFAULTS, AiCfg, aiConfig(), aiModeOf(), ATTACK_COST (+23 more)

### Community 10 - "structZone.ts"
Cohesion: 0.14
Nodes (25): loadTarget(), targetAt(), shieldsBuilding(), shieldTick(), affectsTargets(), applyEffects(), isHarmful(), triggerItemSpells() (+17 more)

### Community 11 - "package.json"
Cohesion: 0.08
Nodes (32): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+24 more)

### Community 12 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 13 - "combat.ts"
Cohesion: 0.15
Nodes (25): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+17 more)

### Community 14 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 15 - "route.ts"
Cohesion: 0.12
Nodes (19): @hono/zod-openapi, tx(), def(), P(), router(), checkCos(), Cos, Image (+11 more)

### Community 16 - "fail"
Cohesion: 0.12
Nodes (20): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), kindOf(), god(), ALL (+12 more)

### Community 17 - "spells.ts"
Cohesion: 0.14
Nodes (23): bagRoom(), checkBuildable(), checkPeace(), FACTIONS, FOREVER, peaceMsg(), Realm, REALM_LABEL (+15 more)

### Community 18 - "src_lib_route_z"
Cohesion: 0.10
Nodes (21): adminRoutes, coreRoutes, RESCATALOG, SCROLL, levelRoutes, spellRoutes, account(), Edit (+13 more)

### Community 19 - "races.ts"
Cohesion: 0.10
Nodes (21): checkActivation(), checkReq(), checkKit(), resourceExists(), check(), depositRoutes, KIND_FR, named() (+13 more)

### Community 20 - "combatlib.ts"
Cohesion: 0.18
Nodes (19): enforceCaps(), applyDamage(), monsterDeath(), scheduleRespawn(), structAttackedXp(), die(), computeCharacterDamage(), gearStats() (+11 more)

### Community 21 - "google.ts"
Cohesion: 0.13
Nodes (11): pg, env, WEAK, signToken(), baseUrl(), callbackUrl(), googleAccount(), googleCfg() (+3 more)

### Community 22 - "pool"
Cohesion: 0.17
Nodes (14): pool, bumpContent(), isAirLoco(), BerserkWhen, audit(), badCell(), bestiaryRoutes, InstAi (+6 more)

### Community 23 - "routes/auth.ts"
Cohesion: 0.12
Nodes (19): botCheck(), hit(), matches(), on(), rateLimit(), rateOn(), authRoutes, DUMMY (+11 more)

### Community 24 - "game/faithPact.ts"
Cohesion: 0.14
Nodes (20): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg() (+12 more)

### Community 25 - "spawn.ts"
Cohesion: 0.16
Nodes (14): divineCap(), cellTaken(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), CAPITAL, freeCell() (+6 more)

### Community 26 - "routes/divine.ts"
Cohesion: 0.18
Nodes (15): cfgNum(), applySpec(), DEAD_MAP, grantDivine(), held(), KIND, refreshSurcharge(), required() (+7 more)

### Community 27 - "admin/faithPact.ts"
Cohesion: 0.12
Nodes (14): equipLockH(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, summonLockH() (+6 more)

### Community 28 - "tick.ts"
Cohesion: 0.22
Nodes (18): regenDeposits(), expireBuffs(), checkPactRealm(), doors(), realmsOff(), realmSql(), realmStatus(), syncGates() (+10 more)

### Community 29 - "ws.ts"
Cohesion: 0.15
Nodes (13): app, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap() (+5 more)

### Community 30 - "security.ts"
Cohesion: 0.18
Nodes (16): b64(), COMMON, issueChallenge(), leadingZeroBits(), mem, passwordBits(), passwordClasses(), passwordProblems() (+8 more)

### Community 31 - "spellEffects.ts"
Cohesion: 0.16
Nodes (14): AllyCfg, allyCfgs(), Base, expireMonsterBuffs(), hasEffects(), isAlly(), keepTarget(), MONSTER_CAPS (+6 more)

### Community 32 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 33 - "with"
Cohesion: 0.12
Nodes (16): with, command_timeout, context, fingerprint, host, key, node-version, password (+8 more)

### Community 34 - "pacts.ts"
Cohesion: 0.19
Nodes (12): defaultMaxPacts(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts (+4 more)

### Community 35 - "craft.ts"
Cohesion: 0.18
Nodes (9): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), CAPS, craft (+1 more)

### Community 36 - "postgres"
Cohesion: 0.17
Nodes (12): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, env, image, options, ports, image (+4 more)

### Community 37 - "logins.ts"
Cohesion: 0.24
Nodes (9): maxmind@5.1.1, maxmind, db(), isPrivateIp(), locate(), parseUA(), plainIp(), recordLogin() (+1 more)

### Community 38 - "monsterDetails.ts"
Cohesion: 0.18
Nodes (9): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, SUMMON_SQL, GROUP (+1 more)

### Community 39 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 40 - "publish"
Cohesion: 0.20
Nodes (10): steps, publish, contents, packages, if, needs, permissions, runs-on (+2 more)

### Community 41 - "mail.ts"
Cohesion: 0.31
Nodes (7): nodemailer@6.9.16, nodemailer, Mail, outbox, sendMail(), smtpOptions(), transport()

### Community 42 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 43 - "middleware/auth.ts"
Cohesion: 0.33
Nodes (7): admin(), auth(), bearer(), dbRole(), mod(), revoked(), staffOf()

### Community 44 - "deploy"
Cohesion: 0.25
Nodes (8): cancel-in-progress, group, concurrency, environment, if, needs, runs-on, deploy

### Community 45 - "test"
Cohesion: 0.25
Nodes (8): DATABASE_URL, PGPASSWORD, REDIS_URL, test, run, env, runs-on, steps

### Community 46 - "gatesRules.test.ts"
Cohesion: 0.29
Nodes (7): deathLoss(), facing(), pactRealm(), d(), later, soon, world()

### Community 48 - "jobs"
Cohesion: 0.29
Nodes (6): jobs, name, on, pull_request, push, branches

### Community 49 - "avatars.ts"
Cohesion: 0.33
Nodes (5): BACK, COLOR, DATA_URL, PATHS, raceSvg()

### Community 50 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `market.ts`, `db.ts`, `characters.ts`, `routes/buildings.ts`, `movement.ts`, `admin/buildings.ts`, `structZone.ts`, `combat.ts`, `forum.ts`, `route.ts`, `spells.ts`, `src_lib_route_z`, `races.ts`, `combatlib.ts`, `google.ts`, `pool`, `routes/auth.ts`, `game/faithPact.ts`, `spawn.ts`, `routes/divine.ts`, `admin/faithPact.ts`, `tick.ts`, `pacts.ts`, `craft.ts`, `monsterDetails.ts`, `middleware/auth.ts`, `HttpError`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05570611261668172 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `market.ts`, `characters.ts`, `routes/buildings.ts`, `movement.ts`, `monsterRl.ts`, `terrain.ts`, `monsterAi.ts`, `structZone.ts`, `package.json`, `world2.ts`, `combat.ts`, `forum.ts`, `fail`, `google.ts`, `pool`, `spawn.ts`, `routes/divine.ts`, `tick.ts`, `ws.ts`, `security.ts`, `spellEffects.ts`, `xp.ts`, `logins.ts`, `mail.ts`, `game/levels.ts`, `gatesRules.test.ts`, `airToggle.test.ts`, `avatars.ts`, `batchDec4.test.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `@hono/zod-openapi` connect `route.ts` to `characters.ts`, `market.ts`, `db.ts`, `package.json`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09698189134808853 - nodes in this community are weakly interconnected._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05704365079365079 - nodes in this community are weakly interconnected._