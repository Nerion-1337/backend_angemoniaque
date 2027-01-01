---
title: IA des monstres (partie 1) : zones d'aggro / combat / fuite, ciblage du rang le plus faible, attaque par défaut
slug: monster-ai
status: done
updated: 2026-12-11
files:
  - src/game/monsterAi.ts
  - src/routes/combat.ts
  - src/game/combatlib.ts
  - src/game/spawn.ts
  - src/routes/spells.ts
  - src/routes/admin/monsters.ts
  - src/routes/admin/bestiary.ts
  - src/index.ts
  - src/routes/tick.ts
  - src/game/tileTypes.ts
  - src/game/burn.ts
  - src/game/structZone.ts
symbols:
  - src/game/monsterAi.ts:decide
  - src/game/monsterAi.ts:perceive
  - src/game/monsterAi.ts:monsterAiTick
  - src/game/monsterAi.ts:noteThreat
tests:
  - test/monsterAi.test.ts
  - test/integration/monsterAi.test.ts
---
## Purpose
Les monstres posés / apparus agissent seuls (migration 74) : boucle de fond `startMonsterAi` (un pas toutes les `intervalS` s),
perceive (base → observation) → decide (pur) → act (base). `decide` est la pièce à remplacer par un modèle appris (partie 2).

## Business rules
- IA attribuée PAR MONSTRE posé (`monsters.ai_enabled`, défaut faux, migration 77) : `PUT /admin/bestiary/ai/{monsterId}` { enabled, homeX, homeY, aggro|combat|flee|fleeHp (null = type) } ; ancrage dans la carte du monstre, jamais sur l'eau (volcan : volant ou insensible), sinon 400. Plus d'interrupteur général. Sauvages (règles d'apparition) : IA non attribuée.
- Réglages généraux `game_config.monster_ai` { intervalS 2–3600 = une action par monstre en combat toutes les N s, aggro, combat, flee (cases 0–50), fleeHp (% 0–100) } ; `GET|PUT /admin/content/monster-ai` ; aggro > combat → 400.
- Réglages du TYPE : `monsters.ai_aggro|ai_combat|ai_flee|ai_flee_hp`, NULL = valeur générale ; un monstre posé / apparu les recopie à sa création, puis ne suit plus que les siennes (card `monster-groups`). Zone de combat effective = max(combat, aggro).
- Zones en cases (Chebyshev, 8 directions) autour du POINT D'ANCRAGE (`ai_home_x/y`) : case de pose (admin), réglable ; déplacement admin sur une autre carte = nouvel ancrage, même carte = ancrage gardé. Hors combat : immobile sur l'ancrage (il y revient après un combat).
- Réapparition (régénération immédiate ou réincarnation) : `returnHome` le replace sur son ancrage si la case est libre sur sa couche.
- Ennemis = personnages (non bloqués, vivants) de la carte ; legitimes : dans la zone d'aggro, ou qui l'ont attaqué (`monster_threats`) et sont dans la zone de combat. Menace effacée dès que l'attaquant sort de la zone de combat / de la carte.
- Attaque (coup, raté, sort offensif) d'un personnage sur un monstre → `noteThreat` (combat.ts, spells.ts), même via son invocation contrôlée (le personnage est visé).
- Cible : rang le plus faible (`specializations.current_rank`), puis état public le plus mauvais, puis le plus proche ; prioritaire hors d'atteinte et pas de pas possible → il frappe qui il peut.
- Observation : le monstre connaît exactement SES caractéristiques et leur état ; d'un ennemi seulement rang, état de forme PUBLIC (`getPublicHealthState`), position, hauteur, « m'a attaqué », « à portée » — jamais ses PV (`toEnemy`). Exception : mode berserker (migration 87, `perceive(db, m, true)` → `Enemy.intel`, card `monster-rl`).
- Fuite : vie ≤ fleeHp % (0 = jamais) → pas qui éloigne le plus de l'ennemi le plus proche, sans quitter la zone de fuite ; acculé : se défend si un ennemi est à portée, sinon reste.
- Poursuite : pas vers la cible sans quitter la zone de combat. Sans ennemi : retour pas à pas au point d'attache. Un pas = 1 case (8 voisines), couche du monstre, jamais hors carte, MÊMES RÈGLES qu'un joueur : coût `stepCost` (type de case du monde, volant 1 partout, aquatique 1 sur l'eau, eau profonde interdite à pied), énergie divine des cases spéciales ; case non payable = pas impossible ; effets d'entrée des zones de structure (`zoneEntry(…, 'monster')`, migration 75). Arrivée sur une case (`stepEffects`) : monstre AU SOL d'un type non immunisé → brûlure du volcan (`burn_until`, BURN_DAMAGE / h au tick, jamais mortelle) ; volant ou `ground_immune` (type, migration 76) : rien.
- Attaque par défaut (en attendant les sorts) : coûte l'énergie d'une attaque de joueur — `energy_cost` de l'arme portée (main principale d'abord, la sienne ou celle du type), sinon 5 —, payée même esquivée ; énergie insuffisante → pas d'attaque (il reste à côté ou s'approche) ; l'équilibrage passe par `energy_max` / `recovery` du type (régénération horaire) ; toucher = `hitChanceOn(agilité)` ; dégâts = arme portée (la sienne ou celle du type) × (Force − Force requise), sinon Force (≥ 1) ; − armure ; portée `range` (distance 3D) ; refusée en zone de paix (monstre ou cible) et selon les modes d'attaque (`range` > 1 = distance, sinon corps à corps).
- Coup reçu : journal « Attaqué par … », événement `combat` public, sorts `on_struck` des objets portés ; mort = `die()` sans tueur (objets divins libérés). Pas d'XP d'esquive contre un monstre.
- N'agissent pas : monstre mort / en attente de réincarnation, lié à un personnage (`character_monster`), invocations (table `summons`).

- Cases au sol (migration 76) : sorts passifs de case (`applyTileSpells`, tick horaire) appliqués aussi aux monstres au sol vivants ; un type `ground_immune` ignore les malus, garde les bonus. Pose / déplacement admin : volcan permis à un type volant ou insensible (jamais l'eau).

## Gotchas
- Une erreur sur un monstre est journalisée et n'arrête pas les autres (une transaction par monstre).
- `monsterAiTick(ids)` (tests) agit sur ces monstres même sans IA attribuée : les tests laissent `ai_enabled` faux (la boucle de la stack tournerait en parallèle).
- Sorts actifs des monstres (zone, regain) : card `monster-spells` (migration 86) ; `Obs.self.spells`, `Obs.self.h` et `Enemy.h` (hauteur visible) ; action `cast`.
- Partie 2 (IA apprise, `ai_mode = 'learned'`, migration 85) : fiche `monster-rl` ; `decide` reste la référence hors combat et en secours ; `legitFoes` est partagé.
- Type sans `energy_max` (NULL) : énergie 0, le monstre n'attaque jamais.

## Tests
`test/monsterAi.test.ts` (décision : aggro, combat, rang le plus faible, fuite bornée, acculé, état public) ; `test/integration/monsterAi.test.ts` (réglages admin, attaque à l'aggro, poursuite puis oubli, fuite bornée, monstre lié inactif).
