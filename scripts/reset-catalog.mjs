#!/usr/bin/env node
/**
 * Reseteo autorizado (DEMO-01, 2026-11-30): borra TODOS los productos con su inventario, fotos e historial,
 * y conserva categorías, colores, tallas, configuración y usuarios.
 *
 *   node --env-file=.env.local scripts/reset-catalog.mjs           → simulación (BEGIN … ROLLBACK), no cambia nada
 *   node --env-file=.env.local scripts/reset-catalog.mjs --apply   → borra de verdad (irreversible)
 *
 * El historial de movimientos es inmutable (trigger inventory_movements_immutable): el trigger se desactiva
 * solo dentro de la transacción y se reactiva antes del COMMIT. Las fotos del bucket se borran con la API de
 * Storage después de confirmar la transacción. Nunca imprime credenciales.
 */
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';

const apply = process.argv.includes('--apply');
const { SUPABASE_DB_URL, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_DB_URL || !NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error('Faltan SUPABASE_DB_URL, NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local');
  process.exit(1);
}

const BUCKET = 'product-images';
// Orden seguro para las llaves foráneas: de las tablas que dependen a las tablas base.
const TABLES = [
  // El historial apunta a ventas, apartados, entradas y variantes: va primero.
  'inventory_movements',
  'sale_return_items',
  'sale_returns',
  'sale_items',
  'sales',
  'reservation_items',
  'reservations',
  'stock_entry_item_costs',
  'stock_entry_items',
  'stock_entries',
  'product_images',
  'product_variants',
  'product_colors',
  'products',
];
const KEEP = ['categories', 'colors', 'sizes', 'store_settings', 'profiles'];

const count = async (c, t) => Number((await c.query(`select count(*) from public."${t}"`)).rows[0].count);

const db = new pg.Client({ connectionString: SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();
try {
  await db.query('begin');
  const keepBefore = {};
  for (const t of KEEP) keepBefore[t] = await count(db, t);

  // Ninguna otra tabla debe apuntar a las que se vacían (si aparece una nueva, se detiene).
  const { rows: refs } = await db.query(
    `select distinct tc.table_name as from_table, ccu.table_name as to_table
       from information_schema.table_constraints tc
       join information_schema.constraint_column_usage ccu on ccu.constraint_name = tc.constraint_name and ccu.table_schema = tc.table_schema
      where tc.constraint_type = 'FOREIGN KEY' and tc.table_schema = 'public' and ccu.table_name = any($1)`,
    [TABLES],
  );
  const unknown = refs.filter((r) => !TABLES.includes(r.from_table));
  if (unknown.length) throw new Error(`Tablas no contempladas que dependen de las que se vacían: ${JSON.stringify(unknown)}`);

  await db.query('alter table public.inventory_movements disable trigger inventory_movements_immutable');
  const deleted = {};
  for (const t of TABLES) deleted[t] = (await db.query(`delete from public."${t}"`)).rowCount;
  await db.query('alter table public.inventory_movements enable trigger inventory_movements_immutable');

  for (const t of TABLES) if ((await count(db, t)) !== 0) throw new Error(`${t} no quedó vacía`);
  for (const t of KEEP) if ((await count(db, t)) !== keepBefore[t]) throw new Error(`${t} cambió y no debía`);
  const { rows: trig } = await db.query(
    `select tgenabled from pg_trigger where tgname = 'inventory_movements_immutable'`,
  );
  if (trig[0]?.tgenabled !== 'O') throw new Error('El trigger de historial inmutable no quedó activo');

  console.log('Filas borradas:', JSON.stringify(deleted));
  console.log('Se conservan:', JSON.stringify(keepBefore));

  if (!apply) {
    await db.query('rollback');
    console.log('\nSIMULACIÓN: se hizo ROLLBACK, la base no cambió. Use --apply para borrar de verdad.');
  } else {
    await db.query('commit');
    console.log('\nBase: COMMIT hecho.');
  }
} catch (e) {
  await db.query('rollback').catch(() => {});
  console.error('Error, se hizo ROLLBACK y la base no cambió:', e.message);
  process.exit(1);
} finally {
  await db.end();
}

// Fotos del bucket (todas pertenecían a productos).
const storage = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } }).storage.from(BUCKET);

async function listAll(prefix = '') {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await storage.list(prefix, { limit: 1000, offset });
    if (error) throw new Error(`Storage: ${error.message}`);
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      // Las carpetas no tienen id.
      if (item.id === null) out.push(...(await listAll(path)));
      else out.push(path);
    }
    if (data.length < 1000) break;
  }
  return out;
}

const files = await listAll();
console.log(`Archivos en ${BUCKET}: ${files.length}`);
if (!apply) process.exit(0);

for (let i = 0; i < files.length; i += 100) {
  const { error } = await storage.remove(files.slice(i, i + 100));
  if (error) {
    console.error('Storage: error al borrar:', error.message);
    process.exit(1);
  }
}
const left = await listAll();
console.log(`Archivos borrados: ${files.length}. Quedan: ${left.length}.`);
