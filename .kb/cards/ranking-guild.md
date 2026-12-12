---
title: Classement filtré (race, palier, guilde) et présentation publique d'une guilde
slug: ranking-guild
status: done
updated: 2026-12-12
files:
  - src/game/avatars.ts
  - src/routes/ranking.ts
symbols:
  - src/routes/ranking.ts:ranking
tests:
  - test/integration/batchDec4.test.ts
  - test/integration/rankingGuild.test.ts
---
## Purpose
Filtrer le classement et ouvrir la présentation d'une guilde depuis n'importe quel nom de guilde.

## Business rules
- (2026-12-10) Filtres du classement : `races` = toutes les races ACTIVES (key, name, color), plus seulement celles qui ont des personnages : une race ajoutée apparaît aussitôt.
- (2026-12-12) Avatar dessiné (`game/avatars.ts`) : Spectre = bonhomme de base + capuche dessinée DERRIÈRE la tête et le buste (`BACK`) : un seul contour, la tête la recouvre (l'ancienne ouverture évidée doublait le trait au-dessus de la tête) ; sans yeux ; race très sombre → contour pâle (#8f97a6), et le fond (dégradé radial) part de ce contour, comme pour les autres races (sinon fond noir uni).
- (migration 71) L'image du joueur et le logo de guilde viennent de la boutique (copie de l'image du cosmétique choisi) ; plus de téléversement (avatars et logos téléversés effacés une fois).
- (2026-12-04) Avatar dessiné des Hommes : la couronne est centrée sur la tête (pointe centrale en x = 60, axe du cercle ; test/avatars.test.ts).
- (migration 66) /ranking/portrait/{pseudo} : image du joueur, sinon avatar par défaut de sa race (`races.default_portrait`, admin), sinon avatar DESSINÉ de la race (SVG, game/avatars.ts) ; 404 pour un inconnu. /ranking/race-avatar/{race} (aperçu admin).
- GET /ranking : filtres combinables `race` (clés) et `rank` (paliers `current_rank`) — plusieurs valeurs séparées par des virgules, valeurs vides ignorées —, `guild` (nom ; `-` = sans guilde). La place `pos` reste la place GÉNÉRALE ; `around` ouvre la page du joueur DANS la liste filtrée ; `position` = place générale.
- `filters` : races, paliers (noms des rangs de ce palier), guildes présentes parmi les joueurs non bloqués.
- GET /ranking/guild?name= (public, sans compte) : nom, tag, logo, devise, description, membres non bloqués (pseudo, race, rang, rang de guilde, chef d'abord) ; jamais l'id ; inconnue → 404. La candidature reste POST /guilds/apply (compte + personnage sans guilde).

## Tests
`test/integration/rankingGuild.test.ts`.
