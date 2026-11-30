'use client';

import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle, Trash2 } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { publicImageUrl } from '@/lib/env';
import { formatPrice, whatsappLink } from '@/lib/format';
import { clearList, listMessage, removeFromList, updateListItem, type ListItem, type MessageLine } from '@/lib/saved-lists';
import type { CatalogItem, ListVariant } from '@/lib/queries/catalog';
import { cn } from '@/lib/cn';
import { ImagePlaceholder } from './product-card';
import { useListProducts } from './use-list-products';
import { useSavedList } from './use-saved-lists';

type Row = {
  item: ListItem;
  product: CatalogItem;
  colorName: string | null;
  price: number;
  thumb: string | null;
  /** Tallas del color guardado, con existencias. */
  sizes: { id: string; name: string; available: number }[];
  sizeName: string | null;
  state: 'ok' | 'choose' | 'size-out' | 'out';
};

function buildRow(item: ListItem, product: CatalogItem, variants: ListVariant[]): Row {
  const color = product.colors.find((c) => c.id === item.colorId) ?? null;
  const ofProduct = variants.filter((v) => v.productId === product.id && (color ? v.colorId === color.id : true));
  const sizes = product.sizes
    .map((s) => ({ id: s.id, name: s.name, available: ofProduct.filter((v) => v.sizeId === s.id).reduce((n, v) => n + v.available, 0) }))
    .filter((s) => ofProduct.some((v) => v.sizeId === s.id));
  const chosen = sizes.find((s) => s.id === item.sizeId) ?? null;
  const anyStock = sizes.some((s) => s.available > 0);
  const state: Row['state'] = !anyStock ? 'out' : !chosen ? 'choose' : chosen.available > 0 ? 'ok' : 'size-out';
  return {
    item,
    product,
    colorName: color?.name ?? null,
    price: color?.price ?? Number(product.sale_price ?? product.price),
    thumb: color?.thumb ?? product.primary_thumb ?? product.primary_image,
    sizes,
    sizeName: chosen?.name ?? null,
    state,
  };
}

/** «Mi lista»: prendas guardadas en este navegador, con precio y existencias al día, y envío en un solo WhatsApp. */
export function MyList({
  whatsapp,
  storeName,
  layout = 'page',
  onNavigate,
}: {
  whatsapp: string | null;
  storeName: string;
  /** "sheet": una sola columna para el panel lateral. */
  layout?: 'page' | 'sheet';
  /** Se llama al seguir un enlace (el panel lateral se cierra). */
  onNavigate?: () => void;
}) {
  const sheet = layout === 'sheet';
  const { items: saved, ready } = useSavedList();
  const ids = [...new Set(saved.map((x) => x.productId))];
  const { items, variants, status, retry } = useListProducts(ids, true);

  if (!ready || (ids.length > 0 && status === 'loading')) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }
  if (status === 'error') {
    return (
      <EmptyState
        title="No se pudo cargar tu lista"
        description="Revisa tu conexión e inténtalo de nuevo."
        action={
          <button type="button" onClick={retry} className="underline underline-offset-4">
            Reintentar
          </button>
        }
      />
    );
  }

  const byId = new Map(items.map((p) => [p.id, p]));
  // Las prendas que ya no están en la tienda (ocultas o archivadas) no se muestran.
  const rows = saved.flatMap((item) => {
    const product = byId.get(item.productId);
    return product ? [buildRow(item, product, variants)] : [];
  });

  if (rows.length === 0) {
    return (
      <EmptyState
        title="Tu lista está vacía"
        description="Toca el corazón de cualquier prenda para guardarla aquí y pedirla después en un solo mensaje."
        action={
          <ButtonLink href="/catalogo" onClick={onNavigate}>
            Ver catálogo
          </ButtonLink>
        }
      />
    );
  }

  const orderable = rows.filter((r) => r.state === 'ok');
  const lines: MessageLine[] = orderable.map((r) => ({ name: r.product.name, color: r.colorName, size: r.sizeName!, price: r.price }));
  const total = lines.reduce((s, l) => s + l.price, 0);
  const pending = rows.length - orderable.length;

  return (
    <div className={cn('grid gap-8', !sheet && 'lg:grid-cols-[1fr_360px] lg:items-start', sheet && 'gap-5')}>
      <ul className={cn('flex flex-col divide-y divide-line bg-white', !sheet && 'rounded-lg border border-line')}>
        {rows.map((r) => (
          <li key={`${r.item.productId}-${r.item.colorId}-${r.item.sizeId}`} className={cn('flex gap-4', sheet ? 'py-4 first:pt-0' : 'p-4')}>
            <Link href={`/producto/${r.product.slug}${r.item.colorId ? `?color=${r.item.colorId}` : ''}`} onClick={onNavigate} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-md bg-subtle sm:w-24">
              {r.thumb ? (
                <Image src={publicImageUrl(r.thumb)!} alt="" fill sizes="96px" className={cn('object-cover', r.state === 'out' && 'opacity-50')} />
              ) : (
                <ImagePlaceholder />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/producto/${r.product.slug}${r.item.colorId ? `?color=${r.item.colorId}` : ''}`} onClick={onNavigate} className="font-medium hover:underline">
                    {r.product.name}
                  </Link>
                  {r.colorName && <p className="text-sm text-muted">{r.colorName}</p>}
                </div>
                <p className="shrink-0 font-medium tabular-nums">{formatPrice(r.price)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {r.state !== 'out' && (
                  <label className="flex items-center gap-2 text-sm">
                    <span>Talla</span>
                    <select
                      value={r.item.sizeId ?? ''}
                      onChange={(e) => updateListItem(r.item, { sizeId: e.target.value || null })}
                      className="h-11 rounded-md border border-line bg-white px-3 text-base sm:text-sm"
                    >
                      <option value="">Elegir…</option>
                      {r.sizes.map((s) => (
                        <option key={s.id} value={s.id} disabled={s.available === 0}>
                          {s.name}
                          {s.available === 0 ? ' (agotada)' : ''}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {r.state === 'choose' && <span className="text-sm text-gold-ink">Elige tu talla</span>}
                {r.state === 'size-out' && <span className="text-sm text-danger">Esta talla se agotó</span>}
                {r.state === 'out' && <span className="rounded-sm bg-danger-soft px-2 py-1 text-xs font-medium text-danger">Agotado</span>}
                <button
                  type="button"
                  onClick={() => removeFromList(r.item)}
                  className="ml-auto inline-flex size-11 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
                  aria-label={`Quitar ${r.product.name} de mi lista`}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className={cn('flex flex-col gap-4', sheet ? 'rounded-lg bg-subtle p-4' : 'rounded-lg border border-line bg-white p-5 lg:sticky lg:top-32')}>
        {!sheet && <h2 className="font-display text-2xl">Resumen</h2>}
        <dl className="flex flex-col gap-2 text-[0.9375rem]">
          <div className="flex justify-between">
            <dt className="text-muted">Prendas listas para pedir</dt>
            <dd className="tabular-nums">{orderable.length}</dd>
          </div>
          <div className="flex justify-between text-lg">
            <dt className="font-medium">Total</dt>
            <dd className="font-medium tabular-nums">{formatPrice(total)}</dd>
          </div>
        </dl>
        {pending > 0 && (
          <p className="rounded-md border border-gold bg-gold-soft px-3 py-2 text-sm text-gold-ink">
            {pending === 1 ? '1 prenda necesita' : `${pending} prendas necesitan`} talla o ya no tiene existencias; no se incluye en el mensaje.
          </p>
        )}
        {whatsapp ? (
          <a
            href={lines.length > 0 ? whatsappLink(whatsapp, listMessage(lines, storeName)) : undefined}
            aria-disabled={lines.length === 0}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex h-12 items-center justify-center gap-2 rounded-md px-6 font-medium transition-colors duration-200',
              lines.length > 0 ? 'bg-olive text-white hover:bg-olive-hover active:scale-[0.98]' : 'pointer-events-none bg-subtle text-muted',
            )}
          >
            <MessageCircle className="size-5" aria-hidden />
            Enviar mi lista por WhatsApp
          </a>
        ) : (
          <ButtonLink href="/contacto" onClick={onNavigate}>
            Contáctanos para apartar
          </ButtonLink>
        )}
        <p className="text-xs text-muted">
          Tu lista se guarda solo en este dispositivo. Al enviarla no se aparta nada: te confirmamos la disponibilidad por mensaje.
        </p>
        <button type="button" onClick={() => clearList()} className="self-start text-sm text-muted underline underline-offset-4 hover:text-ink">
          Vaciar lista
        </button>
      </aside>
    </div>
  );
}
