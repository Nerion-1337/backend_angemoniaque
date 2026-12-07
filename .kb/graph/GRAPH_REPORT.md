# Graph Report - back  (2026-12-07)

## Corpus Check
- 208 files · ~158,425 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1073 nodes · 3448 edges · 45 communities (41 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12508ebd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- monsterAi.ts
- market.ts
- gates.ts
- db.ts
- with
- terrain.ts
- forum.ts
- route.ts
- routes/auth.ts
- routes/buildings.ts
- world2.ts
- admin/monsters.ts
- package.json
- fail
- spells.ts
- routes/shop.ts
- combatlib.ts
- characters.ts
- pool
- summonGear.ts
- admin/faithPact.ts
- structZone.ts
- spellEffects.ts
- inventory.ts
- bugReports.ts
- admin.ts
- spellTick.ts
- ws.ts
- craft.ts
- combat.ts
- guilds.ts
- rules.test.ts
- structTypes.ts
- compilerOptions
- admin/deposits.ts
- clock.ts
- levels.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- scripts
- avatars.ts
- game/entity.ts
- batchDec4.test.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 142 edges
2. `vitest` - 98 edges
3. `terrain()` - 52 edges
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

## Communities (45 total, 4 thin omitted)

### Community 0 - "monsterAi.ts"
Cohesion: 0.05
Nodes (70): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+62 more)

### Community 1 - "market.ts"
Cohesion: 0.06
Nodes (62): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), bagState(), chestCols() (+54 more)

### Community 2 - "gates.ts"
Cohesion: 0.06
Nodes (62): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+54 more)

### Community 3 - "db.ts"
Cohesion: 0.08
Nodes (4): vitest, StatRule, HttpError, messages

### Community 4 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 5 - "terrain.ts"
Cohesion: 0.08
Nodes (25): BURN_HOURS, CODES, FEATURES, H, ROWS, W, BURN_DAMAGE, BY_CODE (+17 more)

### Community 6 - "forum.ts"
Cohesion: 0.09
Nodes (31): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, signToken() (+23 more)

### Community 7 - "route.ts"
Cohesion: 0.12
Nodes (25): audit(), tx(), def(), P(), router(), RESCATALOG, SCROLL, Edit (+17 more)

### Community 8 - "routes/auth.ts"
Cohesion: 0.12
Nodes (26): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+18 more)

### Community 9 - "routes/buildings.ts"
Cohesion: 0.11
Nodes (27): ActElem, ActElemT, activateWith(), Activations, checkActivations(), consumed(), describe(), maxTimes() (+19 more)

### Community 10 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 11 - "admin/monsters.ts"
Cohesion: 0.11
Nodes (24): colsOf(), extras(), jsonable(), kindOf(), requireRow(), safeInsert(), safeUpdate(), TABLE (+16 more)

### Community 12 - "package.json"
Cohesion: 0.10
Nodes (27): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+19 more)

### Community 13 - "fail"
Cohesion: 0.12
Nodes (24): checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists(), startRank() (+16 more)

### Community 14 - "spells.ts"
Cohesion: 0.18
Nodes (22): bagRoom(), checkBuildable(), checkPeace(), peaceMsg(), zoneAt(), cellTaken(), isAirLoco(), CAPITAL (+14 more)

### Community 15 - "routes/shop.ts"
Cohesion: 0.16
Nodes (22): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+14 more)

### Community 16 - "combatlib.ts"
Cohesion: 0.21
Nodes (17): applyDamage(), monsterDeath(), scheduleRespawn(), targetAt(), cfgNum(), DEAD_MAP, deathLoss(), die() (+9 more)

### Community 17 - "characters.ts"
Cohesion: 0.14
Nodes (19): bagOf(), Cond, CondT, hasReq(), missingFor(), Mode, MODES, nextRank() (+11 more)

### Community 18 - "pool"
Cohesion: 0.19
Nodes (12): pool, bumpContent(), divineCap(), attachDivine(), divineHeld(), inCirculation(), respawnBlockers(), RespawnLimit (+4 more)

### Community 19 - "summonGear.ts"
Cohesion: 0.18
Nodes (15): enforceCaps(), equipLockH(), computeCharacterDamage(), gearStats(), maxSummons(), statBreakdown(), equipSummon(), fitSlots() (+7 more)

### Community 20 - "admin/faithPact.ts"
Cohesion: 0.13
Nodes (12): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, COLS, dup() (+4 more)

### Community 21 - "structZone.ts"
Cohesion: 0.26
Nodes (16): affectsTargets(), acts(), affected(), AFFECTS, Aud, audOf(), AURA_STATS, auras() (+8 more)

### Community 22 - "spellEffects.ts"
Cohesion: 0.18
Nodes (14): Target, AllyCfg, allyCfgs(), Base, Effects, EffectsT, hasEffects(), isAlly() (+6 more)

### Community 23 - "inventory.ts"
Cohesion: 0.17
Nodes (15): charRank(), COMBAT_KEYS, CombatXp, DEFAULT_RANK_DIFF, gainXp(), hitXp(), rankCombat(), rankPercent() (+7 more)

### Community 24 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 25 - "admin.ts"
Cohesion: 0.13
Nodes (14): adminRoutes, bestiaryRoutes, coreRoutes, checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS (+6 more)

### Community 26 - "spellTick.ts"
Cohesion: 0.22
Nodes (8): loadTarget(), shieldsBuilding(), shieldTick(), applyEffects(), timed(), triggerItemSpells(), hourlyBuildingSpells(), hourlySpellEffects()

### Community 27 - "ws.ts"
Cohesion: 0.19
Nodes (10): app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave(), pub (+2 more)

### Community 28 - "craft.ts"
Cohesion: 0.16
Nodes (10): checkCap(), Cond, CondT, hasCond(), missingCond(), payCond(), CAPS, POOLS (+2 more)

### Community 29 - "combat.ts"
Cohesion: 0.33
Nodes (12): actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt(), powered(), targetElevation() (+4 more)

### Community 30 - "guilds.ts"
Cohesion: 0.14
Nodes (10): ALL, checkPerms(), DEFAULT_RANKS, guilds, joinRank(), lowestRank(), need(), PERMS (+2 more)

### Community 31 - "rules.test.ts"
Cohesion: 0.18
Nodes (11): RARE3, RES3_BY_ID, RESOURCES3, GROUPS, RES_BY_ID, RESOURCES, canUseDivineEnergy(), pathEnergy() (+3 more)

### Community 32 - "structTypes.ts"
Cohesion: 0.25
Nodes (10): buildFrom(), INHERIT, instanceBody(), J, ownData(), placeFromType(), propagate(), SPELLS_OF (+2 more)

### Community 33 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 34 - "admin/deposits.ts"
Cohesion: 0.25
Nodes (7): Activation, depositRoutes, KIND_FR, named(), one(), Sector, Share

### Community 35 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 36 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 38 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 39 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 40 - "avatars.ts"
Cohesion: 0.40
Nodes (4): COLOR, DATA_URL, PATHS, raceSvg()

### Community 41 - "game/entity.ts"
Cohesion: 0.53
Nodes (3): assertCap(), checkEntityCost(), monsterOnMap()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `monsterAi.ts`, `market.ts`, `gates.ts`, `db.ts`, `forum.ts`, `route.ts`, `routes/auth.ts`, `routes/buildings.ts`, `admin/monsters.ts`, `spells.ts`, `routes/shop.ts`, `combatlib.ts`, `characters.ts`, `pool`, `summonGear.ts`, `admin/faithPact.ts`, `structZone.ts`, `inventory.ts`, `bugReports.ts`, `admin.ts`, `craft.ts`, `combat.ts`, `guilds.ts`, `structTypes.ts`, `admin/deposits.ts`, `game/entity.ts`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Should `monsterAi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051131354687040845 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `monsterAi.ts`, `market.ts`, `gates.ts`, `terrain.ts`, `forum.ts`, `routes/auth.ts`, `routes/buildings.ts`, `world2.ts`, `package.json`, `routes/shop.ts`, `combatlib.ts`, `pool`, `structZone.ts`, `spellEffects.ts`, `inventory.ts`, `spellTick.ts`, `combat.ts`, `rules.test.ts`, `clock.ts`, `levels.ts`, `heightVision.test.ts`, `avatars.ts`, `game/entity.ts`, `batchDec4.test.ts`, `test/monsterDetails.test.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `market.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05759493670886076 - nodes in this community are weakly interconnected._
- **Why does `pool` connect `pool` to `monsterAi.ts`, `market.ts`, `gates.ts`, `db.ts`, `forum.ts`, `route.ts`, `routes/auth.ts`, `admin/monsters.ts`, `fail`, `routes/shop.ts`, `characters.ts`, `admin/faithPact.ts`, `bugReports.ts`, `admin.ts`, `spellTick.ts`, `ws.ts`, `craft.ts`, `admin/deposits.ts`, `clock.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05829420970266041 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08134920634920635 - nodes in this community are weakly interconnected._