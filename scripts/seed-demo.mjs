#!/usr/bin/env node
/**
 * Carga productos de PRUEBA para revisar la app con datos verosímiles.
 *   node --env-file=.env.local scripts/seed-demo.mjs
 * - Todo va en una sola transacción: si algo falla, no queda nada a medias.
 * - Las existencias entran con register_stock_entry (como owner), nunca por escritura directa.
 * - Marcas para identificarlos y limpiarlos después: SKU con prefijo "DEMO-" y
 *   entradas de mercancía con la nota "Datos de prueba (seed-demo)".
 * - Es idempotente: omite los productos cuyo slug ya existe.
 */
import pg from 'pg';

const NOTE = 'Datos de prueba (seed-demo)';
const DAY = 86_400_000;

// [nombre, slug, categoría, público, precio, promo, colores, tallas, extra]
// extra: new (novedad), featured (destacado), colorPrice {color: precio}, daysAgo
const PRODUCTS = [
  ['Blusa de lino manga globo', 'blusa-lino-manga-globo', 'blusas', 'women', 489, null, ['Blanco', 'Beige', 'Rosa'], ['S', 'M', 'L'],
    { new: true, daysAgo: 3, desc: 'Blusa ligera de lino con mangas globo y cuello redondo. Fresca y de caída suave, ideal para días cálidos.' }],
  ['Blusa satinada cuello V', 'blusa-satinada-cuello-v', 'blusas', 'women', 549, 449, ['Negro', 'Rosa'], ['XS', 'S', 'M', 'L'],
    { daysAgo: 41, desc: 'Blusa de satín con escote en V y acabado brillante sutil. Combínala con pantalón de vestir o mezclilla.' }],
  ['Playera básica de algodón', 'playera-basica-algodon', 'playeras', 'unisex', 249, null, ['Blanco', 'Negro', 'Gris', 'Azul marino'], ['S', 'M', 'L', 'XL'],
    { featured: true, daysAgo: 55, desc: 'Playera de algodón peinado 100 %, corte recto y cuello redondo reforzado. El básico que siempre se usa.' }],
  ['Playera oversize lavada', 'playera-oversize-lavada', 'playeras', 'unisex', 329, null, ['Gris', 'Café', 'Verde'], ['M', 'L', 'XL'],
    { new: true, daysAgo: 2, desc: 'Playera de corte holgado con lavado especial que le da un tono desgastado y un tacto muy suave.' }],
  ['Camisa oxford', 'camisa-oxford', 'camisas', 'men', 649, null, ['Blanco', 'Azul'], ['S', 'M', 'L', 'XL'],
    { daysAgo: 48, desc: 'Camisa de tela oxford con cuello abotonado. Funciona igual de bien en la oficina que el fin de semana.' }],
  ['Camisa de lino', 'camisa-lino', 'camisas', 'men', 699, null, ['Beige', 'Blanco'], ['M', 'L', 'XL'],
    { daysAgo: 30, desc: 'Camisa de lino de manga larga, transpirable y con botones de concha. Se ve mejor ligeramente arrugada.' }],
  ['Suéter de punto trenzado', 'sueter-punto-trenzado', 'sueteres', 'women', 799, null, ['Beige', 'Café', 'Verde'], ['S', 'M', 'L'],
    { new: true, featured: true, daysAgo: 1, desc: 'Suéter tejido con trenzas al frente, cuello redondo y puños acanalados. Cálido sin ser pesado.' }],
  ['Cárdigan oversize', 'cardigan-oversize', 'sueteres', 'women', 849, 699, ['Gris', 'Rosa'], ['Unitalla'],
    { daysAgo: 36, desc: 'Cárdigan amplio de punto suave con botones al frente y bolsillos. Para ponerlo encima de todo.' }],
  ['Sudadera con capucha', 'sudadera-capucha', 'sudaderas', 'unisex', 699, null, ['Negro', 'Gris', 'Verde'], ['S', 'M', 'L', 'XL'],
    { daysAgo: 52, desc: 'Sudadera de felpa perchada por dentro, con capucha ajustable y bolsa canguro.' }],
  ['Sudadera cuello redondo', 'sudadera-cuello-redondo', 'sudaderas', 'men', 599, null, ['Azul marino', 'Gris'], ['M', 'L', 'XL'],
    { daysAgo: 27, desc: 'Sudadera clásica de cuello redondo con resorte en puños y cintura.' }],
  ['Trench clásico', 'trench-clasico', 'abrigos', 'women', 1690, null, ['Beige', 'Negro'], ['S', 'M', 'L'],
    { featured: true, colorPrice: { Negro: 1790 }, daysAgo: 44, desc: 'Gabardina cruzada con cinturón, charreteras y forro ligero. Una prenda que dura años.' }],
  ['Chamarra de mezclilla', 'chamarra-mezclilla', 'abrigos', 'unisex', 1190, null, ['Azul', 'Negro'], ['S', 'M', 'L', 'XL'],
    { new: true, colorPrice: { Negro: 1290 }, daysAgo: 4, desc: 'Chamarra de mezclilla rígida con botones metálicos y bolsillos al pecho. Se suaviza con cada uso.' }],
  ['Vestido midi de lino', 'vestido-midi-lino', 'vestidos', 'women', 990, null, ['Beige', 'Negro', 'Verde'], ['XS', 'S', 'M', 'L'],
    { featured: true, daysAgo: 33, desc: 'Vestido midi de lino con tirantes anchos y espalda cruzada. Fresco y elegante.' }],
  ['Vestido camisero', 'vestido-camisero', 'vestidos', 'women', 890, 749, ['Azul', 'Blanco'], ['S', 'M', 'L'],
    { daysAgo: 58, desc: 'Vestido estilo camisa con botones al frente y cinturón del mismo tejido.' }],
  ['Falda plisada midi', 'falda-plisada-midi', 'faldas', 'women', 590, null, ['Negro', 'Café', 'Rosa'], ['S', 'M', 'L'],
    { new: true, daysAgo: 5, desc: 'Falda midi con pliegues finos y pretina elástica. Tiene movimiento al caminar.' }],
  ['Pantalón wide leg', 'pantalon-wide-leg', 'pantalones', 'women', 790, null, ['Negro', 'Beige', 'Café'], ['XS', 'S', 'M', 'L'],
    { daysAgo: 39, desc: 'Pantalón de pierna amplia y tiro alto, con pinzas al frente. Alarga la figura.' }],
  ['Pantalón chino', 'pantalon-chino', 'pantalones', 'men', 749, null, ['Beige', 'Azul marino', 'Verde'], ['S', 'M', 'L', 'XL'],
    { daysAgo: 46, desc: 'Pantalón chino de gabardina con un toque de elasticidad y corte recto.' }],
  ['Shorts de lino', 'shorts-lino', 'shorts', 'unisex', 449, 379, ['Beige', 'Blanco'], ['S', 'M', 'L'],
    { daysAgo: 21, desc: 'Shorts de lino con cintura elástica y cordón. Para el calor.' }],
  ['Bolsa tote de lona', 'bolsa-tote-lona', 'accesorios', 'unisex', 390, null, ['Beige', 'Negro'], ['Unitalla'],
    { daysAgo: 25, desc: 'Bolsa tote de lona gruesa con asas largas y bolsillo interior. Cabe de todo.' }],
  ['Bufanda tejida', 'bufanda-tejida', 'accesorios', 'unisex', 290, null, ['Gris', 'Rojo', 'Café'], ['Unitalla'],
    { daysAgo: 15, desc: 'Bufanda de punto grueso, larga y suave. Abriga sin picar.' }],
];

// PRNG determinista: los mismos datos en cada corrida.
let seed = 20261129;
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32);
const abbr = (s) => s.normalize('NFD').replace(/[^\p{L}\p{N} ]/gu, '').split(' ').map((w) => w.slice(0, 3)).join('').toUpperCase().slice(0, 9);

const client = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await client.connect();
const one = async (q, p) => (await client.query(q, p)).rows[0];
const map = async (q) => Object.fromEntries((await client.query(q)).rows.map((r) => [r.k, r.id]));

try {
  await client.query('begin');
  const owner = await one(`select id from public.profiles where role = 'owner' and is_active order by created_at limit 1`);
  if (!owner) throw new Error('No hay un owner activo.');
  // Actúa como el owner: auth.uid() lo devuelve en created_by y en register_stock_entry.
  await client.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: owner.id, role: 'authenticated' })]);

  const cats = await map('select slug as k, id from public.categories');
  const colors = await map('select name as k, id from public.colors');
  const sizes = await map('select name as k, id from public.sizes');

  const oldEntry = []; // mercancía inicial (hace ~2 meses)
  const newEntry = []; // mercancía de novedades (esta semana)
  let created = 0;

  for (const [name, slug, cat, audience, price, sale, colorNames, sizeNames, x] of PRODUCTS) {
    if (await one('select 1 from public.products where slug = $1', [slug])) {
      console.log(`· ya existe: ${name}`);
      continue;
    }
    const createdAt = new Date(Date.now() - x.daysAgo * DAY - Math.floor(rand() * 8) * 3_600_000);
    const p = await one(
      `insert into public.products (name, slug, description, category_id, audience, price, sale_price, is_active, is_new, is_featured, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10) returning id`,
      [name, slug, x.desc, cats[cat], audience, price, sale, !!x.new, !!x.featured, createdAt],
    );
    for (const [i, c] of colorNames.entries()) {
      await client.query(
        `insert into public.product_colors (product_id, color_id, price, sort_order) values ($1,$2,$3,$4)`,
        [p.id, colors[c], x.colorPrice?.[c] ?? null, i],
      );
    }
    const cost = Math.round(price * (0.38 + rand() * 0.1));
    for (const c of colorNames) {
      for (const s of sizeNames) {
        const v = await one(
          `insert into public.product_variants (product_id, color_id, size_id, sku) values ($1,$2,$3,$4) returning id`,
          [p.id, colors[c], sizes[s], `DEMO-${abbr(name)}-${abbr(c).slice(0, 3)}-${s.slice(0, 3).toUpperCase()}`],
        );
        // Tallas medias con más piezas; algunas agotadas para ver ese estado.
        const mid = ['S', 'M', 'L'].includes(s) || s === 'Unitalla';
        const r = rand();
        const qty = r < 0.12 ? 0 : r < 0.25 ? 1 : Math.floor(rand() * (mid ? 6 : 3)) + 2;
        if (qty > 0) (x.new ? newEntry : oldEntry).push({ variant_id: v.id, quantity: qty, unit_cost: cost });
      }
    }
    created++;
    console.log(`+ ${name}${x.new ? ' (novedad)' : ''}`);
  }

  if (oldEntry.length) {
    await client.query(`select public.register_stock_entry($1::jsonb, $2, $3, $4)`,
      [JSON.stringify(oldEntry), new Date(Date.now() - 60 * DAY), 'Proveedor de prueba', NOTE]);
  }
  if (newEntry.length) {
    await client.query(`select public.register_stock_entry($1::jsonb, $2, $3, $4)`,
      [JSON.stringify(newEntry), new Date(Date.now() - 6 * DAY), 'Proveedor de prueba', `${NOTE} — novedades`]);
  }

  await client.query('commit');
  const units = [...oldEntry, ...newEntry].reduce((n, e) => n + e.quantity, 0);
  console.log(`\nListo: ${created} productos, ${oldEntry.length + newEntry.length} variantes con existencias (${units} piezas).`);
} catch (err) {
  await client.query('rollback');
  console.error('Error, no se guardó nada:', err.message, err.detail ?? '');
  process.exitCode = 1;
} finally {
  await client.end();
}
