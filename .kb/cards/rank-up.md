---
title: Passage de rang par conditions (voies définitive et temporaire, objets, ressources, énergie)
slug: rank-up
status: done
updated: 2027-01-02
files:
  - src/game/rankUp.ts
  - src/game/rankPlace.ts
  - src/routes/characters.ts
  - src/routes/admin/races.ts
symbols:
  - src/game/rankUp.ts:rankUp
  - src/game/rankUp.ts:revertTempRanks
  - src/game/rankUp.ts:missingFor
tests:
  - test/integration/rankUp.test.ts
  - test/integration/rankPlace.test.ts
---
## Purpose
Passage au rang suivant par conditions réglées sur chaque rang : objets, ressources, énergie, XP prérequis, quota de population ;
deux voies indépendantes (définitive, temporaire), proposables en même temps ; le joueur choisit.

## Business rules
- Les conditions d'un rang (`specializations.requirements`) décrivent le passage VERS ce rang dans la même race : `{ permanent, temporary }`, chaque voie `null` ou ses conditions ; `{}` ou deux `null` = pas de passage par conditions (409).
- Le joueur choisit la voie (`POST /characters/{id}/rank-up` corps `{ mode }`, défaut `permanent`, corps facultatif) ; voie absente → 409 ; `GET` renvoie `missing` par voie.
- Chaque voie a ses propres objets, ressources, énergie et règle de consommation ; XP prérequis et quota sont communs.
- Conditions : objets dans le SAC (ni équipés ni au coffre), ressources (id du catalogue), énergie, `prereq_xp` du rang, places (voir plus bas) ; ce qui manque est listé (409).
- `consume` vrai : objets (lignes empilées décrémentées) et ressources retirés ; faux : seulement exigés. L'énergie est toujours dépensée.
- Changement de rang (`divine.ts:applySpec`, montée comme descente) : chaque caractéristique de palier (`SPEC_STATS` : PV max, régénération, vue, force, agilité, énergie, énergie divine) reçoit l'ÉCART entre la base du nouveau rang et celle de l'ancien ; les points achetés sont conservés ; jamais sous 0. Les réserves (PV, énergie, énergie divine ACTUELS) reçoivent le même écart que leur maximum (Soldat 180/210 → Duc 330/360 → retour 180/210), puis bornées : PV entre 1 et le max, énergies entre 0 et le max. Sans rang d'origine : relevé au niveau du rang.
- Temporaire : rang précédent mémorisé (`characters.temp_rank.stats.specialization_id`) ; au tick qui suit l'échéance, retour à ce rang par `applySpec` (même règle qu'une descente : les points achetés pendant le rang temporaire restent).
- Un rang temporaire en cours interdit un nouveau passage (409) ; rang maximal → 409.
- Admin : objets et ressources des deux voies vérifiés (404) ; `PUT /admin/content/ranks/{id}/requirements` remplace tout ; l'ancien format `{ mode, … }` est refusé (400, schéma strict) — la migration 24 a converti les données existantes.
- Rang suivant = palier le plus proche au-dessus dans la race : les numéros peuvent sauter (2, 4, 6).
- `previousRank` (par voie, défaut vrai) : faux = la voie s'ouvre depuis n'importe quel rang inférieur. `GET` renvoie `options` (un élément par rang accessible) et `names` ; `next` / `requirements` / `missing` = première option ; `POST` accepte `{ mode, rankId }`.
- `holdItems` : objets à posséder, jamais consommés (sac, équipés, pièces divines ; pas le coffre), EN PLUS de ceux consommés s'il s'agit du même objet.
- `spellId` + `spellMinutes` (défaut 5) : dernier sort lancé par le personnage lui-même (`characters.last_spell_id/at`, migration 9D ; ni monture ni créature contrôlée), effacé par le passage : un lancer ne sert qu'une fois.
- Les pièces divines détenues (`divine_items.item_id`) comptent comme l'objet correspondant ; consommées, elles sont rendues (sans détenteur).
- Un objet ou un sort exigé par un passage ne se supprime pas (409, `assertNotInRanks`).
- Toutes les conditions renseignées d'une voie sont exigées ensemble.
- Capacité d'un rang (`rankPlace.ts:rankCap`, migration 9E) : `max_population_count` (quantité fixe) s'il est renseigné, sinon `max_population_percent` de TOUS les personnages, ou des seules races de `max_population_races` (clés, migration 9R ; une ou plusieurs), arrondi au supérieur.
- Rang de DÉPART d'une race complet (`assertRoom`) : personne ne la rejoint, ni par transformation (409, rien de consommé ; `evolutions` renvoie `full`) ni à la création (409 ; admin exempté) ; aucun détrônement à l'entrée. L'arrivant compte dans la population de référence s'il y entre.
- `GET /admin/content/races` : `places` et `places_used` par rang. Une race servant de base à une capacité ne se supprime pas (409).
- Rang complet : place prise au détenteur présent au Monde des Morts depuis le plus longtemps (`positions.map_since`) ; aucun → 409. Règle générale `rank_dethrone` (vraie par défaut). Vaut pour les deux voies et pour `/divine/rank-up`.
- Le détrôné : si le passage exige le rang précédent, il prend le rang laissé par l'arrivant ; sinon premier rang inférieur avec une place libre, au pire le minimum (même plein). Détenteur temporaire : il retrouve son vrai rang.
- `GET` : `place` par option (`free`, `dethrone`, `full`). Verrou `rank_places` : deux passages simultanés ne prennent pas la même place.
- (2027-01-02) Détenir des objets divins ne fait PLUS monter de rang : montée automatique (`refreshSurcharge`) et `/divine/rank-up` supprimées. Un rang ne s'obtient que par ses voies définitive / temporaire ; les objets divins y comptent comme objets à donner ou à posséder.

## Gotchas
- Le rétablissement dépend du tick horaire (horloge persistante) : jamais avant l'heure pleine suivant l'échéance.
- Les colonnes de `applySpec` viennent d'une liste fixe (`SPEC_STATS`, `keep` filtré dessus) : ne jamais y injecter un nom venu de la requête.

## Tests
`test/integration/rankUp.test.ts` (validation admin, ancien format 400, deux voies à la fois, voie absente 409, sans condition 409, conditions manquantes 409, passage définitif avec consommation, passage temporaire sans consommation, double passage refusé, retour au rang précédent, changement de rang admin à la hausse / baisse avec points achetés conservés et saisie prioritaire).
