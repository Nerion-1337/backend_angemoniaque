---
title: Zone et portée des structures — effets par sorts liés (continu / après activation), portée choisie par le propriétaire, portails reliés
slug: struct-zone
status: done
updated: 2026-12-24
files:
  - src/routes/market.ts
  - src/routes/guilds.ts
  - src/game/guildCapital.ts
  - src/routes/tick.ts
  - src/game/factory.ts
  - src/routes/map.ts
  - src/game/movement.ts
  - src/game/structZone.ts
  - src/game/buildingCell.ts
  - src/game/spellTick.ts
  - src/routes/buildings.ts
  - src/routes/admin/buildings.ts
symbols:
  - src/game/structZone.ts:inScope
  - src/game/structZone.ts:affected
  - src/game/structZone.ts:auras
  - src/game/structZone.ts:hourlyZoneSpells
  - src/game/structZone.ts:zoneCast
  - src/game/structZone.ts:canInteract
tests:
  - test/integration/structShieldGuildChest.test.ts
  - test/integration/batchDec4.test.ts
  - test/integration/factory.test.ts
  - test/integration/mapDetails.test.ts
  - test/integration/zoneEntry.test.ts
  - test/structZone.test.ts
  - test/integration/structZone.test.ts
  - test/integration/buildings.test.ts
---
## Purpose
Migration 61 (2026-12-04) : plus de bonus généraux sur les structures ; tout effet passe par des sorts liés, appliqués à tous les personnages de la zone selon la portée choisie par le propriétaire.

## Business rules
- (2026-12-24) Destruction de la DERNIÈRE capitale debout d'une guilde : coffres de guilde des membres perdus (fiche `storage-paid`, `onCapitalDestroyed`).
- (2026-12-04) GET /buildings/{id}/state : `shields` (nom, énergie, max, régénération /h, `left_s`, null = sans fin ; `shieldsOf`) seulement pour qui peut interagir (`can_interact`).
- (migration 68) Deux coffres par personnage : capitale de race (`chest_size`, `chest_gold`, `chest_resources`, objets `chest_kind='race'`) et capitale de guilde (`guild_chest_*`, `chest_kind='guild'`). `atCapital(db, ch, place?)` renvoie la capitale à portée (`place` = celle ouverte par le joueur, envoyé par le front ; sinon la race d'abord). Chaque route du coffre et du marché prend `place`. Réglages du coffre de guilde : `data` de la capitale de CETTE guilde. Le propriétaire qui quitte la guilde verse son coffre DE GUILDE au Chef ; son coffre de race n'est jamais touché.
- (migration 68) Marché : `market_listings.guild_id` NULL = toute la race ; sinon réservé à cette guilde, déposé seulement à la capitale de guilde (`guildOnly`, 409 ailleurs). Visibles / achetables : celles de la race, plus à la capitale de guilde celles de sa guilde (404 sinon).
- (2026-12-04) Bouclier d'une structure : un sort lié avec `shield` protège LA STRUCTURE (jamais sa zone). En continu : posé au tick s'il manque (`keepShield`, jamais rechargé par le sort : sa régénération le fait ; brisé sans régénération, il revient l'heure suivante). Après activation : posé / renouvelé sur elle à chaque activation. Les autres effets du sort gardent la zone.
- (2026-12-04) Capitale de guilde (`kind = capital`, `data.guildCapital`, `data.guild_id` = guilde du bâtisseur / du propriétaire attribué ; refus sans guilde) : même interface que la capitale de race (atCapital), interaction pour les membres de cette guilde. Le propriétaire quitte la guilde ou en est exclu (POST /guilds/members/{id}/kick, rang « attribuer des rangs », jamais un Chef) → la capitale passe au Chef, qui reçoit son coffre (objets, ressources, or) dans la limite de ses emplacements et de son plafond d'or ; l'excédent est supprimé (game/guildCapital.ts).
- Trajet déjà à portée (`travel`, stopAt) : aucun pas (avant : le personnage marchait sur la case de la structure qu'il bâtissait). Parchemin historique sur sa propre case : seulement si le type de ce genre est occupable. /map/area : `building_occupiable` (l'occupant s'affiche au sommet), `building_guild`.
- (migration 65) Usines (`game/factory.ts`) : chaque heure, une structure posée à propriétaire récolte dans sa zone chaque ressource de `data.production` (quantité PAR CASE où elle se trouve : gisement — stock baissé — sinon terrain, illimité) vers SON stockage `stock`, limité à `storage_cap` unités (0 = rien) ; plein = arrêt. POST /buildings/{id}/collect (propriétaire, case voisine) : tout ou une ressource vers le sac, ce qui ne tient pas reste ; vide → 409. /state → `factory` (capacité, stock, récolte par ressource : par case, cases, par heure). L'ancienne production directe vers le propriétaire n'existe plus (`legacyBuildingProduction` gardée, inutilisée).
- (2026-12-04) Interaction (fenêtre /state, /interact, activer, traverser, réparer) : PROPRIÉTAIRE SEUL (`ownerOnly`, 403) ; sans propriétaire : tous. La portée ne règle plus que les effets des sorts.
- /map/{m}/area : `zone` (rayon) pour une structure à sorts liés (siens ou de son type) et `building_owner_race` (couleur du contour).
- (migration 64) Entrée dans la zone (`zoneEntry`, après un trajet, un portail, une porte, une téléportation admin) : instantané des sorts continus (sort à durée : instantDamage / instantHeal + délai démarré ; sans durée : dégâts / soin) ; se déplacer dans la zone : rien ; sortir puis revenir : de nouveau (`zone_presence`). Chaque heure, tant qu'on y est : sort à durée → délai renouvelé (le tick applique les dégâts par heure une fois) ; sans durée → dégâts / soin. En sortant, le décompte de la durée commence. Présences périmées retirées au tick.
- (2026-12-04, migration 63) Un sort lié touche les alliés du propriétaire (`scope`) ou tous les autres (`others`) ; « tous » supprimé (anciens liens → `scope`). Portée : + `race_guild` (sa race et sa guilde). Continu : chaque heure les dégâts / soin de base ; l'instantané vaut à l'activation (zoneCast : effets complets, durée comprise).
- Zone = `bonus_radius` cases autour de la structure (0 = sa case seule, donc l'occupant d'une structure occupable).
- Portée `scope` (race | self | guild | all) = bénéficiaires ; le propriétaire et ses invocations toujours dedans, un monstre jamais. Sans propriétaire : race de `data.race` (capitale), sinon tous. `scope_choices` (admin) = choix laissés au propriétaire ; PUT /buildings/{id}/scope : propriétaire seul (403), choix permis (400) ; la portée devient individuelle sur une structure d'un type.
- Lien d'un sort (`entity_spells.affects`) : la portée (`scope`), les autres (`others`, monstres compris), tous (`all`) ; `mode` passive = en continu, active = après activation. Réglables par PUT /admin/content/buildings/{id}/spells/{linkId}.
- Continu : armure, armure magique, vue, portée, force, agilité = AURAS tant qu'on est dans la zone (`auras`, via structureBonus → loadTarget, actor, fiche du personnage) ; soins, dégâts, réserves, dégâts sur la durée chaque heure (`hourlyZoneSpells`) ; les caractéristiques ne s'écrivent plus chaque heure. Structure à activer : seulement pendant l'activation.
- Après activation : tous les effets sur la zone, selon le lien (`zoneCast`) ; invocation près de l'activateur. Hostile : jamais en zone de paix ni sur un occupant protégé contre les sorts.
- Interaction (activer, traverser) : réservée à la portée si la structure a un propriétaire (403).
- Portail relié `portal_to` (structure posée, réciproque, jamais elle-même : 400) ; POST /buildings/{id}/cross depuis une case voisine → case libre à côté du portail relié ; s'il s'active, seulement activé ; héros seulement.
- Structure : `magic_armor` (armure magique contre les sorts), `rarity` ; héritées du type avec `scope`, `scope_choices`.
- GET /buildings/{id}/state : rareté, armure, armure magique, zone, zone de paix, propriétaire, portée (+ choix pour le propriétaire), `can_interact`, sorts (mode, qui ils touchent), portail.
- Migration : chaque structure à bonus → sort « Aura : <nom> » (stats, en continu, touche tous) lié, bonus remis à 0 ; une structure posée qui suit son type hérite de l'aura du type ; une aux bonus individuels reçoit les sorts du type sauf son aura, plus la sienne.

## Gotchas
- `scope_choices` est un TEXT[] : les routes admin le passent en littéral Postgres (safeInsert / safeUpdate sérialisent les tableaux en JSON).
- Un sort lié propre à une structure posée remplace TOUS ceux de son type (SPELLS_OF).

## Tests
`test/structZone.test.ts` (portée, lien), `test/integration/structZone.test.ts` (aura de guilde, dégâts aux autres, portée réglée, activation sur la zone, portails, armure magique).
- (2026-12-04) Usines : les conditions de récolte d'une ressource (outil équipé, resource_rules.harvest) ne s'appliquent jamais à une structure, seulement aux joueurs / monstres (test factory.test.ts).
