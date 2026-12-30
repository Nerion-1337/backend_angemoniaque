---
title: Boutique par race et parchemins de fabrication (objet, sort, bâtiment)
slug: craft-shop
status: done
updated: 2026-12-30
files:
  - src/routes/buildings.ts
  - src/routes/craft.ts
  - src/routes/admin/recipes.ts
  - src/routes/market.ts
  - src/game/bag.ts
symbols:
  - src/routes/craft.ts:missing
  - src/routes/admin/recipes.ts:recipeRoutes
  - src/game/bag.ts:bagState
  - src/game/bag.ts:bagRoom
  - src/game/bag.ts:resStacks
  - src/routes/market.ts:chestLimits
tests:
  - test/integration/spellsV2.test.ts
  - test/integration/buildFromScroll.test.ts
  - test/integration/craftShop.test.ts
  - test/integration/equipMap.test.ts
  - test/integration/bagResources.test.ts
  - test/integration/heightVision.test.ts
---
## Purpose
Boutique de l'hôtel de ville filtrée par race (objets et sorts) et fabrication par parchemin : un parchemin dans le sac + les
ressources de sa recette donnent un objet, un sort appris ou un bâtiment (copie d'un modèle).

## Business rules
- (2026-12-30) `/admin/content/recipes` : champ `scroll` (nom, rareté, prix, vente) écrit sur l'objet parchemin, dont `usable_by` suit `races` ; supprimer une recette supprime aussi son objet (409 s'il est détenu) ; supprimer cet objet par `/items` → 409. `GET /items?scrolls=none|only`. Migration 9J : parchemins des sorts de départ recréés s'ils manquent.
- (2026-12-04) Parchemin réservé : `recipes.races` ([] = toutes ; repris de l'ancien « qui peut l'apprendre » du sort) et `min_rank` (palier) → 403 « Parchemin réservé » ; GET /craft → `blocked`. Plafond du sort / de l'objet fabriqué (card spell-engine).
- (2026-12-04) Bâtiment : case voisine, ou la case du personnage seulement si la structure (réglage effectif de son type) est occupable (409 sinon) ; GET /craft → `occupiable` par recette de bâtiment. Parchemin consommé : UN exemplaire de la pile (avant : toute la pile).
- (2026-12-04) /buildings/place (parchemins historiques mur / tour / usine / totem) : réglages du premier TYPE de ce genre s'il existe (buildFrom), sinon structure minimale historique ; un exemplaire du parchemin consommé.
- Un objet ou un sort est en boutique si `shop` ; `shop_races` limite aux races listées ([] = toutes). Hors boutique, il ne s'obtient qu'en jeu ou par fabrication.
- `GET /shop?characterId=` ne liste que ce que la race du personnage peut acheter ; acheter ou apprendre hors de sa race → 404.
- Les sorts sont en boutique par défaut (comportement historique).
- Une recette par parchemin (409 sinon) ; cible = objet, sort ou bâtiment existant (404) ; ressources du catalogue (404 sinon) ; quantité produite > 1 seulement pour un objet.
- Le parchemin doit être dans le SAC (403 sinon) ; recette « à l'hôtel de ville » → à 2 cases au plus de sa capitale (409) ; ressources insuffisantes → 409 avec la liste manquante.
- Ordre : contrôles, énergie (payée par le personnage), ressources retirées, parchemin retiré s'il est consommé, puis résultat ; tout dans une transaction (un refus final annule tout).
- Objet : ajouté au sac (empilé), sac plein → 409. Sort : appris (déjà connu → 409, parchemin conservé). Bâtiment : copie complète du modèle (caractéristiques et sorts liés, `copyBuilding`), appartenant au joueur, sur une case ADJACENTE libre, jamais eau ni lave (400 sans case, 409 sinon).
- Un nouveau parchemin créé depuis l'admin est un objet `slot = scroll`, hors boutique.
- Carte des ressources (`POST /shop/map-upgrade`, à la capitale) : prix `game_config.map_upgrade_price` (défaut 500, réglé en admin Ressources) ; n'ouvre QUE le monde de la capitale où elle est achetée (ajouté à `characters.map_worlds`, migration 38) ; 409 si ce monde est déjà ouvert ou or insuffisant.
- Sac et coffre (`game/bag.ts`, migration 33) : les ressources (`characters.resources` = sac, `chest_resources` = coffre) occupent des emplacements par piles de `stack_max` (défaut 20) ; place libre du sac = `bag_size` − (objets non équipés hors coffre + piles) ; tout ajout d'objet au sac passe par `bagRoom` (achat, retrait du coffre, fabrication, déséquipement de monture, invocation d'objet).
- (migration 68) Deux coffres : `chestState(db, id, 'race' | 'guild')` et `chestCols` ; le sac exclut les deux (`in_chest`).
- `POST /chest/resource` (à la capitale) : déplace une ressource (tout ou `qty`) sac ⇄ coffre, place vérifiée en piles côté destination (409 « Coffre plein » / « Sac plein ») ; `GET /chest` renvoie `used` et les piles `resources`.
- Coffre réglé par capitale (`chestLimits`, buildings.data.chestStart / chestMax ; défaut 10 / sans limite) : taille de départ donnée à la création du personnage ; `/chest/expand` refusé (409) à la capacité maximale ; `GET /chest` renvoie `max`. Les places payées (migration 97, fiche `storage-paid`) s'ajoutent en plus et ne comptent pas dans `chestMax`.

## Gotchas
- Les anciens parchemins de construction (`data.kind` wall/tower/factory/totem) gardent leur propre route `/buildings/place` ; le parchemin de navire est supprimé (migration 43, card `summon-ride`).
- Un test qui crée un sort doit le supprimer (`features.test.ts` compte les sorts de la boutique) ; garder des prix élevés et un stock > 0 pour un objet de test en boutique.

## Tests
`test/integration/craftShop.test.ts` (boutique réservée aux anges, sort hors boutique, achat refusé ; objet fabriqué ×2 avec ressources/énergie/parchemin consommés ; sort à l'hôtel de ville avec parchemin conservé ; bâtiment sur case adjacente).
