'use client';

import { ProductGrid } from './product-card';
import { useListProducts } from './use-list-products';
import { useRecentIds } from './use-saved-lists';

/** «Vistos recientemente»: solo en este navegador; no aparece si no hay nada que mostrar. */
export function RecentlyViewed({ excludeId, className }: { excludeId?: string; className?: string }) {
  const { ids } = useRecentIds();
  const wanted = ids.filter((id) => id !== excludeId).slice(0, 8);
  const { items, status } = useListProducts(wanted);
  // Los agotados no se recomiendan aquí.
  const visible = items.filter((p) => p.total_available > 0).slice(0, 4);
  if (status !== 'ready' || visible.length === 0) return null;

  return (
    <section className={className} aria-labelledby="vistos">
      <h2 id="vistos" className="font-display mb-6 text-3xl">
        Vistos recientemente
      </h2>
      <ProductGrid products={visible} />
    </section>
  );
}
