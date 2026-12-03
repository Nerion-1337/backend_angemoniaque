---
title: Raretés réglables (clé, libellé, couleur) : admin Règles générales, liste publique, validation dynamique
slug: rarities
status: done
updated: 2026-12-03
files:
  - src/game/rarities.ts
  - src/routes/admin/faithPact.ts
  - src/routes/admin/items.ts
  - src/routes/admin/monsters.ts
  - src/routes/admin/monsterDetails.ts
  - src/routes/ranking.ts
symbols:
  - src/game/rarities.ts:rarities
  - src/game/rarities.ts:assertRarity
tests:
  - test/integration/rarities.test.ts
  - test/integration/admin.test.ts
---
## Purpose
Définir les niveaux de rareté et leur couleur depuis l'admin, appliqués partout en jeu.

## Business rules
- Liste = `game_config.rarities` (ordre = affichage) ; absente ou invalide → `DEFAULT_RARITIES` (6 raretés historiques).
- GET /admin/content/rarities ; PUT remplace la liste entière : clé `^[a-z][a-z0-9_]{1,19}$` unique, libellé 1–30, couleur #rrggbb, 2 à 20 raretés ; « commun » et « divin » obligatoires (défaut ; familles divines). Raretés retirées : objets, sorts, monstres repassent en « commun » (`reset` = nombre).
- GET /ranking/rarities : public.
- Objets, sorts, monstres (admin POST/PUT) : `assertRarity` → 400 si la rareté n'est pas dans la liste (plus de texte libre).

## Gotchas
- Plus de constante `RARITIES` côté back ; plus de CHECK en base (migration 59).
