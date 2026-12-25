# IA apprise des monstres (renforcement)

Deux modèles : « appris » (ce qu'un joueur voit de ses adversaires) et « berserker » (migration 87 : + vie, énergie, équipement de chaque ennemi),
choisi en admin ou activé automatiquement (conditions « à partir de N exemplaires chez les joueurs »).

Complète l'IA à règles (`src/game/monsterAi.ts`) : un monstre posé dont l'IA est « apprise » (admin › Bestiaire › Sur les cartes, migration 85)
choisit ses actions de combat (coups, pas, sort de zone, regain) avec un petit réseau (77 → 128 → 128 → 18) entraîné ici. Hors combat, et pour toute action impossible, les règles décident.

- `sim.py` : simulateur de combat (un monstre ancré, au sol ou volant, avec ses sorts ; un groupe de 1 à 5 joueurs scriptés : tanks, corps à corps,
  tireurs, cavaliers volants, sorts offensifs, soigneurs, invocations qui attaquent), mêmes règles que le serveur (zones, énergie, chance de toucher,
  armures, sensibilité de race, hauteur : distance 3D des coups, sorts comptés au sol). Contient aussi le portage exact des règles (`rules_decide`).
- `train.py` : PPO à actions masquées, combats en parallèle sur le processeur ; évaluation contre les règles (avec et sans sorts) sur les mêmes 3000 combats : survie, dégâts, sorts de zone (joueurs touchés), regain (vie au moment du regain) ;
  export de `src/game/monsterPolicy.weights.ts` (poids) et `test/fixtures/monsterRl.json` (parité Python ↔ serveur, vérifiée par `test/monsterRl.test.ts`).
- Récompense : dégâts infligés (part des PV de la cible) + 1 par joueur vaincu (+ 0,3 × part des PV des invocations touchées par la zone) − dégâts subis (part de ses PV) − 2 à sa mort.

```bash
uv venv -p 3.11 /tmp/rl/.v && . /tmp/rl/.v/bin/activate && uv pip install numpy torch   # le processeur suffit
cd ml && python train.py --variant learned               # modèle « appris », ~16 min sur 13 cœurs (25 M pas)
python train.py --variant berserker                      # modèle « berserker » (+ vie, énergie, équipement des joueurs)
python train.py --eval-only                              # comparer les poids exportés aux règles
python train.py --steps 0                                # les règles seules (équilibrage du simulateur)
python targets.py                                        # choix de cible : rentabilité, armure, PV, danger (règles, appris, berserker)
```

Toute modification de l'observation (`encode`), des actions ou des règles de combat se fait des deux côtés (`sim.py` et `monsterRl.ts` / `monsterAi.ts`), puis on réentraîne :
les fixtures font échouer vitest si les deux côtés divergent.
