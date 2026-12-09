---
title: Expérience des invocations (par heure, coups, sorts), amélioration avec leur XP, gardée ou non à la mort
slug: summon-xp
status: done
updated: 2026-12-09
files:
  - src/game/summonXp.ts
  - src/game/xp.ts
  - src/game/spellSummon.ts
  - src/game/combatlib.ts
  - src/routes/combat.ts
  - src/routes/spells.ts
  - src/routes/tick.ts
  - src/routes/characters.ts
  - src/routes/admin/monsters.ts
symbols:
  - src/game/xp.ts:gainSummonXp
  - src/game/xp.ts:summonHitXp
  - src/game/summonXp.ts:upgradeSummon
  - src/game/summonXp.ts:saveProgress
  - src/game/summonXp.ts:restoreProgress
tests:
  - test/integration/summonXp.test.ts
---
## Purpose
Migration 80 : un type de monstre peut gagner de l'expérience une fois invoqué ; son maître la dépense pour l'améliorer comme un personnage.

## Business rules
- Type : `xp_enabled`, `xp_per_h` (tick), `xp_unarmed` (coup touché sans arme), `xp_keep` (gardée à la mort). Faux / 0 par défaut : rien ne change.
- Gains (seulement si `xp_enabled`) : par heure (en réserve aussi) ; coup touché de l'invocation CONTRÔLÉE : XP des armes portées (`summon_items` weapon_main/off, `items.xp_use`), sinon `xp_unarmed`, plus l'XP du coup comme un personnage (`hitXp` : xp_hit d'un monstre / d'une structure, XP de rang contre un joueur, calculée avec le rang du maître) ; sort lancé par l'invocation contrôlée : `xp_use` du sort. Pondération par l'écart de rang du MAÎTRE avec la cible (`rankedXp`). Ces gains vont à l'invocation, plus au personnage.
- Type sans XP : comportement historique (sort lancé par une invocation contrôlée → XP au personnage ; coup d'invocation → aucune XP).
- Amélioration : GET /summons/{id}/upgrades/{characterId} (xp + paliers de `stat_cost_rules` pour hp_max, energy_max, divine_energy_max, recovery, see, strength, agility, armor, magic_armor) ; POST /summons/{id}/upgrade/{stat} { characterId } : +1, réserve +1 pour les maximums, `damage` +1 avec la force ; XP insuffisante 409 ; invocation d'autrui 404 ; type sans XP 409.
- Mort : sans `xp_keep` la prochaine invocation repart de 0 ; avec, `summon_progress(owner, type)` garde XP et améliorations (`saveProgress` dans `applyDamage`) et la prochaine invocation de ce type par ce maître les reprend (`restoreProgress`, ligne supprimée).
- `forgetRested` n'oublie jamais une invocation en réserve qui a de l'XP ou des améliorations.

## Tests
`test/integration/summonXp.test.ts`.
