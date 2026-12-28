import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { createPublicClient } from '@/lib/supabase/public';
import type { Database } from '@/types/database';
import { isSizedClothing, referenceGuide } from '@/lib/size-guide-templates';
import { resolveSizeGuide, type ProductFit, type SizeGuide } from '@/lib/size-guide';

/**
 * Lecturas del catálogo público. Todas usan el cliente anónimo (RLS) y caché etiquetada:
 *   'catalog'          → cualquier cambio de productos, variantes, fotos o existencias
 *   `product:${slug}`  → un producto concreto
 *   'settings'         → configuración de la tienda
 * Las Server Actions del panel llaman updateTag() con estas etiquetas (lib/revalidate.ts).
 */

export type Audience = Database['public']['Enums']['product_audience'];
export type StoreSettings = Database['public']['Tables']['store_settings']['Row'];

export type PublicSettings = Pick<
  StoreSettings,
  | 'store_name'
  | 'slogan'
  | 'description'
  | 'instagram_handle'
  | 'whatsapp_enabled'
  | 'whatsapp_number'
  | 'messenger_username'
  | 'contact_email'
  | 'contact_phone'
  | 'show_sold_out_products'
  | 'low_stock_threshold'
  | 'delivery_info'
  | 'pickup_info'
  | 'currency'
>;

export async function getSettings(): Promise<PublicSettings> {
  'use cache';
  cacheLife('settings');
  cacheTag('settings');

  const { data, error } = await createPublicClient()
    .from('store_settings')
    .select(
      'store_name, slogan, description, instagram_handle, whatsapp_enabled, whatsapp_number, messenger_username, contact_email, contact_phone, show_sold_out_products, low_stock_threshold, delivery_info, pickup_info, currency',
    )
    .single();
  if (error) throw new Error(`settings: ${error.message}`);
  return data;
}

export type CategoryOption = { id: string; name: string; slug: string; icon?: string | null };
export type ColorOption = { id: string; name: string; hex: string };
export type SizeOption = { id: string; name: string };

export async function getFilterOptions(): Promise<{
  categories: CategoryOption[];
  colors: ColorOption[];
  sizes: SizeOption[];
}> {
  'use cache';
  cacheLife('catalog');
  cacheTag('catalog');

  const supabase = createPublicClient();
  const [categories, colors, sizes] = await Promise.all([
    supabase.from('categories').select('id, name, slug, icon').eq('is_active', true).order('sort_order').order('name'),
    supabase.from('colors').select('id, name, hex').eq('is_active', true).order('sort_order').order('name'),
    supabase.from('sizes').select('id, name').eq('is_active', true).order('sort_order').order('name'),
  ]);
  if (categories.error || colors.error || sizes.error) {
    throw new Error('filter options: no se pudieron cargar');
  }
  return { categories: categories.data, colors: colors.data, sizes: sizes.data };
}

export type CatalogQuery = {
  search?: string;
  category?: string;
  audience?: Audience;
  sizeIds?: string[];
  colorIds?: string[];
  onlyAvailable?: boolean;
  /** Rango de precio vigente en pesos (incluye precio por color y promoción). */
  priceMin?: number;
  priceMax?: number;
  onlyNew?: boolean;
  onlyFeatured?: boolean;
  sort?: 'new' | 'price_asc' | 'price_desc';
  page?: number;
  pageSize?: number;
};

type CatalogRow = Database['public']['Functions']['catalog_products']['Returns'][number];

/** Color de un producto en el catálogo, con su precio vigente y su primera foto. */
export type CatalogColor = { id: string; name: string; hex: string; price: number; thumb: string | null; image: string | null };

/** Talla del producto en el catálogo; available = hay existencias en algún color. */
export type CatalogSize = { id: string; name: string; available: boolean };

export type CatalogItem = Omit<CatalogRow, 'colors' | 'sizes'> & { colors: CatalogColor[]; sizes: CatalogSize[] };

export function toCatalogItem(row: CatalogRow): CatalogItem {
  return {
    ...row,
    colors: (Array.isArray(row.colors) ? (row.colors as CatalogColor[]) : []).map((c) => ({ ...c, price: Number(c.price) })),
    sizes: Array.isArray(row.sizes) ? (row.sizes as CatalogSize[]) : [],
  };
}

export async function searchCatalog(query: CatalogQuery): Promise<{ items: CatalogItem[]; total: number }> {
  'use cache';
  cacheLife('catalog');
  cacheTag('catalog');

  const pageSize = query.pageSize ?? 24;
  const page = Math.max(1, query.page ?? 1);

  const { data, error } = await createPublicClient().rpc('catalog_products', {
    p_search: query.search || undefined,
    p_category: query.category || undefined,
    p_audience: query.audience,
    p_size_ids: query.sizeIds?.length ? query.sizeIds : undefined,
    p_color_ids: query.colorIds?.length ? query.colorIds : undefined,
    p_only_available: query.onlyAvailable ?? false,
    p_price_min: query.priceMin,
    p_price_max: query.priceMax,
    p_only_new: query.onlyNew ?? false,
    p_only_featured: query.onlyFeatured ?? false,
    p_sort: query.sort ?? 'new',
    p_limit: pageSize,
    p_offset: (page - 1) * pageSize,
  });
  if (error) throw new Error(`catalog: ${error.message}`);
  const items = (data ?? []).map(toCatalogItem);
  return { items, total: Number(data?.[0]?.total_count ?? 0) };
}

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  material: string | null;
  care: string | null;
  audience: Audience;
  price: number;
  sale_price: number | null;
  is_new: boolean;
  fit: ProductFit | null;
  /** Guía de tallas vigente: la del producto, la de su categoría o la de referencia (D-045). */
  sizeGuide: SizeGuide | null;
  /** Sin guía aplicable (p. ej. prenda unisex), enlazar a la guía general /guia-de-tallas. */
  linkSizeGuidePage: boolean;
  category: CategoryOption;
  /** Colores del producto en orden, con su precio vigente (propio, promoción o regular). */
  colors: (ColorOption & { price: number; hasOwnPrice: boolean })[];
  images: { id: string; storage_path: string; thumb_path: string; alt_text: string | null; color_id: string | null; width: number; height: number }[];
  variants: {
    id: string;
    stock_available: number;
    color: ColorOption & { sort_order: number };
    size: SizeOption & { sort_order: number };
  }[];
};

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  'use cache';
  cacheLife('catalog');
  cacheTag('catalog', `product:${slug}`);

  const { data, error } = await createPublicClient()
    .from('products')
    .select(
      `id, slug, name, description, material, care, audience, price, sale_price, is_new, fit, size_guide,
       category:categories!inner(id, name, slug, icon, size_guide),
       colors:product_colors(price, sort_order, color:colors!inner(id, name, hex, sort_order)),
       images:product_images(id, storage_path, thumb_path, alt_text, color_id, width, height, sort_order, is_primary),
       variants:product_variants(id, stock_available, is_active,
         color:colors!inner(id, name, hex, sort_order),
         size:sizes!inner(id, name, sort_order))`,
    )
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw new Error(`product: ${error.message}`);
  if (!data) return null;

  const images = [...data.images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
  );
  const variants = data.variants
    .filter((v) => v.is_active)
    .map((v) => ({ id: v.id, stock_available: v.stock_available ?? 0, color: v.color, size: v.size }))
    .sort((a, b) => a.color.sort_order - b.color.sort_order || a.size.sort_order - b.size.sort_order);

  const base = Number(data.sale_price ?? data.price);
  const sizeNames = [...new Set(variants.map((v) => v.size.name))];
  const sizeGuide =
    resolveSizeGuide(data.size_guide, data.category.size_guide) ?? referenceGuide(data.audience, data.category.slug, sizeNames);
  const colors = [...data.colors]
    .sort((a, b) => a.sort_order - b.sort_order || a.color.sort_order - b.color.sort_order)
    .map((c) => ({
      id: c.color.id,
      name: c.color.name,
      hex: c.color.hex,
      price: c.price === null ? base : Number(c.price),
      hasOwnPrice: c.price !== null,
    }));

  return {
    id: data.id,
    slug: data.slug,
    colors,
    name: data.name,
    description: data.description,
    material: data.material,
    care: data.care,
    audience: data.audience,
    price: Number(data.price),
    sale_price: data.sale_price === null ? null : Number(data.sale_price),
    is_new: data.is_new,
    fit: data.fit,
    sizeGuide,
    linkSizeGuidePage: !sizeGuide && isSizedClothing(data.category.slug) && sizeNames.some((n) => n !== 'Unitalla'),
    category: { id: data.category.id, name: data.category.name, slug: data.category.slug, icon: data.category.icon },
    images,
    variants,
  };
}

export async function getRelatedProducts(productId: string, categorySlug: string): Promise<CatalogItem[]> {
  'use cache';
  cacheLife('catalog');
  cacheTag('catalog');

  const { items } = await searchCatalog({ category: categorySlug, pageSize: 5 });
  return items.filter((p) => p.id !== productId).slice(0, 4);
}

export async function getAllProductSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  'use cache';
  cacheLife('catalog');
  cacheTag('catalog');

  const { data, error } = await createPublicClient()
    .from('products')
    .select('slug, updated_at')
    .order('updated_at', { ascending: false })
    .limit(5000);
  if (error) throw new Error(`slugs: ${error.message}`);
  return data;
}

/** Existencias por variante para validar la talla elegida en «Mi lista». */
export type ListVariant = { productId: string; colorId: string; sizeId: string; available: number };

/**
 * Productos vigentes para «Mi lista» y «Vistos recientemente», en el orden pedido. Incluye agotados
 * (el cliente debe saber qué pasó); omite los ocultos o archivados. Con `withVariants`, agrega existencias.
 */
export async function getProductsByIds(
  ids: string[],
  withVariants = false,
): Promise<{ items: CatalogItem[]; variants: ListVariant[] }> {
  'use cache';
  cacheLife('catalog');
  cacheTag('catalog');

  if (ids.length === 0) return { items: [], variants: [] };
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc('catalog_products', { p_ids: ids, p_limit: 60 });
  if (error) throw new Error(`list: ${error.message}`);
  const byId = new Map((data ?? []).map((row) => [row.id, toCatalogItem(row)]));
  const items = ids.map((id) => byId.get(id)).filter((x): x is CatalogItem => Boolean(x));

  let variants: ListVariant[] = [];
  if (withVariants && items.length > 0) {
    const res = await supabase
      .from('product_variants')
      .select('product_id, color_id, size_id, stock_available')
      .in('product_id', items.map((i) => i.id))
      .eq('is_active', true);
    if (res.error) throw new Error(`list variants: ${res.error.message}`);
    variants = res.data.map((v) => ({
      productId: v.product_id,
      colorId: v.color_id,
      sizeId: v.size_id,
      available: Math.max(0, v.stock_available ?? 0),
    }));
  }
  return { items, variants };
}
