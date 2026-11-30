-- Pruebas de material/cuidado, tallas en el catálogo, búsqueda por ids y joyería.
select plan(10);

select lives_ok(
  $$ update public.products set material = 'Algodón 100 %', care = 'Lavar en frío'
     where id = '00000000-0000-4000-e000-000000000001' $$,
  'material y cuidado aceptan texto'
);
select throws_ok(
  $$ update public.products set material = repeat('x', 201) where id = '00000000-0000-4000-e000-000000000001' $$,
  '23514', null, 'material se limita a 200 caracteres'
);

-- Existencias en S-test; M-test queda en cero.
select set_config('naru.inventory_op', 'on', true);
update public.product_variants set stock_on_hand = 3 where id = '00000000-0000-4000-f000-000000000001';
select set_config('naru.inventory_op', 'off', true);

select pg_temp.login(null);
select is(
  (select jsonb_array_length(sizes) from public.catalog_products(p_ids => array['00000000-0000-4000-e000-000000000001'::uuid])),
  2, 'el catálogo devuelve las tallas del producto'
);
select is(
  (select sizes -> 0 ->> 'available' from public.catalog_products(p_ids => array['00000000-0000-4000-e000-000000000001'::uuid])),
  'true', 'la talla con existencias aparece disponible'
);
select is(
  (select sizes -> 1 ->> 'available' from public.catalog_products(p_ids => array['00000000-0000-4000-e000-000000000001'::uuid])),
  'false', 'la talla sin existencias aparece no disponible'
);
select is(
  (select count(*)::int from public.catalog_products(p_ids => array['00000000-0000-4000-e000-000000000001'::uuid, '00000000-0000-4000-e000-000000000002'::uuid])),
  1, 'con ids solo devuelve los visibles de esa lista (el oculto no)'
);

-- Agotado y tienda que oculta agotados: con ids sí aparece; en el catálogo normal no.
reset role;
select set_config('naru.inventory_op', 'on', true);
update public.product_variants set stock_on_hand = 0 where id = '00000000-0000-4000-f000-000000000001';
select set_config('naru.inventory_op', 'off', true);
update public.store_settings set show_sold_out_products = false;
select pg_temp.login(null);
select is(
  (select count(*)::int from public.catalog_products(p_search => 'Sudadera prueba')),
  0, 'el catálogo oculta el agotado'
);
select is(
  (select count(*)::int from public.catalog_products(p_ids => array['00000000-0000-4000-e000-000000000001'::uuid])),
  1, 'Mi lista sí recibe el agotado'
);

reset role;
select is(
  (select size_guide ->> 'unit' from public.categories where slug = 'joyeria'),
  'mm', 'existe Joyería con su guía de anillos en milímetros'
);
select is(
  (select count(*)::int from public.sizes where name in ('5', '6', '7', '8', '9', '10')),
  6, 'existen las tallas de anillo 5 a 10'
);

select * from finish();
