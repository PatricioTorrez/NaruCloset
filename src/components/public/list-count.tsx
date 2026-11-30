'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useSavedList } from './use-saved-lists';
import { cn } from '@/lib/cn';

/** Contador de «Mi lista» (pastilla dorada); no aparece si la lista está vacía. */
export function ListCountBadge({ className }: { className?: string }) {
  const { items } = useSavedList();
  if (items.length === 0) return null;
  return (
    <span
      className={cn('inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[0.6875rem] font-medium text-ink tabular-nums', className)}
      aria-hidden
    >
      {items.length}
    </span>
  );
}

/** Corazón del encabezado (escritorio) que lleva a Mi lista. */
export function HeaderListLink() {
  const { items } = useSavedList();
  return (
    <Link
      href="/mi-lista"
      className="relative hidden size-11 items-center justify-center rounded-full hover:bg-subtle md:inline-flex"
      aria-label={items.length ? `Mi lista, ${items.length} prendas` : 'Mi lista'}
    >
      <Heart className="size-5" strokeWidth={1.75} aria-hidden />
      <ListCountBadge className="absolute top-0.5 right-0" />
    </Link>
  );
}
