-- Naru Closet — guías de tallas, ajuste por producto y filtro de precio en el catálogo público.
-- No borra datos: agrega un tipo, columnas nulas y recrea catalog_products con dos parámetros más.

-- ───────────────────────── Ajuste ─────────────────────────
create type public.product_fit as enum ('loose', 'regular', 'fitted');
alter table public.products add column fit public.product_fit;

-- ───────────────────────── Guías de tallas ─────────────────────────
-- Tabla de medidas como documento: { unit, sizes[], rows[{label, values[]}], note }.
-- La validación fina va en la aplicación (Zod); aquí solo forma básica y tamaño.
-- La del producto (si existe) reemplaza a la de su categoría.
alter table public.categories add column size_guide jsonb
  check (size_guide is null or (jsonb_typeof(size_guide) = 'object' and pg_column_size(size_guide) < 16384));
alter table public.products add column size_guide jsonb
  check (size_guide is null or (jsonb_typeof(size_guide) = 'object' and pg_column_size(size_guide) < 16384));

-- ───────────────────────── Catálogo público con filtro de precio ─────────────────────────
-- Cambia la firma: hay que recrearla.
drop function if exists public.catalog_products(text, text, public.product_audience, uuid[], uuid[],
  boolean, boolean, boolean, text, int, int);

create function public.catalog_products(
  p_search text default null,
  p_category text default null,
  p_audience public.product_audience default null,
  p_size_ids uuid[] default null,
  p_color_ids uuid[] default null,
  p_only_available boolean default false,
  p_only_new boolean default false,
  p_only_featured boolean default false,
  p_sort text default 'new',             -- new | price_asc | price_desc
  p_limit int default 24,
  p_offset int default 0,
  p_price_min numeric default null,       -- rango de precio vigente (incluye precio por color y promoción)
  p_price_max numeric default null
)
returns table (
  id uuid,
  slug text,
  name text,
  category_name text,
  category_slug text,
  category_icon text,
  audience public.product_audience,
  price numeric,
  sale_price numeric,
  price_min numeric,
  price_max numeric,
  is_new boolean,
  is_featured boolean,
  created_at timestamptz,
  total_available int,
  primary_image text,
  primary_thumb text,
  primary_image_alt text,
  colors jsonb,
  total_count bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with settings as (
    select show_sold_out_products from public.store_settings where id
  ),
  base as (
    select
      p.id, p.slug, p.name, c.name as category_name, c.slug as category_slug, c.icon as category_icon, p.audience,
      p.price, p.sale_price, p.is_new, p.is_featured, p.created_at,
      coalesce((
        select sum(v.stock_available)::int from public.product_variants v
        where v.product_id = p.id and v.is_active
      ), 0) as total_available,
      coalesce((select min(pc.price) from public.product_colors pc where pc.product_id = p.id), coalesce(p.sale_price, p.price)) as color_min,
      coalesce((select max(pc.price) from public.product_colors pc where pc.product_id = p.id), coalesce(p.sale_price, p.price)) as color_max,
      exists (select 1 from public.product_colors pc where pc.product_id = p.id and pc.price is null) as has_default_color
    from public.products p
    join public.categories c on c.id = p.category_id
    where p.is_active and p.archived_at is null
      and (p_search is null or length(trim(p_search)) = 0
           or extensions.unaccent('extensions.unaccent'::regdictionary, p.name) ilike '%' || extensions.unaccent('extensions.unaccent'::regdictionary, trim(p_search)) || '%')
      and (p_category is null or c.slug = p_category)
      and (p_audience is null or p.audience = p_audience or p.audience = 'unisex')
      and (not p_only_new or p.is_new)
      and (not p_only_featured or p.is_featured)
      and (
        (p_size_ids is null or cardinality(p_size_ids) = 0)
        and (p_color_ids is null or cardinality(p_color_ids) = 0)
        and not p_only_available
        or exists (
          select 1 from public.product_variants v
          where v.product_id = p.id and v.is_active
            and (p_size_ids is null or cardinality(p_size_ids) = 0 or v.size_id = any (p_size_ids))
            and (p_color_ids is null or cardinality(p_color_ids) = 0 or v.color_id = any (p_color_ids))
            and (not p_only_available or v.stock_available > 0)
        )
      )
  ),
  priced as (
    select b.*,
      -- Si algún color no tiene precio propio, cuenta también el precio del producto.
      least(b.color_min, case when b.has_default_color or not exists (select 1 from public.product_colors pc where pc.product_id = b.id) then coalesce(b.sale_price, b.price) end) as price_min,
      greatest(b.color_max, case when b.has_default_color or not exists (select 1 from public.product_colors pc where pc.product_id = b.id) then coalesce(b.sale_price, b.price) end) as price_max
    from base b
  ),
  visible as (
    select b.* from priced b, settings s
    where (s.show_sold_out_products or b.total_available > 0)
      -- El rango de precios del producto se cruza con el rango pedido.
      and (p_price_min is null or b.price_max >= p_price_min)
      and (p_price_max is null or b.price_min <= p_price_max)
  )
  select
    v.id, v.slug, v.name, v.category_name, v.category_slug, v.category_icon, v.audience,
    v.price, v.sale_price, v.price_min, v.price_max, v.is_new, v.is_featured, v.created_at, v.total_available,
    img.storage_path, img.thumb_path, img.alt_text,
    coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', co.id, 'name', co.name, 'hex', co.hex,
          'price', coalesce(pc.price, v.sale_price, v.price),
          'thumb', ci.thumb_path, 'image', ci.storage_path
        ) order by pc.sort_order, co.sort_order, co.name)
      from public.product_colors pc
      join public.colors co on co.id = pc.color_id
      left join lateral (
        select i.storage_path, i.thumb_path from public.product_images i
        where i.product_id = v.id and i.color_id = pc.color_id
        order by i.is_primary desc, i.sort_order, i.created_at
        limit 1
      ) ci on true
      where pc.product_id = v.id
    ), '[]'::jsonb) as colors,
    count(*) over () as total_count
  from visible v
  left join lateral (
    select i.storage_path, i.thumb_path, i.alt_text from public.product_images i
    where i.product_id = v.id
    order by i.is_primary desc, i.sort_order, i.created_at
    limit 1
  ) img on true
  order by
    case when p_sort = 'price_asc' then v.price_min end asc nulls last,
    case when p_sort = 'price_desc' then v.price_max end desc nulls last,
    -- En "recientes", las novedades van primero.
    case when p_sort = 'new' then v.is_new end desc,
    v.created_at desc,
    v.id
  limit least(greatest(coalesce(p_limit, 24), 1), 60)
  offset greatest(coalesce(p_offset, 0), 0)
$$;

revoke execute on function public.catalog_products(text, text, public.product_audience, uuid[], uuid[],
  boolean, boolean, boolean, text, int, int, numeric, numeric) from public;
grant execute on function public.catalog_products(text, text, public.product_audience, uuid[], uuid[],
  boolean, boolean, boolean, text, int, int, numeric, numeric) to anon, authenticated, service_role;
