import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, Plus } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { FormMessage } from '@/components/ui/form';
import { Badge, EmptyState } from '@/components/ui/misc';
import { PageHeader } from '@/components/admin/page-header';
import { getAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import { publicImageUrl } from '@/lib/env';
import { formatPrice } from '@/lib/format';
import { AUDIENCES, CategoryIcon } from '@/lib/icons';
import { cn } from '@/lib/cn';
import { AddColorsButton, AddStockButton, EditStockButton, RemoveProductButton, VisibilityToggle } from './inventory-controls';

// Panel: depende de la sesión en cada petición (sin navegación instantánea).
export const instant = false;

export const metadata: Metadata = { title: 'Productos e inventario' };

const STATUS = { todos: 'Todos', visibles: 'Visibles', ocultos: 'Ocultos', archivados: 'Archivados' } as const;
type Status = keyof typeof STATUS;

/** Lista única de productos con sus piezas (D-047): reemplaza a las antiguas secciones Productos, Inventario y Entradas. */
export default async function ProductsPage(props: PageProps<'/admin/productos'>) {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().toLowerCase().slice(0, 80) : '';
  const status: Status = typeof sp.estado === 'string' && Object.hasOwn(STATUS, sp.estado) ? (sp.estado as Status) : 'todos';
  const onlyLow = sp.filtro === 'bajo';
  const focusId = typeof sp.producto === 'string' ? sp.producto : null;
  const supabase = await createClient();
  let query = supabase
    .from('products')
    .select(
      `id, name, price, sale_price, audience, is_active, is_new, archived_at, created_at,
       category:categories(name, icon),
       colors:product_colors(price, sort_order, color:colors(id, name, hex, sort_order)),
       variants:product_variants(id, color_id, is_active, stock_on_hand, stock_reserved, stock_available, size:sizes(id, name, sort_order),
         sold:sale_items(quantity, returned_quantity, sale:sales(status))),
       images:product_images(thumb_path, color_id, is_primary, sort_order)`,
    )
    .order('created_at', { ascending: false })
    .limit(500);
  query = status === 'archivados' ? query.not('archived_at', 'is', null) : query.is('archived_at', null);
  if (status === 'visibles') query = query.eq('is_active', true);
  if (status === 'ocultos') query = query.eq('is_active', false);
  const [admin, products, sizes, allColors, { data: settings }] = await Promise.all([
    getAdmin(),
    query,
    supabase.from('sizes').select('id, name').eq('is_active', true).order('sort_order').order('name'),
    supabase.from('colors').select('id, name, hex').eq('is_active', true).order('sort_order').order('name'),
    supabase.from('store_settings').select('low_stock_threshold').single(),
  ]);
  if (products.error) throw new Error(products.error.message);
  const threshold = settings?.low_stock_threshold ?? 2;
  const isOwner = admin?.role === 'owner';

  const list = products.data
    .map((p) => {
      const colors = [...p.colors]
        .filter((c) => c.color)
        .sort((a, b) => a.sort_order - b.sort_order || a.color!.sort_order - b.color!.sort_order)
        .map((c) => {
          const variants = p.variants
            .filter((v) => v.color_id === c.color!.id && v.size)
            .sort((a, b) => a.size!.sort_order - b.size!.sort_order);
          return { color: c.color!, price: Number(c.price ?? p.sale_price ?? p.price), variants };
        });
      const images = [...p.images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
      const active = p.variants.filter((v) => v.is_active);
      return {
        ...p,
        colors,
        thumb: publicImageUrl(images[0]?.thumb_path),
        hasPhotos: images.length > 0,
        onHand: p.variants.reduce((n, v) => n + v.stock_on_hand, 0),
        // Sin piezas ni apartados en ninguna talla (activa o no): se puede quitar.
        empty: p.variants.every((v) => v.stock_on_hand === 0 && v.stock_reserved === 0),
        // Vendidas: sin ventas canceladas y descontando devoluciones.
        sold: p.variants.reduce(
          (n, v) => n + v.sold.reduce((m, i) => m + (i.sale?.status === 'cancelled' ? 0 : i.quantity - i.returned_quantity), 0),
          0,
        ),
        reserved: p.variants.reduce((n, v) => n + v.stock_reserved, 0),
        available: active.reduce((n, v) => n + (v.stock_available ?? 0), 0),
        low: active.some((v) => (v.stock_available ?? 0) <= threshold),
      };
    })
    .filter((p) => !q || `${p.name} ${p.category?.name ?? ''} ${p.colors.map((c) => c.color.name).join(' ')}`.toLowerCase().includes(q))
    .filter((p) => !onlyLow || p.low)
    // El producto recién creado va primero.
    .sort((a, b) => Number(b.id === focusId) - Number(a.id === focusId));

  // Con un filtro de existencias, una búsqueda o un producto señalado, las tallas se muestran abiertas.
  const openAll = onlyLow || q !== '';
  const href = (next: { estado?: Status; filtro?: 'bajo' | null }) => {
    const params = new URLSearchParams();
    const estado = next.estado ?? status;
    const filtro = next.filtro === undefined ? (onlyLow ? 'bajo' : null) : next.filtro;
    if (estado !== 'todos') params.set('estado', estado);
    if (filtro) params.set('filtro', filtro);
    if (q) params.set('q', q);
    return `/admin/productos${params.size ? `?${params}` : ''}`;
  };
  const visibleCount = list.filter((p) => p.is_active).length;

  return (
    <>
      <PageHeader
        title="Productos e inventario"
        description="Todo en un solo lugar: datos, colores, tallas y piezas. El ojo indica si el producto se muestra en la tienda."
        actions={
          <ButtonLink href="/admin/productos/nuevo">
            <Plus className="size-4" aria-hidden /> Nuevo producto
          </ButtonLink>
        }
      />
      {sp.eliminado && <div className="mb-4"><FormMessage tone="success">Producto eliminado.</FormMessage></div>}
      {sp.creado && focusId && (
        <div className="mb-6">
          <FormMessage tone="success">
            Producto creado y oculto. Agregue las piezas de cada color y, cuando esté listo, toque el ojo para mostrarlo en la tienda.
          </FormMessage>
        </div>
      )}
      <form className="mb-5 flex flex-wrap items-center gap-3" role="search">
        <label htmlFor="q" className="sr-only">Buscar</label>
        <input id="q" name="q" defaultValue={q} placeholder="Producto, categoría o color" className="h-11 w-full max-w-xs rounded-md border border-line bg-white px-3.5 focus:border-ink focus:outline-none" />
        {onlyLow && <input type="hidden" name="filtro" value="bajo" />}
        {status !== 'todos' && <input type="hidden" name="estado" value={status} />}
        <div className="flex flex-wrap gap-1" role="group" aria-label="Estado">
          {(Object.keys(STATUS) as Status[]).map((key) => (
            <Link
              key={key}
              href={href({ estado: key })}
              aria-current={status === key ? 'page' : undefined}
              className={'inline-flex h-9 items-center rounded-md px-3 text-sm ' + (status === key ? 'bg-forest text-white' : 'hover:bg-subtle')}
            >
              {STATUS[key]}
            </Link>
          ))}
        </div>
        <Link
          href={href({ filtro: onlyLow ? null : 'bajo' })}
          aria-current={onlyLow ? 'true' : undefined}
          className={'inline-flex h-9 items-center rounded-md px-3 text-sm ' + (onlyLow ? 'bg-forest text-white' : 'border border-line bg-white hover:border-stone')}
        >
          Pocas existencias (≤ {threshold})
        </Link>
      </form>
      <p className="mb-4 text-sm text-muted tabular-nums">
        {list.length} {list.length === 1 ? 'producto' : 'productos'} · {visibleCount} visibles en la tienda · {list.reduce((n, p) => n + p.onHand, 0)} piezas en tienda ·{' '}
        {list.reduce((n, p) => n + p.sold, 0)} vendidas
      </p>

      {list.length === 0 ? (
        <EmptyState
          title={q || onlyLow || status !== 'todos' ? 'Sin resultados' : 'Sin productos'}
          description={q || onlyLow || status !== 'todos' ? 'Pruebe con otro nombre o filtro.' : 'Cree el primer producto del catálogo.'}
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {list.map((p) => {
            const audience = AUDIENCES[p.audience];
            return (
              <li
                key={p.id}
                id={`p-${p.id}`}
                className={cn('overflow-hidden rounded-lg border bg-white', p.id === focusId ? 'border-ink' : 'border-line')}
              >
                <div className="flex flex-wrap items-center gap-4 p-4">
                  <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-sm bg-subtle/50">
                    {p.thumb && <Image src={p.thumb} alt="" fill sizes="56px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1 basis-[calc(100%-4.5rem)] sm:basis-0">
                    <Link href={`/admin/productos/${p.id}`} className="font-medium hover:underline">
                      {p.name}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CategoryIcon icon={p.category?.icon} className="size-4" />
                        {p.category?.name}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <audience.Icon className="size-4" aria-hidden strokeWidth={1.5} />
                        {audience.label}
                      </span>
                      <span className="tabular-nums">
                        {formatPrice(p.sale_price ?? p.price)}
                        {p.sale_price !== null && <span className="ml-1.5 line-through">{formatPrice(p.price)}</span>}
                      </span>
                      {p.is_new && <Badge tone="new">Novedad</Badge>}
                      {!p.archived_at && p.available === 0 && <Badge tone="soldout">Agotado</Badge>}
                    </p>
                  </div>
                  <dl className="grid grid-cols-3 gap-x-5 text-center max-sm:w-full">
                    {/* Total = piezas en tienda (disponibles y apartadas) + vendidas. */}
                    <Count label="Total" value={p.onHand + p.sold} />
                    <Count label="Vendidas" value={p.sold} />
                    <Count label="Disponibles" value={p.available} note={p.reserved > 0 ? `${p.reserved} apart.` : undefined} strong />
                  </dl>
                  <div className="flex items-center gap-2">
                    {p.archived_at ? (
                      <Badge>Archivado</Badge>
                    ) : (
                      <VisibilityToggle productId={p.id} productName={p.name} visible={p.is_active} available={p.available} hasPhotos={p.hasPhotos} />
                    )}
                    {!p.archived_at && p.empty && <RemoveProductButton productId={p.id} productName={p.name} />}
                    <ButtonLink href={`/admin/productos/${p.id}`} variant="ghost" size="sm">
                      Editar
                    </ButtonLink>
                  </div>
                </div>

                {p.archived_at ? null : p.colors.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
                    <p className="text-sm text-muted">Este producto aún no tiene colores. Agregue uno para capturar sus tallas y piezas.</p>
                    <AddColorsButton productId={p.id} productName={p.name} colors={allColors.data ?? []} prominent />
                  </div>
                ) : (
                  <details className="group border-t border-line" open={openAll || p.id === focusId}>
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-sm font-medium transition-colors duration-150 hover:bg-subtle/50 [&::-webkit-details-marker]:hidden">
                      <span className="flex items-center gap-2.5">
                        Colores, tallas y piezas
                        <span className="flex -space-x-1" aria-hidden>
                          {p.colors.map((c) => (
                            <span key={c.color.id} className="size-4 rounded-full border border-line" style={{ backgroundColor: c.color.hex }} />
                          ))}
                        </span>
                      </span>
                      <ChevronDown className="size-4 text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden />
                    </summary>
                  <ul className="divide-y divide-line border-t border-line">
                    {p.colors.map((c, ci) => (
                      <li key={c.color.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-start">
                        <div className="flex min-w-44 items-center gap-2.5">
                          <span className="size-6 shrink-0 rounded-full border border-line" style={{ backgroundColor: c.color.hex }} aria-hidden />
                          <div>
                            <p className="text-[0.9375rem] font-medium">{c.color.name}</p>
                            <p className="text-sm text-muted tabular-nums">{formatPrice(c.price)}</p>
                          </div>
                        </div>
                        <div className="flex flex-1 flex-wrap gap-2">
                          {c.variants.length === 0 && <p className="self-center text-sm text-muted">Sin tallas todavía.</p>}
                          {c.variants.map((v) => {
                            const avail = v.stock_available ?? 0;
                            return (
                              <div
                                key={v.id}
                                className={cn(
                                  'flex min-w-20 flex-col items-center rounded-md border px-2.5 py-1.5 text-center',
                                  !v.is_active
                                    ? 'border-dashed border-line text-muted'
                                    : avail === 0
                                      ? 'border-line bg-canvas text-muted'
                                      : avail <= threshold
                                        ? 'border-terra bg-terra-soft'
                                        : 'border-line',
                                )}
                                title={!v.is_active ? 'Talla inactiva' : undefined}
                              >
                                <span className="text-xs text-muted">{v.size!.name}</span>
                                <span className="text-lg leading-tight font-medium tabular-nums">{v.stock_on_hand}</span>
                                {v.stock_reserved > 0 && <span className="text-[0.6875rem] text-muted">{v.stock_reserved} apart.</span>}
                                {avail === 0 && v.is_active && <Badge tone="soldout" className="mt-0.5 h-5 px-1.5 text-[0.625rem]">Agotada</Badge>}
                                {avail > 0 && avail <= threshold && v.is_active && <Badge tone="warning" className="mt-0.5 h-5 px-1.5 text-[0.625rem]">Bajo stock</Badge>}
                                <span className="mt-0.5 flex">
                                  <Link href={`/admin/movimientos?variante=${v.id}`} className="px-1 text-[0.6875rem] text-muted underline-offset-2 hover:underline">
                                    Historial
                                  </Link>
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2 md:flex-col md:items-end">
                          {isOwner && c.variants.length > 0 && (
                            <EditStockButton
                              productName={p.name}
                              color={c.color}
                              variants={c.variants.map((v) => ({ id: v.id, size: v.size!.name, onHand: v.stock_on_hand, reserved: v.stock_reserved }))}
                            />
                          )}
                          <AddStockButton
                            productId={p.id}
                            productName={p.name}
                            color={c.color}
                            sizes={sizes.data ?? []}
                            current={Object.fromEntries(c.variants.map((v) => [v.size!.id, v.stock_on_hand]))}
                            autoOpen={Boolean(sp.creado) && p.id === focusId && ci === 0}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-line px-4 py-2">
                    <AddColorsButton
                      productId={p.id}
                      productName={p.name}
                      colors={(allColors.data ?? []).filter((x) => !p.colors.some((c) => c.color.id === x.id))}
                    />
                  </div>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Count({ label, value, note, strong = false }: { label: string; value: number; note?: string; strong?: boolean }) {
  return (
    <div className="min-w-16">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={cn('text-lg leading-tight tabular-nums', strong && 'font-semibold text-forest')}>{value}</dd>
      {note && <dd className="text-[0.6875rem] text-muted">{note}</dd>}
    </div>
  );
}
