import { cfgAll } from './content.js';
/**
 * Règles générales (migration 98) : sur chaque carte, races qui ne peuvent PAS s'attaquer (game_config `race_pvp` : { carte: ['angel|human', 'human|human'] }).
 * Une paire vaut dans les deux sens ; absente = attaque permise (défaut, races créées plus tard comprises). Vaut entre joueurs :
 * personnages et invocations (race de leur maître) ; jamais contre les monstres, les structures ou ses propres invocations.
 */
export const pairKey = (a: string, b: string) => [a, b].sort().join('|');
/** Races que `race` ne peut pas attaquer sur cette carte : alliées pour les sorts « Alliés ». */
export const peaceRaces = async (mapId: number, race: string): Promise<string[]> =>
  (((await cfgAll()).race_pvp?.[mapId] ?? []) as string[]).map(p => p.split('|')).filter(p => p.includes(race)).map(([a, b]) => (a === race ? b : a));
/** Raison du refus, ou null. */
export async function raceBlock(db: any, mapId: number, me: { id: number; race: string }, t: { kind: string; id: number; row: any }) {
  let race: string | undefined;
  if (t.kind === 'character' && t.id !== me.id) race = t.row.race;
  else if (t.kind === 'summon' && t.row.owner_id !== me.id) race = (await db.query('SELECT race FROM characters WHERE id=$1', [t.row.owner_id])).rows[0]?.race;
  if (!race || !((await cfgAll()).race_pvp?.[mapId] ?? []).includes(pairKey(me.race, race))) return null;
  const { rows } = await db.query('SELECT key, name FROM races WHERE key = ANY($1)', [[me.race, race]]), name = (k: string) => rows.find((r: any) => r.key === k)?.name ?? k;
  return me.race === race ? `Sur cette carte, les joueurs de votre race (${name(race)}) ne peuvent pas s'attaquer entre eux` : `Sur cette carte, ${name(me.race)} et ${name(race)} ne peuvent pas s'attaquer`;
}
