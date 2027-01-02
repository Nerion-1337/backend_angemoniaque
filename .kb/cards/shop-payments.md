---
title: Options payantes (Stripe Checkout + webhook signé) : cosmétiques, places de personnage, admin Boutique
slug: shop-payments
status: done
updated: 2027-01-02
files:
  - src/lib/stripe.ts
  - src/game/shop.ts
  - src/routes/shop.ts
  - src/routes/admin/shop.ts
  - src/routes/admin/purchases.ts
symbols:
  - src/lib/stripe.ts:createCheckout
  - src/lib/stripe.ts:verifyWebhook
  - src/lib/stripe.ts:signWebhook
  - src/game/shop.ts:grantPayment
  - src/game/shop.ts:applyCosmetic
  - src/game/shop.ts:usable
  - src/game/shop.ts:rankOk
  - src/game/shop.ts:slotState
  - src/game/shop.ts:slotLimit
  - src/game/shop.ts:tierPrice
  - src/game/shop.ts:imageUrl
  - src/game/shop.ts:revokeCosmetic
tests:
  - test/stripe.test.ts
  - test/integration/shop.test.ts
  - test/integration/purchases.test.ts
---
## Purpose
Ce qui est payant (migrations 71, 72) : avatars et blasons de guilde (images importées en admin, par race), apparences 3D du
personnage (clé du catalogue du front), places de personnage au-delà de la limite de la race. Paiement par Stripe Checkout,
accordé UNIQUEMENT par le webhook signé.

## Business rules
- (migration 97) Places payantes du sac et des coffres (`storage_offers`, paiement `kind='storage'`) : règles dans la fiche `storage-paid`.
- Variables d'environnement : `ID_STRIPE` (clé publiable, info), `KEY_STRIPE` (clé secrète ; `sk_test_` = mode test), `STRIPE_ENDPOINT_SECRET` (secret du webhook). Aucune n'est jamais renvoyée par l'API (`GET /admin/shop` dit seulement présent / absent).
- Sans `KEY_STRIPE` + `STRIPE_ENDPOINT_SECRET` : `payable=false`, achat payant → 503 ; les articles gratuits restent utilisables.
- Stripe sans SDK : `POST {STRIPE_API|https://api.stripe.com}/v1/checkout/sessions` (form-encoded, SANS clé d’idempotence : les n° de paiement repartent de 1 dans chaque base et Stripe garde une clé 24 h sur tout le compte → refus « same parameters »), montant et devise venant de la base, `metadata[payment_id]` + `client_reference_id`, `customer_email` = email du compte.
- URL de retour : `baseUrl(c)` (PUBLIC_URL sinon en-têtes du proxy) + `/?paiement=ok|annule&p=<id>` ; le retour du navigateur n'accorde RIEN.
- Webhook `POST /pay/webhook` (public, corps brut) : signature `t=…,v1=…` = HMAC-SHA256(secret, `${t}.${corps}`), comparaison à temps constant, fraîcheur 5 min ; invalide → 400. Valide → toujours 200.
- Événement accordé si `checkout.session.completed` ou `async_payment_succeeded` avec `payment_status=paid`, session = `payments.stripe_session`, `amount_total` et `currency` = ceux du paiement (sinon statut `failed`). `expired` / `async_payment_failed` → statut seulement.
- `grantPayment` idempotent : seul le passage pending|expired|failed → paid accorde (rejeu sans effet ; paiement tardif d'une session expirée accordé).
- Accord : place → `accounts.extra_slots = GREATEST(extra_slots, slot)` ; cosmétique → `cosmetic_owned` (compte) ou `guild_crests` (blason, guilde) PUIS appliqué d'office au personnage / à la guilde de l'achat.
- Utilisable = prix 0 OU acquis (compte ; guilde pour un blason). Article d'une autre race → 400 ; non acquis → 402 ; déjà acquis à l'achat → appliqué sans paiement (`{ applied: true }`).
- Réservé à un rang (migration 9F, `cosmetics.specialization_id`, `rankOk`) : avatar ou apparence seulement, rang de la race de l'article (sinon 400) ; autre rang → absent de la liste, achat et article gratuit refusés (403). Une fois PAYÉ, l'article reste utilisable même si le joueur perd le rang.
- Appliquer : avatar → `characters.avatar_id` + copie de l'image dans `portrait` (servie par /ranking/portrait) ; apparence → `characters.look` ; blason → `guilds.crest_id` + copie dans `logo`. `cosmeticId: null` = retour au défaut.
- Blason : Chef ou rang avec le droit `manage_crest` (guilds.ts) ; hors guilde → 403.
- Places : limite = `races.max_per_account` + `extra_slots`, bornée par `pay_settings.max_characters` mais jamais sous la base (`slotLimit`) ; base NULL = illimité, rien à vendre. Prix de la n-ième place = palier n sinon dernier palier < n (`tierPrice`) ; aucun palier → rien à vendre (409). Plafond atteint → `next=null`. Le trigger SQL `chk_char_limit` applique la même règle.
- Admin `/admin/shop*` : statut, cosmétiques (image data URL png/jpeg/webp ≤ 300 Ko, apparence = clé `^[a-z0-9_]{1,40}$`, race existante ou null), paliers (sans doublon) + plafond + devise, 100 derniers paiements. Suppression d'un article : les acquéreurs le perdent (préférer inactif).
- `PUT /admin/shop/prices` { ids[], price_cents } : même prix pour plusieurs articles, tout ou rien (article disparu → 404).
- Limite de débit : `POST /shop/checkout` 20 / 10 min par compte.

- Tri (2027-01-02) : prix croissant partout (jeu et admin), puis `sort_order`, puis id.
- Images (migration 9M) : les listes renvoient une ADRESSE (`imageUrl` : `/api/shop/image/<id>?v=<image_v>`), jamais l'image : `GET /shop/image/{id}` est public (une balise img n'envoie pas de jeton) et gardé un an ; `image_v` = empreinte, `animated` = GIF ou WebP animé (colonnes calculées). `/characters/{id}`, `/guilds/{id}` et `/ranking/guild` font de même pour `portrait` et `logo`. Admin : image png / jpeg / webp / gif ; un `PUT` sans `image` garde l'ancienne.
- Joueurs › Achats (`admin/purchases.ts`, migration 9M) : `GET /admin/purchases` (achats payés + cadeaux de tous, `q`, `kind`, `held` = encore possédé), `GET /admin/accounts/{id}/purchases` (articles, blasons des guildes de ses personnages, places, paiements), `POST …/cosmetics` { ids, guildId? } = offrir (`gift`), `DELETE …/cosmetics/{id}[?guild=]`, `PUT …/slots` { extra }, `PUT /admin/players/{id}/storage` { kind, slots, buys? }.
- Offrir : article payant seulement (un gratuit est déjà à tous) ; blason au JOUEUR, même sans guilde (il le mettra à la sienne), ou à une guilde où il a un personnage ; déjà acquis = ignoré. Retirer : l'article quitte aussi les personnages (la guilde) qui le portent ; AUCUN remboursement (à faire chez Stripe). Tout est journalisé (`account.cosmetic.*`, `account.slots`, `player.storage`).

- Un achat reste acquis (migration 9O) : blason payé → guilde ET compte acheteur (`cosmetic_owned`), utilisable dans une autre guilde ; places payées d'un personnage supprimé → `accounts.kept_storage` (trigger), données au personnage créé ensuite (trigger) ou récupérées sur un autre par `POST /shop/storage/claim` ; paiement confirmé après la suppression → même réserve. Article retiré de la vente (`active=false`) : encore listé et utilisable par qui le possède ; article possédé : suppression refusée (409).

## Gotchas
- Un `cosmetic_owned` d'avant 9M sans paiement a `acquired_at` nul (« acquis sans paiement »).
- Le webhook est exempté de l'authentification (`middleware/auth.ts`) : ne jamais y faire confiance sans `verifyWebhook`.
- `payments.stripe_session` est posé après la création de la session, dans la même transaction.
- Le back doit pouvoir joindre api.stripe.com : impossible dans la stack de test (réseau interne) → tests avec `fetch` simulé ; essai réel via la stack dev + ngrok (infra).

## Tests
`test/stripe.test.ts` (signature : valide, corps modifié, mauvais secret, trop vieille, plusieurs v1 ; `slotLimit`, `tierPrice`) ; `test/integration/shop.test.ts` (admin sans fuite de clé, validations, liste par race, 402 avant paiement, session au montant serveur, webhook : mauvais secret 400, montant falsifié, autre session, unpaid, accord + rejeu idempotent, application d'office, expiré puis payé, apparence visible sur la carte ; places : paliers, achat, plafond, limite de création).
