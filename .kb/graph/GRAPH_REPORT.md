# Graph Report - back  (2026-12-11)

## Corpus Check
- 228 files · ~281,619 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1240 nodes · 3952 edges · 52 communities (47 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d4bd088e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- gates.ts
- movement.ts
- train.py
- market.ts
- routes/buildings.ts
- db.ts
- src_lib_route_z
- with
- monsterRl.ts
- terrain.ts
- fail
- world2.ts
- forum.ts
- admin/buildings.ts
- pool
- rules.ts
- security.ts
- content.ts
- package.json
- combatlib.ts
- game/deposits.ts
- routes/shop.ts
- monsterAi.ts
- spawn.ts
- log
- route.ts
- xp.ts
- spellEffects.ts
- routes/auth.ts
- ws.ts
- races.ts
- combat.ts
- entityLevels.ts
- monsterSpells.ts
- rankUp.ts
- activation.ts
- spells.ts
- characters.ts
- compilerOptions
- google.ts
- clock.ts
- game/levels.ts
- bugReports.ts
- spellTick.ts
- middleware/auth.ts
- airToggle.test.ts
- raceEvolution.ts
- AGENTS.md — ia_agent / back
- scripts
- batchDec4.test.ts
- combat-realtime.test.ts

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

## Communities (52 total, 5 thin omitted)

### Community 0 - "gates.ts"
Cohesion: 0.06
Nodes (66): cfgAll(), regenDeposits(), deathLoss(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+58 more)

### Community 1 - "movement.ts"
Cohesion: 0.06
Nodes (53): Ent, monsterModes(), restrictions(), ATTACK_LABEL, AttackKind, BLOCKING, occupiableAt(), structureBonus() (+45 more)

### Community 2 - "train.py"
Cohesion: 0.07
Nodes (30): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), health(), hit_chance() (+22 more)

### Community 3 - "market.ts"
Cohesion: 0.06
Nodes (44): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+36 more)

### Community 4 - "routes/buildings.ts"
Cohesion: 0.07
Nodes (43): checkBuildable(), shieldsBuilding(), shieldTick(), affectsTargets(), ActElem, ActElemT, activateWith(), Activations (+35 more)

### Community 5 - "db.ts"
Cohesion: 0.09
Nodes (4): vitest, HttpError, combat, spells

### Community 6 - "src_lib_route_z"
Cohesion: 0.07
Nodes (39): dropLevel(), LEVEL_TABLES, LevelKind, isAirLoco(), BerserkWhen, audit(), router(), adminRoutes (+31 more)

### Community 7 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 8 - "monsterRl.ts"
Cohesion: 0.09
Nodes (37): Action, AiConfig, cheb(), decide(), Enemy, eu2(), HEALTH_ORDER, legitFoes() (+29 more)

### Community 9 - "terrain.ts"
Cohesion: 0.08
Nodes (25): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+17 more)

### Community 10 - "fail"
Cohesion: 0.10
Nodes (24): KIND, assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), posOf(), tx() (+16 more)

### Community 11 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 12 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 13 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (25): RespawnLimit, propagate(), Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable() (+17 more)

### Community 14 - "pool"
Cohesion: 0.10
Nodes (17): pool, COLOR, DATA_URL, PATHS, raceSvg(), assertRarity(), DEFAULT_RARITIES, Rarities (+9 more)

### Community 15 - "rules.ts"
Cohesion: 0.15
Nodes (18): applyArmor(), canUseDivineEnergy(), computeHitChance(), getPublicHealthState(), hitChanceOn(), multisOf(), pathEnergy(), routeEnergy() (+10 more)

### Community 16 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 17 - "content.ts"
Cohesion: 0.17
Nodes (15): bumpContent(), cfgNum(), divineCap(), equipLockH(), applySpec(), DEAD_MAP, grantDivine(), held() (+7 more)

### Community 18 - "package.json"
Cohesion: 0.11
Nodes (22): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3, devDependencies (+14 more)

### Community 19 - "combatlib.ts"
Cohesion: 0.22
Nodes (16): applyDamage(), loadTarget(), monsterDeath(), raceDmg(), scheduleRespawn(), structAttackedXp(), Target, targetAt() (+8 more)

### Community 20 - "game/deposits.ts"
Cohesion: 0.15
Nodes (17): cellRoll(), depositPublic(), harvestQty(), KINDS, pickShare(), resName(), shareTotals(), takeFromDeposit() (+9 more)

### Community 21 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 22 - "monsterAi.ts"
Cohesion: 0.14
Nodes (19): checkModes(), modeBlock(), AI_DEFAULTS, AiCfg, aiConfig(), aiModeOf(), ATTACK_COST, BOOST_HP (+11 more)

### Community 23 - "spawn.ts"
Cohesion: 0.16
Nodes (13): cellTaken(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), CAPITAL, freeCell(), freeCellRect() (+5 more)

### Community 24 - "log"
Cohesion: 0.19
Nodes (16): bagRoom(), enforceCaps(), computeCharacterDamage(), castSummon(), ride(), gearStats(), maxSummons(), equipSummon() (+8 more)

### Community 25 - "route.ts"
Cohesion: 0.17
Nodes (14): @hono/zod-openapi, def(), P(), checkSummon(), LINK_TBL, requireMonster(), SLOTS, Spell (+6 more)

### Community 26 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 27 - "spellEffects.ts"
Cohesion: 0.18
Nodes (12): AllyCfg, allyCfgs(), Base, Effects, hasEffects(), isAlly(), keepTarget(), MONSTER_CAPS (+4 more)

### Community 28 - "routes/auth.ts"
Cohesion: 0.16
Nodes (10): hono@^4, hono, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg (+2 more)

### Community 29 - "ws.ts"
Cohesion: 0.17
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 30 - "races.ts"
Cohesion: 0.15
Nodes (14): checkActivation(), checkReq(), checkKit(), resourceExists(), checkSpawn(), COMBAT_XP, CombatDefaults, Look (+6 more)

### Community 31 - "combat.ts"
Cohesion: 0.33
Nodes (13): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+5 more)

### Community 32 - "entityLevels.ts"
Cohesion: 0.23
Nodes (13): addLevel(), baseOf(), colsOf(), copyLinked(), levelable(), levelsOf(), levelUp(), LINKED (+5 more)

### Community 33 - "monsterSpells.ts"
Cohesion: 0.22
Nodes (10): BoostSpell, MonsterSpells, monsterSpells(), spellFamily(), statGain(), ZoneSpell, rng, EffectsT (+2 more)

### Community 34 - "rankUp.ts"
Cohesion: 0.22
Nodes (12): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, nextRank(), rankUp() (+4 more)

### Community 35 - "activation.ts"
Cohesion: 0.41
Nodes (10): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), checkHarvest(), harvestMissing() (+2 more)

### Community 36 - "spells.ts"
Cohesion: 0.23
Nodes (8): actorEnt(), checkPeace(), peaceMsg(), zoneAt(), chargeUpkeeps(), recallSummon(), fmtWait(), useCooldown()

### Community 37 - "characters.ts"
Cohesion: 0.21
Nodes (9): MODES, grantKit(), Kit, KitT, startRank(), statBreakdown(), characters, RESERVE (+1 more)

### Community 38 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 39 - "google.ts"
Cohesion: 0.27
Nodes (8): checkCos(), Cos, Image, shopAdminRoutes, baseUrl(), callbackUrl(), googleCfg(), googleRoutes

### Community 40 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 41 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 42 - "bugReports.ts"
Cohesion: 0.22
Nodes (6): Body, bugReports, MAX_BYTES, MAX_IMAGES, Msg, ownReport()

### Community 44 - "middleware/auth.ts"
Cohesion: 0.36
Nodes (6): admin(), auth(), bearer(), dbRole(), mod(), staffOf()

### Community 46 - "raceEvolution.ts"
Cohesion: 0.48
Nodes (6): Activation, accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace()

### Community 47 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 48 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `gates.ts`, `movement.ts`, `market.ts`, `routes/buildings.ts`, `db.ts`, `src_lib_route_z`, `forum.ts`, `admin/buildings.ts`, `pool`, `rules.ts`, `content.ts`, `combatlib.ts`, `game/deposits.ts`, `routes/shop.ts`, `monsterAi.ts`, `spawn.ts`, `log`, `route.ts`, `routes/auth.ts`, `races.ts`, `combat.ts`, `entityLevels.ts`, `rankUp.ts`, `activation.ts`, `spells.ts`, `characters.ts`, `google.ts`, `bugReports.ts`, `middleware/auth.ts`, `raceEvolution.ts`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05527805527805528 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `gates.ts`, `movement.ts`, `routes/buildings.ts`, `monsterRl.ts`, `terrain.ts`, `fail`, `world2.ts`, `forum.ts`, `pool`, `rules.ts`, `security.ts`, `content.ts`, `package.json`, `combatlib.ts`, `game/deposits.ts`, `routes/shop.ts`, `spawn.ts`, `xp.ts`, `spellEffects.ts`, `routes/auth.ts`, `combat.ts`, `monsterSpells.ts`, `clock.ts`, `game/levels.ts`, `spellTick.ts`, `airToggle.test.ts`, `batchDec4.test.ts`, `combat-realtime.test.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `movement.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06409130816505706 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `movement.ts`, `market.ts`, `routes/buildings.ts`, `spells.ts`, `src_lib_route_z`, `game/levels.ts`, `world2.ts`, `spellTick.ts`, `airToggle.test.ts`, `rules.ts`, `batchDec4.test.ts`, `combat-realtime.test.ts`, `combatlib.ts`, `game/deposits.ts`, `monsterAi.ts`, `spawn.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `train.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07462686567164178 - nodes in this community are weakly interconnected._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058445353594389245 - nodes in this community are weakly interconnected._