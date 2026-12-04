# Graph Report - back  (2026-12-04)

## Corpus Check
- 181 files · ~132,489 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 926 nodes · 2914 edges · 35 communities (31 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e4baf1f4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- routes/buildings.ts
- characters.ts
- fail
- combatlib.ts
- db.ts
- with
- game/deposits.ts
- terrain.ts
- market.ts
- structZone.ts
- package.json
- world2.ts
- admin/buildings.ts
- route.ts
- security.ts
- races.ts
- admin/faithPact.ts
- gates.ts
- bugReports.ts
- game/faithPact.ts
- index.ts
- tick.ts
- pacts.ts
- src_lib_route_z
- pool
- routes/auth.ts
- spellEffects.ts
- google.ts
- compilerOptions
- monsterDetails.ts
- levels.ts
- heightVision.test.ts
- AGENTS.md — ia_agent / back
- HttpError

## God Nodes (most connected - your core abstractions)
1. `fail()` - 125 edges
2. `vitest` - 85 edges
3. `terrain()` - 46 edges
4. `router()` - 37 edges
5. `pool` - 36 edges
6. `def()` - 35 edges
7. `log()` - 32 edges
8. `P()` - 31 edges
9. `tx()` - 22 edges
10. `hourlyTick()` - 22 edges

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

## Communities (35 total, 4 thin omitted)

### Community 0 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (69): bagRoom(), divineCap(), KIND, doors(), cellTaken(), isAirLoco(), attachDivine(), divineHeld() (+61 more)

### Community 1 - "characters.ts"
Cohesion: 0.06
Nodes (63): structureBonus(), BURN_HOURS, ignite(), actorAir(), activeMount(), actor(), blockedMsg(), isWater() (+55 more)

### Community 2 - "fail"
Cohesion: 0.06
Nodes (41): assertCap(), checkEntityCost(), monsterOnMap(), ANON, Cat, invisibleTo(), isStaff(), postDenied() (+33 more)

### Community 3 - "combatlib.ts"
Cohesion: 0.07
Nodes (38): applyDamage(), monsterDeath(), scheduleRespawn(), targetAt(), cfgNum(), equipLockH(), applySpec(), DEAD_MAP (+30 more)

### Community 5 - "with"
Cohesion: 0.05
Nodes (45): DATABASE_URL, PGPASSWORD, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, REDIS_URL, jobs, publish (+37 more)

### Community 6 - "game/deposits.ts"
Cohesion: 0.10
Nodes (37): activate(), Activation, describeActivation(), Group, groupMissing(), GroupT, hasActivation(), cellRoll() (+29 more)

### Community 7 - "terrain.ts"
Cohesion: 0.08
Nodes (25): CODES, FEATURES, H, ROWS, W, GROUPS, RES_BY_ID, RESOURCES (+17 more)

### Community 8 - "market.ts"
Cohesion: 0.09
Nodes (27): bagState(), chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots(), resStacks(), stackOf() (+19 more)

### Community 9 - "structZone.ts"
Cohesion: 0.12
Nodes (30): ATTACK_LABEL, attackAllowed(), AttackKind, BLOCKING, checkOccupantAttack(), occupiableAt(), loadTarget(), Target (+22 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (33): dependencies, hono@^4, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, pg@^8, zod@^3 (+25 more)

### Community 11 - "world2.ts"
Cohesion: 0.11
Nodes (27): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+19 more)

### Community 12 - "admin/buildings.ts"
Cohesion: 0.11
Nodes (23): RarityKey, RespawnLimit, Building, buildingRoutes, colsOf(), extras(), jsonable(), kindOf() (+15 more)

### Community 13 - "route.ts"
Cohesion: 0.16
Nodes (17): audit(), def(), router(), adminRoutes, bestiaryRoutes, Place, coreRoutes, playerRoutes (+9 more)

### Community 14 - "security.ts"
Cohesion: 0.14
Nodes (23): b64(), botCheck(), clientIp(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches() (+15 more)

### Community 15 - "races.ts"
Cohesion: 0.11
Nodes (20): checkActivation(), checkReq(), checkKit(), resourceExists(), check(), depositRoutes, KIND_FR, named() (+12 more)

### Community 16 - "admin/faithPact.ts"
Cohesion: 0.16
Nodes (17): cfgAll(), FaithCfg, PactCfg, pactCfg(), STATS, GateBonus, gateBonus(), assertRarity() (+9 more)

### Community 17 - "gates.ts"
Cohesion: 0.16
Nodes (15): checkPactRealm(), checkPeace(), facing(), FACTIONS, FOREVER, pactRealm(), peaceMsg(), Realm (+7 more)

### Community 18 - "bugReports.ts"
Cohesion: 0.15
Nodes (12): admin(), auth(), bearer(), dbRole(), mod(), Body, bugReports, MAX_BYTES (+4 more)

### Community 19 - "game/faithPact.ts"
Cohesion: 0.17
Nodes (14): Blessing, blessingCost(), CARD_SQL, FAITH_DEFAULT, faithCfg(), FaithCfgT, fmtWait(), godIncome() (+6 more)

### Community 20 - "index.ts"
Cohesion: 0.19
Nodes (10): app, env, catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), { injectWebSocket, upgradeWebSocket }, joinMap() (+2 more)

### Community 21 - "tick.ts"
Cohesion: 0.29
Nodes (13): regenDeposits(), expireBuffs(), realmsOff(), realmSql(), syncGates(), revertTempRanks(), hourlySpawns(), expireSummons() (+5 more)

### Community 22 - "pacts.ts"
Cohesion: 0.18
Nodes (12): applyBuff(), defaultMaxPacts(), pactAmount(), activeCount(), checkLimits(), ETHEREAL, maxPactsOf(), pacts (+4 more)

### Community 23 - "src_lib_route_z"
Cohesion: 0.19
Nodes (10): P(), RESCATALOG, SCROLL, Edit, EDITABLE, GRANT, ownSummon(), Res (+2 more)

### Community 24 - "pool"
Cohesion: 0.26
Nodes (6): pool, bumpContent(), CORE_FAMILIES, Family, Item, itemRoutes

### Community 25 - "routes/auth.ts"
Cohesion: 0.20
Nodes (5): WEAK, peek(), authRoutes, Log, Reg

### Community 26 - "spellEffects.ts"
Cohesion: 0.33
Nodes (8): EffectsT, hasEffects(), isAlly(), isHarmful(), keepTarget(), pickTargets(), poolValue(), STAT_KEYS

### Community 27 - "google.ts"
Cohesion: 0.25
Nodes (10): signToken(), bootstrapRole(), authUrl(), baseUrl(), callbackUrl(), checkClaims(), googleAccount(), googleCfg() (+2 more)

### Community 28 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 29 - "monsterDetails.ts"
Cohesion: 0.20
Nodes (8): checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster(), SLOTS, Spell, spellRoutes, SUMMON_SQL

### Community 30 - "levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 32 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `routes/buildings.ts`, `characters.ts`, `combatlib.ts`, `db.ts`, `game/deposits.ts`, `market.ts`, `structZone.ts`, `admin/buildings.ts`, `route.ts`, `races.ts`, `admin/faithPact.ts`, `gates.ts`, `bugReports.ts`, `game/faithPact.ts`, `pacts.ts`, `src_lib_route_z`, `pool`, `routes/auth.ts`, `spellEffects.ts`, `google.ts`, `monsterDetails.ts`, `HttpError`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05693664795509222 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `routes/buildings.ts`, `characters.ts`, `fail`, `combatlib.ts`, `game/deposits.ts`, `terrain.ts`, `market.ts`, `structZone.ts`, `package.json`, `world2.ts`, `security.ts`, `gates.ts`, `index.ts`, `tick.ts`, `pool`, `spellEffects.ts`, `levels.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `characters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058333333333333334 - nodes in this community are weakly interconnected._
- **Why does `terrain()` connect `terrain.ts` to `routes/buildings.ts`, `characters.ts`, `game/deposits.ts`, `world2.ts`, `route.ts`, `levels.ts`, `heightVision.test.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `fail` be split into smaller, more focused modules?**
  _Cohesion score 0.06038961038961039 - nodes in this community are weakly interconnected._
- **Should `combatlib.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07164404223227752 - nodes in this community are weakly interconnected._