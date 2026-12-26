import { serve } from '@hono/node-server'; import { createNodeWebSocket } from '@hono/node-ws';
import { app } from './app.js'; import { env } from './config/env.js'; import { startClock } from './game/clock.js'; import { startMonsterAi } from './game/monsterAi.js'; import { joinMap, leave } from './realtime/ws.js'; import { startInbox } from './lib/inbox.js'; import { startOutgoing } from './lib/outgoing.js';
const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app });
app.get('/ws', upgradeWebSocket(c => ({ onOpen: (_e, ws) => joinMap(Number(c.req.query('map') ?? 1), ws), onClose: (_e, ws) => leave(ws) })));
startClock();   // horloge persistante : rattrape les heures écoulées (même serveur arrêté), vérifie chaque minute
startMonsterAi();   // IA des monstres (migration 74) : activée et réglée en admin
startInbox();   // emails reçus sur le domaine (migration 9A) : relève toutes les 2 min si Resend est réglé
startOutgoing();   // emails programmés (migration 9B) : vérifiés toutes les 30 s
injectWebSocket(serve({ fetch: app.fetch, port: env.port }));
