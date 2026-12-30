// Récolte libre et illimitée le temps d'un fichier de test (la migration 9H exige un outil et limite le stock par case) ; rétablie après.
import { beforeAll, afterAll } from 'vitest';
let kept: any[] = [];
beforeAll(async () => {
  if (!process.env.DATABASE_URL) return;
  const { pool } = await import('../../src/lib/db.js'); kept = (await pool.query('SELECT * FROM resource_rules')).rows;
  await pool.query(`UPDATE resource_rules SET harvest='{"groups":[]}', cell_stock=NULL, cell_regen_per_h=0`);
});
afterAll(async () => {
  if (!kept.length) return;
  const { pool } = await import('../../src/lib/db.js');
  for (const r of kept) await pool.query('UPDATE resource_rules SET harvest=$2, cell_stock=$3, cell_regen_per_h=$4, stack_max=$5 WHERE resource=$1', [r.resource, JSON.stringify(r.harvest), r.cell_stock, r.cell_regen_per_h, r.stack_max]);
});
