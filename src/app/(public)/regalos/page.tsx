import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductGrid } from '@/components/public/product-card';
import { catalogHref } from '@/lib/catalog-params';
import { searchCatalog } from '@/lib/queries/catalog';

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

export default async function Page() {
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
    <div className="container-page pt-10 pb-16 md:pt-14">
      <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] leading-none lowercase">Regalos</h1>
      <p className="mt-4 max-w-xl text-muted">Ideas por precio para quedar bien sin pensarlo de más. Todo lo que ves tiene existencias.</p>
      <nav aria-label="Rangos de precio" className="mt-6 flex flex-wrap gap-2">
        {BANDS.map((b) => (
          <a key={b.id} href={`#${b.id}`} className="inline-flex h-11 items-center rounded-full border border-gold bg-gold-soft px-4 text-sm text-ink hover:border-gold-hover">
            {b.title}
          </a>
        ))}
      </nav>
      <div className="mt-12 flex flex-col gap-16">
        {BANDS.map((b, i) => {
          const { items, total } = results[i];
          const href = catalogHref('/catalogo', {
            priceMin: 'priceMin' in b ? b.priceMin : undefined,
            priceMax: 'priceMax' in b ? b.priceMax : undefined,
            onlyAvailable: true,
          }, 1);
          return (
            <section key={b.id} id={b.id} aria-labelledby={`${b.id}-t`} className="scroll-mt-32">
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
    </div>
  );
}
