---
title: Invocation unique, énergie divine des invocations, sensibilité de race, XP de structure attaquée, entretien des sorts
slug: lot79-options
status: done
updated: 2026-12-09
files:
  - src/game/upkeep.ts
  - src/game/combatlib.ts
  - src/game/spellSummon.ts
  - src/game/movement.ts
  - src/game/spellEffects.ts
  - src/game/divine.ts
  - src/routes/spells.ts
  - src/routes/combat.ts
  - src/routes/tick.ts
  - src/routes/admin/monsters.ts
  - src/routes/admin/bestiary.ts
  - src/routes/admin/races.ts
  - src/routes/admin/buildings.ts
  - src/routes/admin/monsterDetails.ts
symbols:
  - src/game/upkeep.ts:startUpkeep
  - src/game/upkeep.ts:chargeUpkeeps
  - src/game/combatlib.ts:raceDmg
  - src/game/combatlib.ts:structAttackedXp
  - src/game/movement.ts:spendDivine
tests:
  - test/integration/lot79.test.ts
---
## Purpose
Options du lot du 2026-12-09 (migration 79) : monstres (invocation unique, énergie divine, caractéristiques par monstre posé), races (sensibilité aux dégâts), structures (XP du propriétaire quand elle est touchée), sorts (énergie par heure).

## Business rules
- `monsters.summon_unique` : une seule invocation de ce type dans tout le jeu, sur la carte OU en réserve (409 « … est unique ») ; la sienne en réserve revient par le sort. Morte (supprimée), le type redevient invocable.
- Énergie divine : `monsters.divine_energy_max` réglable (création : réserve = max ; placement : copiée du type) ; `summons.divine_energy_max/current` copiés du type à l'invocation, régénérés au tick par `recovery` comme la vie.
- `spendDivine(db, ch, n, a, kind)` paie comme `spend` : créature contrôlée → elle ; trajet monté → la monture ; sinon le personnage (avant : toujours le personnage).
- Monstre posé : ses caractéristiques (vie, énergie, énergie divine, force, agilité, armures, portée, vue, XP, or) s'éditent une à une par PUT /admin/content/monsters/{id de l'instance} (`energy_current`, `divine_energy_current` acceptés).
- `races.phys_pct` / `magic_pct` (0–1000, 100 = normal) : `raceDmg` multiplie les dégâts reçus par un PERSONNAGE après armure, arrondi au supérieur ; physique = attaque (corps à corps, distance) d'un joueur ou d'un monstre ; magique = sort instantané et dégâts par heure (fixés au lancer).
- `buildings.xp_attacked` : à chaque coup qui touche la structure (attaque ou sort à dégâts), son propriétaire gagne cette XP (sans pondération de rang) et un message dans son historique.
- `spells.upkeep_per_h` (admin `upkeepPerH`) : au lancer, `spell_upkeeps` (lanceur, sort, montant) ; échéance = durée des effets ; sans durée = jusqu'à la mort du lanceur (`die` → `endUpkeepsAtDeath`) ; sort d'invocation = lié à l'invocation (rappel ou mort l'arrêtent). Relancer le même sort remplace l'entretien (pas de cumul).
- Tick (`chargeUpkeeps`, en fin de tick) : retire les entretiens échus ou d'invocations en réserve, puis débite chaque lanceur ; s'il ne peut pas payer : entretien supprimé, invocation rappelée, dégâts / soins par heure de ce sort par ce lanceur supprimés, message à l'historique.

## Gotchas
- Boucliers et capacités temporaires d'un sort ne s'arrêtent pas quand l'entretien cesse : ils vont à leur échéance.
- Le PUT des races remplace `name` : le front envoie toujours le nom.

## Tests
`test/integration/lot79.test.ts`.
