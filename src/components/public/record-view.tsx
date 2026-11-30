'use client';

import { useEffect } from 'react';
import { pushRecent } from '@/lib/saved-lists';

/** Anota el producto en «Vistos recientemente» (solo en este navegador). */
export function RecordView({ productId }: { productId: string }) {
  useEffect(() => {
    pushRecent(productId);
  }, [productId]);
  return null;
}
