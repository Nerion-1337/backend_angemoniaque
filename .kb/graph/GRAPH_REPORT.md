# Graph Report - back  (2026-12-07)

## Corpus Check
- 208 files · ~159,456 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1078 nodes · 3463 edges · 42 communities (38 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `86a3c055`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- routes/buildings.ts
- market.ts
- gates.ts
- db.ts
- movement.ts
- routes/divine.ts
- terrain.ts
- with
- monsterAi.ts
- package.json
- src_lib_route_z
- routes/auth.ts
- world2.ts
- forum.ts
- admin/buildings.ts
- characters.ts
- admin.ts
- admin/faithPact.ts
- fail
- spells.ts
- route.ts
- bugReports.ts
- pool
- xp.ts
- combat.ts
- guilds.ts
- google.ts
- ws.ts
- log
- combatlib.ts
- routes/shop.ts
- admin/shop.ts
- compilerOptions
- clock.ts
- levels.ts
- admin/entity.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- batchDec4.test.ts
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 142 edges
2. `vitest` - 98 edges
3. `terrain()` - 54 edges
4. `log()` - 40 edges
5. `pool` - 39 edges
6. `router()` - 39 edges
7. `def()` - 37 edges
8. `P()` - 32 edges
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

## Communities (42 total, 4 thin omitted)

### Community 0 - "routes/buildings.ts"
Cohesion: 0.05
Nodes (67): checkBuildable(), shieldsBuilding(), affectsTargets(), AllyCfg, allyCfgs(), applyEffects(), Base, Effects (+59 more)

### Community 1 - "market.ts"
Cohesion: 0.06
Nodes (60): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestCols() (+52 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (61): cfgAll(), cfgNum(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts() (+53 more)

### Community 3 - "db.ts"
Cohesion: 0.08
Nodes (8): vitest, hourlySpellEffects(), adminRoutes, combat, inventory, messages, ranking, spells

### Community 4 - "movement.ts"
Cohesion: 0.08
Nodes (40): Ent, monsterModes(), restrictions(), ATTACK_LABEL, AttackKind, BLOCKING, occupiableAt(), structureBonus() (+32 more)

### Community 5 - "routes/divine.ts"
Cohesion: 0.07
Nodes (42): applySpec(), DEAD_MAP, deathLoss(), die(), grantDivine(), held(), KIND, refreshSurcharge() (+34 more)

### Community 6 - "terrain.ts"
Cohesion: 0.07
Nodes (29): CODES, FEATURES, H, ROWS, W, RARE3, RES3_BY_ID, RESOURCES3 (+21 more)

### Community 7 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 8 - "monsterAi.ts"
Cohesion: 0.10
Nodes (29): act(), Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), ATTACK_COST, Cell (+21 more)

### Community 9 - "package.json"
Cohesion: 0.08
Nodes (33): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+25 more)

### Community 10 - "src_lib_route_z"
Cohesion: 0.09
Nodes (27): Activation, checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists() (+19 more)

### Community 11 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 12 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 13 - "forum.ts"
Cohesion: 0.13
Nodes (21): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+13 more)

### Community 14 - "admin/buildings.ts"
Cohesion: 0.12
Nodes (21): Cond, RespawnLimit, Building, buildingRoutes, colsOf(), extras(), jsonable(), requireRow() (+13 more)

### Community 15 - "characters.ts"
Cohesion: 0.13
Nodes (21): applyArmor(), canUseDivineEnergy(), computeCharacterDamage(), computeHitChance(), getPublicHealthState(), hitChanceOn(), multisOf(), pathEnergy() (+13 more)

### Community 16 - "admin.ts"
Cohesion: 0.12
Nodes (18): audit(), coreRoutes, RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, ownSummon() (+10 more)

### Community 17 - "admin/faithPact.ts"
Cohesion: 0.12
Nodes (14): COLOR, DATA_URL, PATHS, raceSvg(), assertRarity(), DEFAULT_RARITIES, Rarities, rarities() (+6 more)

### Community 18 - "fail"
Cohesion: 0.14
Nodes (19): assertCap(), checkEntityCost(), monsterOnMap(), fail(), ownChar(), linkPortal(), dup(), checkFamily() (+11 more)

### Community 19 - "spells.ts"
Cohesion: 0.18
Nodes (18): actorEnt(), bagRoom(), Target, checkPeace(), peaceMsg(), zoneAt(), rng, isSelf() (+10 more)

### Community 20 - "route.ts"
Cohesion: 0.20
Nodes (13): tx(), def(), P(), router(), LINK_TBL, monsterDetailRoutes, SLOTS, Spell (+5 more)

### Community 21 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 22 - "pool"
Cohesion: 0.23
Nodes (11): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), reincarnateDue() (+3 more)

### Community 23 - "xp.ts"
Cohesion: 0.22
Nodes (13): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat() (+5 more)

### Community 24 - "combat.ts"
Cohesion: 0.34
Nodes (12): checkModes(), modeBlock(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+4 more)

### Community 25 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 26 - "google.ts"
Cohesion: 0.21
Nodes (10): signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg() (+2 more)

### Community 27 - "ws.ts"
Cohesion: 0.20
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 28 - "log"
Cohesion: 0.27
Nodes (11): enforceCaps(), equipLockH(), maxSummons(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH() (+3 more)

### Community 29 - "combatlib.ts"
Cohesion: 0.26
Nodes (5): applyDamage(), loadTarget(), monsterDeath(), scheduleRespawn(), targetAt()

### Community 30 - "routes/shop.ts"
Cohesion: 0.26
Nodes (12): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+4 more)

### Community 31 - "admin/shop.ts"
Cohesion: 0.27
Nodes (10): createCheckout(), signWebhook(), stripeCfg(), stripeReady(), testMode(), verifyWebhook(), checkCos(), Cos (+2 more)

### Community 32 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 33 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 34 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 35 - "admin/entity.ts"
Cohesion: 0.29
Nodes (6): kindOf(), TABLE, Cap, Cost, entityRoutes, Mod

### Community 37 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 38 - "batchDec4.test.ts"
Cohesion: 0.40
Nodes (3): shieldTick(), SHIFTS, shiftTimeFor()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `routes/buildings.ts`, `market.ts`, `gates.ts`, `db.ts`, `movement.ts`, `routes/divine.ts`, `src_lib_route_z`, `routes/auth.ts`, `forum.ts`, `admin/buildings.ts`, `characters.ts`, `admin.ts`, `admin/faithPact.ts`, `spells.ts`, `route.ts`, `bugReports.ts`, `pool`, `combat.ts`, `guilds.ts`, `google.ts`, `log`, `routes/shop.ts`, `admin/shop.ts`, `admin/entity.ts`, `HttpError`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05088919288645691 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `market.ts`, `gates.ts`, `movement.ts`, `routes/divine.ts`, `terrain.ts`, `monsterAi.ts`, `package.json`, `routes/auth.ts`, `world2.ts`, `forum.ts`, `characters.ts`, `admin/faithPact.ts`, `fail`, `pool`, `xp.ts`, `combat.ts`, `google.ts`, `combatlib.ts`, `admin/shop.ts`, `clock.ts`, `levels.ts`, `heightVision.test.ts`, `batchDec4.test.ts`, `divine.test.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05844155844155844 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `routes/buildings.ts`, `market.ts`, `levels.ts`, `db.ts`, `movement.ts`, `routes/divine.ts`, `batchDec4.test.ts`, `heightVision.test.ts`, `monsterAi.ts`, `world2.ts`, `characters.ts`, `spells.ts`, `pool`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.060362173038229376 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08192090395480225 - nodes in this community are weakly interconnected._