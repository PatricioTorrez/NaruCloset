import type { Audience, CatalogQuery } from '@/lib/queries/catalog';
import { formatPrice } from '@/lib/format';

export type RawSearchParams = Record<string, string | string[] | undefined>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SORTS = ['new', 'price_asc', 'price_desc'] as const;

function list(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return (Array.isArray(value) ? value : value.split(',')).filter((v) => UUID.test(v)).slice(0, 20);
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Pesos enteros entre 0 y 100 000; cualquier otra cosa se ignora. */
function peso(value: string | string[] | undefined): number | undefined {
  const raw = first(value)?.trim();
  if (!raw || !/^\d{1,6}$/.test(raw)) return undefined;
  const n = Number(raw);
  return n <= 100_000 ? n : undefined;
}

/** Convierte los parámetros de la URL (?q=&categoria=&talla=&color=&min=&max=&disponible=&orden=&pagina=) en una consulta segura. */
export function parseCatalogParams(sp: RawSearchParams, preset: Partial<CatalogQuery> = {}): CatalogQuery {
  const sort = first(sp.orden);
  const page = Number.parseInt(first(sp.pagina) ?? '1', 10);
  const category = first(sp.categoria);
  let priceMin = peso(sp.min);
  let priceMax = peso(sp.max);
  if (priceMin !== undefined && priceMax !== undefined && priceMin > priceMax) [priceMin, priceMax] = [priceMax, priceMin];
  return {
    search: first(sp.q)?.trim().slice(0, 80) || undefined,
    category: category && /^[a-z0-9-]{1,80}$/.test(category) ? category : undefined,
    sizeIds: list(sp.talla),
    colorIds: list(sp.color),
    onlyAvailable: first(sp.disponible) === '1',
    priceMin,
    priceMax,
    sort: SORTS.includes(sort as (typeof SORTS)[number]) ? (sort as CatalogQuery['sort']) : 'new',
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 500) : 1,
    pageSize: 24,
    ...preset,
  };
}

export type CatalogPreset = { audience?: Audience; onlyNew?: boolean };

/** Construye la URL de una página manteniendo los filtros actuales. */
export function catalogHref(basePath: string, q: CatalogQuery, page: number): string {
  const params = new URLSearchParams();
  if (q.search) params.set('q', q.search);
  if (q.category) params.set('categoria', q.category);
  for (const id of q.sizeIds ?? []) params.append('talla', id);
  for (const id of q.colorIds ?? []) params.append('color', id);
  if (q.priceMin !== undefined) params.set('min', String(q.priceMin));
  if (q.priceMax !== undefined) params.set('max', String(q.priceMax));
  if (q.onlyAvailable) params.set('disponible', '1');
  if (q.sort && q.sort !== 'new') params.set('orden', q.sort);
  if (page > 1) params.set('pagina', String(page));
  const s = params.toString();
  return s ? `${basePath}?${s}` : basePath;
}

export type FilterKey =
  | { kind: 'category' }
  | { kind: 'size'; id: string }
  | { kind: 'color'; id: string }
  | { kind: 'price' }
  | { kind: 'available' };

/** URL sin un filtro: conserva búsqueda, orden y los demás filtros, y vuelve a la página 1. */
export function removeFilterHref(basePath: string, q: CatalogQuery, key: FilterKey): string {
  const next: CatalogQuery = { ...q };
  if (key.kind === 'category') next.category = undefined;
  if (key.kind === 'size') next.sizeIds = q.sizeIds?.filter((id) => id !== key.id);
  if (key.kind === 'color') next.colorIds = q.colorIds?.filter((id) => id !== key.id);
  if (key.kind === 'price') {
    next.priceMin = undefined;
    next.priceMax = undefined;
  }
  if (key.kind === 'available') next.onlyAvailable = false;
  return catalogHref(basePath, next, 1);
}

/** Cantidad de filtros activos (el rango de precio cuenta como uno). */
export function activeFilterCount(q: CatalogQuery): number {
  return (
    (q.category ? 1 : 0) +
    (q.sizeIds?.length ?? 0) +
    (q.colorIds?.length ?? 0) +
    (q.priceMin !== undefined || q.priceMax !== undefined ? 1 : 0) +
    (q.onlyAvailable ? 1 : 0)
  );
}

/** Texto del rango de precio: «$200 – $800», «Desde $200», «Hasta $800». */
export function priceRangeLabel(q: Pick<CatalogQuery, 'priceMin' | 'priceMax'>): string | null {
  const fmt = (n: number) => formatPrice(n).replace(/\.00$/, '');
  if (q.priceMin !== undefined && q.priceMax !== undefined) return `${fmt(q.priceMin)} – ${fmt(q.priceMax)}`;
  if (q.priceMin !== undefined) return `Desde ${fmt(q.priceMin)}`;
  if (q.priceMax !== undefined) return `Hasta ${fmt(q.priceMax)}`;
  return null;
}
