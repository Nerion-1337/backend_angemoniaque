# Graph Report - back  (2026-12-16)

## Corpus Check
- 239 files · ~288,442 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1291 nodes · 4142 edges · 50 communities (44 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `51928b24`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- combat.ts
- sim.py
- gates.ts
- monsterAi.ts
- db.ts
- with
- terrain.ts
- market.ts
- admin/buildings.ts
- route.ts
- spells.ts
- races.ts
- package.json
- src_lib_route_z
- world2.ts
- forum.ts
- fail
- routes/buildings.ts
- security.ts
- spellEffects.ts
- monsterSpells.ts
- routes/shop.ts
- routes/auth.ts
- ws.ts
- routes/divine.ts
- entityLevels.ts
- activation.ts
- structZone.ts
- combatlib.ts
- rules.test.ts
- xp.ts
- characters.ts
- rankUp.ts
- loadTarget
- spawn.ts
- summonXp.ts
- P
- google.ts
- compilerOptions
- summonGear.ts
- clock.ts
- game/levels.ts
- middleware/auth.ts
- airToggle.test.ts
- avatars.ts
- AGENTS.md — ia_agent / back
- integration/security.test.ts
- batchDec4.test.ts
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 157 edges
2. `vitest` - 112 edges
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
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts

## Import Cycles
- 2-file cycle: `src/game/monsterAi.ts -> src/game/monsterRl.ts -> src/game/monsterAi.ts`

## Communities (50 total, 6 thin omitted)

### Community 0 - "combat.ts"
Cohesion: 0.05
Nodes (70): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+62 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (59): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+51 more)

### Community 3 - "monsterAi.ts"
Cohesion: 0.06
Nodes (58): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen (+50 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "terrain.ts"
Cohesion: 0.08
Nodes (25): ioredis, CODES, FEATURES, H, ROWS, W, BURN_DAMAGE, BY_CODE (+17 more)

### Community 7 - "market.ts"
Cohesion: 0.10
Nodes (31): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+23 more)

### Community 8 - "admin/buildings.ts"
Cohesion: 0.08
Nodes (32): Cond, bumpContent(), RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras() (+24 more)

### Community 9 - "route.ts"
Cohesion: 0.08
Nodes (28): @hono/zod-openapi, assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, tx() (+20 more)

### Community 10 - "spells.ts"
Cohesion: 0.10
Nodes (31): bagRoom(), checkPeace(), peaceMsg(), isAirLoco(), Effects, castSummon(), copyBuilding(), ride() (+23 more)

### Community 11 - "races.ts"
Cohesion: 0.07
Nodes (30): checkActivation(), checkReq(), Requirements, checkKit(), grantKit(), Kit, KitT, resourceExists() (+22 more)

### Community 12 - "package.json"
Cohesion: 0.07
Nodes (34): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, nodemailer@6.9.16, pg@^8 (+26 more)

### Community 13 - "src_lib_route_z"
Cohesion: 0.11
Nodes (25): pool, audit(), adminRoutes, bestiaryRoutes, InstAi, Place, coreRoutes, RESCATALOG (+17 more)

### Community 14 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 15 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 16 - "fail"
Cohesion: 0.12
Nodes (20): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), stat(), god(), ALL (+12 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.13
Nodes (23): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+15 more)

### Community 18 - "security.ts"
Cohesion: 0.13
Nodes (24): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+16 more)

### Community 19 - "spellEffects.ts"
Cohesion: 0.13
Nodes (20): checkCap(), CondT, hasCond(), missingCond(), payCond(), AllyCfg, allyCfgs(), Base (+12 more)

### Community 20 - "monsterSpells.ts"
Cohesion: 0.16
Nodes (20): raceDmg(), Target, checkBuildable(), zoneAt(), act(), BoostSpell, castMonsterSpell(), monsterSpells() (+12 more)

### Community 21 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 22 - "routes/auth.ts"
Cohesion: 0.12
Nodes (16): Mail, outbox, sendMail(), transport(), authRoutes, DUMMY, Email, linkAccount() (+8 more)

### Community 23 - "ws.ts"
Cohesion: 0.12
Nodes (12): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+4 more)

### Community 24 - "routes/divine.ts"
Cohesion: 0.17
Nodes (13): cfgNum(), DEAD_MAP, deathLoss(), grantDivine(), held(), KIND, refreshSurcharge(), required() (+5 more)

### Community 25 - "entityLevels.ts"
Cohesion: 0.17
Nodes (18): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+10 more)

### Community 26 - "activation.ts"
Cohesion: 0.26
Nodes (16): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest() (+8 more)

### Community 27 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 28 - "combatlib.ts"
Cohesion: 0.20
Nodes (9): applyDamage(), monsterDeath(), scheduleRespawn(), structAttackedXp(), die(), chargeUpkeeps(), recallSummon(), gainXp() (+1 more)

### Community 29 - "rules.test.ts"
Cohesion: 0.14
Nodes (14): pathCost(), RARE3, RES3_BY_ID, RESOURCES3, GROUPS, RES_BY_ID, RESOURCES, canUseDivineEnergy() (+6 more)

### Community 30 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 31 - "characters.ts"
Cohesion: 0.19
Nodes (12): enforceCaps(), deleteCharacter(), MODES, computeCharacterDamage(), UPGRADABLE, gearStats(), maxSummons(), statBreakdown() (+4 more)

### Community 32 - "rankUp.ts"
Cohesion: 0.22
Nodes (13): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, nextRank() (+5 more)

### Community 33 - "loadTarget"
Cohesion: 0.22
Nodes (6): loadTarget(), targetAt(), shieldsBuilding(), shieldTick(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 34 - "spawn.ts"
Cohesion: 0.29
Nodes (10): divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), CAPITAL, freeCell(), reincarnateDue() (+2 more)

### Community 35 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 36 - "P"
Cohesion: 0.18
Nodes (8): P(), ownSummon(), Body, bugReports, MAX_BYTES, MAX_IMAGES, Msg, ownReport()

### Community 37 - "google.ts"
Cohesion: 0.25
Nodes (7): signToken(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 38 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 39 - "summonGear.ts"
Cohesion: 0.33
Nodes (8): equipLockH(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH(), summonSlots(), unequipSummon()

### Community 40 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 41 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 42 - "middleware/auth.ts"
Cohesion: 0.33
Nodes (7): admin(), auth(), bearer(), dbRole(), mod(), revoked(), staffOf()

### Community 44 - "avatars.ts"
Cohesion: 0.33
Nodes (5): BACK, COLOR, DATA_URL, PATHS, raceSvg()

### Community 45 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `combat.ts`, `gates.ts`, `db.ts`, `market.ts`, `admin/buildings.ts`, `route.ts`, `spells.ts`, `races.ts`, `src_lib_route_z`, `forum.ts`, `routes/buildings.ts`, `spellEffects.ts`, `monsterSpells.ts`, `routes/shop.ts`, `routes/auth.ts`, `ws.ts`, `routes/divine.ts`, `entityLevels.ts`, `activation.ts`, `structZone.ts`, `characters.ts`, `rankUp.ts`, `spawn.ts`, `summonXp.ts`, `P`, `google.ts`, `summonGear.ts`, `middleware/auth.ts`, `HttpError`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.054336468129571575 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `combat.ts`, `gates.ts`, `monsterAi.ts`, `terrain.ts`, `market.ts`, `admin/buildings.ts`, `package.json`, `world2.ts`, `forum.ts`, `fail`, `routes/buildings.ts`, `security.ts`, `spellEffects.ts`, `monsterSpells.ts`, `routes/shop.ts`, `routes/divine.ts`, `structZone.ts`, `combatlib.ts`, `rules.test.ts`, `xp.ts`, `loadTarget`, `google.ts`, `clock.ts`, `game/levels.ts`, `airToggle.test.ts`, `avatars.ts`, `integration/security.test.ts`, `batchDec4.test.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `pool` connect `src_lib_route_z` to `combat.ts`, `gates.ts`, `monsterAi.ts`, `db.ts`, `market.ts`, `admin/buildings.ts`, `route.ts`, `spells.ts`, `races.ts`, `forum.ts`, `routes/shop.ts`, `routes/auth.ts`, `ws.ts`, `routes/divine.ts`, `entityLevels.ts`, `characters.ts`, `loadTarget`, `P`, `google.ts`, `clock.ts`, `middleware/auth.ts`, `integration/security.test.ts`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061381074168797956 - nodes in this community are weakly interconnected._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06057945566286216 - nodes in this community are weakly interconnected._