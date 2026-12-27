'use client';

import { ProductCarousel } from './product-carousel';
import { Reveal } from './reveal';
import { useListProducts } from './use-list-products';
import { useRecentIds } from './use-saved-lists';

/** «Vistos recientemente»: solo en este navegador; no aparece si no hay nada que mostrar. */
export function RecentlyViewed({ excludeId, className }: { excludeId?: string; className?: string }) {
  const { ids } = useRecentIds();
  const wanted = ids.filter((id) => id !== excludeId).slice(0, 8);
  const { items, status } = useListProducts(wanted);
  // Los agotados no se recomiendan aquí.
  const visible = items.filter((p) => p.total_available > 0);
  if (status !== 'ready' || visible.length === 0) return null;

  return (
    <Reveal as="section" className={className}>
      <h2 id="vistos" className="font-display mb-5 text-[1.75rem] md:text-4xl">
        Vistos recientemente
      </h2>
      {/* Repite prendas de otras filas: sin transición compartida. */}
      <ProductCarousel products={visible} label="Vistos recientemente" sharedTransition={false} />
    </Reveal>
  );
}
