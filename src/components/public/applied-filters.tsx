import Link from 'next/link';
import { X } from 'lucide-react';
import { catalogHref, priceRangeLabel, removeFilterHref, type FilterKey } from '@/lib/catalog-params';
import type { CatalogQuery, CategoryOption, ColorOption, SizeOption } from '@/lib/queries/catalog';

type Chip = { key: FilterKey; label: string; hex?: string };

/** Filtros activos como pastillas que se quitan con un toque; «Quitar todo» si hay dos o más. */
export function AppliedFilters({
  basePath,
  query,
  categories,
  colors,
  sizes,
}: {
  basePath: string;
  query: CatalogQuery;
  categories: CategoryOption[];
  colors: ColorOption[];
  sizes: SizeOption[];
}) {
  const chips: Chip[] = [];
  const category = categories.find((c) => c.slug === query.category);
  if (query.category) chips.push({ key: { kind: 'category' }, label: category?.name ?? query.category });
  for (const id of query.sizeIds ?? []) {
    const s = sizes.find((x) => x.id === id);
    if (s) chips.push({ key: { kind: 'size', id }, label: `Talla ${s.name}` });
  }
  for (const id of query.colorIds ?? []) {
    const c = colors.find((x) => x.id === id);
    if (c) chips.push({ key: { kind: 'color', id }, label: c.name, hex: c.hex });
  }
  const price = priceRangeLabel(query);
  if (price) chips.push({ key: { kind: 'price' }, label: price });
  if (query.onlyAvailable) chips.push({ key: { kind: 'available' }, label: 'Disponible' });

  if (chips.length === 0) return null;
  const clearAll = catalogHref(basePath, { search: query.search, sort: query.sort }, 1);

  return (
    <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label="Filtros aplicados">
      {chips.map((chip) => (
        <li key={JSON.stringify(chip.key)}>
          <Link
            href={removeFilterHref(basePath, query, chip.key)}
            scroll={false}
            aria-label={`Quitar filtro: ${chip.label}`}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-olive-soft pr-2.5 pl-3.5 text-sm font-medium text-olive-hover transition-colors duration-150 hover:bg-olive/15"
          >
            {chip.hex && (
              <span className="size-3 rounded-full border border-ink/15" style={{ backgroundColor: chip.hex }} aria-hidden />
            )}
            {chip.label}
            <X className="size-3.5" aria-hidden />
          </Link>
        </li>
      ))}
      {chips.length >= 2 && (
        <li>
          <Link href={clearAll} scroll={false} className="inline-flex h-9 items-center px-2 text-sm text-muted underline underline-offset-4 hover:text-ink">
            Limpiar filtros
          </Link>
        </li>
      )}
    </ul>
  );
}
