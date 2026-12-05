# Graph Report - back  (2026-12-05)

## Corpus Check
- 205 files · ~154,119 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1043 nodes · 3319 edges · 39 communities (36 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cbc3a09e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- routes/buildings.ts
- gates.ts
- market.ts
- movement.ts
- rules.test.ts
- terrain.ts
- combat.ts
- with
- db.ts
- route.ts
- routes/auth.ts
- forum.ts
- package.json
- admin/faithPact.ts
- races.ts
- spells.ts
- items.ts
- fail
- routes/shop.ts
- pool
- combatlib.ts
- log
- game/divine.ts
- characters.ts
- rules.ts
- bugReports.ts
- ws.ts
- src_lib_route_z
- rankUp.ts
- compilerOptions
- google.ts
- clock.ts
- routes/divine.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- scripts
- avatars.ts
- game/entity.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 142 edges
2. `vitest` - 96 edges
3. `terrain()` - 50 edges
4. `router()` - 39 edges
5. `pool` - 38 edges
6. `log()` - 38 edges
7. `def()` - 37 edges
8. `P()` - 32 edges
9. `tx()` - 24 edges
10. `hourlyTick()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `find()` --calls--> `terrain()`  [EXTRACTED]
  test/rules.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world2.test.ts → src/game/terrain.ts
- `all()` --calls--> `terrain()`  [EXTRACTED]
  test/world.test.ts → src/game/terrain.ts
- `mapUpgradePrice()` --calls--> `cfgNum()`  [EXTRACTED]
  src/routes/market.ts → src/game/content.ts
- `guildOf()` --calls--> `fail()`  [EXTRACTED]
  src/game/guildCapital.ts → src/lib/db.ts

## Import Cycles
- None detected.

## Communities (39 total, 3 thin omitted)

### Community 0 - "routes/buildings.ts"
Cohesion: 0.05
Nodes (65): Target, applyArmor(), shieldsBuilding(), shieldTick(), affectsTargets(), AllyCfg, allyCfgs(), applyEffects() (+57 more)

### Community 1 - "gates.ts"
Cohesion: 0.06
Nodes (64): cfgAll(), cfgNum(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+56 more)

### Community 2 - "market.ts"
Cohesion: 0.07
Nodes (49): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestCols() (+41 more)

### Community 3 - "movement.ts"
Cohesion: 0.08
Nodes (43): BURN_HOURS, ignite(), CellStock, cellStock(), cellStockPublic(), takeCell(), actorAir(), actor() (+35 more)

### Community 4 - "rules.test.ts"
Cohesion: 0.06
Nodes (41): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+33 more)

### Community 5 - "terrain.ts"
Cohesion: 0.07
Nodes (31): CODES, FEATURES, H, ROWS, W, FLY_LEVEL, heightParts(), levelAt() (+23 more)

### Community 6 - "combat.ts"
Cohesion: 0.08
Nodes (39): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+31 more)

### Community 7 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 9 - "route.ts"
Cohesion: 0.10
Nodes (31): audit(), def(), router(), adminRoutes, bestiaryRoutes, coreRoutes, RESCATALOG, SCROLL (+23 more)

### Community 10 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 11 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 12 - "package.json"
Cohesion: 0.10
Nodes (27): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+19 more)

### Community 13 - "admin/faithPact.ts"
Cohesion: 0.09
Nodes (19): FaithCfg, assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, tx() (+11 more)

### Community 14 - "races.ts"
Cohesion: 0.10
Nodes (22): Activation, checkActivation(), checkReq(), checkKit(), resourceExists(), check(), depositRoutes, KIND_FR (+14 more)

### Community 15 - "spells.ts"
Cohesion: 0.20
Nodes (20): bagRoom(), cellTaken(), isAirLoco(), CAPITAL, freeCell(), freeCellRect(), hourlySpawns(), spawn() (+12 more)

### Community 16 - "items.ts"
Cohesion: 0.12
Nodes (21): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+13 more)

### Community 17 - "fail"
Cohesion: 0.14
Nodes (18): fail(), ownChar(), P(), ownSummon(), faiths, god(), ALL, checkPerms() (+10 more)

### Community 18 - "routes/shop.ts"
Cohesion: 0.19
Nodes (18): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+10 more)

### Community 19 - "pool"
Cohesion: 0.19
Nodes (12): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+4 more)

### Community 20 - "combatlib.ts"
Cohesion: 0.16
Nodes (7): structureBonus(), applyDamage(), loadTarget(), scheduleRespawn(), targetAt(), SHIFTS, shiftTimeFor()

### Community 21 - "log"
Cohesion: 0.19
Nodes (16): enforceCaps(), equipLockH(), computeCharacterDamage(), gearStats(), maxSummons(), statBreakdown(), equipSummon(), fitSlots() (+8 more)

### Community 22 - "game/divine.ts"
Cohesion: 0.22
Nodes (12): monsterDeath(), DEAD_MAP, deathLoss(), die(), grantDivine(), held(), refreshSurcharge(), required() (+4 more)

### Community 23 - "characters.ts"
Cohesion: 0.21
Nodes (14): applySpec(), accessGroups(), deleteCharacter(), evolutions(), evolve(), forRace(), MODES, multisOf() (+6 more)

### Community 24 - "rules.ts"
Cohesion: 0.18
Nodes (3): StatRule, hourlyBuildingSpells(), hourlySpellEffects()

### Community 25 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 26 - "ws.ts"
Cohesion: 0.19
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 27 - "src_lib_route_z"
Cohesion: 0.16
Nodes (11): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL (+3 more)

### Community 28 - "rankUp.ts"
Cohesion: 0.22
Nodes (12): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, nextRank(), rankUp() (+4 more)

### Community 29 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 30 - "google.ts"
Cohesion: 0.29
Nodes (8): signToken(), bootstrapRole(), baseUrl(), callbackUrl(), googleAccount(), googleCfg(), googleRoutes, session()

### Community 31 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 32 - "routes/divine.ts"
Cohesion: 0.31
Nodes (8): KIND, dist(), posOf(), near(), divine, doorNear(), pubDoor(), atCapital()

### Community 34 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 35 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 36 - "avatars.ts"
Cohesion: 0.40
Nodes (4): COLOR, DATA_URL, PATHS, raceSvg()

### Community 37 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `routes/buildings.ts`, `gates.ts`, `market.ts`, `movement.ts`, `rules.test.ts`, `combat.ts`, `db.ts`, `route.ts`, `routes/auth.ts`, `forum.ts`, `admin/faithPact.ts`, `races.ts`, `spells.ts`, `items.ts`, `routes/shop.ts`, `pool`, `log`, `game/divine.ts`, `characters.ts`, `bugReports.ts`, `src_lib_route_z`, `rankUp.ts`, `google.ts`, `routes/divine.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0502497796062298 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `gates.ts`, `market.ts`, `movement.ts`, `rules.test.ts`, `terrain.ts`, `combat.ts`, `routes/auth.ts`, `forum.ts`, `package.json`, `routes/shop.ts`, `pool`, `combatlib.ts`, `game/divine.ts`, `rules.ts`, `clock.ts`, `heightVision.test.ts`, `avatars.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05555555555555555 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `routes/buildings.ts`, `heightVision.test.ts`, `market.ts`, `movement.ts`, `rules.test.ts`, `spells.ts`, `pool`, `combatlib.ts`, `rules.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06810035842293907 - nodes in this community are weakly interconnected._
- **Should `movement.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07532467532467532 - nodes in this community are weakly interconnected._