---
title: Un sort ne se vend pas : parchemins de sort en boutique, marché d'objets et de ressources
slug: market-scrolls
status: done
updated: 2026-12-12
files:
  - src/routes/market.ts
symbols:
  - src/routes/market.ts:chestLimits
tests:
  - test/integration/marketScrolls.test.ts
  - test/integration/craftShop.test.ts
  - test/integration/features.test.ts
---
## Purpose
Un sort s'apprend : il ne se vend ni en boutique ni au marché ni ne se range au coffre. On vend son parchemin (objet), qui l'apprend à l'usage (recette, `/craft`).

## Business rules
- Achat en boutique : la réserve est décomptée par un UPDATE conditionnel (`shop_stock > 0` ou NULL) : deux acheteurs pour une seule pièce → un seul reçoit l'objet, l'autre 409 « Réserve de la faction épuisée ». L'or est vérifié sous le verrou du personnage (ownChar).
- `GET /shop` : objets seulement (parchemins compris) ; plus de `spells`, plus de `/shop/learn`.
- Migration 52 : chaque sort qui était en boutique a désormais son parchemin « Parchemin : <sort> » (même prix, mêmes races, réserve 999, recette sans ressource, parchemin consommé) ; plus aucun sort en boutique ; annonces de sorts non vendues annulées, sort rendu au vendeur.
- (migration 68) Annonce `guildOnly` (capitale de guilde seulement) : réservée à la guilde du vendeur (`guild_id`) ; voir struct-zone.
- `POST /market/list` : `kind` item (objet du sac, jamais équipé ni au coffre) ou resource (`resource`, `qty` retirés du sac ; 404 si insuffisant) ; un autre `kind` → 400.
- `GET /market` : annonces d'objets (catégorie `ITEM_CAT`) et de ressources (`name` « <ressource> ×qty », catégorie ressource).
- `POST /market/{id}/buy` : vérifie la place dans le sac (objet : un emplacement ; ressource : piles) → 409 « Sac plein » ; or transféré au vendeur.

## Gotchas
- Un sort créé en admin n'est plus mis en boutique (l'option a disparu de l'admin Sorts) ; pour le vendre, créer son parchemin.

## Tests
`test/integration/marketScrolls.test.ts` (parchemins de la reprise, achat + apprentissage, ressource vendue / achetée, objet vendu, sort refusé).
