# Graph Report - back  (2026-12-11)

## Corpus Check
- 229 files · ~283,452 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1252 nodes · 3985 edges · 49 communities (45 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `06b228d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- combat.ts
- sim.py
- market.ts
- gates.ts
- monsterAi.ts
- db.ts
- with
- terrain.ts
- fail
- route.ts
- admin/buildings.ts
- rules.ts
- world2.ts
- routes/shop.ts
- spells.ts
- src_lib_route_z
- forum.ts
- routes/buildings.ts
- security.ts
- package.json
- routes/auth.ts
- routes/divine.ts
- monsterSpells.ts
- combatlib.ts
- structZone.ts
- xp.ts
- spellEffects.ts
- admin/faithPact.ts
- entityLevels.ts
- characters.ts
- admin.ts
- ws.ts
- spawn.ts
- rankUp.ts
- loadTarget
- guilds.ts
- log
- compilerOptions
- clock.ts
- conditions.ts
- routes/monsters.ts
- middleware/auth.ts
- airToggle.test.ts
- AGENTS.md — ia_agent / back
- scripts
- avatars.ts
- test/monsterDetails.test.ts
- upkeep.ts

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

## Communities (49 total, 4 thin omitted)

### Community 0 - "combat.ts"
Cohesion: 0.05
Nodes (71): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+63 more)

### Community 1 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 2 - "market.ts"
Cohesion: 0.06
Nodes (56): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagRoom(), bagState() (+48 more)

### Community 3 - "gates.ts"
Cohesion: 0.06
Nodes (56): cfgNum(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+48 more)

### Community 4 - "monsterAi.ts"
Cohesion: 0.07
Nodes (54): Action, AI_DEFAULTS, AiCfg, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen, BOOST_HP (+46 more)

### Community 5 - "db.ts"
Cohesion: 0.09
Nodes (7): ioredis, vitest, HttpError, adminRoutes, inventory, messages, ranking

### Community 6 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 7 - "terrain.ts"
Cohesion: 0.08
Nodes (25): structureBonus(), CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID (+17 more)

### Community 8 - "fail"
Cohesion: 0.08
Nodes (33): Activation, checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists() (+25 more)

### Community 9 - "route.ts"
Cohesion: 0.10
Nodes (21): @hono/zod-openapi, tx(), def(), P(), router(), coreRoutes, RESCATALOG, SCROLL (+13 more)

### Community 10 - "admin/buildings.ts"
Cohesion: 0.09
Nodes (27): Cond, AiConfig, RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras() (+19 more)

### Community 11 - "rules.ts"
Cohesion: 0.10
Nodes (18): RARE3, RES3_BY_ID, RESOURCES3, applyArmor(), canUseDivineEnergy(), multisOf(), pathEnergy(), routeEnergy() (+10 more)

### Community 12 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 13 - "routes/shop.ts"
Cohesion: 0.13
Nodes (26): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+18 more)

### Community 14 - "spells.ts"
Cohesion: 0.12
Nodes (23): checkPeace(), peaceMsg(), isAirLoco(), castSummon(), copyBuilding(), ride(), buildFrom(), INHERIT (+15 more)

### Community 15 - "src_lib_route_z"
Cohesion: 0.13
Nodes (18): pool, bumpContent(), audit(), bestiaryRoutes, InstAi, Place, TABLE, Cap (+10 more)

### Community 16 - "forum.ts"
Cohesion: 0.13
Nodes (21): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+13 more)

### Community 17 - "routes/buildings.ts"
Cohesion: 0.14
Nodes (22): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+14 more)

### Community 18 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 19 - "package.json"
Cohesion: 0.11
Nodes (22): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3, devDependencies (+14 more)

### Community 20 - "routes/auth.ts"
Cohesion: 0.15
Nodes (14): hono@^4, hono, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg (+6 more)

### Community 21 - "routes/divine.ts"
Cohesion: 0.18
Nodes (15): monsterDeath(), DEAD_MAP, deathLoss(), die(), grantDivine(), held(), KIND, refreshSurcharge() (+7 more)

### Community 22 - "monsterSpells.ts"
Cohesion: 0.16
Nodes (17): Target, checkBuildable(), zoneAt(), act(), BoostSpell, castMonsterSpell(), MonsterSpells, monsterSpells() (+9 more)

### Community 23 - "combatlib.ts"
Cohesion: 0.15
Nodes (5): applyDamage(), raceDmg(), structAttackedXp(), SHIFTS, shiftTimeFor()

### Community 24 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 25 - "xp.ts"
Cohesion: 0.19
Nodes (17): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), gainXp(), hitXp() (+9 more)

### Community 26 - "spellEffects.ts"
Cohesion: 0.17
Nodes (13): AllyCfg, allyCfgs(), Base, Effects, hasEffects(), isAlly(), isSelf(), keepTarget() (+5 more)

### Community 27 - "admin/faithPact.ts"
Cohesion: 0.18
Nodes (14): cfgAll(), PactCfg, pactCfg(), GateBonus, assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+6 more)

### Community 28 - "entityLevels.ts"
Cohesion: 0.18
Nodes (16): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+8 more)

### Community 29 - "characters.ts"
Cohesion: 0.21
Nodes (13): accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), computeCharacterDamage(), spawnZone(), gearStats() (+5 more)

### Community 30 - "admin.ts"
Cohesion: 0.13
Nodes (14): faithPactRoutes, levelRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell (+6 more)

### Community 31 - "ws.ts"
Cohesion: 0.17
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 32 - "spawn.ts"
Cohesion: 0.24
Nodes (13): divineCap(), cellTaken(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), CAPITAL, freeCell() (+5 more)

### Community 33 - "rankUp.ts"
Cohesion: 0.18
Nodes (15): applySpec(), bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES (+7 more)

### Community 34 - "loadTarget"
Cohesion: 0.22
Nodes (8): loadTarget(), targetAt(), shieldsBuilding(), shieldTick(), applyEffects(), triggerItemSpells(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 35 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 36 - "log"
Cohesion: 0.27
Nodes (11): enforceCaps(), equipLockH(), maxSummons(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH() (+3 more)

### Community 37 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 38 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 39 - "conditions.ts"
Cohesion: 0.32
Nodes (7): checkCap(), CondT, hasCond(), missingCond(), payCond(), CAPS, POOLS

### Community 40 - "routes/monsters.ts"
Cohesion: 0.43
Nodes (4): assertCap(), checkEntityCost(), monsterOnMap(), monsters

### Community 41 - "middleware/auth.ts"
Cohesion: 0.36
Nodes (6): admin(), auth(), bearer(), dbRole(), mod(), staffOf()

### Community 43 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 44 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 45 - "avatars.ts"
Cohesion: 0.40
Nodes (4): COLOR, DATA_URL, PATHS, raceSvg()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `combat.ts`, `market.ts`, `gates.ts`, `db.ts`, `route.ts`, `admin/buildings.ts`, `rules.ts`, `routes/shop.ts`, `spells.ts`, `src_lib_route_z`, `forum.ts`, `routes/buildings.ts`, `routes/auth.ts`, `routes/divine.ts`, `monsterSpells.ts`, `structZone.ts`, `admin/faithPact.ts`, `entityLevels.ts`, `characters.ts`, `admin.ts`, `spawn.ts`, `rankUp.ts`, `guilds.ts`, `log`, `conditions.ts`, `routes/monsters.ts`, `middleware/auth.ts`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05303030303030303 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `combat.ts`, `market.ts`, `gates.ts`, `monsterAi.ts`, `terrain.ts`, `rules.ts`, `world2.ts`, `routes/shop.ts`, `src_lib_route_z`, `forum.ts`, `routes/buildings.ts`, `security.ts`, `package.json`, `routes/auth.ts`, `routes/divine.ts`, `monsterSpells.ts`, `combatlib.ts`, `structZone.ts`, `xp.ts`, `spellEffects.ts`, `loadTarget`, `clock.ts`, `routes/monsters.ts`, `airToggle.test.ts`, `avatars.ts`, `test/monsterDetails.test.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `combat.ts`, `spawn.ts`, `market.ts`, `monsterAi.ts`, `db.ts`, `airToggle.test.ts`, `rules.ts`, `world2.ts`, `spells.ts`, `src_lib_route_z`, `routes/buildings.ts`, `combatlib.ts`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06377151799687011 - nodes in this community are weakly interconnected._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06247086247086247 - nodes in this community are weakly interconnected._