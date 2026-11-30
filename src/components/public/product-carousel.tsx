'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CatalogItem } from '@/lib/queries/catalog';
import { cn } from '@/lib/cn';
import { ProductCard } from './product-card';

/**
 * Fila deslizable de productos: scroll-snap nativo (dedo, trackpad, teclado) y flechas en escritorio.
 * Las flechas avanzan una «página» de tarjetas y se desactivan en los extremos.
 */
export function ProductCarousel({
  products,
  label,
  priorityCount = 0,
  sharedTransition = true,
}: {
  products: CatalogItem[];
  /** Nombre accesible de la fila (p. ej. «Recién llegado»). */
  label: string;
  priorityCount?: number;
  /** false si los mismos productos pueden aparecer en otra fila de la página (evita nombres repetidos). */
  sharedTransition?: boolean;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, products.length]);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Avanza exactamente las tarjetas completas que caben, para que la fila quede alineada.
    const items = el.children;
    const step = items.length > 1 ? (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft : el.clientWidth;
    const gap = step - (items[0] as HTMLElement | undefined ?? el).offsetWidth;
    const perPage = Math.max(1, Math.floor((el.clientWidth + gap + 1) / step));
    el.scrollBy({ left: dir * step * perPage, behavior: reduce ? 'auto' : 'smooth' });
  };

  const arrow =
    'absolute top-[38%] z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 shadow-[var(--shadow-float)] backdrop-blur-sm ' +
    'transition-[opacity,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-95 disabled:pointer-events-none disabled:opacity-0 md:inline-flex';

  return (
    <div className="group/carousel relative" role="region" aria-roledescription="carrusel" aria-label={label}>
      <ul
        ref={track}
        onScroll={measure}
        data-stagger=""
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:gap-4 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p, i) => (
          <li key={p.id} style={{ '--i': i } as React.CSSProperties} className="w-[calc((100%-0.75rem)/2.15)] shrink-0 snap-start md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]">
            <ProductCard product={p} priority={i < priorityCount} sharedTransition={sharedTransition} />
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => page(-1)} disabled={edges.start} aria-label="Anteriores" className={cn(arrow, '-left-5')}>
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <button type="button" onClick={() => page(1)} disabled={edges.end} aria-label="Siguientes" className={cn(arrow, '-right-5')}>
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </div>
  );
}
