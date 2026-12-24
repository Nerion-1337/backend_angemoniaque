# Graph Report - back  (2026-12-24)

## Corpus Check
- 244 files · ~291,016 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1323 nodes · 4210 edges · 62 communities (57 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bf9597bb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sim.py
- gates.ts
- routes/divine.ts
- routes/buildings.ts
- db.ts
- terrain.ts
- routes/shop.ts
- route.ts
- fail
- admin/buildings.ts
- monsterAi.ts
- router
- monsterRl.ts
- world2.ts
- forum.ts
- combatlib.ts
- spellEffects.ts
- package.json
- security.ts
- market.ts
- spells.ts
- google.ts
- entityLevels.ts
- admin/faithPact.ts
- xp.ts
- ws.ts
- log
- characters.ts
- with
- map.ts
- monsterSpells.ts
- combat.ts
- tileTypes.ts
- routes/auth.ts
- pool
- activation.ts
- attackModes.ts
- movement.ts
- postgres
- game/deposits.ts
- rules.test.ts
- summonXp.ts
- compilerOptions
- publish
- logins.ts
- mail.ts
- clock.ts
- tx
- game/levels.ts
- deploy
- test
- airToggle.test.ts
- jobs
- avatars.ts
- craft.ts
- AGENTS.md — ia_agent / back
- scripts
- factory.ts
- batchDec4.test.ts
- integration/security.test.ts
- burn.ts

## God Nodes (most connected - your core abstractions)
1. `fail()` - 160 edges
2. `vitest` - 116 edges
3. `terrain()` - 55 edges
4. `log()` - 47 edges
5. `pool` - 43 edges
6. `router()` - 41 edges
7. `def()` - 39 edges
8. `P()` - 34 edges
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

## Communities (62 total, 5 thin omitted)

### Community 0 - "sim.py"
Cohesion: 0.07
Nodes (35): IA apprise des monstres (renforcement), cheb(), clip(), encode(), Fight, fleeing(), harm(), health() (+27 more)

### Community 1 - "gates.ts"
Cohesion: 0.06
Nodes (61): cfgAll(), regenDeposits(), applyBuff(), Blessing, blessingCost(), CARD_SQL, defaultMaxPacts(), expireBuffs() (+53 more)

### Community 2 - "routes/divine.ts"
Cohesion: 0.06
Nodes (50): monsterDeath(), scheduleRespawn(), cfgNum(), divineCap(), applySpec(), DEAD_MAP, deathLoss(), die() (+42 more)

### Community 3 - "routes/buildings.ts"
Cohesion: 0.06
Nodes (51): checkBuildable(), shieldsBuilding(), shieldTick(), affectsTargets(), Effects, ActElem, ActElemT, activateWith() (+43 more)

### Community 4 - "db.ts"
Cohesion: 0.11
Nodes (3): ioredis, vitest, HttpError

### Community 5 - "terrain.ts"
Cohesion: 0.08
Nodes (25): structureBonus(), CODES, FEATURES, H, ROWS, W, BURN_DAMAGE, BY_CODE (+17 more)

### Community 6 - "routes/shop.ts"
Cohesion: 0.09
Nodes (32): applyCosmetic(), cosmetic(), grantPayment(), KINDS, raceOk(), slotLimit(), slotState(), tierPrice() (+24 more)

### Community 7 - "route.ts"
Cohesion: 0.08
Nodes (26): @hono/zod-openapi, NEXT_SQL(), def(), P(), checkSummon(), LINK_TBL, monsterDetailRoutes, requireMonster() (+18 more)

### Community 8 - "fail"
Cohesion: 0.09
Nodes (31): Activation, checkActivation(), checkReq(), checkKit(), grantKit(), Kit, KitT, resourceExists() (+23 more)

### Community 9 - "admin/buildings.ts"
Cohesion: 0.09
Nodes (27): Cond, RespawnLimit, checkActivations(), Building, buildingRoutes, linkPortal(), colsOf(), extras() (+19 more)

### Community 10 - "monsterAi.ts"
Cohesion: 0.10
Nodes (30): Action, AI_DEFAULTS, AiCfg, AiConfig, aiConfig(), aiModeOf(), ATTACK_COST, BerserkWhen (+22 more)

### Community 11 - "router"
Cohesion: 0.10
Nodes (26): audit(), router(), adminRoutes, bestiaryRoutes, InstAi, Place, coreRoutes, RESCATALOG (+18 more)

### Community 12 - "monsterRl.ts"
Cohesion: 0.13
Nodes (27): legitFoes(), POLICY, POLICY, A, BOOST_MAX, Cell, cheb(), clip() (+19 more)

### Community 13 - "world2.ts"
Cohesion: 0.11
Nodes (26): FEATURES2, H2, ROWS2, W2, RES2_BY_ID, RESOURCES2, SIDES, ZONES2 (+18 more)

### Community 14 - "forum.ts"
Cohesion: 0.11
Nodes (23): ANON, Cat, invisibleTo(), isStaff(), postDenied(), readDenied(), Viewer, Body (+15 more)

### Community 15 - "combatlib.ts"
Cohesion: 0.13
Nodes (6): applyDamage(), loadTarget(), targetAt(), StatRule, hourlyBuildingSpells(), hourlySpellEffects()

### Community 16 - "spellEffects.ts"
Cohesion: 0.12
Nodes (24): raceDmg(), structAttackedXp(), CondT, hasCond(), missingCond(), payCond(), act(), applyArmor() (+16 more)

### Community 17 - "package.json"
Cohesion: 0.10
Nodes (26): dependencies, @hono/node-server@^1, @hono/node-ws@^1, @hono/zod-openapi@^0.16, ioredis@^5, maxmind@5.1.1, pg@^8, zod@^3 (+18 more)

### Community 18 - "security.ts"
Cohesion: 0.14
Nodes (23): b64(), botCheck(), COMMON, hit(), issueChallenge(), leadingZeroBits(), matches(), mem (+15 more)

### Community 19 - "market.ts"
Cohesion: 0.14
Nodes (17): bagState(), chestCols(), ChestKind, chestState(), DEFAULT_STACK, extraSlots(), ITEM_CAT(), resSlots() (+9 more)

### Community 20 - "spells.ts"
Cohesion: 0.17
Nodes (20): checkPeace(), peaceMsg(), zoneAt(), canToggleAir(), cellTaken(), isAirLoco(), landable(), setAirborne() (+12 more)

### Community 21 - "google.ts"
Cohesion: 0.13
Nodes (15): hono@^4, hono, admin(), auth(), bearer(), dbRole(), mod(), revoked() (+7 more)

### Community 22 - "entityLevels.ts"
Cohesion: 0.18
Nodes (17): addLevel(), baseOf(), colsOf(), copyLinked(), dropLevel(), LEVEL_TABLES, levelable(), LevelKind (+9 more)

### Community 23 - "admin/faithPact.ts"
Cohesion: 0.13
Nodes (12): assertRarity(), DEFAULT_RARITIES, Rarities, rarities(), RarityKey, REQUIRED_RARITIES, COLS, dup() (+4 more)

### Community 24 - "xp.ts"
Cohesion: 0.19
Nodes (17): charRank(), COMBAT_KEYS, combatDefaults(), CombatXp, DEFAULT_RANK_DIFF, gainSummonXp(), gainXp(), hitXp() (+9 more)

### Community 25 - "ws.ts"
Cohesion: 0.16
Nodes (11): pg, app, env, WEAK, { injectWebSocket, upgradeWebSocket }, broadcastAll(), joinMap(), leave() (+3 more)

### Community 26 - "log"
Cohesion: 0.20
Nodes (12): bagRoom(), equipLockH(), equipSummon(), fitSlots(), GROUP, reachable(), summonLockH(), summonSlots() (+4 more)

### Community 27 - "characters.ts"
Cohesion: 0.18
Nodes (13): enforceCaps(), deleteCharacter(), canUseDivineEnergy(), computeCharacterDamage(), UPGRADABLE, gearStats(), maxSummons(), statBreakdown() (+5 more)

### Community 28 - "with"
Cohesion: 0.12
Nodes (16): with, command_timeout, context, fingerprint, host, key, node-version, password (+8 more)

### Community 29 - "map.ts"
Cohesion: 0.20
Nodes (13): CellStock, cellStock(), cellStockPublic(), takeCell(), shieldState(), trimLog(), actions, XY (+5 more)

### Community 30 - "monsterSpells.ts"
Cohesion: 0.19
Nodes (13): Target, BoostSpell, castMonsterSpell(), MonsterSpells, monsterSpells(), spellFamily(), statGain(), ZoneSpell (+5 more)

### Community 31 - "combat.ts"
Cohesion: 0.33
Nodes (13): effAir(), summonLoco(), actorElevation(), attackRange(), dist3(), groundReach(), mountElevation(), powerAt() (+5 more)

### Community 32 - "tileTypes.ts"
Cohesion: 0.26
Nodes (13): freeMoves(), KIND_COST, applyTileSpells(), invalidateTiles(), key(), loadTiles(), setTilesForTest(), TILE_KINDS (+5 more)

### Community 33 - "routes/auth.ts"
Cohesion: 0.16
Nodes (12): authRoutes, DUMMY, Email, linkAccount(), LINKS, Log, mailLink(), Reg (+4 more)

### Community 34 - "pool"
Cohesion: 0.21
Nodes (9): pool, bumpContent(), TABLE, Cap, Cost, entityRoutes, Mod, Tile (+1 more)

### Community 35 - "activation.ts"
Cohesion: 0.31
Nodes (13): activate(), describeActivation(), Group, groupMissing(), GroupT, hasActivation(), resStacks(), depositPublic() (+5 more)

### Community 36 - "attackModes.ts"
Cohesion: 0.23
Nodes (11): actorEnt(), checkModes(), Ent, modeBlock(), monsterModes(), restrictions(), ATTACK_LABEL, AttackKind (+3 more)

### Community 37 - "movement.ts"
Cohesion: 0.27
Nodes (12): ignite(), actorAir(), actor(), blockedMsg(), isWater(), mountPassives(), onLand(), spend() (+4 more)

### Community 38 - "postgres"
Cohesion: 0.17
Nodes (12): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, env, image, options, ports, image (+4 more)

### Community 39 - "game/deposits.ts"
Cohesion: 0.26
Nodes (9): cellRoll(), harvestQty(), KINDS, pickShare(), shareTotals(), takeFromDeposit(), GROUPS, RES_BY_ID (+1 more)

### Community 40 - "rules.test.ts"
Cohesion: 0.23
Nodes (10): pathCost(), RARE3, RES3_BY_ID, RESOURCES3, computeHitChance(), pathEnergy(), routeEnergy(), walk() (+2 more)

### Community 41 - "summonXp.ts"
Cohesion: 0.35
Nodes (8): multisOf(), statUpgradeCost(), upgradeTier(), own(), RESERVE, SUMMON_STATS, summonUpgrades(), upgradeSummon()

### Community 42 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noImplicitAny, outDir, skipLibCheck, strict (+2 more)

### Community 43 - "publish"
Cohesion: 0.20
Nodes (10): steps, publish, contents, packages, if, needs, permissions, runs-on (+2 more)

### Community 44 - "logins.ts"
Cohesion: 0.31
Nodes (7): db(), isPrivateIp(), locate(), parseUA(), plainIp(), recordLogin(), clientIp()

### Community 45 - "mail.ts"
Cohesion: 0.31
Nodes (7): nodemailer@6.9.16, nodemailer, Mail, outbox, sendMail(), smtpOptions(), transport()

### Community 46 - "clock.ts"
Cohesion: 0.36
Nodes (5): catchUp(), hoursDue(), MAX_CATCHUP_H, startClock(), state

### Community 47 - "tx"
Cohesion: 0.36
Nodes (5): assertCap(), checkEntityCost(), monsterOnMap(), tx(), monsters

### Community 48 - "game/levels.ts"
Cohesion: 0.39
Nodes (7): FLY_LEVEL, heightParts(), levelAt(), memo, ring(), ROCK, find()

### Community 49 - "deploy"
Cohesion: 0.25
Nodes (8): cancel-in-progress, group, concurrency, environment, if, needs, runs-on, deploy

### Community 50 - "test"
Cohesion: 0.25
Nodes (8): DATABASE_URL, PGPASSWORD, REDIS_URL, test, run, env, runs-on, steps

### Community 52 - "jobs"
Cohesion: 0.29
Nodes (6): jobs, name, on, pull_request, push, branches

### Community 53 - "avatars.ts"
Cohesion: 0.33
Nodes (5): BACK, COLOR, DATA_URL, PATHS, raceSvg()

### Community 54 - "craft.ts"
Cohesion: 0.29
Nodes (3): checkCap(), craft, RACE_FR

### Community 55 - "AGENTS.md — ia_agent / back"
Cohesion: 0.33
Nodes (5): AGENTS.md — ia_agent / back, Conventions de code et architecture des routes, Rôle de ce dépôt, Stack et commandes, Travail dans ce dépôt

### Community 56 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 57 - "factory.ts"
Cohesion: 0.60
Nodes (5): depositAt(), factoryTick(), harvestOnce(), stockTotal(), zoneResources()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fail()` connect `fail` to `gates.ts`, `routes/divine.ts`, `routes/buildings.ts`, `db.ts`, `routes/shop.ts`, `route.ts`, `admin/buildings.ts`, `router`, `forum.ts`, `spellEffects.ts`, `market.ts`, `spells.ts`, `google.ts`, `entityLevels.ts`, `admin/faithPact.ts`, `log`, `characters.ts`, `map.ts`, `combat.ts`, `routes/auth.ts`, `pool`, `activation.ts`, `attackModes.ts`, `movement.ts`, `game/deposits.ts`, `summonXp.ts`, `tx`, `craft.ts`, `factory.ts`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Should `sim.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06596035543403965 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `db.ts` to `gates.ts`, `routes/divine.ts`, `routes/buildings.ts`, `terrain.ts`, `routes/shop.ts`, `monsterAi.ts`, `monsterRl.ts`, `world2.ts`, `forum.ts`, `combatlib.ts`, `spellEffects.ts`, `package.json`, `security.ts`, `spells.ts`, `google.ts`, `xp.ts`, `monsterSpells.ts`, `combat.ts`, `tileTypes.ts`, `pool`, `movement.ts`, `game/deposits.ts`, `rules.test.ts`, `logins.ts`, `mail.ts`, `clock.ts`, `tx`, `game/levels.ts`, `airToggle.test.ts`, `avatars.ts`, `batchDec4.test.ts`, `integration/security.test.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `gates.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05955734406438632 - nodes in this community are weakly interconnected._
- **Why does `@hono/zod-openapi` connect `route.ts` to `market.ts`, `package.json`, `characters.ts`, `db.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `routes/divine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06013986013986014 - nodes in this community are weakly interconnected._
- **Should `routes/buildings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06298076923076923 - nodes in this community are weakly interconnected._