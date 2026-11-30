-- Pruebas de ajuste, guías de tallas y filtro de precio del catálogo público.
select plan(8);

-- Ajuste por producto.
select lives_ok(
  $$ update public.products set fit = 'loose' where id = '00000000-0000-4000-e000-000000000001' $$,
  'el ajuste acepta un valor válido'
);
select throws_ok(
  $$ update public.products set fit = 'xl' where id = '00000000-0000-4000-e000-000000000001' $$,
  '22P02', null, 'el ajuste rechaza valores fuera de la lista'
);

-- Guía de tallas: solo objetos.
select throws_ok(
  $$ update public.categories set size_guide = '[]'::jsonb where id = '00000000-0000-4000-b000-000000000001' $$,
  '23514', null, 'la guía de tallas debe ser un objeto'
);
select lives_ok(
  $$ update public.products set size_guide = '{"unit":"cm","sizes":["S"],"rows":[{"label":"Busto","values":[88]}],"note":null}'::jsonb
     where id = '00000000-0000-4000-e000-000000000001' $$,
  'la guía de tallas acepta un objeto'
);

-- Rango de precios del producto: color propio a 620 y otro color sin precio (usa 500) → 500–620.
update public.product_colors set price = 620
  where product_id = '00000000-0000-4000-e000-000000000001' and color_id = '00000000-0000-4000-c000-000000000001';
insert into public.product_colors (product_id, color_id) values
  ('00000000-0000-4000-e000-000000000001', '00000000-0000-4000-c000-000000000002');

-- El producto de prueba no tiene existencias: la prueba no debe depender de si la tienda oculta agotados.
update public.store_settings set show_sold_out_products = true;

select pg_temp.login(null);
select is(
  (select count(*)::int from public.catalog_products(p_search => 'Sudadera prueba', p_price_min => 600)),
  1, 'desde 600: entra porque un color cuesta 620'
);
select is(
  (select count(*)::int from public.catalog_products(p_search => 'Sudadera prueba', p_price_max => 400)),
  0, 'hasta 400: no entra (lo más barato es 500)'
);
select is(
  (select count(*)::int from public.catalog_products(p_search => 'Sudadera prueba', p_price_min => 100, p_price_max => 550)),
  1, 'entre 100 y 550: entra por el color de 500'
);
select is(
  (select count(*)::int from public.catalog_products(p_search => 'Sudadera prueba', p_price_min => 700)),
  0, 'desde 700: no entra'
);

select * from finish();
