# Graph Report - back  (2026-12-04)

## Corpus Check
- 193 files · ~143,691 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 986 nodes · 3121 edges · 39 communities (38 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `396a2272`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- market.ts
- combat.ts
- characters.ts
- with
- fail
- package.json
- spells.ts
- admin/buildings.ts
- routes/auth.ts
- terrain.ts
- structZone.ts
- admin/faithPact.ts
- route.ts
- forum.ts
- admin.ts
- combatlib.ts
- game/faithPact.ts
- routes/buildings.ts
- summonGear.ts
- tick.ts
- pool
- spellTick.ts
- world2.ts
- gates.ts
- ws.ts
- world2.test.ts
- xp.ts
- pacts.ts
- google.ts
- routes/divine.ts
- structActivation.ts
- compilerOptions
- admin/deposits.ts
- clock.ts
- world.test.ts
- AGENTS.md — ia_agent / back
- BURN_DAMAGE

## God Nodes (most connected - your core abstractions)
1. `fail()` - 133 edges
2. `vitest` - 90 edges
3. `terrain()` - 49 edges
4. `log()` - 38 edges
5. `router()` - 37 edges
6. `pool` - 36 edges
7. `def()` - 35 edges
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
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts

## Import Cycles
- None detected.

## Communities (39 total, 1 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.05
Nodes (21): vitest, terrain(), HttpError, admin(), auth(), bearer(), dbRole(), mod() (+13 more)

### Community 1 - "market.ts"
Cohesion: 0.06
Nodes (56): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestState() (+48 more)

### Community 2 - "combat.ts"
Cohesion: 0.07
Nodes (56): BLOCKING, actorAir(), FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK (+48 more)

### Community 3 - "characters.ts"
Cohesion: 0.06
Nodes (45): divineCap(), applySpec(), assertCap(), checkEntityCost(), monsterOnMap(), cellTaken(), isAirLoco(), accessGroups() (+37 more)

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "fail"
Cohesion: 0.08
Nodes (30): checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists(), startRank() (+22 more)

### Community 6 - "package.json"
Cohesion: 0.08
Nodes (32): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+24 more)

### Community 7 - "spells.ts"
Cohesion: 0.12
Nodes (27): Target, targetAt(), checkPeace(), peaceMsg(), zoneAt(), applyArmor(), AllyCfg, allyCfgs() (+19 more)

### Community 8 - "admin/buildings.ts"
Cohesion: 0.10
Nodes (25): RespawnLimit, Building, buildingRoutes, linkPortal(), colsOf(), extras(), jsonable(), requireRow() (+17 more)

### Community 9 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 10 - "terrain.ts"
Cohesion: 0.10
Nodes (21): CODES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3, BY_CODE (+13 more)

### Community 11 - "structZone.ts"
Cohesion: 0.18
Nodes (22): ATTACK_LABEL, attackAllowed(), AttackKind, checkOccupantAttack(), occupiableAt(), structureBonus(), affectsTargets(), acts() (+14 more)

### Community 12 - "admin/faithPact.ts"
Cohesion: 0.11
Nodes (17): COLOR, DATA_URL, PATHS, raceSvg(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+9 more)

### Community 13 - "route.ts"
Cohesion: 0.17
Nodes (16): @hono/zod-openapi, def(), P(), router(), Place, checkSummon(), LINK_TBL, monsterDetailRoutes (+8 more)

### Community 14 - "forum.ts"
Cohesion: 0.15
Nodes (20): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+12 more)

### Community 15 - "admin.ts"
Cohesion: 0.12
Nodes (18): audit(), bestiaryRoutes, coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE, GRANT (+10 more)

### Community 16 - "combatlib.ts"
Cohesion: 0.21
Nodes (16): applyDamage(), monsterDeath(), scheduleRespawn(), cfgNum(), DEAD_MAP, deathLoss(), die(), grantDivine() (+8 more)

### Community 17 - "game/faithPact.ts"
Cohesion: 0.13
Nodes (21): cfgAll(), applyBuff(), Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, FaithCfg, faithCfg() (+13 more)

### Community 18 - "routes/buildings.ts"
Cohesion: 0.13
Nodes (19): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+11 more)

### Community 19 - "summonGear.ts"
Cohesion: 0.19
Nodes (15): bagRoom(), enforceCaps(), equipLockH(), computeCharacterDamage(), gearStats(), maxSummons(), equipSummon(), fitSlots() (+7 more)

### Community 20 - "tick.ts"
Cohesion: 0.22
Nodes (14): regenDeposits(), expireBuffs(), realmsOff(), realmSql(), syncGates(), revertTempRanks(), expireSummons(), forgetRested() (+6 more)

### Community 21 - "pool"
Cohesion: 0.18
Nodes (11): pool, bumpContent(), kindOf(), Cap, Cost, entityRoutes, Mod, Recipe (+3 more)

### Community 22 - "spellTick.ts"
Cohesion: 0.21
Nodes (8): loadTarget(), shieldTick(), applyEffects(), POOLS, hourlyBuildingSpells(), hourlySpellEffects(), SHIFTS, shiftTimeFor()

### Community 23 - "world2.ts"
Cohesion: 0.16
Nodes (15): CELLS, COST, ihash(), inMap(), lerpHex(), MAP_ANGDEM, noise2(), pick() (+7 more)

### Community 24 - "gates.ts"
Cohesion: 0.17
Nodes (13): checkBuildable(), checkPactRealm(), doors(), FACTIONS, FOREVER, pactRealm(), Realm, REALM_LABEL (+5 more)

### Community 25 - "ws.ts"
Cohesion: 0.18
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 26 - "world2.test.ts"
Cohesion: 0.19
Nodes (12): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+4 more)

### Community 27 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 28 - "pacts.ts"
Cohesion: 0.21
Nodes (11): defaultMaxPacts(), activeCount(), checkLimits(), ETHEREAL, maxPactsFor(), maxPactsOf(), pacts, parties() (+3 more)

### Community 29 - "google.ts"
Cohesion: 0.21
Nodes (10): signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg() (+2 more)

### Community 30 - "routes/divine.ts"
Cohesion: 0.19
Nodes (12): KIND, facing(), dist(), ownChar(), posOf(), near(), divine, doorNear() (+4 more)

### Community 31 - "structActivation.ts"
Cohesion: 0.26
Nodes (11): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+3 more)

### Community 32 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 33 - "admin/deposits.ts"
Cohesion: 0.25
Nodes (7): Activation, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 34 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 35 - "world.test.ts"
Cohesion: 0.29
Nodes (6): FEATURES, GROUPS, RES_BY_ID, RESOURCES, MAP_HUMAN, all()

### Community 36 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 37 - "BURN_DAMAGE"
Cohesion: 0.50
Nodes (3): BURN_HOURS, ignite(), BURN_DAMAGE

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `db.ts`, `market.ts`, `combat.ts`, `characters.ts`, `spells.ts`, `admin/buildings.ts`, `routes/auth.ts`, `structZone.ts`, `admin/faithPact.ts`, `route.ts`, `forum.ts`, `admin.ts`, `combatlib.ts`, `game/faithPact.ts`, `routes/buildings.ts`, `summonGear.ts`, `pool`, `gates.ts`, `pacts.ts`, `google.ts`, `routes/divine.ts`, `structActivation.ts`, `admin/deposits.ts`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05352968676951847 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `market.ts`, `clock.ts`, `combat.ts`, `characters.ts`, `world.test.ts`, `package.json`, `spells.ts`, `routes/auth.ts`, `structZone.ts`, `combatlib.ts`, `tick.ts`, `pool`, `spellTick.ts`, `gates.ts`, `world2.test.ts`, `xp.ts`, `google.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0590990990990991 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `db.ts` to `market.ts`, `combat.ts`, `characters.ts`, `world.test.ts`, `spells.ts`, `terrain.ts`, `route.ts`, `routes/buildings.ts`, `spellTick.ts`, `world2.ts`, `world2.test.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `combat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06651017214397496 - nodes in this community are weakly interconnected._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.060285563194077206 - nodes in this community are weakly interconnected._