# Graph Report - back  (2026-12-12)

## Corpus Check
- 231 files · ~284,515 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1259 nodes · 4003 edges · 53 communities (50 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1d5e1333`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sim.py
- db.ts
- monsterAi.ts
- game/deposits.ts
- with
- pool
- pool
- terrain.ts
- route.ts
- src_lib_route_z
- races.ts
- spellEffects.ts
- routes/auth.ts
- world2.ts
- package.json
- forum.ts
- movement.ts
- routes/buildings.ts
- combatlib.ts
- routes/shop.ts
- log
- gates.ts
- structZone.ts
- guilds.ts
- log
- spells.ts
- ranking.ts
- admin/faithPact.ts
- combat.ts
- perceive
- tileTypes.ts
- bugReports.ts
- ws.ts
- attackModes.ts
- loadTarget
- characters.ts
- entityLevels.ts
- monsterSpells.ts
- map.ts
- startKit.ts
- spellSummon.ts
- compilerOptions
- google.ts
- layers.ts
- clock.ts
- game/levels.ts
- airToggle.test.ts
- AGENTS.md — ia_agent / back
- batchDec4.test.ts
- conditions.ts
- routes/divine.ts
- scripts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 153 edges
2. `vitest` - 107 edges
3. `terrain()` - 55 edges
4. `log()` - 47 edges
5. `router()` - 40 edges
6. `pool` - 39 edges
7. `def()` - 38 edges
8. `P()` - 33 edges
9. `tx()` - 26 edges
10. `loadTarget()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `IA apprise des monstres (renforcement)` --references--> `rules_decide()`  [INFERRED]
  ml/README.md → ml/sim.py
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts

## Import Cycles
- 2-file cycle: `src/game/monsterAi.ts -> src/game/monsterRl.ts -> src/game/monsterAi.ts`

## Communities (53 total, 3 thin omitted)

### Community 0 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 1 - "db.ts"
Cohesion: 0.07
Nodes (8): vitest, raceDmg(), StatRule, HttpError, adminRoutes, inventory, messages, monsters

### Community 2 - "monsterAi.ts"
Cohesion: 0.07
Nodes (53): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen (+45 more)

### Community 3 - "game/deposits.ts"
Cohesion: 0.20
Nodes (19): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll(), depositPublic() (+11 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "pool"
Cohesion: 0.19
Nodes (13): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+5 more)

### Community 6 - "pool"
Cohesion: 0.11
Nodes (23): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+15 more)

### Community 7 - "terrain.ts"
Cohesion: 0.08
Nodes (24): ioredis, CODES, FEATURES, H, ROWS, W, RESOURCES, BY_CODE (+16 more)

### Community 8 - "route.ts"
Cohesion: 0.27
Nodes (11): @hono/zod-openapi, tx(), def(), P(), router(), Recipe, recipeRoutes, TABLE (+3 more)

### Community 9 - "src_lib_route_z"
Cohesion: 0.12
Nodes (18): audit(), coreRoutes, RESCATALOG, SCROLL, levelRoutes, Edit, EDITABLE, GRANT (+10 more)

### Community 10 - "races.ts"
Cohesion: 0.11
Nodes (17): Activation, checkActivation(), depositRoutes, KIND_FR, named(), one(), Sector, Share (+9 more)

### Community 11 - "spellEffects.ts"
Cohesion: 0.22
Nodes (11): AllyCfg, Base, Effects, hasEffects(), isAlly(), isHarmful(), keepTarget(), MONSTER_CAPS (+3 more)

### Community 12 - "routes/auth.ts"
Cohesion: 0.11
Nodes (27): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+19 more)

### Community 13 - "world2.ts"
Cohesion: 0.06
Nodes (44): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+36 more)

### Community 14 - "package.json"
Cohesion: 0.11
Nodes (22): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3, devDependencies (+14 more)

### Community 15 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 16 - "movement.ts"
Cohesion: 0.26
Nodes (14): structureBonus(), ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand() (+6 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.15
Nodes (20): checkBuildable(), ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe() (+12 more)

### Community 18 - "combatlib.ts"
Cohesion: 0.08
Nodes (35): applyDamage(), monsterDeath(), scheduleRespawn(), structAttackedXp(), cfgNum(), DEAD_MAP, deathLoss(), die() (+27 more)

### Community 19 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 20 - "log"
Cohesion: 0.13
Nodes (22): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+14 more)

### Community 21 - "gates.ts"
Cohesion: 0.05
Nodes (69): enforceCaps(), cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+61 more)

### Community 22 - "structZone.ts"
Cohesion: 0.20
Nodes (19): affectsTargets(), acts(), affected(), AFFECTS, AFFECTS_LABEL, Aud, audOf(), AURA_STATS (+11 more)

### Community 23 - "guilds.ts"
Cohesion: 0.08
Nodes (28): assertCap(), checkEntityCost(), monsterOnMap(), guildOf(), fail(), ownChar(), linkPortal(), dup() (+20 more)

### Community 24 - "log"
Cohesion: 0.33
Nodes (8): equipLockH(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH(), summonSlots(), unequipSummon()

### Community 25 - "spells.ts"
Cohesion: 0.31
Nodes (8): targetAt(), checkPeace(), peaceMsg(), zoneAt(), allyCfgs(), fmtWait(), spells, useCooldown()

### Community 26 - "ranking.ts"
Cohesion: 0.24
Nodes (5): COLOR, DATA_URL, PATHS, raceSvg(), ranking

### Community 27 - "admin/faithPact.ts"
Cohesion: 0.10
Nodes (20): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, COLS, faithPactRoutes (+12 more)

### Community 28 - "combat.ts"
Cohesion: 0.29
Nodes (14): effAir(), noteThreat(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation() (+6 more)

### Community 29 - "perceive"
Cohesion: 0.38
Nodes (7): enemyIntel(), monsterDamage(), perceive(), computeCharacterDamage(), gearStats(), summonStats(), attacker()

### Community 30 - "tileTypes.ts"
Cohesion: 0.26
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 31 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 32 - "ws.ts"
Cohesion: 0.17
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 33 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 34 - "loadTarget"
Cohesion: 0.21
Nodes (8): loadTarget(), applyArmor(), shieldsBuilding(), shieldTick(), applyEffects(), timed(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 35 - "characters.ts"
Cohesion: 0.11
Nodes (27): applySpec(), accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), bagOf(), Cond (+19 more)

### Community 36 - "entityLevels.ts"
Cohesion: 0.18
Nodes (16): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+8 more)

### Community 37 - "monsterSpells.ts"
Cohesion: 0.20
Nodes (15): Target, act(), BoostSpell, castMonsterSpell(), monsterSpells(), spellFamily(), statGain(), ZoneSpell (+7 more)

### Community 38 - "map.ts"
Cohesion: 0.20
Nodes (14): CellStock, cellStock(), cellStockPublic(), takeCell(), getPublicHealthState(), shieldState(), trimLog(), actions (+6 more)

### Community 39 - "startKit.ts"
Cohesion: 0.20
Nodes (10): checkReq(), GROUPS, RES_BY_ID, checkKit(), grantKit(), Kit, KitT, resourceExists() (+2 more)

### Community 40 - "spellSummon.ts"
Cohesion: 0.14
Nodes (17): bagRoom(), castSummon(), copyBuilding(), ride(), summonCell(), buildFrom(), INHERIT, instanceBody() (+9 more)

### Community 41 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 42 - "google.ts"
Cohesion: 0.15
Nodes (10): hono@^4, hono, signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg() (+2 more)

### Community 43 - "layers.ts"
Cohesion: 0.29
Nodes (7): BURN_HOURS, canToggleAir(), cellTaken(), landable(), setAirborne(), stepEffects(), BURN_DAMAGE

### Community 44 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 45 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 47 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 50 - "conditions.ts"
Cohesion: 0.27
Nodes (9): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), expireMonsterBuffs(), POOLS (+1 more)

### Community 51 - "routes/divine.ts"
Cohesion: 0.27
Nodes (9): KIND, facing(), dist(), posOf(), near(), divine, doorNear(), pubDoor() (+1 more)

### Community 52 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `guilds.ts` to `db.ts`, `game/deposits.ts`, `pool`, `pool`, `route.ts`, `src_lib_route_z`, `races.ts`, `routes/auth.ts`, `world2.ts`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `combatlib.ts`, `routes/shop.ts`, `log`, `gates.ts`, `structZone.ts`, `log`, `spells.ts`, `ranking.ts`, `admin/faithPact.ts`, `combat.ts`, `bugReports.ts`, `attackModes.ts`, `characters.ts`, `entityLevels.ts`, `map.ts`, `startKit.ts`, `spellSummon.ts`, `google.ts`, `conditions.ts`, `routes/divine.ts`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `monsterAi.ts`, `game/deposits.ts`, `pool`, `terrain.ts`, `spellEffects.ts`, `routes/auth.ts`, `world2.ts`, `package.json`, `forum.ts`, `movement.ts`, `routes/buildings.ts`, `combatlib.ts`, `routes/shop.ts`, `gates.ts`, `structZone.ts`, `guilds.ts`, `ranking.ts`, `combat.ts`, `tileTypes.ts`, `loadTarget`, `monsterSpells.ts`, `google.ts`, `layers.ts`, `clock.ts`, `game/levels.ts`, `airToggle.test.ts`, `batchDec4.test.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07203219315895372 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `db.ts`, `monsterAi.ts`, `game/deposits.ts`, `characters.ts`, `pool`, `map.ts`, `spellSummon.ts`, `layers.ts`, `game/levels.ts`, `world2.ts`, `airToggle.test.ts`, `movement.ts`, `routes/buildings.ts`, `batchDec4.test.ts`, `log`, `gates.ts`, `spells.ts`, `tileTypes.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0671602326811211 - nodes in this community are weakly interconnected._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.04541062801932367 - nodes in this community are weakly interconnected._