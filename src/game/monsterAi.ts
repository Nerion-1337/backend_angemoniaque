/**
 * Comportement des monstres (partie 1 : règles, sans apprentissage ; migration 74).
 * Boucle : perceive (base → observation) → decide (pur, remplaçable plus tard par un modèle) → act (base).
 * L'observation ne contient que ce qu'un joueur pourrait savoir des ennemis : rang, état de forme PUBLIC
 * (jamais les PV exacts), position, « m'a attaqué ». Le monstre connaît exactement SES caractéristiques.
 * Zones (cases, 8 directions) autour du point d'attache : aggro ⊂ combat ; fuite à part.
 */
import { z } from '../lib/route.js';
import { pool, tx, log, dist } from '../lib/db.js'; import { cfgAll } from './content.js';
import { getPublicHealthState, hitChanceOn, rng, applyArmor, computeCharacterDamage } from './rules.js';
import { loadTarget, applyDamage, raceDmg, type Target } from './combatlib.js'; import { dist3, targetElevation } from './reach.js';
import { modeBlock } from './attackModes.js'; import { zoneAt } from './gates.js'; import { terrain } from './terrain.js'; import { stepCost } from './movement.js'; import { loadTiles, tileOf } from './tileTypes.js';
import { broadcast } from '../realtime/ws.js'; import { combatEvent } from '../lib/events.js'; import { triggerItemSpells } from './spellSummon.js'; import { rlDecide } from './monsterRl.js';
import { monsterSpells, castMonsterSpell, type MonsterSpells } from './monsterSpells.js';

export const AiConfig = z.object({
  intervalS: z.number().int().min(2).max(3600),
  aggro: z.number().int().min(0).max(50), combat: z.number().int().min(0).max(50), flee: z.number().int().min(0).max(50), fleeHp: z.number().int().min(0).max(100)
}).refine(c => c.aggro <= c.combat, { message: 'La zone d\'aggro doit tenir dans la zone de combat' });
export type AiCfg = z.infer<typeof AiConfig>;
export const AI_DEFAULTS: AiCfg = { intervalS: 10, aggro: 3, combat: 6, flee: 8, fleeHp: 20 };
export const aiConfig = async (): Promise<AiCfg> => { const { enabled: _old, ...c } = (await cfgAll()).monster_ai ?? {}, r = AiConfig.safeParse({ ...AI_DEFAULTS, ...c }); return r.success ? r.data : AI_DEFAULTS; };

type Cell = { x: number; y: number };
export type Intel = { hp: number; hpMax: number; energy: number; energyMax: number; armor: number; magicArmor: number; damage: number; reach: number; ranged: boolean };
/** h : hauteur visible (monture, vol). intel : SEULEMENT pour un monstre berserker (migration 87) : vie, énergie et équipement exacts. */
export type Enemy = { id: number; x: number; y: number; rank: number; health: string; attackedMe: boolean; canHit: boolean; h: number; intel?: Intel };
export type Obs = {
  self: { id: number; x: number; y: number; home: Cell; hp: number; hpMax: number; energy: number; energyMax: number; strength: number; agility: number;
    armor: number; magicArmor: number; range: number; rank: number; attackCost: number; damage: number; h: number; spells: MonsterSpells; zones: { aggro: number; combat: number; flee: number }; fleeHp: number };
  enemies: Enemy[]; moves: Cell[];
};
export type Action = { kind: 'attack'; target: number } | { kind: 'move'; to: Cell; why: 'chase' | 'flee' | 'return' } | { kind: 'cast'; spell: number; at: Cell } | { kind: 'idle' };

const cheb = (a: Cell, b: Cell) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
/** Du plus mal en point au mieux portant (états publics de getPublicHealthState). */
export const HEALTH_ORDER = ['Souffrant', 'Blessé', 'Bon état', 'En pleine forme'];
/** Ennemi vu par le monstre : état de forme public, jamais les PV. */
export const toEnemy = (r: { id: number; x: number; y: number; rank: number | null; hp: number; hpMax: number; attackedMe: boolean; canHit: boolean; h?: number }): Enemy =>
  ({ id: r.id, x: r.x, y: r.y, rank: r.rank ?? 1, health: getPublicHealthState(r.hp, r.hpMax), attackedMe: r.attackedMe, canHit: r.canHit, h: r.h ?? 0 });
/** Cible : le rang le plus faible, puis le plus mal en point, puis le plus proche. */
export function pickTarget(foes: Enemy[], me: Cell) {
  return [...foes].sort((a, b) => a.rank - b.rank || HEALTH_ORDER.indexOf(a.health) - HEALTH_ORDER.indexOf(b.health) || cheb(a, me) - cheb(b, me) || a.id - b.id)[0];
}
/** Case voisine (parmi `moves`) qui rapproche le plus de `to` ; aucune si on ne se rapproche pas. */
const eu2 = (a: Cell, b: Cell) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;   // départage : la ligne la plus droite
const toward = (moves: Cell[], me: Cell, to: Cell) => moves.filter(c => cheb(c, to) < cheb(me, to)).sort((a, b) => cheb(a, to) - cheb(b, to) || eu2(a, to) - eu2(b, to))[0];

/** Vie (%) sous laquelle le regain est lancé (ou le seuil de fuite s'il est plus haut). */
export const BOOST_HP = 30;
/** Décision (pure) : regain en fin de vie, sort de zone (groupe d'au moins 2, ou attaquant hors d'atteinte), combat contre les
 *  ennemis légitimes, fuite sous le seuil de vie, sinon retour au point d'attache. */
/** Ennemis légitimes : dans la zone d'aggro, ou qui l'ont attaqué et sont dans la zone de combat ; sans énergie pour frapper, aucun n'est « à portée ». */
export function legitFoes(o: Obs): Enemy[] {
  const s = o.self, combat = Math.max(s.zones.combat, s.zones.aggro), hits = s.energy >= s.attackCost;   // une attaque coûte de l'énergie, comme pour un joueur
  return o.enemies.map(e => (hits ? e : { ...e, canHit: false })).filter(e => cheb(e, s.home) <= s.zones.aggro || (e.attackedMe && cheb(e, s.home) <= combat));
}
export function decide(o: Obs): Action {
  const s = o.self, me = { x: s.x, y: s.y }, combat = Math.max(s.zones.combat, s.zones.aggro);
  const foes = legitFoes(o);
  if (!foes.length) { const to = toward(o.moves, me, s.home); return to ? { kind: 'move', to, why: 'return' } : { kind: 'idle' }; }
  const sp = s.spells ?? {};   // sorts (migration 86) : regain en fin de vie ; zone sur un groupe ou sur un attaquant hors d'atteinte
  if (sp.boost?.ready && s.hp * 100 <= Math.max(s.fleeHp, BOOST_HP) * s.hpMax) return { kind: 'cast', spell: sp.boost.id, at: me };
  const z = sp.zone;
  if (z?.ready) {
    const inR = foes.filter(f => cheb(f, me) <= z.range);
    const best = inR.map(f => ({ f, n: foes.filter(g => cheb(g, f) <= z.radius).length })).sort((a, b) => b.n - a.n || a.f.id - b.f.id)[0];
    if (best && best.n >= 2) return { kind: 'cast', spell: z.id, at: { x: best.f.x, y: best.f.y } };
    const far = pickTarget(inR.filter(f => f.attackedMe && !f.canHit), me);
    if (far && !foes.some(f => f.canHit)) return { kind: 'cast', spell: z.id, at: { x: far.x, y: far.y } };
  }
  if (s.fleeHp > 0 && s.hp * 100 <= s.fleeHp * s.hpMax) {   // fuite : s'éloigner du plus proche, sans quitter la zone de fuite
    const gap = (c: Cell) => Math.min(...foes.map(f => cheb(c, f)));
    const out = o.moves.filter(c => cheb(c, s.home) <= s.zones.flee && gap(c) > gap(me)).sort((a, b) => gap(b) - gap(a) || cheb(a, s.home) - cheb(b, s.home))[0];
    if (out) return { kind: 'move', to: out, why: 'flee' };
    const near = pickTarget(foes.filter(f => f.canHit), me);   // acculé : il se défend, sinon il reste à l'abri
    return near ? { kind: 'attack', target: near.id } : { kind: 'idle' };
  }
  const t = pickTarget(foes, me);
  if (t.canHit) return { kind: 'attack', target: t.id };
  const to = toward(o.moves.filter(c => cheb(c, s.home) <= combat), me, t);
  if (to) return { kind: 'move', to, why: 'chase' };
  const any = pickTarget(foes.filter(f => f.canHit), me);   // cible prioritaire hors d'atteinte : il frappe qui il peut
  return any ? { kind: 'attack', target: any.id } : { kind: 'idle' };
}

/** Un personnage attaque un monstre (coup, raté, sort offensif) : le monstre le poursuivra dans sa zone de combat. */
export const noteThreat = (db: any, monsterId: number, charId: number) =>
  db.query('INSERT INTO monster_threats(monster_id,character_id) VALUES ($1,$2) ON CONFLICT (monster_id,character_id) DO UPDATE SET at=now()', [monsterId, charId]);

/** Monstres qui ont quelque chose à faire : vivants, non liés à un joueur, un personnage près du point d'attache ou loin de chez eux. */
const ACTORS = `SELECT m.*, p.id pos_id, p.map_id, p.coord_x, p.coord_y, p.air, mp.width map_w, mp.height map_h,
  COALESCE(m.ai_home_x, p.coord_x) hx, COALESCE(m.ai_home_y, p.coord_y) hy,
  COALESCE(m.ai_aggro, pr.ai_aggro, $1) z_aggro, COALESCE(m.ai_combat, pr.ai_combat, $2) z_combat, COALESCE(m.ai_flee, pr.ai_flee, $3) z_flee, COALESCE(m.ai_flee_hp, pr.ai_flee_hp, $4) flee_hp,
  COALESCE(pr.locomotion, m.locomotion) loco, (m.ground_immune OR COALESCE(pr.ground_immune, false)) immune
  FROM monsters m JOIN positions p ON p.monsters_id=m.id JOIN maps mp ON mp.id=p.map_id LEFT JOIN monsters pr ON pr.id=NULLIF(m.data->>'prototype','')::int
  WHERE m.hp_current > 0 AND m.id NOT IN (SELECT monster_id FROM monster_respawns) AND m.id NOT IN (SELECT monster_id FROM character_monster)`;
const NEAR = `EXISTS (SELECT 1 FROM positions cp JOIN characters c ON c.id=cp.character_id WHERE cp.map_id=a.map_id AND NOT c.blocked AND c.hp_current > 0
  AND GREATEST(abs(cp.coord_x-a.hx), abs(cp.coord_y-a.hy)) <= GREATEST(a.z_aggro, a.z_combat, a.z_flee) + 1)`;

/** Cases voisines libres, praticables et payables : mêmes règles qu'un joueur (stepCost : coût du type de case, volant 1 partout,
 *  aquatique 1 sur l'eau, eau profonde interdite à pied ; énergie divine des cases spéciales). Le coût est payé au pas. */
type Move = Cell & { cost: number; divine: number };
async function freeMoves(db: any, m: any): Promise<Move[]> {
  await loadTiles();
  const { rows } = await db.query(`SELECT coord_x x, coord_y y FROM positions WHERE map_id=$1 AND coord_x BETWEEN $2 AND $3 AND coord_y BETWEEN $4 AND $5
    AND item_id IS NULL AND id<>$6 AND (building_id IS NOT NULL OR air=$7)`, [m.map_id, m.coord_x - 1, m.coord_x + 1, m.coord_y - 1, m.coord_y + 1, m.pos_id, m.air]);
  const taken = new Set(rows.map((r: any) => `${r.x},${r.y}`)), l: string[] = m.loco?.length ? m.loco : ['land'], out: Move[] = [];
  const a = { mp: { map_id: m.map_id }, loco: { flying: !!m.air, aquatic: l.includes('water'), terrestrial: l.includes('land') } };
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const x = m.coord_x + dx, y = m.coord_y + dy;
    if ((!dx && !dy) || x < 0 || y < 0 || x >= m.map_w || y >= m.map_h || taken.has(`${x},${y}`)) continue;
    const t = terrain(x, y, m.map_id), cost = stepCost(t, a), divine = tileOf(m.map_id, t.kind)?.divine_energy_cost ?? 0;
    if (isFinite(cost) && cost <= (m.energy_current ?? 0) && divine <= (m.divine_energy_current ?? 0)) out.push({ x, y, cost, divine });
  }
  return out;
}
/** Dégâts du monstre : son arme (la sienne ou celle de son type) × (Force − Force requise), sinon sa Force (au moins 1). */
async function monsterDamage(db: any, m: any) {
  const { rows } = await db.query(`SELECT i.weapon_damage, i.req_strength, i.strength_bonus, me.slot, i.energy_cost FROM monster_equips me JOIN items i ON i.id=me.item_id
    WHERE me.monster_id = ANY($1::int[])`, [[m.id, Number(m.data?.prototype) || -1]]);
  const str = (m.strength ?? 0) + rows.reduce((s: number, r: any) => s + (r.strength_bonus ?? 0), 0);
  const w = rows.find((r: any) => r.slot === 'weapon_main' && r.weapon_damage > 0) ?? rows.find((r: any) => r.weapon_damage > 0);
  const c = rows.filter((r: any) => r.energy_cost != null && /^weapon_/.test(r.slot)).sort((a: any, b: any) => Number(b.slot === 'weapon_main') - Number(a.slot === 'weapon_main'))[0];
  return { dmg: w ? computeCharacterDamage(str, rows.reduce((s: number, r: any) => s + (r.req_strength ?? 0), 0), w.weapon_damage) : Math.max(1, str),
    cost: c ? Number(c.energy_cost) : ATTACK_COST };   // coût : celui de l'arme portée (main principale d'abord), sinon 5 — comme attackCost du joueur
}
export const ATTACK_COST = 5;

/** Observation d'un monstre (et cibles complètes, gardées côté serveur pour agir). Efface les menaces sorties de la zone de combat. */
export async function perceive(db: any, m: any, intel = false) {
  const home = { x: m.hx, y: m.hy }, zones = { aggro: m.z_aggro, combat: Math.max(m.z_combat, m.z_aggro), flee: m.z_flee }, far = Math.max(zones.combat, zones.flee) + 1;
  await db.query(`DELETE FROM monster_threats t WHERE t.monster_id=$1 AND NOT EXISTS (SELECT 1 FROM positions cp JOIN characters c ON c.id=cp.character_id
    WHERE c.id=t.character_id AND cp.map_id=$2 AND NOT c.blocked AND c.hp_current > 0 AND GREATEST(abs(cp.coord_x-$3), abs(cp.coord_y-$4)) <= $5)`, [m.id, m.map_id, home.x, home.y, zones.combat]);
  const { rows } = await db.query(`SELECT cp.*, c.hp_current, c.hp_max, s.current_rank rank, EXISTS (SELECT 1 FROM monster_threats t WHERE t.monster_id=$1 AND t.character_id=c.id) attacked
    FROM positions cp JOIN characters c ON c.id=cp.character_id LEFT JOIN specializations s ON s.id=c.specialization_id
    WHERE cp.map_id=$2 AND NOT c.blocked AND c.hp_current > 0 AND cp.coord_x BETWEEN $3 AND $4 AND cp.coord_y BETWEEN $5 AND $6`,
    [m.id, m.map_id, home.x - far, home.x + far, home.y - far, home.y + far]);
  const self: Target = { kind: 'monster', id: m.id, row: m, pos: { map_id: m.map_id, coord_x: m.coord_x, coord_y: m.coord_y, air: m.air }, armor: m.armor ?? 0, magicArmor: m.magic_armor ?? 0, agility: m.agility ?? 0, name: m.name };
  const range = Math.max(1, m.range ?? 1), mode = range > 1 ? 'ranged' : 'melee', myH = await targetElevation(db, self);
  const peaceHere = !!(await zoneAt(db, 'peace_radius', m.map_id, m.coord_x, m.coord_y));
  const targets = new Map<number, Target>(), enemies: Enemy[] = [];
  for (const r of rows) {
    const t = (await loadTarget(db, r))!; targets.set(t.id, t);
    const th = await targetElevation(db, t), inRange = dist3(dist(self.pos, r), Math.abs(myH - th)) <= range;
    const canHit = inRange && !peaceHere && !(await zoneAt(db, 'peace_radius', m.map_id, r.coord_x, r.coord_y)) && !(await modeBlock(db, self, t, mode));
    const en = toEnemy({ id: t.id, x: r.coord_x, y: r.coord_y, rank: r.rank, hp: r.hp_current, hpMax: r.hp_max, attackedMe: r.attacked, canHit, h: th });
    if (intel) en.intel = await enemyIntel(db, t.row);   // berserker : ce que les autres IA ne voient jamais
    enemies.push(en);
  }
  const gear = await monsterDamage(db, m), ms = await monsterSpells(db, m);
  const obs: Obs = { self: { attackCost: gear.cost, damage: gear.dmg, h: myH, spells: ms.spells, id: m.id, x: m.coord_x, y: m.coord_y, home, hp: m.hp_current, hpMax: m.hp_max ?? m.hp_current, energy: m.energy_current ?? 0, energyMax: m.energy_max ?? 0,
    strength: m.strength ?? 0, agility: m.agility ?? 0, armor: m.armor ?? 0, magicArmor: m.magic_armor ?? 0, range, rank: m.rank ?? 1, zones, fleeHp: m.flee_hp }, enemies, moves: await freeMoves(db, m) };
  return { obs, targets, self, gear, spells: ms.rows };
}

/** Berserker (migration 87) : vie, énergie, armures et arme portée (dégâts, portée, à distance) d'un personnage ennemi. */
export async function enemyIntel(db: any, c: any): Promise<Intel> {
  const { rows } = await db.query(`SELECT i.weapon_damage, i.req_strength, i.reach, i.ranged, ci.equipped_slot FROM character_items ci JOIN items i ON i.id=ci.item_id
    WHERE ci.character_id=$1 AND ci.equipped_slot IS NOT NULL`, [c.id]);
  const w = rows.filter((r: any) => /^weapon_/.test(r.equipped_slot) && r.weapon_damage > 0).sort((a: any, b: any) => Number(b.equipped_slot === 'weapon_main') - Number(a.equipped_slot === 'weapon_main'))[0];
  const req = rows.reduce((s: number, r: any) => s + (r.req_strength ?? 0), 0);
  return { hp: c.hp_current ?? 0, hpMax: c.hp_max ?? 0, energy: c.energy_current ?? 0, energyMax: c.energy_max ?? 0, armor: c.armor ?? 0, magicArmor: c.magic_armor ?? 0,
    damage: w ? computeCharacterDamage(c.strength ?? 0, req, w.weapon_damage) : Math.max(1, c.strength ?? 0), reach: Math.max(1, Number(w?.reach) || 1), ranged: !!w?.ranged };
}
/** Conditions du berserker automatique : au moins `min` exemplaires chez les joueurs (même comptage que respawn_limits). */
export const BerserkWhen = z.array(z.object({ kind: z.enum(['item', 'spell', 'resource']), ref: z.union([z.number().int(), z.string().min(1).max(60)]), min: z.number().int().min(1).max(1e6) })).max(10);
/** Mode effectif : berserker s'il est choisi, ou si TOUTES ses conditions (au moins une) sont remplies ; sinon le mode choisi. */
export async function aiModeOf(db: any, m: { ai_mode?: string; ai_berserk_when?: any }): Promise<'rules' | 'learned' | 'berserker'> {
  const mode = (m.ai_mode ?? 'rules') as 'rules' | 'learned' | 'berserker';
  if (mode === 'berserker') return mode;
  const w = BerserkWhen.safeParse(m.ai_berserk_when ?? []); if (!w.success || !w.data.length) return mode;
  const { inCirculation } = await import('./respawn.js');
  for (const c of w.data) if (await inCirculation(db, { kind: c.kind, ref: c.ref, max: c.min }) < c.min) return mode;
  return 'berserker';
}
/** Arrivée sur une case : volcan (monstre au sol, type non immunisé : brûlé comme un joueur), effets d'entrée des zones de structure. */
export async function stepEffects(db: any, m: { id: number; map_id: number; air: boolean; immune: boolean }, to: Cell) {
  if (!m.air && !m.immune && terrain(to.x, to.y, m.map_id).burn) await (await import('./burn.js')).igniteMonster(db, m.id);
  await (await import('./structZone.js')).zoneEntry(db, 'monster', m.id);
}
/** Réapparition (monstre ancré) : il revient sur son point d'ancrage si la case est libre sur sa couche, sinon reste où il est. */
export async function returnHome(db: any, monsterId: number) {
  const { rows: [p] } = await db.query('SELECT p.*, m.ai_home_x hx, m.ai_home_y hy FROM positions p JOIN monsters m ON m.id=p.monsters_id WHERE m.id=$1', [monsterId]);
  if (!p || p.hx == null || (p.coord_x === p.hx && p.coord_y === p.hy)) return false;
  if ((await db.query(`SELECT 1 FROM positions WHERE map_id=$1 AND coord_x=$2 AND coord_y=$3 AND item_id IS NULL AND id<>$4 AND (building_id IS NOT NULL OR air=$5)`, [p.map_id, p.hx, p.hy, p.id, p.air])).rowCount) return false;
  await db.query('UPDATE positions SET coord_x=$2, coord_y=$3 WHERE id=$1', [p.id, p.hx, p.hy]); return true;
}
/** Exécute l'action ; renvoie la carte à rafraîchir pour un déplacement. */
async function act(db: any, m: any, a: Action, targets: Map<number, Target>, self: Target, gear: { dmg: number; cost: number }, spells: Map<number, any>) {
  if (a.kind === 'cast') { const s = spells.get(a.spell); if (s) await castMonsterSpell(db, m, self, s, a.at); return false; }   // sort (migration 86)
  if (a.kind === 'move') {   // pas payé comme celui d'un joueur ; effets d'entrée des zones de structure
    const mv = (a.to as Move);
    await db.query('UPDATE monsters SET energy_current=energy_current-$2, divine_energy_current=divine_energy_current-$3 WHERE id=$1', [m.id, mv.cost ?? 0, mv.divine ?? 0]);
    await db.query('UPDATE positions SET coord_x=$2, coord_y=$3 WHERE id=$1', [m.pos_id, a.to.x, a.to.y]);
    await stepEffects(db, m, a.to); return true;
  }
  if (a.kind !== 'attack') return false;
  await db.query('UPDATE monsters SET energy_current=energy_current-$2 WHERE id=$1', [m.id, gear.cost]);   // payé même si l'attaque est esquivée
  const t = targets.get(a.target)!, hit = hitChanceOn(m.agility ?? 0, t);
  if (rng.roll() >= hit) { await log(db, t.id, `Esquive l'attaque de ${m.name}`); broadcast(m.map_id, combatEvent(t.id, false, true)); return false; }
  const dmg = await raceDmg(db, t, applyArmor(gear.dmg, t.armor), 'phys'), r = await applyDamage(db, t, dmg, null as any);
  await log(db, t.id, `Attaqué par ${m.name} : -${dmg} PV${r.killed ? ' (vaincu)' : ''}`);
  if (!r.killed) { const out = await triggerItemSpells(db, t.row, self, 'on_struck'); if (out.length) await log(db, t.id, out.join(' ; ').slice(0, 300)); }   // armure / bouclier portés
  broadcast(m.map_id, combatEvent(t.id, r.killed)); return false;
}

/** Un pas de tous les monstres concernés. Renvoie le nombre de monstres qui ont agi. */
export async function monsterAiTick(only?: number[]): Promise<number> {   // `only` (tests) : ces monstres seulement, même sans IA attribuée
  const cfg = await aiConfig();
  const { rows } = await pool.query(`SELECT * FROM (${ACTORS}) a WHERE (${NEAR} OR (a.coord_x, a.coord_y) <> (a.hx, a.hy)) AND ($5::int[] IS NULL AND a.ai_enabled OR a.id = ANY($5))`,
    [cfg.aggro, cfg.combat, cfg.flee, cfg.fleeHp, only ?? null]);
  const moved = new Set<number>(); let n = 0;
  for (const m of rows) {
    try {
      await tx(async db => {
        if (m.ai_home_x == null) await db.query('UPDATE monsters SET ai_home_x=$2, ai_home_y=$3 WHERE id=$1', [m.id, m.hx, m.hy]);
        const mode = await aiModeOf(db, m), { obs, targets, self, gear, spells } = await perceive(db, m, mode === 'berserker');
        const a = mode === 'rules' ? decide(obs) : rlDecide(obs, mode === 'berserker');   // règles, IA apprise (migration 85) ou berserker (87)
        if (a.kind !== 'idle') n++;
        if (await act(db, m, a, targets, self, gear, spells)) moved.add(m.map_id);
      });
    } catch (e: any) { console.error(`IA du monstre ${m.id} :`, e.message); }
  }
  for (const id of moved) broadcast(id, { type: 'moved' });
  return n;
}
/** Boucle de fond : un pas toutes les `intervalS` secondes (relu à chaque tour : modifiable en admin sans redémarrer). */
export function startMonsterAi() {
  const loop = async () => {
    await monsterAiTick().catch(e => console.error('IA des monstres :', e.message));
    setTimeout(loop, (await aiConfig().catch(() => AI_DEFAULTS)).intervalS * 1000);
  };
  setTimeout(loop, 5000);
}
