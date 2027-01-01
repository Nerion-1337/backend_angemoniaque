---
title: "Monstres en nombre (9L) : création aléatoire, groupes, monstres posés indépendants du type"
slug: monster-groups
status: done
updated: 2027-01-01
files:
  - src/game/monsterClone.ts
  - src/game/monsterGenerate.ts
  - src/routes/admin/monsterGroups.ts
  - src/routes/admin/bestiary.ts
symbols:
  - src/game/monsterClone.ts:placeMonster
  - src/game/monsterGenerate.ts:drawPlaces
  - src/routes/admin/monsterGroups.ts:monsterGroupRoutes
tests:
  - test/monsterGenerate.test.ts
  - test/integration/monsterGroups.test.ts
---
## Purpose
Créer d'un coup des monstres au hasard dans des zones, les régler par groupe, et n'appliquer les réglages du type aux monstres posés qu'à la demande.

## Business rules
- Monstre posé ou sauvage = copie COMPLÈTE du type (`cloneMonster` : caractéristiques, déplacement, zones d'IA, sorts, équipement). Plus aucune lecture du type en jeu : modifier l'un ne change pas l'autre. Le type ne sert qu'aux listes, plafonds, parties équipables (`monster_slots`) et au butin des sauvages.
- `POST /admin/bestiary/generate` : 1 à 500 monstres, types tirés au hasard, parts égales entre les zones (rectangle ou carte entière, filtre par type de case), cases libres, zones de paix évitées par défaut, `entity_caps` respectés ; moins de place que demandé → `created < asked`, zéro → 409. Le lot entre dans un groupe (nouveau ou existant). Butin et objet divin du type seulement si `loot`.
- Eau : types aquatiques (un type seulement aquatique n'est créé que sur l'eau) ; la pose à la main suit la même règle.
- Groupe (`monster_groups`, `monsters.group_id`) : un seul par monstre, plusieurs types possibles, monstres posés seulement ; supprimé avec son dernier membre (trigger) ; dissous = les monstres restent.
- `PUT /admin/bestiary/groups/{id}` `settings` : seuls les champs envoyés sont écrits, sur tous les membres. `GET` : `common` (valeurs communes) et `mixed` (champs qui diffèrent).
- `GET|POST /admin/content/monsters/{id}/apply` : écarts type / posés, puis copie des champs choisis (tous ou `monsterIds`). Jamais la réapparition, le butin ni l'équipement.
- Maximum de PV / énergie changé : un monstre plein reste plein, un blessé garde sa vie (bornée), un mort reste mort.
- Joueurs : le numéro « #n » n'est pas montré (`shownName`).

## Gotchas
- `substring(name from $2)` avec un paramètre non typé = expression régulière : utiliser `substr(name, $2::int)`.
- Une colonne ajoutée au type et lue en jeu doit entrer dans `TYPE_FIELDS`, sinon les monstres posés ne l'ont pas.
