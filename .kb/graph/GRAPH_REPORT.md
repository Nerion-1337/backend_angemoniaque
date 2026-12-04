# Graph Report - back  (2026-12-04)

## Corpus Check
- 187 files · ~139,844 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 961 nodes · 3044 edges · 41 communities (40 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `156749f2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- gates.ts
- combatlib.ts
- craft.ts
- with
- package.json
- fail
- terrain.ts
- routes/buildings.ts
- spells.ts
- forum.ts
- security.ts
- items.ts
- movement.ts
- admin/buildings.ts
- spellEffects.ts
- routes/auth.ts
- rules.test.ts
- structZone.ts
- combat.ts
- world2.ts
- xp.ts
- src_lib_route_z
- monsterDetails.ts
- guilds.ts
- ws.ts
- world2.test.ts
- characters.ts
- admin/monsters.ts
- map.ts
- structTypes.ts
- route.ts
- admin/deposits.ts
- compilerOptions
- world.test.ts
- clock.ts
- levels.ts
- routes/monsters.ts
- buildingCell.ts
- AGENTS.md — ia_agent / back

## God Nodes (most connected - your core abstractions)
1. `fail()` - 131 edges
2. `vitest` - 89 edges
3. `terrain()` - 48 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `log()` - 34 edges
8. `P()` - 31 edges
9. `tx()` - 22 edges
10. `hourlyTick()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/levels.test.ts → src/game/terrain.ts
- `find()` --calls--> `levelAt()`  [EXTRACTED]
  test/levels.test.ts → src/game/levels.ts

## Import Cycles
- None detected.

## Communities (41 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (19): vitest, hourlySpellEffects(), terrain(), HttpError, admin(), auth(), bearer(), dbRole() (+11 more)

### Community 1 - "gates.ts"
Cohesion: 0.05
Nodes (67): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+59 more)

### Community 2 - "combatlib.ts"
Cohesion: 0.06
Nodes (58): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), applyDamage(), monsterDeath() (+50 more)

### Community 3 - "craft.ts"
Cohesion: 0.09
Nodes (37): bagRoom(), bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks() (+29 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "package.json"
Cohesion: 0.08
Nodes (33): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+25 more)

### Community 6 - "fail"
Cohesion: 0.12
Nodes (26): checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists(), startRank() (+18 more)

### Community 7 - "terrain.ts"
Cohesion: 0.10
Nodes (22): CODES, FEATURES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3 (+14 more)

### Community 8 - "routes/buildings.ts"
Cohesion: 0.12
Nodes (24): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+16 more)

### Community 9 - "spells.ts"
Cohesion: 0.17
Nodes (22): loadTarget(), targetAt(), checkPeace(), peaceMsg(), zoneAt(), cellTaken(), isAirLoco(), CAPITAL (+14 more)

### Community 10 - "forum.ts"
Cohesion: 0.13
Nodes (19): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+11 more)

### Community 11 - "security.ts"
Cohesion: 0.14
Nodes (22): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+14 more)

### Community 12 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+13 more)

### Community 13 - "movement.ts"
Cohesion: 0.17
Nodes (19): BLOCKING, ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater(), mountPassives() (+11 more)

### Community 14 - "admin/buildings.ts"
Cohesion: 0.17
Nodes (13): pool, Activation, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers() (+5 more)

### Community 15 - "spellEffects.ts"
Cohesion: 0.17
Nodes (16): Target, applyArmor(), AllyCfg, applyEffects(), Base, Effects, EffectsT, hasEffects() (+8 more)

### Community 16 - "routes/auth.ts"
Cohesion: 0.15
Nodes (13): WEAK, peek(), signToken(), authRoutes, bootstrapRole(), Log, Reg, baseUrl() (+5 more)

### Community 17 - "rules.test.ts"
Cohesion: 0.19
Nodes (15): pathCost(), canUseDivineEnergy(), computeHitChance(), effectiveRank(), getPublicHealthState(), multisOf(), pathEnergy(), routeEnergy() (+7 more)

### Community 18 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 19 - "combat.ts"
Cohesion: 0.26
Nodes (13): actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt(), powered(), targetElevation() (+5 more)

### Community 20 - "world2.ts"
Cohesion: 0.15
Nodes (16): CELLS, COST, FRONTIER_X, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2() (+8 more)

### Community 21 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 22 - "src_lib_route_z"
Cohesion: 0.17
Nodes (11): audit(), coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, playerRoutes (+3 more)

### Community 23 - "monsterDetails.ts"
Cohesion: 0.14
Nodes (13): adminRoutes, bestiaryRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell (+5 more)

### Community 24 - "guilds.ts"
Cohesion: 0.13
Nodes (11): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), member(), need() (+3 more)

### Community 25 - "ws.ts"
Cohesion: 0.20
Nodes (11): app, env, { injectWebSocket, upgradeWebSocket }, broadcast(), broadcastAll(), joinMap(), leave(), pub (+3 more)

### Community 26 - "world2.test.ts"
Cohesion: 0.21
Nodes (11): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+3 more)

### Community 27 - "characters.ts"
Cohesion: 0.20
Nodes (11): deleteCharacter(), computeCharacterDamage(), gearStats(), statBreakdown(), summonStats(), characters, checkCreation(), RESERVE (+3 more)

### Community 28 - "admin/monsters.ts"
Cohesion: 0.18
Nodes (11): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, Loot, Monster (+3 more)

### Community 29 - "map.ts"
Cohesion: 0.23
Nodes (11): invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS, TileType, Tile, tileRoutes (+3 more)

### Community 30 - "structTypes.ts"
Cohesion: 0.23
Nodes (11): copyBuilding(), buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate() (+3 more)

### Community 31 - "route.ts"
Cohesion: 0.23
Nodes (8): def(), router(), M, Rule, stat(), statCostRoutes, UPGRADABLE, ranking

### Community 32 - "admin/deposits.ts"
Cohesion: 0.22
Nodes (9): KINDS, shareTotals(), check(), depositRoutes, KIND_FR, named(), one(), Sector (+1 more)

### Community 33 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 34 - "world.test.ts"
Cohesion: 0.22
Nodes (7): BURN_HOURS, GROUPS, RES_BY_ID, RESOURCES, BURN_DAMAGE, MAP_HUMAN, all()

### Community 35 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 36 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 37 - "routes/monsters.ts"
Cohesion: 0.43
Nodes (4): assertCap(), checkEntityCost(), monsterOnMap(), monsters

### Community 38 - "buildingCell.ts"
Cohesion: 0.38
Nodes (6): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus()

### Community 39 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `gates.ts`, `combatlib.ts`, `craft.ts`, `routes/buildings.ts`, `spells.ts`, `forum.ts`, `items.ts`, `movement.ts`, `admin/buildings.ts`, `routes/auth.ts`, `structZone.ts`, `combat.ts`, `src_lib_route_z`, `monsterDetails.ts`, `guilds.ts`, `ws.ts`, `characters.ts`, `admin/monsters.ts`, `map.ts`, `structTypes.ts`, `route.ts`, `admin/deposits.ts`, `routes/monsters.ts`, `buildingCell.ts`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055900621118012424 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `gates.ts`, `combatlib.ts`, `craft.ts`, `package.json`, `routes/buildings.ts`, `spells.ts`, `forum.ts`, `security.ts`, `movement.ts`, `admin/buildings.ts`, `spellEffects.ts`, `rules.test.ts`, `structZone.ts`, `combat.ts`, `xp.ts`, `world2.test.ts`, `world.test.ts`, `clock.ts`, `levels.ts`, `routes/monsters.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0519311911716975 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `gates.ts`, `combatlib.ts`, `craft.ts`, `levels.ts`, `world.test.ts`, `terrain.ts`, `routes/buildings.ts`, `spells.ts`, `movement.ts`, `admin/buildings.ts`, `rules.test.ts`, `world2.ts`, `world2.test.ts`, `map.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06070175438596491 - nodes in this community are weakly interconnected._
- **Should `craft.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08597285067873303 - nodes in this community are weakly interconnected._