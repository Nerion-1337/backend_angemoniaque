---
title: IA des monstres (partie 2) : politique apprise par renforcement (PPO, simulateur Python), option par monstre
slug: monster-rl
status: done
updated: 2026-12-10
files:
  - src/game/monsterRl.ts
  - src/game/monsterPolicy.weights.ts
  - src/game/monsterAi.ts
  - src/routes/admin/bestiary.ts
  - ml/sim.py
  - ml/train.py
  - ml/README.md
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
- Même observation que les règles (`Obs`, + `self.damage` = dégâts de son coup) : jamais les PV exacts des joueurs, seulement rang, état public, position, « m'a attaqué », « à portée ».
- Le modèle ne décide qu'avec des ennemis légitimes (`legitFoes`) ; sinon `decide` (retour au point d'attache). Action impossible (case disparue, cible absente) → `decide`.
- Actions (13) : 0 rien, 1-8 un pas (DIRS = ordre de freeMoves), 9-12 attaquer l'un des K=4 ennemis vus (légitimes d'abord, puis les plus proches, puis l'id).
- Masque : pas parmi ceux des règles sans quitter max(combat, aggro, flee) autour du point d'attache, et au-dessus du seuil de fuite sans s'éloigner de ses ennemis légitimes (1er entraînement sans cette contrainte : 41 % de reculs, jugé non crédible) ; attaque seulement d'un ennemi légitime, à portée, avec l'énergie du coup. En production : action la plus probable (pas de tirage).
- Réseau 57 → 128 tanh → 128 tanh → 13, poids dans `monsterPolicy.weights.ts` (généré par `ml/train.py`, jamais à la main), calcul en TS pur (aucune dépendance).
- Entraînement : PPO, simulateur `ml/sim.py` (mêmes règles : zones, énergie des pas et coups, chance de toucher, armure, sensibilité de race ; joueurs scriptés). Récompense : dégâts infligés (part des PV) + 1 par joueur vaincu − dégâts subis (part de ses PV) − 2 à sa mort.

## Gotchas
- `encode`, `mask`, les actions et le portage des règles existent en Python ET en TS : `test/fixtures/monsterRl.json` (60 situations générées par train.py) fait échouer vitest au moindre écart ; toute modification des règles de combat = modifier `sim.py`, réentraîner, réexporter.
- Le simulateur ignore l'altitude, les zones de paix, les modes d'attaque et les sorts (le serveur les applique via `canHit` et les pas permis).
- Entraînement sur processeur (le réseau est minuscule, le simulateur fixe la vitesse) ; le venv (torch) vit hors du dépôt (ml/README.md).

## Tests
`test/monsterRl.test.ts` (parité règles / encodage / masque / logits, action toujours permise) ; `test/integration/monsterAi.test.ts` (mode réglé en admin, action permise, retour).
