import { Redis } from 'ioredis'; import { env } from '../config/env.js';
export const pub = new Redis(env.redis); const sub = new Redis(env.redis); [pub, sub].forEach(r => r.on('error', e => console.error('[redis]', e.message)));
const sockets = new Map<number, Set<any>>();
export const joinMap = (mapId: number, ws: any) => { (sockets.get(mapId) ?? sockets.set(mapId, new Set()).get(mapId)!).add(ws); };
export const leave = (ws: any) => sockets.forEach(s => s.delete(ws));
export const broadcast = (mapId: number, evt: unknown) => pub.publish(`map:${mapId}`, JSON.stringify(evt));
/** Vers tous les clients connectés, toutes cartes confondues (signal sans donnée privée : chaque client relit ce qui le concerne). */
export const broadcastAll = (evt: unknown) => pub.publish('map:all', JSON.stringify(evt));
sub.psubscribe('map:*');
sub.on('pmessage', (_p, ch, msg) => { const k = ch.split(':')[1]; for (const s of k === 'all' ? sockets.values() : [sockets.get(Number(k))]) s?.forEach(ws => ws.send(msg)); });
