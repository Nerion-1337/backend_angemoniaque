# Graph Report - back  (2026-12-09)

## Corpus Check
- 217 files · ~167,237 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1126 nodes · 3642 edges · 46 communities (42 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d92bcad`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- routes/buildings.ts
- gates.ts
- db.ts
- market.ts
- characters.ts
- route.ts
- with
- terrain.ts
- fail
- monsterAi.ts
- package.json
- routes/auth.ts
- world2.ts
- structZone.ts
- races.ts
- forum.ts
- items.ts
- combatlib.ts
- admin/buildings.ts
- monsterDetails.ts
- admin/faithPact.ts
- summonGear.ts
- combat.ts
- rules.test.ts
- xp.ts
- spellEffects.ts
- bugReports.ts
- ws.ts
- spells.ts
- entityLevels.ts
- tileTypes.ts
- google.ts
- attackModes.ts
- layers.ts
- movement.ts
- compilerOptions
- structTypes.ts
- clock.ts
- game/levels.ts
- airToggle.test.ts
- actor
- AGENTS.md — ia_agent / back
- avatars.ts
- divine.test.ts
- integration/security.test.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 103 edges
3. `terrain()` - 55 edges
4. `log()` - 45 edges
5. `pool` - 40 edges
6. `router()` - 40 edges
7. `def()` - 38 edges
8. `P()` - 33 edges
9. `tx()` - 26 edges
10. `cfgAll()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts

## Import Cycles
- None detected.

## Communities (46 total, 4 thin omitted)

### Community 0 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (61): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), resName() (+53 more)

### Community 1 - "gates.ts"
Cohesion: 0.06
Nodes (67): cfgAll(), cfgNum(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+59 more)

### Community 2 - "db.ts"
Cohesion: 0.08
Nodes (6): ioredis, vitest, StatRule, adminRoutes, messages, monsters

### Community 3 - "market.ts"
Cohesion: 0.07
Nodes (44): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+36 more)

### Community 4 - "characters.ts"
Cohesion: 0.07
Nodes (46): deleteCharacter(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+38 more)

### Community 5 - "route.ts"
Cohesion: 0.11
Nodes (33): pool, audit(), def(), P(), router(), bestiaryRoutes, InstAi, Place (+25 more)

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "terrain.ts"
Cohesion: 0.09
Nodes (23): CODES, FEATURES, H, ROWS, W, BY_CODE, CELLS, DEAD (+15 more)

### Community 8 - "fail"
Cohesion: 0.09
Nodes (24): checkCap(), assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), kindOf(), checkCos() (+16 more)

### Community 9 - "monsterAi.ts"
Cohesion: 0.11
Nodes (27): raceDmg(), act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST (+19 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+23 more)

### Community 11 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 12 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 13 - "structZone.ts"
Cohesion: 0.17
Nodes (24): structureBonus(), loadTarget(), affectsTargets(), applyEffects(), isHarmful(), POOLS, hourlyBuildingSpells(), hourlySpellEffects() (+16 more)

### Community 14 - "races.ts"
Cohesion: 0.10
Nodes (22): checkActivation(), checkReq(), Requirements, checkKit(), resourceExists(), check(), depositRoutes, KIND_FR (+14 more)

### Community 15 - "forum.ts"
Cohesion: 0.14
Nodes (20): Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body, CAT_COLS (+12 more)

### Community 16 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+13 more)

### Community 17 - "combatlib.ts"
Cohesion: 0.13
Nodes (9): applyDamage(), monsterDeath(), scheduleRespawn(), structAttackedXp(), shieldsBuilding(), shieldTick(), SHIFTS, shiftTimeFor() (+1 more)

### Community 18 - "admin/buildings.ts"
Cohesion: 0.15
Nodes (15): bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit, Building (+7 more)

### Community 19 - "monsterDetails.ts"
Cohesion: 0.12
Nodes (18): Cond, CondT, hasCond(), missingCond(), payCond(), NEXT_SQL(), CAPS, checkSummon() (+10 more)

### Community 20 - "admin/faithPact.ts"
Cohesion: 0.13
Nodes (13): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, tx(), COLS (+5 more)

### Community 21 - "summonGear.ts"
Cohesion: 0.18
Nodes (15): bagRoom(), enforceCaps(), equipLockH(), monsterDamage(), computeCharacterDamage(), gearStats(), maxSummons(), statBreakdown() (+7 more)

### Community 22 - "combat.ts"
Cohesion: 0.27
Nodes (15): perceive(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+7 more)

### Community 23 - "rules.test.ts"
Cohesion: 0.14
Nodes (14): pathCost(), RARE3, RES3_BY_ID, RESOURCES3, GROUPS, RES_BY_ID, RESOURCES, canUseDivineEnergy() (+6 more)

### Community 24 - "xp.ts"
Cohesion: 0.20
Nodes (16): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), hitXp(), rankCombat() (+8 more)

### Community 25 - "spellEffects.ts"
Cohesion: 0.18
Nodes (13): Target, AllyCfg, allyCfgs(), Base, Effects, EffectsT, hasEffects(), isAlly() (+5 more)

### Community 26 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 27 - "ws.ts"
Cohesion: 0.17
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 28 - "spells.ts"
Cohesion: 0.23
Nodes (14): targetAt(), isAirLoco(), rng, isSelf(), castSummon(), copyBuilding(), ride(), summonCell() (+6 more)

### Community 29 - "entityLevels.ts"
Cohesion: 0.19
Nodes (15): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+7 more)

### Community 30 - "tileTypes.ts"
Cohesion: 0.26
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 31 - "google.ts"
Cohesion: 0.19
Nodes (11): ANON, signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount() (+3 more)

### Community 32 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 33 - "layers.ts"
Cohesion: 0.27
Nodes (8): BURN_HOURS, canToggleAir(), cellTaken(), effAir(), landable(), setAirborne(), freeCellRect(), BURN_DAMAGE

### Community 34 - "movement.ts"
Cohesion: 0.38
Nodes (9): ignite(), actorAir(), blockedMsg(), isWater(), onLand(), spend(), spendDivine(), stepCost() (+1 more)

### Community 35 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 36 - "structTypes.ts"
Cohesion: 0.29
Nodes (9): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), templateOf() (+1 more)

### Community 37 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 38 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 40 - "actor"
Cohesion: 0.38
Nodes (7): actor(), mountPassives(), dist(), posOf(), near(), doorNear(), atCapital()

### Community 41 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 42 - "avatars.ts"
Cohesion: 0.40
Nodes (4): COLOR, DATA_URL, PATHS, raceSvg()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `routes/buildings.ts`, `gates.ts`, `db.ts`, `market.ts`, `characters.ts`, `route.ts`, `routes/auth.ts`, `structZone.ts`, `races.ts`, `forum.ts`, `items.ts`, `admin/buildings.ts`, `monsterDetails.ts`, `admin/faithPact.ts`, `summonGear.ts`, `combat.ts`, `bugReports.ts`, `spells.ts`, `entityLevels.ts`, `google.ts`, `attackModes.ts`, `movement.ts`, `structTypes.ts`, `actor`, `divine.test.ts`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059720869847452125 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `gates.ts`, `market.ts`, `characters.ts`, `terrain.ts`, `fail`, `monsterAi.ts`, `package.json`, `routes/auth.ts`, `world2.ts`, `structZone.ts`, `combatlib.ts`, `admin/buildings.ts`, `combat.ts`, `rules.test.ts`, `xp.ts`, `spellEffects.ts`, `tileTypes.ts`, `google.ts`, `layers.ts`, `movement.ts`, `clock.ts`, `game/levels.ts`, `airToggle.test.ts`, `avatars.ts`, `divine.test.ts`, `integration/security.test.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05502392344497608 - nodes in this community are weakly interconnected._
- **Why does `log()` connect `routes/buildings.ts` to `gates.ts`, `db.ts`, `market.ts`, `characters.ts`, `fail`, `monsterAi.ts`, `combatlib.ts`, `monsterDetails.ts`, `summonGear.ts`, `combat.ts`, `spells.ts`, `entityLevels.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08085317460317461 - nodes in this community are weakly interconnected._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06715063520871144 - nodes in this community are weakly interconnected._