---
title: Sorts des monstres (migration 86) : zone et regain lancés par l'IA, délai par monstre, bonus temporaires des monstres
slug: monster-spells
status: done
updated: 2026-12-10
files:
  - src/game/monsterSpells.ts
  - src/game/monsterAi.ts
  - src/game/spellEffects.ts
  - src/routes/tick.ts
  - src/game/timeShift.ts
symbols:
  - src/game/monsterSpells.ts:monsterSpells
  - src/game/monsterSpells.ts:castMonsterSpell
  - src/game/monsterSpells.ts:spellFamily
  - src/game/spellEffects.ts:expireMonsterBuffs
tests:
  - test/monsterAi.test.ts
  - test/integration/monsterAi.test.ts
---
## Purpose
Les monstres à IA lancent leurs sorts ACTIFS (`monster_spells` du monstre ou de son type) ; migration 86 crée « Onde de choc » et « Second souffle »
et les lie à tous les types (sauf ceux qu'un sort d'invocation fait apparaître : un joueur qui contrôle son invocation ne les a pas).

## Business rules
- Familles comprises par l'IA (`spellFamily`) : « zone » = cible zone, hostile, pas « alliés » ; « regain » = sur soi (portée 0), non hostile, soin ou + caractéristique. Autres sorts ignorés ; le premier de chaque famille (id croissant) seulement.
- Prêt = délai `monster_spell_cooldowns` échu (spells.cooldown_h, par monstre) et énergie (+ énergie divine) suffisante. Coût payé au lancer, délai posé même si tout est esquivé.
- Zone : case visée à `range` cases au sol du monstre (la hauteur ne compte pas : un cavalier volant est atteint), entités à `radius` : personnages (vivants, non bloqués) et invocations, jamais les monstres ; zone de paix (monstre ou cible) : pas d'effet ; esquive par l'agilité du monstre, armure magique, sensibilité de race (`applyEffects`).
- Regain : sur lui-même ; `applyEffects` donne aux monstres et invocations les réserves PV, énergie, énergie divine ; aux monstres les capacités `MONSTER_CAPS` (force, agilité, armures, portée, maxima) : temporaires avec une durée (`monster_buffs`, rétablies au tick par `expireMonsterBuffs`), définitives sinon.
- Règles (`decide`) : regain si vie ≤ max(seuil de fuite, 30 %) (`BOOST_HP`), avant de fuir ; zone sur la case d'un ennemi légitime à portée qui en touche au moins 2, sinon sur un attaquant hors d'atteinte (`attackedMe` et pas `canHit`) quand aucun ennemi n'est touchable ; sinon le combat habituel. IA apprise : fiche `monster-rl`.
- Admin « +1 h » recule délais et bonus des monstres.

## Gotchas
- Un sort lié au TYPE est recopié sur les monstres posés ensuite ; les monstres déjà posés le reçoivent par « Appliquer aux monstres sur les cartes » (card `monster-groups`).
- Les deux sorts créés sont réglables en admin (dégâts, zone, valeurs, délais) ; supprimer le lien d'un type retire le sort à ses monstres.

## Tests
`test/monsterAi.test.ts` (zone sur un groupe, sur un cavalier volant, regain en fin de vie) ; `test/integration/monsterAi.test.ts` (zone sur deux joueurs, délai, regain PV / énergie / force puis force rétablie).
