'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { addToList, isSaved, removeFromList } from '@/lib/saved-lists';
import { useSavedList } from './use-saved-lists';
import { cn } from '@/lib/cn';

/**
 * Corazón de «Mi lista». En la tarjeta guarda producto + color visto; en el producto, también la talla.
 * Quitar en la tarjeta borra ese producto en ese color (con cualquier talla).
 */
export function SaveButton({
  productId,
  productName,
  colorId,
  sizeId,
  variant,
}: {
  productId: string;
  productName: string;
  colorId: string | null;
  /** undefined = tarjeta (sin talla); null o id = página de producto. */
  sizeId?: string | null;
  variant: 'card' | 'product';
}) {
  const { items } = useSavedList();
  const [notice, setNotice] = useState('');
  const saved = variant === 'card' ? isSaved(items, productId, colorId) : isSaved(items, productId, colorId, sizeId ?? null);

  function toggle() {
    if (saved) {
      const matches = items.filter(
        (x) => x.productId === productId && x.colorId === colorId && (variant === 'card' || x.sizeId === (sizeId ?? null)),
      );
      for (const m of matches) removeFromList(m);
      setNotice(`${productName} se quitó de tu lista.`);
    } else {
      const ok = addToList({ productId, colorId, sizeId: variant === 'card' ? null : (sizeId ?? null) });
      setNotice(ok ? `${productName} se guardó en tu lista.` : 'Tu lista está llena (30 prendas). Quita alguna para guardar más.');
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        aria-label={saved ? `Quitar ${productName} de mi lista` : `Guardar ${productName} en mi lista`}
        className={cn(
          'inline-flex items-center justify-center rounded-full transition-[transform,background-color] duration-150 active:scale-90',
          variant === 'card'
            ? 'size-11 bg-white/90 backdrop-blur-sm hover:bg-white'
            : 'size-12 border border-line bg-white hover:border-stone',
        )}
      >
        <Heart
          className={cn('size-5 transition-colors duration-150', saved ? 'fill-gold text-gold' : 'text-ink')}
          strokeWidth={1.75}
          aria-hidden
        />
      </button>
      <span className="sr-only" role="status">
        {notice}
      </span>
    </>
  );
}
