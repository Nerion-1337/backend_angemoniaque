---
title: Moteur de sorts paramétrable (zone, cible, dégâts, durée, caractéristiques) et liens sort ↔ objet / bâtiment / monstre
slug: spell-engine
status: done
updated: 2026-12-30
files:
  - src/routes/admin/core.ts
  - src/game/timeShift.ts
  - src/game/caps.ts
  - src/game/shields.ts
  - src/routes/characters.ts
  - src/routes/admin/monsterDetails.ts
  - src/game/conditions.ts
  - src/game/spellEffects.ts
  - src/game/spellTick.ts
  - src/routes/spells.ts
symbols:
  - src/game/spellEffects.ts:applyEffects
  - src/game/spellEffects.ts:pickTargets
  - src/game/spellTick.ts:hourlySpellEffects
tests:
  - test/integration/structShieldGuildChest.test.ts
  - test/integration/batchDec4.test.ts
  - test/integration/zoneEntry.test.ts
  - test/integration/spellsV2.test.ts
  - test/spellEffects.test.ts
  - test/integration/spellEngine.test.ts
  - test/integration/spectreControl.test.ts
---
## Purpose
Moteur de sorts paramétrable (`spells.effects`) : cible, portée, zone, camp visé, dégâts instantanés, soin, dégâts sur la durée,
modifications de caractéristiques ; et liens d'un sort avec des objets, bâtiments (et monstres) qui le rendent lançable ou passif.

## Business rules
- `shiftCap(db, table, id, stat, delta)` : seule façon de modifier une capacité (sorts, conditions, fin des bonus temporaires des personnages et des monstres) : jamais sous 0, et la réserve liée (PV, énergie, énergie divine) ramenée sous le nouveau maximum dans la même requête ; `stat` vient toujours d'une liste fermée.
- (2026-12-04) Sort à bouclier lancé par un joueur sur une case : les structures de la case / zone le reçoivent aussi, selon `affects` (`shieldsBuilding`) : « tous » = toute structure ; « alliés » = la sienne, de sa guilde (propriétaire ou capitale de guilde), de sa race (propriétaire de sa race ou capitale de sa race) ; « ennemis » = aucune. Sans personnage ni structure valable : 409 « Aucune cible valable ».
- (2026-12-04) GET /characters/{id} : `shields` de l'acteur (nom du sort, énergie, max, régénération /h, `left_s` ; null = sans fin) : barre du haut.
- (migration 66) Bouclier (`effects.shield = { max, regen }`, game/shields.ts) : posé sur la cible (renouvelé par le même sort) ; `applyDamage` fait encaisser les boucliers d'abord (le plus proche de l'échéance), le reste va aux PV ; régénération par heure, disparu à l'échéance du sort ; état public (`shield` : Intact / Entamé / Fissuré / Presque brisé, `shield_pct`) sur /map/area et /map/cell.
- Fin d'un bonus « invocations max » / « pactes max » (expireBuffs) : les DERNIÈRES invocations / pactes au-delà du maximum disparaissent (game/caps.ts `enforceCaps`).
- Admin « +1 h » (/admin/tick) : `shiftTime` recule d'une heure toutes les échéances (bonus, effets par heure, boucliers, invocations à durée, délais, activations, réapparitions, brûlure, pactes, rang temporaire, verrous) puis lance le tick ; `shiftTimeFor` : un seul personnage (tests).
- (migration 64) Un même sort ne s'additionne pas sur une cible : une ligne spell_dots par (cible, sort), un nouveau coup RENOUVELLE le délai (et le montant). Lanceur sans personnage (structure sans propriétaire) : caster_id NULL. Effets v2 : avec une durée, `damage` / `heal` sont PAR HEURE (plus de conversion implicite en instantané).
- GET /characters/{id} → `dots` : effets par heure en cours sur l'acteur (héros ou créature contrôlée) : nom du sort (prix d'un sort : son sort ; objet : « Prix d'un sort ou d'un objet »), damage_per_h, heal_per_h, left_s.
- (2026-12-04, migration 63) Sorts v2 : plus de genre / dégâts / prix / « qui peut l'apprendre » (anciens sorts convertis en effets ; Golem d'Éther = type de monstre). Un sort sans effets n'a aucun effet (coûts payés).
- Effets v2 : cible unique (portée 0 = soi-même) ou zone ; durée 0 → dégâts / régénération instantanés et caractéristiques DÉFINITIVES ; durée > 0 → dégâts / régénération PAR HEURE (spell_dots damage_per_h / heal_per_h) + `instantDamage` / `instantHeal` au lancer, caractéristiques TEMPORAIRES, invocation RAPPELÉE (réserve) à l'échéance. Caractéristiques : + `summon_cap`, `pact_cap` (characters.pact_cap s'ajoute au maximum de pactes). `normalizeFx` lit encore les effets v1 (self, dot, durée d'invocation).
- (98) `teleport` / `worldTeleport` : fiche `death-teleport`. Sort offensif : cibles d'une race interdite sur la carte (`race_pvp`) écartées.
- Camps : alliés = soi, ses invocations, sa race et les races protégées ici par « Races qui peuvent s'attaquer » ; ennemis = les autres, même race comprise si la grille le permet (fiche `race-reserved`).
- Conditions (`game/conditions.ts`, `spells.conditions`, aussi `items.conditions`) : ressources (consommées ou à posséder), objets (possédés ou portés, consommés ou non), dégâts subis (instantanés sans durée ; par heure + instantané avec), caractéristiques perdues (temporaires avec durée, définitives sans) ; 403 « il manque … » ; payées avant les effets ; jamais mortelles.
- Plafond (`cap_mode` none|count|percent, `cap_value`) des sorts et objets : personnages qui le maîtrisent / détiennent ; % de tous les personnages (arrondi inférieur) ; un détenteur n'est jamais bloqué (`checkCap`) ; vérifié à la fabrication (sort / objet), à l'achat en boutique et au marché.
- `effects = {}` → comportement historique selon `kind` (summon, summon_cap, buff, attack) ; sinon le moteur s'applique.
- Cible : `self` (lanceur), `single` (entité de la case visée), `area` (toutes les entités à `radius` de la case visée) ; la case visée doit être à `range` cases au plus du lanceur (409).
- Camp : alliés = même race que le lanceur + ses invocations ; ennemis = le reste (monstres compris) ; `all` = tous. Aucune cible valable → 409.
- Effet hostile (dégâts, dégâts sur la durée, caractéristique négative) sur un autre personnage : refusé si le lanceur ou la cible est en zone sacrée (403).
- Coût : `energy_cost` payé après les contrôles (téléportation : c’est un tarif, voir `death-teleport`).
- Dégâts instantanés réduits par l'armure magique, peuvent tuer ; soin borné au PV max.
- Dégâts sur la durée : n PV par heure au tick pendant `hours`, jamais mortels (PV min 1) ; n réduit par l'armure magique de la cible au lancer (minimum 1 / h).
- Réserves (`hp`, `energy`, `divine_energy`) : valeur actuelle rendue ou retirée, bornée à [0 (1 pour hp), max].
- Capacités (`*_max`, force, agilité, armure, armure magique, vue, portée, récupération) : modifiées pour `durationH` heures (0 = permanent), puis rétablies au tick ; une capacité qui baisse ramène la réserve au nouveau max. Seuls les personnages ont des capacités modifiables.
- (2026-12-10) Sorts lançables : créature CONTRÔLÉE → seulement ses capacités actives (type + propres), aucun sort du joueur ; sinon appris ∪ liés en ACTIF à un objet ÉQUIPÉ ∪ à un bâtiment à soi voisin ∪ capacités actives de la monture. La liste indique la provenance. Délai avant de relancer (`cooldown_h`) : card `summon-ride`.
- Sort lié en PASSIF à un objet équipé : ses effets instantanés sur soi (soin, réserves ±) s'appliquent une fois par heure ; capacités et dégâts ignorés.
- Cible « soi-même » : le lanceur, ou la créature qu'il contrôle quand il agit par elle ; capacités du type d'une invocation montée ou contrôlée : card `summon-ride`.
- Liens admin : monstre (table `monster_spells`), objet, bâtiment (`entity_spells` ; « monture » → 400) ; doublon → 409 ; élément ou sort inconnu → 404 ; modes « au coup porté » / « à l'attaque reçue » et invocation (`effects.summon`) : card `spell-summon`.
- Sorts liés aux bâtiments : actifs pour le propriétaire sur la case ou à côté, passifs chaque heure depuis la case (card `buildings-occupy`).
- Lancer réussi : XP `spells.xp_use` une fois par lancer, pondérée par l'écart de rang avec la première cible autre que soi (sans cible : 100 %) ; la réponse renvoie `xp`.

## Gotchas
- Les monstres et invocations reçoivent dégâts, soin, dégâts sur la durée et les réserves (PV, énergie, énergie divine) ; les monstres aussi les capacités `MONSTER_CAPS` (migration 86, `monster_buffs` si durée ; card `monster-spells`).
- Le rétablissement des capacités temporaires se fait au tick (horloge persistante) : jamais avant l'heure pleine suivante.
- Un test qui crée un sort doit le supprimer (comptage des sorts de la boutique par `features.test.ts`).

## Tests
`test/spellEffects.test.ts` (défauts, hostilité, camps, réserves bornées, ciblage soi / unique / zone) ; `test/integration/spellEngine.test.ts` (zone alliée soin + énergie bornée, hors portée, capacité temporaire rétablie, dégâts + durée jamais mortels, zone sacrée, sort par objet équipé, passif de monture, admin des liens).
