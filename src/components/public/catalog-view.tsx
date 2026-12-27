import Link from 'next/link';
import { Suspense } from 'react';
import { CatalogFilters } from './catalog-filters';
import { AppliedFilters } from './applied-filters';
import { PageHeading } from './page-heading';
import { ProductGrid } from './product-card';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/button';
import { getFilterOptions, searchCatalog } from '@/lib/queries/catalog';
import { activeFilterCount, catalogHref, parseCatalogParams, type CatalogPreset, type RawSearchParams } from '@/lib/catalog-params';

type Props = {
  title: string;
  intro?: string;
  basePath: string;
  preset?: CatalogPreset;
  searchParams: Promise<RawSearchParams>;
};

/** Vista de catálogo compartida por /catalogo, /mujer, /hombre y /novedades. */
export function CatalogView({ title, intro, basePath, preset, searchParams }: Props) {
  return (
    <div className="container-page pt-4 md:pt-8">
      <PageHeading title={title} intro={intro} />
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults basePath={basePath} preset={preset} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CatalogResults({
  basePath,
  preset,
  searchParams,
}: Pick<Props, 'basePath' | 'preset' | 'searchParams'>) {
  const query = parseCatalogParams(await searchParams, preset);
  const [{ items, total }, options] = await Promise.all([searchCatalog(query), getFilterOptions()]);
  const page = query.page ?? 1;
  const pages = Math.max(1, Math.ceil(total / (query.pageSize ?? 24)));
  const filtered = Boolean(query.search) || activeFilterCount(query) > 0;

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[220px_1fr]">
      <CatalogFilters basePath={basePath} query={query} total={total} {...options} />
      <section aria-label="Resultados" className="min-w-0">
        <AppliedFilters basePath={basePath} query={query} {...options} />
        {items.length === 0 ? (
          filtered ? (
            <EmptyState
              title="Sin resultados"
              description="Ningún producto coincide con estos filtros. Prueba con otra talla, color, precio o categoría."
              action={
                <ButtonLink href={basePath} variant="secondary">
                  Quitar filtros
                </ButtonLink>
              }
            />
          ) : (
            <EmptyState
              title="Todavía no hay productos aquí"
              description="Estamos preparando esta colección. Vuelve pronto."
            />
          )
        ) : (
          <>
            <ProductGrid products={items} priorityCount={4} />
            {pages > 1 && (
              <nav aria-label="Paginación" className="mt-14 flex items-center justify-center gap-4 text-[0.9375rem]">
                {page > 1 ? (
                  <Link href={catalogHref(basePath, query, page - 1)} className="inline-flex h-11 items-center rounded-md border border-forest px-4 text-forest hover:bg-sage-soft">
                    Anterior
                  </Link>
                ) : (
                  <span className="inline-flex h-11 items-center px-4 text-muted">Anterior</span>
                )}
                <span className="text-muted tabular-nums">
                  Página {page} de {pages}
                </span>
                {page < pages ? (
                  <Link href={catalogHref(basePath, query, page + 1)} className="inline-flex h-11 items-center rounded-md border border-forest px-4 text-forest hover:bg-sage-soft">
                    Siguiente
                  </Link>
                ) : (
                  <span className="inline-flex h-11 items-center px-4 text-muted">Siguiente</span>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
      <div className="hidden flex-col gap-3 lg:flex">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="aspect-[4/5] w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
