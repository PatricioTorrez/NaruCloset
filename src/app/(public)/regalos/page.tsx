import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ProductGrid } from '@/components/public/product-card';
import { catalogHref } from '@/lib/catalog-params';
import { searchCatalog } from '@/lib/queries/catalog';
import { PageHeading } from '@/components/public/page-heading';
import { Skeleton } from '@/components/ui/misc';

export const metadata: Metadata = {
  title: 'Regalos por precio',
  description: 'Ideas de regalo de Naru Closet por rango de precio: ropa, accesorios y joyería.',
  alternates: { canonical: '/regalos' },
};

const BANDS = [
  { id: 'hasta-300', title: 'Hasta $300', priceMax: 300 },
  { id: '300-600', title: 'De $300 a $600', priceMin: 300, priceMax: 600 },
  { id: 'mas-600', title: 'Más de $600', priceMin: 600 },
] as const satisfies { id: string; title: string; priceMin?: number; priceMax?: number }[];

export default function Page() {
  return (
    <div className="container-page pt-4 md:pt-8">
      <PageHeading title="Regalos" intro="Ideas por precio para quedar bien sin pensarlo de más. Todo lo que ves tiene existencias." />
      <nav aria-label="Rangos de precio" className="flex flex-wrap gap-2.5">
        {BANDS.map((b) => (
          <a key={b.id} href={`#${b.id}`} className="inline-flex h-11 items-center rounded-md border border-gold bg-white px-4 font-medium tabular-nums transition-colors duration-200 hover:bg-gold-soft">
            {b.title}
          </a>
        ))}
      </nav>
      <Suspense
        fallback={
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4" aria-busy="true">
            {BANDS.map((b) => (
              <Skeleton key={b.id} className="aspect-[4/5] w-full rounded-xl" />
            ))}
          </div>
        }
      >
        <GiftBands />
      </Suspense>
    </div>
  );
}

async function GiftBands() {
  const results = await Promise.all(
    BANDS.map((b) =>
      searchCatalog({
        priceMin: 'priceMin' in b ? b.priceMin : undefined,
        priceMax: 'priceMax' in b ? b.priceMax : undefined,
        onlyAvailable: true,
        pageSize: 4,
      }),
    ),
  );

  return (
    <div className="mt-12 flex flex-col gap-16">
      {BANDS.map((b, i) => {
        const { items, total } = results[i];
        const href = catalogHref('/catalogo', {
          priceMin: 'priceMin' in b ? b.priceMin : undefined,
          priceMax: 'priceMax' in b ? b.priceMax : undefined,
          onlyAvailable: true,
        }, 1);
        return (
          <section key={b.id} id={b.id} aria-labelledby={`${b.id}-t`} className="scroll-mt-36">
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h2 id={`${b.id}-t`} className="font-display text-3xl">
                {b.title}
              </h2>
              {total > 0 && (
                <Link href={href} className="text-sm underline underline-offset-4">
                  Ver {total === 1 ? 'la prenda' : `las ${total}`}
                </Link>
              )}
            </div>
            {/* Los rangos comparten límites ($300, $600): una prenda puede salir dos veces, sin transición compartida. */}
            {items.length > 0 ? (
              <ProductGrid products={items} sharedTransition={false} />
            ) : (
              <p className="text-muted">Por ahora no hay prendas en este rango.</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
