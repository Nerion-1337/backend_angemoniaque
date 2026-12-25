---
title: Caractéristiques offertes par les objets ; armure magique partout
slug: item-stats
status: done
updated: 2026-12-24
files:
  - src/game/stats.ts
  - src/game/combatlib.ts
  - src/game/spellEffects.ts
  - src/routes/admin/items.ts
  - src/routes/inventory.ts
  - src/routes/characters.ts
symbols:
  - src/game/stats.ts:gearStats
  - src/game/combatlib.ts:loadTarget
  - src/game/stats.ts:statBreakdown
tests:
  - test/integration/reach.test.ts
  - test/integration/heightVision.test.ts
  - test/integration/itemStats.test.ts
  - test/integration/equipMap.test.ts
  - test/integration/bagResources.test.ts
---
## Purpose
Un objet porté peut offrir ou retirer chacune des caractéristiques du joueur ; l'armure magique réduit les dégâts de sort
pour toutes les cibles (personnages, monstres, invocations), y compris les dégâts sur la durée.

## Business rules
- (2026-12-04) `cap_mode` / `cap_value` (remplacent « Plafond (quantité) », jamais appliqué) et `conditions` (payées à l'utilisation et à l'équipement) — card spell-engine.
- (2026-12-04) `items.energy_cost` : coût de l'utilisation ; arme : remplace le coût d'attaque (card summon-gear).
- Force, agilité, armure, armure magique : comptées à la volée (`gearStats`) = base du personnage (`characters.armor`, `characters.magic_armor`, que les sorts peuvent modifier) + colonnes des objets portés.
- PV max, régénération, énergie max, énergie divine max, vue, portée : `items.bonuses` (entiers, négatif = malus ; clé inconnue → 400), reportés sur la fiche à l'équipement par le trigger SQL (migration 26) et retirés exactement au déséquipement ou à la disparition de l'objet porté.
- Personnage visé : armure et armure magique + bonus de l'occupant d'un bâtiment (`bonus_armor`, `bonus_magic_armor`).
- Monstre visé : ses armures + celles des objets qu'il porte (`monster_equips`).
- Sort direct : dégâts − armure magique (minimum 1). Dégâts sur la durée : réduits de la même façon au lancer (minimum 1 / h).
- Les sorts peuvent modifier `magic_armor` comme les autres caractéristiques (liste `CAPS`).
- L'inventaire renvoie `bonuses` pour l'affichage en jeu ; fiche joueur admin : `magic_armor` éditable.
- Plus d'emplacement « arc » (migration 32) : un arc est une arme `two_handed` ; une arme à deux mains se pose en main principale seulement (400), exige l'autre main libre (409) et bloque ensuite bouclier / seconde arme (409).
- Types d'objets = types de l'inventaire (`GROUP` : weapon, shield, head, chest, foot, amulet, ring, bracelet, special) ; la migration 32 a ramené les types « mains / tete / torse / pieds / collier / bague » (noms de parties du corps des monstres, saisis par l'ancien admin) aux types du jeu — ils n'étaient équipables nulle part.
- `statBreakdown` (`/characters/{id}.breakdown`) : par caractéristique, valeur finale, base et apports (objets équipés, effets temporaires de sorts / pactes `temp_buffs`, invocation montée et bâtiment occupé pour vision / portée) ; base = finale − apports.
- Origine des effets temporaires au survol : `kind` = `pact` (« Pacte avec <autre partie> (<composition>) », positif pour l'Humain, négatif pour l'Ange / Démon), `faith` (« Bénédiction de <dieu> »), `spell` (nom du sort), sinon `buff` ; objets = `item`.
- `GET /inventory` : `bagMax` (= `bag_size` + places payées, migration 97), `bagBase` (= `bag_size`), `bagUsed`, `resStacks` (piles de ressources du sac, une par emplacement).
- `POST /inventory/use` : parchemin d'agrandissement du sac (`data = { kind: 'bag', add, max }`) → `bag_size = min(max, bag_size + add)`, consommé ; 409 si le sac a déjà `max` emplacements (places payées non comptées) ; autre objet → 400.
- Amélioration de `hp_max` / `energy_max` / `divine_energy_max` : +1 aussi sur la réserve actuelle (`hp_current`, `energy_current`, `divine_energy_current`) ; les autres stats ne touchent aucune réserve.
- Objets : `reach` (portée de l'arme, 1 à 20, défaut 1), `full_power_at` (case de pleine puissance, 1 ≤ X ≤ portée, null = 100 % partout ; 400 sinon, vérifié aussi à la modification), `power_start` / `power_end` (0 à 100 %, puissance à la case 1 et à la dernière case) — distincts du bonus « Portée » des caractéristiques offertes.

- `/inventory/use` : parchemin de carte des ressources (`data = { kind: 'resource_map', map_id }`, un par monde, migration 38) → ajoute le monde à `characters.map_worlds`, consommé ; monde déjà ouvert → 409 (parchemin gardé) ; monde inconnu → 400.
## Gotchas
- Ne jamais additionner `items.bonuses` dans `gearStats` : ces valeurs sont DÉJÀ sur la fiche (double comptage).
- Un passage de rang relève les caractéristiques au niveau du rang en comptant les bonus portés (`GREATEST`) : au retrait de l'objet, le bonus est soustrait du nouveau total.
- PV max jamais sous 1 et autres valeurs jamais sous 0 au report : un malus extrême n'est pas rendu à l'identique.

## Tests
`test/integration/itemStats.test.ts` (validation, report / retrait exact malgré une modification de l'objet, retrait par l'admin, armures personnage et monstre).
