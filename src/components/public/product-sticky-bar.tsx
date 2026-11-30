'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { formatPrice } from '@/lib/format';

export type StickyState =
  | { kind: 'order'; href: string }
  | { kind: 'choose'; label: string }
  | { kind: 'soldout' }
  | { kind: 'contact' };

const action = 'inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md px-5 font-medium transition-colors duration-200';

/**
 * Barra fija inferior de la página de producto, solo en teléfono (D-033): precio vigente y la
 * acción principal siempre a la vista. Reemplaza a la barra de pestañas en esta página.
 */
export function ProductStickyBar({
  price,
  regularPrice,
  state,
  onChoose,
}: {
  price: number;
  /** Precio regular tachado cuando hay promoción. */
  regularPrice: number | null;
  state: StickyState;
  onChoose: () => void;
}) {
  return (
    <div
      data-testid="product-sticky-bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
    >
      <div className="flex items-center gap-4">
        <p className="flex shrink-0 flex-col leading-tight" aria-live="polite">
          <span className="text-lg font-medium tabular-nums">{formatPrice(price)}</span>
          {regularPrice !== null && (
            <span className="text-xs text-muted tabular-nums line-through">{formatPrice(regularPrice)}</span>
          )}
        </p>
        {state.kind === 'order' && (
          <a href={state.href} target="_blank" rel="noopener noreferrer" className={`${action} bg-espresso text-white active:scale-[0.98]`}>
            <MessageCircle className="size-5" aria-hidden />
            Pedir por WhatsApp
          </a>
        )}
        {state.kind === 'choose' && (
          <button type="button" onClick={onChoose} className={`${action} border border-espresso text-espresso active:scale-[0.98]`}>
            {state.label}
          </button>
        )}
        {state.kind === 'soldout' && (
          <button type="button" disabled className={`${action} bg-espresso/40 text-white`}>
            Sin existencias
          </button>
        )}
        {state.kind === 'contact' && (
          <Link href="/contacto" className={`${action} bg-espresso text-white active:scale-[0.98]`}>
            Contáctanos
          </Link>
        )}
      </div>
    </div>
  );
}
