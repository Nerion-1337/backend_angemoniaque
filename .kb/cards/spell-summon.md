---
title: Invocations par sort et sorts déclenchés par les objets portés
slug: spell-summon
status: done
updated: 2026-12-03
files:
  - src/game/structTypes.ts
  - src/game/spellSummon.ts
  - src/routes/spells.ts
  - src/routes/combat.ts
  - src/routes/tick.ts
  - src/routes/craft.ts
symbols:
  - src/game/spellSummon.ts:castSummon
  - src/game/spellSummon.ts:expireSummons
  - src/game/spellSummon.ts:triggerItemSpells
  - src/game/spellSummon.ts:copyBuilding
tests:
  - test/integration/buildFromScroll.test.ts
  - test/integration/spellSummon.test.ts
---
## Purpose
Un sort peut invoquer un élément (monstre — montable ou non —, objet, bâtiment), pour toujours ou pour une durée. Un objet porté peut
déclencher ses sorts liés quand son porteur frappe (arme) ou est frappé (armure, bouclier).

## Business rules
- (2026-12-04) Bâtiment invoqué ou bâti par parchemin = `structTypes.buildFrom` : réglages du TYPE du modèle (modèle = type, structure posée d'un type → type + ses valeurs individuelles, structure sans type → ses valeurs), `type_id` posé (il suit les modifications du type), sorts propres du modèle posé copiés (ceux du type : SPELLS_OF).
- (2026-12-04) Invocation seule (monstre / bâtiment) : posée sur la case choisie (`x`,`y` de /spells/cast) si libre et à portée (`effects.range`, au moins 1), sinon 409 ; sans case → case libre voisine.
- (2026-12-04) Monstre déjà en réserve (même type, rappelé) : relancer le sort le ramène TEL QUEL (vie, énergie + régénération), sans compter une nouvelle place ni créer de créature. `forgetRested` (tick) : en réserve, type SANS équipement (`monster_equips`), vie et énergie au maximum → supprimée.
- `effects.summon` = { kind: monster | item | building, refId, qty (objets, 1–99), durationH (0 = permanent) } ; l'admin refuse un élément inconnu (404) ; « mount » n'existe plus (400).
- Monstre : invocation de combat (`summons`) près du lanceur, dans la limite d'invocations (409). Monstre montable : le lanceur peut monter dessus (card `summon-ride`) ; `summons.spell_id` = sort lanceur. Objet : `qty` exemplaires dans le sac (sac plein → 409). Bâtiment : copie complète du modèle (caractéristiques ET sorts liés) près du lanceur, à lui.
- Sort d'invocation seule : aucune cible à choisir ; énergie dépensée puis invocation. Sort avec d'autres effets : effets puis invocation.
- Temporaire : `spell_summons` ; au tick qui suit l'échéance, l'élément est retiré (monstre — son cavalier est démonté —, copie du bâtiment, objets : sac puis coffre puis portés).
- Liens élément → sort (`entity_spells.mode`) : `passive` (en continu), `active` (à activer : lançable), `on_hit` et `on_struck` réservés aux objets (400 sinon).
- `on_hit` : après un coup réussi du héros (pas d'une invocation contrôlée) qui ne tue pas, chaque sort lié en `on_hit` à un objet porté s'applique à l'adversaire, ou au porteur si le sort cible « soi-même ».
- `on_struck` : un personnage frappé (et vivant) déclenche les sorts `on_struck` de ses objets portés sur l'attaquant (ou sur lui-même). Sans coût d'énergie. Seules les attaques au corps à corps ou à distance déclenchent, pas les sorts.
- `GET /admin/content/element-spells?kind&refId` : sorts liés à un objet ou un bâtiment ; les fiches admin s'en servent.
- La fabrication par parchemin utilise la même copie de bâtiment (`copyBuilding`).

## Gotchas
- `character_items` n'a pas d'identifiant : le retrait d'une invocation temporaire enlève des exemplaires du même objet (pas forcément ceux invoqués).
- Un monstre invoqué est une invocation de combat : il n'a ni butin ni réapparition.

## Tests
`test/integration/spellSummon.test.ts` (validations, objet temporaire ×2 retiré, monstre temporaire, monstre montable monté au lancer et bâtiment permanents, modes de lien, déclenchements au coup porté et à l'attaque reçue en combat).
