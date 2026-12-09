---
title: Niveaux des objets, sorts, structures et monstres (copies cachées par niveau) ; montée de niveau payée avec l'XP du joueur
slug: entity-levels
status: done
updated: 2026-12-09
files:
  - src/game/entityLevels.ts
  - src/routes/admin/levels.ts
  - src/routes/admin.ts
  - src/routes/admin/items.ts
  - src/routes/admin/monsterDetails.ts
  - src/routes/admin/buildings.ts
  - src/routes/admin/monsters.ts
  - src/routes/characters.ts
  - src/routes/inventory.ts
  - src/routes/spells.ts
  - src/routes/buildings.ts
symbols:
  - src/game/entityLevels.ts:addLevel
  - src/game/entityLevels.ts:dropLevel
  - src/game/entityLevels.ts:levelsOf
  - src/game/entityLevels.ts:levelUp
  - src/game/entityLevels.ts:NEXT_SQL
tests:
  - test/integration/levels.test.ts
---
## Purpose
Migration 81 : un objet, un sort, un type de structure ou un type de monstre peut avoir des niveaux ; chaque niveau a toutes les caractéristiques de l'élément et un coût en XP (celle que le joueur dépense pour ses caractéristiques).

## Business rules
- Niveau 1 = l'élément ; niveau n = ligne de la même table, `level_of` = base, `level` = n, `xp_cost` = XP pour y passer. Nom « <base> · niv. n ». Cachée des listes admin (onglets de la fiche) ; objet / sort de niveau : jamais en boutique.
- POST /admin/levels/{kind}/{id} (kind = item | spell | building | monster ; id = n'importe quel niveau) : copie le DERNIER niveau (toutes les colonnes, plus sorts liés pour objet / structure, capacités, équipement et butin pour un monstre). Structure : type seulement ; monstre : type seulement (pas un monstre posé) → 409.
- GET /admin/levels/{kind}/{id} → { base, levels[{id, name, level, xp_cost}] } ; PUT …/{id} { xpCost } (niveau > 1) ; DELETE …/{id} : dernier niveau seulement, refusé s'il est détenu (objet, sort, structure rattachée, invocation à ce niveau).
- GET /admin/content/spells/{id} : une fiche (onglets).
- Jeu : `next_level` { level, xp } (ou null) sur les objets de GET /inventory, les sorts de GET /spells (+ `learned`), GET /buildings/{id}/state (propriétaire, structure d'un type, + `level`) et les invocations de GET /characters/{id}.
- POST /levels/up { characterId, kind: item | spell | building | summon, id } : XP du personnage ≥ coût (409 sinon), niveau maximal → 409. Objet : un exemplaire du SAC (pas porté ni au coffre) devient l'objet du niveau suivant. Sort appris : remplacé (délai de relance gardé). Structure du joueur : rattachée au type du niveau suivant, réglages recopiés (`propagate`, sauf valeurs individuelles). Invocation : `summons.level` +1 et chaque caractéristique gagne l'écart entre les deux niveaux du type (réserves comprises, force → dégâts).

## Gotchas
- `src/game/levels.ts` (front : `src/lib/levels.js`) est le module des HAUTEURS du relief, sans rapport : les niveaux d'éléments sont dans `entityLevels`.
- Un objet de niveau a son propre id : plafonds, recettes et butins visent l'élément de base.

## Tests
`test/integration/levels.test.ts`.
