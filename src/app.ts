import { OpenAPIHono } from '@hono/zod-openapi'; import { cors } from 'hono/cors';
import { HttpError } from './lib/db.js'; import { router } from './lib/route.js'; import { auth, admin } from './middleware/auth.js'; import { rateLimit } from './lib/security.js';
import { authRoutes } from './routes/auth.js'; import { googleRoutes } from './routes/google.js'; import { forum } from './routes/forum.js'; import { bugReports } from './routes/bugReports.js'; import { characters } from './routes/characters.js'; import { actions } from './routes/actions.js'; import { combat } from './routes/combat.js';
import { divine } from './routes/divine.js'; import { mapRoutes } from './routes/map.js'; import { pacts } from './routes/pacts.js'; import { faiths } from './routes/faiths.js'; import { ranking } from './routes/ranking.js';
import { guilds } from './routes/guilds.js'; import { messages } from './routes/messages.js'; import { buildings } from './routes/buildings.js'; import { market } from './routes/market.js';
import { spells } from './routes/spells.js'; import { inventory } from './routes/inventory.js'; import { monsters } from './routes/monsters.js'; import { adminRoutes } from './routes/admin.js'; import { craft } from './routes/craft.js'; import { shop } from './routes/shop.js'; import { agentRoutes } from './routes/agent.js';
export const app = router();
// CORS : le front appelle l'API sur la même origine (/api) ; seule PUBLIC_URL est admise en cross-origin (aucune sinon).
app.use('*', cors({ origin: o => (process.env.PUBLIC_URL && o === process.env.PUBLIC_URL.replace(/\/+$/, '') ? o : null) as any }));
app.use('*', auth); app.use('*', rateLimit); app.use('/admin/*', admin); app.use('/openapi.json', admin);   // carte de l'API (routes admin comprises) : admin seulement
[authRoutes, googleRoutes, forum, bugReports, ranking, spells, characters, actions, combat, divine, mapRoutes, pacts, faiths, guilds, messages, buildings, market, inventory, monsters, craft, shop, agentRoutes, adminRoutes].forEach(r => app.route('/', r));
app.doc('/openapi.json', { openapi: '3.0.0', info: { title: 'Augurion API', version: '0.2.0' } });
app.onError((e: any, c) => {
  if (e instanceof HttpError) return c.json({ error: e.message }, e.status as any);
  if (e.code === '23505') return c.json({ error: 'Déjà existant ou case occupée' }, 409);
  if (e.code === '23514' && e.constraint === 'characters_gold_nonneg') return c.json({ error: 'Or insuffisant' }, 409);   // filet de la migration 88
  if (e.code === '23503' && /still referenced/.test(e.detail ?? '')) return c.json({ error: 'Encore utilisé en jeu (joueur, carte, invocation ou niveau supérieur)' }, 409);
  if (e.code === '40P01') return c.json({ error: 'Action simultanée en conflit : réessayez' }, 409);   // verrous croisés (ownChar FOR UPDATE)
  if (e.code === 'P0001' || e.code === '23514') return c.json({ error: e.message }, 400);
  console.error(e); return c.json({ error: 'Erreur interne' }, 500);
});
