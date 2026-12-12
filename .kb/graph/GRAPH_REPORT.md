# Graph Report - back  (2026-12-12)

## Corpus Check
- 230 files · ~284,264 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1255 nodes · 3997 edges · 50 communities (47 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3e9aa9e9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sim.py
- db.ts
- monsterAi.ts
- map.ts
- with
- spellSummon.ts
- pool
- terrain.ts
- spells.ts
- src_lib_route_z
- fail
- spellEffects.ts
- routes/auth.ts
- world2.ts
- package.json
- forum.ts
- movement.ts
- routes/buildings.ts
- combatlib.ts
- routes/shop.ts
- xp.ts
- tick.ts
- structZone.ts
- guilds.ts
- log
- gates.ts
- ranking.ts
- monsterDetails.ts
- combat.ts
- characters.ts
- tileTypes.ts
- bugReports.ts
- ws.ts
- attackModes.ts
- loadTarget
- rankUp.ts
- entityLevels.ts
- game/faithPact.ts
- pacts.ts
- admin/faithPact.ts
- structTypes.ts
- compilerOptions
- google.ts
- admin/deposits.ts
- clock.ts
- game/levels.ts
- airToggle.test.ts
- AGENTS.md — ia_agent / back
- batchDec4.test.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 106 edges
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

## Communities (50 total, 3 thin omitted)

### Community 0 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 1 - "db.ts"
Cohesion: 0.06
Nodes (12): hono, ioredis, vitest, StatRule, HttpError, craft, divine, inventory (+4 more)

### Community 2 - "monsterAi.ts"
Cohesion: 0.06
Nodes (57): raceDmg(), act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf() (+49 more)

### Community 3 - "map.ts"
Cohesion: 0.07
Nodes (52): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagRoom(), bagState() (+44 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "spellSummon.ts"
Cohesion: 0.10
Nodes (34): divineCap(), canToggleAir(), cellTaken(), isAirLoco(), landable(), setAirborne(), accessGroups(), deleteCharacter() (+26 more)

### Community 6 - "pool"
Cohesion: 0.09
Nodes (33): pool, bumpContent(), assertRarity(), RespawnLimit, checkActivations(), Building, buildingRoutes, linkPortal() (+25 more)

### Community 7 - "terrain.ts"
Cohesion: 0.08
Nodes (25): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+17 more)

### Community 8 - "spells.ts"
Cohesion: 0.13
Nodes (25): @hono/zod-openapi, ITEM_CAT(), resStacks(), NEXT_SQL(), actor(), spend(), spendDivine(), ride() (+17 more)

### Community 9 - "src_lib_route_z"
Cohesion: 0.09
Nodes (29): dropLevel(), audit(), adminRoutes, bestiaryRoutes, InstAi, Place, coreRoutes, RESCATALOG (+21 more)

### Community 10 - "fail"
Cohesion: 0.10
Nodes (27): checkActivation(), assertCap(), checkEntityCost(), monsterOnMap(), checkReq(), checkKit(), grantKit(), Kit (+19 more)

### Community 11 - "spellEffects.ts"
Cohesion: 0.10
Nodes (29): Target, BoostSpell, castMonsterSpell(), MonsterSpells, monsterSpells(), spellFamily(), statGain(), ZoneSpell (+21 more)

### Community 12 - "routes/auth.ts"
Cohesion: 0.11
Nodes (27): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+19 more)

### Community 13 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 14 - "package.json"
Cohesion: 0.08
Nodes (30): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+22 more)

### Community 15 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 16 - "movement.ts"
Cohesion: 0.13
Nodes (21): BURN_HOURS, ignite(), actorAir(), blockedMsg(), isWater(), mountPassives(), onLand(), pathCost() (+13 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.14
Nodes (22): ActElem, ActElemT, activateWith(), Activations, consumed(), describe(), maxTimes(), missing() (+14 more)

### Community 18 - "combatlib.ts"
Cohesion: 0.16
Nodes (14): applyDamage(), monsterDeath(), scheduleRespawn(), DEAD_MAP, die(), grantDivine(), held(), KIND (+6 more)

### Community 19 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 20 - "xp.ts"
Cohesion: 0.18
Nodes (18): structAttackedXp(), charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), gainXp() (+10 more)

### Community 21 - "tick.ts"
Cohesion: 0.21
Nodes (19): cfgNum(), expireBuffs(), checkPactRealm(), doors(), realmsOff(), realmSql(), realmStatus(), syncGates() (+11 more)

### Community 22 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 23 - "guilds.ts"
Cohesion: 0.12
Nodes (14): ownChar(), god(), ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank() (+6 more)

### Community 24 - "log"
Cohesion: 0.20
Nodes (12): enforceCaps(), equipLockH(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH(), summonSlots() (+4 more)

### Community 25 - "gates.ts"
Cohesion: 0.15
Nodes (15): deathLoss(), checkBuildable(), checkPeace(), facing(), FACTIONS, FOREVER, pactRealm(), peaceMsg() (+7 more)

### Community 26 - "ranking.ts"
Cohesion: 0.15
Nodes (10): COLOR, DATA_URL, PATHS, raceSvg(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey (+2 more)

### Community 27 - "monsterDetails.ts"
Cohesion: 0.14
Nodes (14): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), checkSummon(), LINK_TBL (+6 more)

### Community 28 - "combat.ts"
Cohesion: 0.29
Nodes (14): effAir(), noteThreat(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation() (+6 more)

### Community 29 - "characters.ts"
Cohesion: 0.17
Nodes (14): enemyIntel(), monsterDamage(), perceive(), computeCharacterDamage(), UPGRADABLE, gearStats(), maxSummons(), statBreakdown() (+6 more)

### Community 30 - "tileTypes.ts"
Cohesion: 0.25
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 31 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 32 - "ws.ts"
Cohesion: 0.19
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 33 - "attackModes.ts"
Cohesion: 0.21
Nodes (12): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+4 more)

### Community 34 - "loadTarget"
Cohesion: 0.23
Nodes (7): loadTarget(), targetAt(), shieldsBuilding(), shieldTick(), applyEffects(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 35 - "rankUp.ts"
Cohesion: 0.19
Nodes (14): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+6 more)

### Community 36 - "entityLevels.ts"
Cohesion: 0.21
Nodes (14): addLevel(), baseOf(), colsOf(), copyLinked(), LEVEL_TABLES, levelable(), LevelKind, levelsOf() (+6 more)

### Community 37 - "game/faithPact.ts"
Cohesion: 0.20
Nodes (13): applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, faithCfg(), FaithCfgT, fmtWait() (+5 more)

### Community 38 - "pacts.ts"
Cohesion: 0.19
Nodes (12): defaultMaxPacts(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts (+4 more)

### Community 39 - "admin/faithPact.ts"
Cohesion: 0.20
Nodes (12): cfgAll(), FaithCfg, PactCfg, pactCfg(), STATS, GateBonus, gateBonus(), COLS (+4 more)

### Community 40 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 41 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 42 - "google.ts"
Cohesion: 0.29
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 43 - "admin/deposits.ts"
Cohesion: 0.25
Nodes (7): Activation, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 44 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 45 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 47 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `map.ts`, `spellSummon.ts`, `pool`, `spells.ts`, `src_lib_route_z`, `routes/auth.ts`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `combatlib.ts`, `routes/shop.ts`, `tick.ts`, `structZone.ts`, `guilds.ts`, `log`, `gates.ts`, `ranking.ts`, `monsterDetails.ts`, `combat.ts`, `characters.ts`, `bugReports.ts`, `attackModes.ts`, `rankUp.ts`, `entityLevels.ts`, `game/faithPact.ts`, `pacts.ts`, `admin/faithPact.ts`, `structTypes.ts`, `google.ts`, `admin/deposits.ts`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `monsterAi.ts`, `map.ts`, `spellSummon.ts`, `pool`, `terrain.ts`, `fail`, `spellEffects.ts`, `routes/auth.ts`, `world2.ts`, `package.json`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `combatlib.ts`, `routes/shop.ts`, `xp.ts`, `tick.ts`, `structZone.ts`, `gates.ts`, `ranking.ts`, `combat.ts`, `tileTypes.ts`, `loadTarget`, `clock.ts`, `game/levels.ts`, `airToggle.test.ts`, `batchDec4.test.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06385964912280702 - nodes in this community are weakly interconnected._
- **Why does `log()` connect `log` to `db.ts`, `monsterAi.ts`, `map.ts`, `entityLevels.ts`, `spellSummon.ts`, `rankUp.ts`, `game/faithPact.ts`, `spells.ts`, `pacts.ts`, `spellEffects.ts`, `routes/buildings.ts`, `combatlib.ts`, `xp.ts`, `tick.ts`, `guilds.ts`, `combat.ts`, `characters.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06010230179028133 - nodes in this community are weakly interconnected._
- **Should `map.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06971153846153846 - nodes in this community are weakly interconnected._