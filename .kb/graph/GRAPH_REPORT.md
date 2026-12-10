# Graph Report - back  (2026-12-10)

## Corpus Check
- 226 files · ~222,162 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1225 nodes · 3917 edges · 42 communities (37 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `febf562d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- characters.ts
- map.ts
- gates.ts
- train.py
- src_lib_route_z
- db.ts
- routes/shop.ts
- monsterAi.ts
- with
- terrain.ts
- market.ts
- movement.ts
- admin.ts
- admin/monsters.ts
- package.json
- world2.ts
- spells.ts
- forum.ts
- security.ts
- spellEffects.ts
- combat.ts
- fail
- structZone.ts
- routes/auth.ts
- attackModes.ts
- admin/buildings.ts
- routes/buildings.ts
- bugReports.ts
- monsterDetails.ts
- route.ts
- google.ts
- ranking.ts
- summonXp.ts
- compilerOptions
- structActivation.ts
- clock.ts
- game/levels.ts
- airToggle.test.ts
- AGENTS.md — ia_agent / back
- batchDec4.test.ts
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 105 edges
3. `terrain()` - 55 edges
4. `log()` - 47 edges
5. `pool` - 40 edges
6. `router()` - 40 edges
7. `def()` - 38 edges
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
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts

## Import Cycles
- 2-file cycle: `src/game/monsterAi.ts -> src/game/monsterRl.ts -> src/game/monsterAi.ts`

## Communities (42 total, 5 thin omitted)

### Community 0 - "characters.ts"
Cohesion: 0.06
Nodes (64): bagRoom(), enforceCaps(), monsterDeath(), scheduleRespawn(), structAttackedXp(), bumpContent(), cfgNum(), divineCap() (+56 more)

### Community 1 - "map.ts"
Cohesion: 0.05
Nodes (65): activate(), Activation, checkActivation(), describeActivation(), Group, groupMissing(), GroupT, hasActivation() (+57 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (53): regenDeposits(), expireBuffs(), checkBuildable(), checkPactRealm(), doors(), facing(), FACTIONS, FOREVER (+45 more)

### Community 3 - "train.py"
Cohesion: 0.08
Nodes (28): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), health(), hit_chance() (+20 more)

### Community 4 - "src_lib_route_z"
Cohesion: 0.06
Nodes (53): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), FAITH_DEFAULT, FaithCfg (+45 more)

### Community 6 - "routes/shop.ts"
Cohesion: 0.07
Nodes (39): assertCap(), checkEntityCost(), monsterOnMap(), applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk() (+31 more)

### Community 7 - "monsterAi.ts"
Cohesion: 0.08
Nodes (44): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST, BOOST_HP, Cell (+36 more)

### Community 8 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 9 - "terrain.ts"
Cohesion: 0.08
Nodes (26): ioredis, CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID (+18 more)

### Community 10 - "market.ts"
Cohesion: 0.08
Nodes (33): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+25 more)

### Community 11 - "movement.ts"
Cohesion: 0.10
Nodes (33): BURN_HOURS, ignite(), actorAir(), freeMoves(), stepEffects(), blockedMsg(), isWater(), onLand() (+25 more)

### Community 12 - "admin.ts"
Cohesion: 0.08
Nodes (30): invalidateTiles(), audit(), P(), adminRoutes, coreRoutes, RESCATALOG, SCROLL, depositRoutes (+22 more)

### Community 13 - "admin/monsters.ts"
Cohesion: 0.10
Nodes (26): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+18 more)

### Community 14 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 15 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 16 - "spells.ts"
Cohesion: 0.12
Nodes (23): actorEnt(), applyDamage(), loadTarget(), raceDmg(), targetAt(), checkPeace(), peaceMsg(), zoneAt() (+15 more)

### Community 17 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 18 - "security.ts"
Cohesion: 0.11
Nodes (20): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, botCheck(), clientIp(), COMMON, hit() (+12 more)

### Community 19 - "spellEffects.ts"
Cohesion: 0.14
Nodes (18): Target, BoostSpell, spellFamily(), ZoneSpell, rng, AllyCfg, Base, Effects (+10 more)

### Community 20 - "combat.ts"
Cohesion: 0.22
Nodes (18): effAir(), perceive(), monsterSpells(), statGain(), summonLoco(), actorElevation(), attackRange(), dist3() (+10 more)

### Community 21 - "fail"
Cohesion: 0.22
Nodes (17): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+9 more)

### Community 22 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 23 - "routes/auth.ts"
Cohesion: 0.15
Nodes (15): b64(), issueChallenge(), leadingZeroBits(), passwordBits(), passwordClasses(), passwordProblems(), peek(), RULES (+7 more)

### Community 24 - "attackModes.ts"
Cohesion: 0.18
Nodes (14): checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind, BLOCKING (+6 more)

### Community 25 - "admin/buildings.ts"
Cohesion: 0.17
Nodes (14): Activations, checkActivations(), buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType() (+6 more)

### Community 26 - "routes/buildings.ts"
Cohesion: 0.19
Nodes (13): partialRepair(), repairCost(), SPELLS_OF, AFFECTS_LABEL, canInteract(), ownerOnly(), SCOPE_LABEL, SCOPES (+5 more)

### Community 27 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 28 - "monsterDetails.ts"
Cohesion: 0.15
Nodes (13): assertRarity(), DEFAULT_RARITIES, rarities(), RarityKey, REQUIRED_RARITIES, checkSummon(), LINK_TBL, monsterDetailRoutes (+5 more)

### Community 29 - "route.ts"
Cohesion: 0.20
Nodes (8): @hono/zod-openapi, pool, def(), router(), broadcastAll(), craft, RACE_FR, messages

### Community 30 - "google.ts"
Cohesion: 0.26
Nodes (9): hono, signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes (+1 more)

### Community 31 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 32 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 33 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 34 - "structActivation.ts"
Cohesion: 0.33
Nodes (9): ActElem, ActElemT, activateWith(), consumed(), describe(), maxTimes(), missing(), openUntil() (+1 more)

### Community 35 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 36 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 38 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `characters.ts`, `map.ts`, `gates.ts`, `src_lib_route_z`, `db.ts`, `routes/shop.ts`, `market.ts`, `movement.ts`, `admin.ts`, `admin/monsters.ts`, `spells.ts`, `forum.ts`, `combat.ts`, `structZone.ts`, `routes/auth.ts`, `attackModes.ts`, `admin/buildings.ts`, `routes/buildings.ts`, `bugReports.ts`, `monsterDetails.ts`, `route.ts`, `google.ts`, `ranking.ts`, `summonXp.ts`, `structActivation.ts`, `HttpError`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05526675786593707 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `characters.ts`, `map.ts`, `gates.ts`, `src_lib_route_z`, `routes/shop.ts`, `monsterAi.ts`, `terrain.ts`, `movement.ts`, `package.json`, `world2.ts`, `spells.ts`, `forum.ts`, `spellEffects.ts`, `combat.ts`, `structZone.ts`, `routes/auth.ts`, `routes/buildings.ts`, `google.ts`, `ranking.ts`, `clock.ts`, `game/levels.ts`, `airToggle.test.ts`, `batchDec4.test.ts`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `map.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05258033106134372 - nodes in this community are weakly interconnected._
- **Why does `pool` connect `route.ts` to `characters.ts`, `map.ts`, `gates.ts`, `src_lib_route_z`, `db.ts`, `routes/shop.ts`, `monsterAi.ts`, `movement.ts`, `admin.ts`, `admin/monsters.ts`, `forum.ts`, `security.ts`, `fail`, `routes/auth.ts`, `admin/buildings.ts`, `bugReports.ts`, `monsterDetails.ts`, `google.ts`, `ranking.ts`, `clock.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.060882800608828 - nodes in this community are weakly interconnected._
- **Should `train.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07837301587301587 - nodes in this community are weakly interconnected._