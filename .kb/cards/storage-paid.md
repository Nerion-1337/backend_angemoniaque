---
title: Places payantes du sac et des coffres, perte du coffre de guilde, invitations de guilde envoyées
slug: storage-paid
status: done
updated: 2026-12-24
files:
  - src/game/bag.ts
  - src/game/guildCapital.ts
  - src/game/combatlib.ts
  - src/game/shop.ts
  - src/routes/shop.ts
  - src/routes/admin/shop.ts
  - src/routes/market.ts
  - src/routes/inventory.ts
  - src/routes/guilds.ts
symbols:
  - src/game/shop.ts:storageState
  - src/game/shop.ts:grantPayment
  - src/game/guildCapital.ts:onCapitalDestroyed
  - src/game/bag.ts:bagState
  - src/game/bag.ts:chestState
  - src/game/bag.ts:chestCols
tests:
  - test/integration/storagePaid.test.ts
---
## Purpose
Lot du 2026-12-24 (migration 97) : places payantes (Stripe) du sac à dos et des coffres de capitale de race et de guilde, en plus des
places gratuites ; coffre de guilde perdu quand la guilde perd sa dernière capitale ; liste des invitations envoyées par la guilde.

## Business rules
- Coffres par personnage, jamais partagés entre joueurs : coffre de race (`chest_*`, objets `chest_kind='race'`) et coffre de guilde (`guild_chest_*`, `chest_kind='guild'`), distincts. Le coffre de guilde est le même dans toutes les capitales de la guilde.
- Offres `storage_offers` (une par réserve : `bag`, `chest`, `guild_chest`) : prix d'un achat (> 0), places ajoutées par achat, nombre d'achats max par personnage (0 = rien à vendre), active. Réglées en admin (`PUT /admin/shop/storage/{kind}`, audité) ; `GET /admin/shop` renvoie `storage` (+ nombre d'achats payés).
- Places payées par personnage : `characters.<kind>_paid_slots` (places) et `<kind>_paid_buys` (achats). Taille utile = places gratuites + places payées (`bagState`, `chestState` : `size`). Les places gratuites restent dans `bag_size`, `chest_size`, `guild_chest_size`.
- Les places payées ne comptent JAMAIS dans les limites gratuites : `chestMax` de la capitale (achat en or, `/chest/expand` compare `chest_size` seul) et `max` du parchemin d'agrandissement du sac (`bag_size` seul). Le plafond d'or du coffre (or par emplacement × emplacements) compte, lui, les places payées.
- Achat : `POST /shop/checkout { characterId, storage }` → 409 si offre inactive, sans offre, ou achats max atteints ; paiement `kind='storage'`, `storage_kind`, `slot` = places de CET achat (le prix et le nombre de places sont figés à la création). Accordé seulement par le webhook signé (`grantPayment`) : places + 1 achat sur le personnage de l'achat.
- `GET /shop/storage/{characterId}` : par réserve, libellé, prix, places par achat, achats faits / max, places payées, `available`.
- `GET /chest` renvoie `size` (utile), `base` (gratuite), `paid`, `max` (borne des places en or) ; `GET /inventory` renvoie `bagMax` (utile) et `bagBase` (gratuite).
- Capitale de guilde détruite (`applyDamage` → `onCapitalDestroyed`) : si la guilde n'a plus AUCUNE capitale debout (non détruite, posée sur la carte), chaque membre ACTUEL perd le contenu de son coffre de guilde (objets, ressources, or) et ses places achetées en or (`guild_chest_size` remis à `chestStart` de la capitale) ; ses places payées restent et valent pour la prochaine capitale de la guilde. Une autre capitale debout = rien de perdu. Le coffre de race n'est jamais touché. Journal de chaque membre.
- Invitations : `GET /guilds/{characterId}` renvoie `invites` (droit `send_invites`) : invitations sans réponse, dont l'invité n'est pas entré entre-temps dans une guilde, avec l'auteur. Un refus supprime l'invitation (disparaît de la liste).

- Personnage supprimé (migration 9O) : ses places payées reviennent au compte, voir `shop-payments`.

## Gotchas
- `chestCols(kind).paid` sert dans du SQL composé : ne jamais y passer une valeur venue du client (seulement `'race' | 'guild'`). Même règle pour `storage_kind` dans `grantPayment` (vérifié contre `STORAGE`).
- `payments_kind_check` est recréée par la migration 97 (`cosmetic`, `slot`, `storage`).
- Les tests qui cherchent une case libre (tiles, buildFromScroll) peuvent échouer quand la base de la stack est encombrée : sans lien avec ce lot.

## Tests
`test/integration/storagePaid.test.ts` : admin (3 offres, 403 joueur, 404 offre inconnue, prix 0 refusé) ; sac (achat payé +places, taille gratuite inchangée, plafond d'achats, offre inactive) ; coffres (places payées hors `chestMax`, coffre de race distinct, destruction d'une capitale sur deux sans perte, de la dernière avec perte, places en or remises au départ, payées gardées) ; invitations listées puis retirées au refus.
