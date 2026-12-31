---
title: Réservé par race (objets, sorts, monstres, parchemins, boutique), accès par pacte ; premier équipement et outils
slug: race-reserved
status: done
updated: 2026-12-30
files:
  - src/game/raceAccess.ts
  - src/game/racePvp.ts
  - src/game/spellEffects.ts
  - src/routes/admin/common.ts
  - src/game/toolWear.ts
symbols:
  - src/game/raceAccess.ts:racesOf
  - src/game/raceAccess.ts:checkReserved
  - src/game/raceAccess.ts:dropReserved
  - src/game/racePvp.ts:peaceRaces
  - src/routes/admin/common.ts:checkUsable
  - src/game/toolWear.ts:wearTools
tests:
  - test/integration/raceReserved.test.ts
  - test/integration/spellsV2.test.ts
---
## Purpose
« Qui peut s'en servir » (`usable_by`, migration 9G) appliqué en jeu, pour toutes les races de la base ; ouvert à l'Humain par ses pactes.

## Business rules
- `items.usable_by`, `spells.usable_by`, `monsters.usable_by` : clés de `races.key` (objet : + `monstre`, `structure`) ; `[]` = tout le monde. Clé inconnue → 400 (`checkUsable`). Une race créée en admin est acceptée d'office.
- `racesOf` : sa race ; Humain : + la race de chaque partenaire de pacte ACTIF. Vaut pour équiper, utiliser, lancer un sort appris ou d'objet, invoquer / monter / contrôler / faire revenir un monstre, parchemins (`recipes.races`) et boutique (`shop_races`).
- Capacités d'une créature ou d'un bâtiment : pas de contrôle (attribuées par l'admin). Invocation équipée par son maître : l'objet doit être ouvert à tous ou à `monstre`.
- Fin de pacte (rupture, plafond, partenaire supprimé ou transformé) → `dropReserved` : équipement interdit remis au sac même verrouillé, invocations interdites rappelées en réserve ; sorts appris gardés mais refusés au lancer.
- API : `reserved: true` sur les objets de `/inventory` et les sorts de `/spells`.
- Camps des sorts : alliés = soi, ses invocations, sa race, races protégées par `race_pvp` sur cette carte ; ennemis = tous sauf soi et ses invocations, puis `raceBlock` écarte les races protégées. `races.allies` supprimé (migration 9I).
- Migration 9H (rareté commune) : 9 pièces par race principale, 6 sorts par race avec leur parchemin (1 XP par utilisation), 5 outils (`tool`, emplacements spéciaux ou sac) exigés pour récolter les 63 ressources, stock par case 10 / 4 / 2 et repousse 2 / 1 / 1 par heure (commun / rare / unique).

- Migration 9K, usure : `items.durability` = récoltes avant destruction (vide / 0 = inusable ; outils : 50, 20 or). Chaque récolte use d'une unité chaque objet exigé et non consommé par l'option remplie (`wearTools` : l'équipé d'abord, puis le plus usé) ; à zéro : retiré, même équipé. `character_items.uses_left` (NULL = neuf ; pile : pièce en service), suivi au coffre et au marché (`market_listings.uses_left`). `POST /actions/gather` → `tools: [{ name, left, max, broken }]`. Armes et armures ne s'usent pas.
- Migration 9K, prix : équipement réservé aux Humains × 2, aux Anges / Démons × 3 (ni parchemins ni outils).

## Gotchas
- Tests qui récoltent : importer `./_harvest` (récolte libre pendant le fichier, règles rétablies après).
- Un sort de caractéristiques a un délai de relance égal à sa durée : sinon les bonus se cumuleraient.

## Tests
`raceReserved.test.ts` (pacte conclu puis rompu : objet, sort, monstre, boutique, parchemin ; contenu 9H) ; `spellsV2.test.ts` (camps).
