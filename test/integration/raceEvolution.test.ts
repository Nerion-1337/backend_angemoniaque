import './_admin';
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
// Migration 54 : race proposée ou non à la création ; évolution vers une race sous conditions (combinaisons) ; suppression d'un personnage.
describe.skipIf(!process.env.DATABASE_URL)('Races : création, évolution ; suppression de personnage', () => {
  let app: any, pool: any; const s = Date.now() % 1e7; const T: any = {};
  const call = async (path: string, body?: any, tk?: string, method?: string) => {
    const r = await app.request(path, { method: method ?? (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, j: await r.json().catch(() => null) };
  };
  const login = async (email: string) => { let r = await call('/auth/register', { email, password: 'Lune-Brisee-2026!' }); if (r.status !== 200) r = await call('/auth/login', { email, password: 'Lune-Brisee-2026!' }); return r.j.token; };
  beforeAll(async () => {
    app = (await import('../../src/app')).app; pool = (await import('../../src/lib/db')).pool;
    T.adm = await login(process.env.ADMIN_EMAIL ?? 'admin@ange.local'); T.tk = await login(`ev${s}@x.fr`);
    T.key = `evo${s}`;
    expect((await call('/admin/content/races', { key: T.key, name: `Évolué${s}`, selectable: false }, T.adm)).status).toBe(200);
    T.race = (await pool.query('SELECT id FROM races WHERE key=$1', [T.key])).rows[0].id;
    expect((await call('/admin/content/ranks', { race: T.key, name: `Éveil${s}`, current_rank: 1, hp_max: 300, recovery: 9, see: 6, strength: 7, agility: 7, energy_max: 80, divine_energy_max: 0 }, T.adm)).status).toBe(200);
    T.c = (await call('/characters', { pseudo: `ev${s}`, race: 'human' }, T.tk)).j.id;
  });
  afterAll(async () => {
    const { deleteCharacter } = await import('../../src/game/raceEvolution'), { tx } = await import('../../src/lib/db');
    for (const { id } of (await pool.query('SELECT id FROM characters WHERE race=$1', [T.key])).rows) await tx((db: any) => deleteCharacter(db, id));
    await pool.query('UPDATE characters SET race=$2 WHERE race=$1', [T.key, 'human']);
    await pool.query('DELETE FROM specializations WHERE race=$1', [T.key]); await pool.query('DELETE FROM races WHERE key=$1', [T.key]);
  });

  test('race non sélectionnable : refusée à la création, absente de la liste', async () => {
    const tk = await login(`ev2${s}@x.fr`);
    expect((await call('/characters', { pseudo: `evb${s}`, race: T.key }, tk)).status).toBe(403);
    expect((await call('/characters/races', undefined, tk)).j.races.some((r: any) => r.key === T.key)).toBe(false);   // pas même affichée
  });

  test('évolution : sans combinaison impossible ; combinaisons (race + XP, ou ressource consommée) ; nouveau rang, nouvelle zone', async () => {
    expect((await call(`/characters/${T.c}/evolutions`, undefined, T.tk)).j.some((r: any) => r.key === T.key)).toBe(false);
    expect((await call(`/characters/${T.c}/evolve`, { race: T.key }, T.tk)).status).toBe(403);
    const access = { groups: [{ races: ['demon'], minXp: 10 }, { races: ['human'], minXp: 500, resources: { ame_cristallisee: 5 }, consume: true }] };
    const up = await call(`/admin/content/races/${T.race}`, { name: `Évolué${s}`, access }, T.adm, 'PUT'); expect(up.status, JSON.stringify(up.j)).toBe(200);
    expect((await call(`/admin/content/races/${T.race}`, { name: `Évolué${s}`, access: { groups: [{ races: ['nope'] }] } }, T.adm, 'PUT')).status).toBe(404);
    let ev = (await call(`/characters/${T.c}/evolutions`, undefined, T.tk)).j.find((r: any) => r.key === T.key);
    // l'option réservée aux Démons n'est pas proposée à un Humain : seule reste la sienne
    expect(ev.ok).toBe(false); expect(ev.options).toHaveLength(1); expect(ev.options[0].missing.join()).toMatch(/500 XP au total/);
    expect((await call(`/characters/${T.c}/evolve`, { race: T.key }, T.tk)).status).toBe(403);
    await pool.query(`UPDATE characters SET xp=600, resources='{"ame_cristallisee": 7}' WHERE id=$1`, [T.c]);
    ev = (await call(`/characters/${T.c}/evolutions`, undefined, T.tk)).j.find((r: any) => r.key === T.key); expect(ev.ok).toBe(true);
    await pool.query("UPDATE characters SET portrait='data:image/png;base64,AA==', look='human_noble' WHERE id=$1", [T.c]);   // avatar et apparence choisis avant
    const r = await call(`/characters/${T.c}/evolve`, { race: T.key }, T.tk); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await pool.query('SELECT portrait, look, avatar_id FROM characters WHERE id=$1', [T.c])).rows[0]).toEqual({ portrait: null, look: null, avatar_id: null });   // ceux de la nouvelle race
    const { rows: [c] } = await pool.query('SELECT c.race, c.hp_max, c.resources, s.name FROM characters c JOIN specializations s ON s.id=c.specialization_id WHERE c.id=$1', [T.c]);
    expect(c).toMatchObject({ race: T.key, hp_max: 300, name: `Éveil${s}` }); expect(c.resources.ame_cristallisee).toBe(2);   // 5 consommés
  });

  test('transformation : race dont aucune option ne vise la race actuelle → pas proposée ; couleurs publiques', async () => {
    const access = { groups: [{ races: ['demon', 'angel'], minXp: 1 }] };
    expect((await call(`/admin/content/races/${T.race}`, { name: `Évolué${s}`, access }, T.adm, 'PUT')).status).toBe(200);
    const tk = await login(`ev3${s}@x.fr`), c = (await call('/characters', { pseudo: `evc${s}`, race: 'human' }, tk)).j.id;
    expect((await call(`/characters/${c}/evolutions`, undefined, tk)).j.some((r: any) => r.key === T.key)).toBe(false);
    expect((await call(`/admin/content/races/${T.race}`, { name: `Évolué${s}`, color: 'rouge' }, T.adm, 'PUT')).status).toBe(400);
    expect((await call(`/admin/content/races/${T.race}`, { name: `Évolué${s}`, color: '#12ab34' }, T.adm, 'PUT')).status).toBe(200);
    const pub = (await call('/ranking/races')).j; expect(pub.find((r: any) => r.key === T.key)?.color).toBe('#12ab34');
    expect(pub.find((r: any) => r.key === 'human')?.color).toMatch(/^#[0-9a-f]{6}$/i);
  });

  test('suppression : son personnage seulement ; tout ce qui lui appartient disparaît', async () => {
    const tk = await login(`ev3${s}@x.fr`), stranger = T.tk, id = (await call('/characters', { pseudo: `evd${s}`, race: 'human' }, tk)).j.id;
    await pool.query('INSERT INTO character_items(character_id,item_id,qty) SELECT $1,id,1 FROM items LIMIT 1', [id]);
    expect((await call(`/characters/${id}`, undefined, stranger, 'DELETE')).status).not.toBe(200);
    const r = await call(`/characters/${id}`, undefined, tk, 'DELETE'); expect(r.status, JSON.stringify(r.j)).toBe(200);
    expect((await pool.query('SELECT 1 FROM characters WHERE id=$1', [id])).rowCount).toBe(0);
    expect((await pool.query('SELECT 1 FROM positions WHERE character_id=$1', [id])).rowCount).toBe(0);
  });
});
