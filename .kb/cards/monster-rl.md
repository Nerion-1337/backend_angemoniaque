---
title: IA des monstres (partie 2) : politique apprise par renforcement (PPO, simulateur Python), option par monstre
slug: monster-rl
status: done
updated: 2026-12-11
files:
  - src/game/monsterRl.ts
  - src/game/monsterPolicy.weights.ts
  - src/game/monsterPolicyBerserker.weights.ts
  - src/game/monsterAi.ts
  - src/routes/admin/bestiary.ts
  - ml/sim.py
  - ml/train.py
  - ml/README.md
  - src/game/monsterSpells.ts
symbols:
  - src/game/monsterRl.ts:rlDecide
  - src/game/monsterRl.ts:encode
  - src/game/monsterRl.ts:mask
  - src/game/monsterAi.ts:legitFoes
tests:
  - test/monsterRl.test.ts
  - test/integration/monsterAi.test.ts
---
## Purpose
Complète l'IA à règles (fiche `monster-ai`) : `monsters.ai_mode = 'learned'` (migration 85, admin `PUT /admin/bestiary/ai/{id}` { mode }) → `rlDecide` au lieu de `decide`.

## Business rules
- Deux modèles (migration 87) : « appris » (`monsterPolicy.weights.ts`) et « berserker » (`monsterPolicyBerserker.weights.ts`, `train.py --variant berserker`) qui reçoit en plus, par ennemi, `Enemy.intel` (vie, énergie, armure, armure magique, dégâts et portée de son arme, arme à distance, puis le calcul de cible `killHits` (coups pour le tuer : PV / (mes dégâts − son armure)), `harm` (ses dégâts − mon armure) et la rentabilité harm / killHits : 10 nombres ; 117 entrées au lieu de 77). `rlDecide(obs, berserk)` ; berserker sans poids utilisables ou sans intel → modèle appris ; poids d'une autre version (`usable`) → règles.
- Mode effectif (`aiModeOf`, monsterAi.ts) : 'berserker' choisi, ou TOUTES les conditions `ai_berserk_when` remplies (`inCirculation` ≥ min, même comptage que respawn_limits) ; sinon `ai_mode`. Revérifié à chaque action. `intel` n'est lu (`enemyIntel`) que pour un berserker : les règles et le modèle appris ne voient jamais les PV exacts.
- Même observation que les règles (`Obs`, + `self.damage` = dégâts de son coup) : jamais les PV exacts des joueurs, seulement rang, état public, position, « m'a attaqué », « à portée ».
- Le modèle ne décide qu'avec des ennemis légitimes (`legitFoes`) ; sinon `decide` (retour au point d'attache). Action impossible (case disparue, cible absente) → `decide`.
- Actions (18, `A`) : 0 rien, 1-8 un pas (DIRS = ordre de freeMoves), 9-12 attaquer l'un des K=4 ennemis vus (légitimes d'abord, puis les plus proches, puis l'id), 13-16 sort de zone sur la case de l'un d'eux (légitime, à portée du sort), 17 regain (card `monster-spells`). Poids d'une autre taille (`POLICY.act`) : les règles décident.
- Masque des sorts (2e entraînement : regain lancé à 84 % de vie, zones sur des joueurs isolés, jugé contraire à la demande) : zone seulement sur un groupe d'au moins 2 ennemis légitimes (rayon du sort) ou sur un attaquant qu'il ne peut pas toucher ; regain seulement sous `BOOST_MAX` = 50 % de vie.
- Masque : pas parmi ceux des règles sans quitter max(combat, aggro, flee) autour du point d'attache, et au-dessus du seuil de fuite sans s'éloigner de ses ennemis légitimes (1er entraînement sans cette contrainte : 41 % de reculs, jugé non crédible) ; attaque seulement d'un ennemi légitime, à portée, avec l'énergie du coup. En production : action la plus probable (pas de tirage).
- Réseau 77 → 128 tanh → 128 tanh → 18 (observation : soi, sorts prêts, hauteur ; par ennemi : hauteur, à portée du sort, taille du groupe autour de lui), poids dans `monsterPolicy.weights.ts` (généré par `ml/train.py`, jamais à la main), calcul en TS pur (aucune dépendance).
- Entraînement : PPO, simulateur `ml/sim.py` (dégâts des joueurs réduits par leur armure : × (1 − armure / 40), l'équipement lourd prend de la force ; joueurs avec énergie : coups, sorts et soins la dépensent, épuisés ils ne frappent plus ; mêmes règles : zones, énergie des pas et coups, chance de toucher, armure, sensibilité de race, hauteur (vol 6, distance 3D des coups, sorts au sol) ; monstres au sol ou volants ; groupes de 1 à 5 joueurs : tanks, corps à corps, tireurs, cavaliers volants, sorts offensifs, soigneurs, invocations qui attaquent). Récompense : dégâts infligés (part des PV) + 1 par joueur vaincu (+ 0,3 × part des PV des invocations touchées par la zone) − dégâts subis (part de ses PV) − 2 à sa mort.

## Gotchas
- `encode`, `mask`, les actions et le portage des règles existent en Python ET en TS : `test/fixtures/monsterRl.json` (60 situations générées par train.py) fait échouer vitest au moindre écart ; toute modification des règles de combat = modifier `sim.py`, réentraîner, réexporter.
- Le simulateur ignore le relief, les zones de paix et les modes d'attaque (le serveur les applique via `canHit` et les pas permis) ; une invocation n'est jamais visée par le coup du monstre (comme au serveur), seulement par la zone.
- Entraînement sur processeur (le réseau est minuscule, le simulateur fixe la vitesse) ; le venv (torch) vit hors du dépôt (ml/README.md).

## Tests
`ml/targets.py` : part des choix de cible du monstre qui tombent sur la cible la plus rentable, la moins armurée, la plus dangereuse… (règles, appris, berserker).
`test/monsterRl.test.ts` (parité règles / encodage / masque / logits, action toujours permise) ; `test/integration/monsterAi.test.ts` (mode réglé en admin, action permise, retour).
