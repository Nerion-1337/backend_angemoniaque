---
title: Guilde : forum v2 — permissions granulaires Voir/Écrire, héritage, non-lus, édition
slug: guild-forum-perms
status: done
updated: 2026-12-05
files:
  - src/routes/guilds.ts
  - test/integration/guild-forum-perms.test.ts
symbols:
  - src/routes/guilds.ts:guilds
tests:
  - test/integration/guild-forum-perms.test.ts
---
## Purpose
Droits du forum de guilde par rang : lecture (`visible_ranks`) et écriture (`write_ranks`) sur chaque catégorie et chaque sujet,
avec héritage sujet ← catégorie, filtrage des listes, refus des écritures sans droit, compteurs de non-lus.

## Business rules
- (migration 71) Droit de rang `manage_crest` : choisir / acheter le blason de la guilde (Chef toujours) ; `/guilds/presentation` ne prend plus de `logo`.
- (2026-12-04) GET /guilds/{c} : chaque sujet expose `author_race`, `posts`, `created_at` (1er message), `last_at`, `last_author` (cartes au style du forum global ; catégorie : totaux calculés par le front).
- (2026-12-04) GET /guilds/topics/{c}/{t} : chaque message expose aussi `race`, `game_rank`, `game_rank_name` de l'auteur (carte de message au style du forum global).
- Catégorie : lecture vide à la création → `[rang du Chef]` ; écriture omise → égale à la lecture (« qui voit écrit ») ; écriture `[]` = personne sauf le Chef.
- Sujet : lecture `[]` = hérite de la catégorie ; écriture `NULL` = hérite de la catégorie ; écriture `[]` = personne sauf le Chef.
- Créer un sujet exige le droit d'écriture de la catégorie ; répondre exige l'écriture effective du sujet ; sinon 403. Le Chef passe toujours.
- (migration 69) Trois droits distincts : `create_categories` (créer, modifier, ranger les catégories), `create_topics` (créer et ranger les sujets ; créer exige AUSSI l'écriture de la catégorie), `set_rights` (choisir voir / écrire à la création). Sans `set_rights` : catégorie visible et ouverte à tous les rangs, sujet hérité de sa catégorie (choix envoyés ignorés). Rangs existants : les deux nouveaux droits copiés de `create_topics` ; rang « Membre » d'une nouvelle guilde : sujets seulement.
- Régler les droits : Chef seul ; noms de rangs existants (400) ; écriture ⊆ lecture effective (400 ; pour un sujet qui hérite, la lecture de la catégorie).
- Sujet inconnu OU illisible pour l'appelant → 404.
- Non-lus : messages des AUTRES depuis la dernière ouverture, seulement dans les sujets lisibles ; badge de catégorie = somme ; ouvrir un sujet le marque lu ; seules les valeurs non nulles sont renvoyées.
- Renommer un rang réécrit lecture ET écriture des catégories et sujets (un `NULL` reste `NULL`).

## Gotchas
- Trois sens du « vide » volontaires : lecture `[]` = hérite, écriture `[]` = personne, écriture `NULL` = hérite. Ne jamais « nettoyer » l'un en l'autre.
- Le schéma Zod de `writeRanks` à la création d'un sujet est `optional()` sans défaut : un `.default([])` bloquerait l'écriture à tous.
- `checkPerms` doit rester `await` (sinon le 400 n'empêche pas l'UPDATE et le client reçoit 200).
- Le COUNT des non-lus est casté `::int` (sinon chaîne).

## Tests
`test/integration/guild-forum-perms.test.ts` (droit d'écriture de catégorie, héritage de lecture, surcharge d'écriture, écriture ⊄ lecture 400, non-Chef 403, non-lus 2 → 0 → 1, badge cumulé, édition).
