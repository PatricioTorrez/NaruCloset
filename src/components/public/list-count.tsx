'use client';

import { Heart } from 'lucide-react';
import { openListSheet } from '@/lib/saved-lists';
import { useSavedList } from './use-saved-lists';
import { cn } from '@/lib/cn';

/** Contador de «Mi lista» (verde bosque); no aparece si la lista está vacía y salta al cambiar. */
export function ListCountBadge({ className }: { className?: string }) {
  const { items } = useSavedList();
  if (items.length === 0) return null;
  return (
    <span
      // La clave nueva vuelve a montar la pastilla y repite la animación con cada cambio.
      key={items.length}
      className={cn(
        'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-forest px-1 text-[0.6875rem] font-medium text-white tabular-nums motion-safe:animate-pop',
        className,
      )}
      aria-hidden
    >
      {items.length}
    </span>
  );
}

/** Corazón del encabezado (escritorio): abre Mi lista en el panel lateral. */
export function HeaderListLink() {
  const { items } = useSavedList();
  return (
    <button
      type="button"
      onClick={openListSheet}
      className="relative hidden size-11 items-center justify-center rounded-full hover:bg-sage-soft md:inline-flex"
      aria-label={items.length ? `Mi lista, ${items.length} prendas` : 'Mi lista'}
    >
      <Heart className="size-5" strokeWidth={1.75} aria-hidden />
      <ListCountBadge className="absolute top-0.5 right-0" />
    </button>
  );
}
