'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { LIST_KEY, LISTS_EVENT, RECENT_KEY, readList, readRecent, type ListItem } from '@/lib/saved-lists';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(LISTS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(LISTS_EVENT, onChange);
  };
}

/** Texto crudo guardado: es estable por valor, así React solo vuelve a pintar cuando cambia. */
function rawOf(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Mi lista del navegador. En el servidor (y antes de hidratar) es una lista vacía. */
export function useSavedList(): { items: ListItem[]; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, () => rawOf(LIST_KEY) ?? '', () => null);
  const items = useMemo(() => (raw === null ? [] : readList()), [raw]);
  return { items, ready: raw !== null };
}

/** Ids vistos recientemente, el más reciente primero. */
export function useRecentIds(): { ids: string[]; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, () => rawOf(RECENT_KEY) ?? '', () => null);
  const ids = useMemo(() => (raw === null ? [] : readRecent()), [raw]);
  return { ids, ready: raw !== null };
}
