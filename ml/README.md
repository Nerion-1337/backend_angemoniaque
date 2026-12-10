# IA apprise des monstres (renforcement)

Complète l'IA à règles (`src/game/monsterAi.ts`) : un monstre posé dont l'IA est « apprise » (admin › Bestiaire › Sur les cartes, migration 85)
choisit ses actions de combat avec un petit réseau (57 → 128 → 128 → 13) entraîné ici. Hors combat, et pour toute action impossible, les règles décident.

- `sim.py` : simulateur de combat (un monstre ancré, 1 à 4 joueurs scriptés : bagarreur, tireur à distance, fuyard, passant), mêmes règles que le serveur
  (zones d'aggro / combat / fuite, coût en énergie des pas et des coups, chance de toucher, armure, sensibilité de race). Contient aussi le portage exact des règles (`rules_decide`).
- `train.py` : PPO à actions masquées, combats en parallèle sur le processeur ; évaluation contre les règles sur les mêmes 3000 combats ;
  export de `src/game/monsterPolicy.weights.ts` (poids) et `test/fixtures/monsterRl.json` (parité Python ↔ serveur, vérifiée par `test/monsterRl.test.ts`).
- Récompense : dégâts infligés (part des PV de la cible) + 1 par joueur vaincu − dégâts subis (part de ses PV) − 2 à sa mort.

```bash
uv venv -p 3.11 /tmp/rl/.v && . /tmp/rl/.v/bin/activate && uv pip install numpy torch   # le processeur suffit
cd ml && python train.py --steps 20000000 --workers 12   # ~10 min sur 13 cœurs
python train.py --eval-only                              # comparer les poids exportés aux règles
```

Toute modification de l'observation (`encode`), des actions ou des règles de combat se fait des deux côtés (`sim.py` et `monsterRl.ts` / `monsterAi.ts`), puis on réentraîne :
les fixtures font échouer vitest si les deux côtés divergent.
