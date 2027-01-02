import { router } from '../lib/route.js';
import { coreRoutes } from './admin/core.js';
import { raceRoutes } from './admin/races.js';
import { monsterRoutes } from './admin/monsters.js';
import { itemRoutes } from './admin/items.js';

import { buildingRoutes } from './admin/buildings.js';
import { entityRoutes } from './admin/entity.js';
import { playerRoutes } from './admin/players.js';
import { bestiaryRoutes } from './admin/bestiary.js';
import { spellRoutes, monsterDetailRoutes } from './admin/monsterDetails.js';
/** Espace administrateur — monté dans app.ts sous la garde `admin` (rôle du JWT). */
import { tileRoutes } from './admin/tiles.js'; import { recipeRoutes } from './admin/recipes.js'; import { depositRoutes } from './admin/deposits.js'; import { statCostRoutes } from './admin/statCosts.js'; import { faithPactRoutes } from './admin/faithPact.js'; import { shopAdminRoutes } from './admin/shop.js'; import { purchaseRoutes } from './admin/purchases.js';
import { monsterGroupRoutes } from './admin/monsterGroups.js'; import { levelRoutes } from './admin/levels.js'; import { emailRoutes } from './admin/emails.js';
export const adminRoutes = router();
[coreRoutes, raceRoutes, monsterRoutes, itemRoutes, buildingRoutes, entityRoutes, playerRoutes, bestiaryRoutes, spellRoutes, monsterDetailRoutes, tileRoutes, recipeRoutes, depositRoutes, statCostRoutes, faithPactRoutes, shopAdminRoutes, purchaseRoutes, levelRoutes, emailRoutes, monsterGroupRoutes].forEach(r => adminRoutes.route('/', r));
