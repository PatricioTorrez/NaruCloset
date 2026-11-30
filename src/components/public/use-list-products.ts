'use client';

import { useEffect, useState } from 'react';
import type { CatalogItem, ListVariant } from '@/lib/queries/catalog';

type Result = { for: string; ok: boolean; items: CatalogItem[]; variants: ListVariant[] };

/** Pide al sitio los datos vigentes de estos productos (precio, existencias, fotos). */
export function useListProducts(
  ids: string[],
  withVariants = false,
): { status: 'loading' | 'ready' | 'error'; items: CatalogItem[]; variants: ListVariant[]; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const request = ids.length ? `ids=${ids.join(',')}${withVariants ? '&detalle=1' : ''}#${attempt}` : '';
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    fetch(`/api/productos?${request.split('#')[0]}`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<{ items: CatalogItem[]; variants?: ListVariant[] }>;
      })
      .then((data) => setResult({ for: request, ok: true, items: data.items, variants: data.variants ?? [] }))
      .catch((e: unknown) => {
        if ((e as Error).name !== 'AbortError') setResult({ for: request, ok: false, items: [], variants: [] });
      });
    return () => controller.abort();
  }, [request]);

  const retry = () => setAttempt((n) => n + 1);
  if (!request) return { status: 'ready', items: [], variants: [], retry };
  // Mientras llega la respuesta nueva se conserva la anterior (evita parpadeos al cambiar de talla).
  if (!result || result.for !== request) {
    return result?.ok ? { status: 'ready', items: result.items, variants: result.variants, retry } : { status: 'loading', items: [], variants: [], retry };
  }
  return result.ok ? { status: 'ready', items: result.items, variants: result.variants, retry } : { status: 'error', items: [], variants: [], retry };
}
