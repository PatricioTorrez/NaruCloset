'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, ViewTransition } from 'react';
import { LogoMark } from '@/components/brand/logo';
import { Badge } from '@/components/ui/misc';
import { formatPrice } from '@/lib/format';
import { publicImageUrl } from '@/lib/env';
import { cn } from '@/lib/cn';
import type { CatalogItem } from '@/lib/queries/catalog';
import { discountPercent } from '@/lib/discount';
import { SaveButton } from './save-button';

export function ProductPrice({ price, salePrice }: { price: number; salePrice: number | null }) {
  if (salePrice !== null && salePrice < price) {
    return (
      <span className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
        <span className="font-medium">{formatPrice(salePrice)}</span>
        <span className="text-[0.875rem] text-muted line-through">
          <span className="sr-only">Precio anterior: </span>
          {formatPrice(price)}
        </span>
      </span>
    );
  }
  return <span className="font-medium tabular-nums">{formatPrice(price)}</span>;
}

/** Espacio neutro para productos sin fotografía. */
export function ImagePlaceholder() {
  return (
    <div className="flex size-full items-center justify-center bg-sage-soft">
      <LogoMark name="" className="size-16" />
    </div>
  );
}

/**
 * Tarjeta del catálogo. Los puntos de color cambian la foto y el precio sin salir de la lista;
 * el enlace del producto abre ese color.
 */
export function ProductCard({
  product,
  priority = false,
  sharedTransition = true,
}: {
  product: CatalogItem;
  priority?: boolean;
  /** Foto que «viaja» a la página del producto. false si el producto puede repetirse en la misma página. */
  sharedTransition?: boolean;
}) {
  const [colorIndex, setColorIndex] = useState(0);
  const soldOut = product.total_available <= 0;
  const color = product.colors[colorIndex] ?? null;
  const src = publicImageUrl(color?.thumb ?? product.primary_thumb ?? product.primary_image);
  const regular = Number(product.price);
  const sale = product.sale_price === null ? null : Number(product.sale_price);
  // Si el color tiene precio propio se muestra ese; si no, el del producto (con promoción, si hay).
  const colorPrice = color?.price ?? sale ?? regular;
  const onSale = sale !== null && colorPrice === sale;
  const pct = onSale ? discountPercent(regular, sale) : null;
  const shownSizes = product.sizes.slice(0, 6);
  // Al pasar el mouse se asoma la foto del siguiente color (si tiene una distinta).
  const nextColor = product.colors.length > 1 ? product.colors[(colorIndex + 1) % product.colors.length] : null;
  const hoverSrc = nextColor?.thumb ? publicImageUrl(nextColor.thumb) : null;

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-subtle">
        <MaybeShared name={sharedTransition ? `producto-${product.id}` : null}>
        {src ? (
          <Image
            key={src}
            src={src}
            alt={product.primary_image_alt || `${product.name}${color ? `, ${color.name}` : ''}`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            preload={priority}
            className={cn(
              'animate-fade-in object-cover transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-[1.02]',
              soldOut && 'opacity-70',
            )}
          />
        ) : (
          <ImagePlaceholder />
        )}
        </MaybeShared>
        {hoverSrc && hoverSrc !== src && !soldOut && (
          <Image
            key={hoverSrc}
            src={hoverSrc}
            alt=""
            aria-hidden
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="hidden object-cover opacity-0 transition-opacity duration-300 ease-[var(--ease-out-soft)] pointer-fine:block group-hover:opacity-100"
          />
        )}
        {/* Tallas al pasar el mouse (solo con puntero fino; en pantallas táctiles van debajo del nombre). */}
        {shownSizes.length > 0 && !soldOut && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-2 bottom-2 hidden translate-y-[calc(100%+0.5rem)] flex-wrap items-center justify-center gap-1 rounded-lg bg-white/92 px-2 py-2 text-xs opacity-0 backdrop-blur-sm transition-[opacity,transform] duration-200 ease-[var(--ease-out-soft)] pointer-fine:flex group-hover:translate-y-0 group-hover:opacity-100"
          >
            {shownSizes.map((s) => (
              <span key={s.id} className={cn('min-w-7 rounded-sm px-1.5 py-0.5 text-center', s.available ? 'text-ink' : 'text-muted line-through')}>
                {s.name}
              </span>
            ))}
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {soldOut && <Badge tone="soldout">Agotado</Badge>}
          {!soldOut && product.is_new && <Badge tone="new">Novedad</Badge>}
          {!soldOut && pct !== null && (
            <Badge tone="sale">
              <span aria-hidden>−{pct} %</span>
              <span className="sr-only">{pct} % de descuento</span>
            </Badge>
          )}
        </div>
        <div className="absolute top-1.5 right-1.5 z-10">
          <SaveButton productId={product.id} productName={product.name} colorId={color?.id ?? null} variant="card" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-0.5 pt-3">
        <h3 className="text-[0.9375rem] leading-snug underline-offset-4 decoration-gold group-hover:underline">
          <Link
            href={`/producto/${product.slug}${color && colorIndex > 0 ? `?color=${color.id}` : ''}`}
            className="after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </h3>
        {shownSizes.length > 0 && !soldOut && (
          <p className="text-xs text-muted pointer-fine:sr-only">
            <span className="sr-only">Tallas: </span>
            {shownSizes.map((s, i) => (
              <span key={s.id}>
                {i > 0 && <span aria-hidden> · </span>}
                {s.available ? s.name : (
                  <>
                    <s aria-hidden>{s.name}</s>
                    <span className="sr-only">{s.name} agotada</span>
                  </>
                )}
              </span>
            ))}
            {product.sizes.length > 6 && <span> · +{product.sizes.length - 6}</span>}
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2">
          <div className="text-[0.9375rem]">
            {onSale ? <ProductPrice price={regular} salePrice={sale} /> : <span className="font-medium tabular-nums">{formatPrice(colorPrice)}</span>}
          </div>
          {product.colors.length > 1 && (
            <div className="relative z-10 -ml-1.5 flex md:ml-0 md:gap-1" role="radiogroup" aria-label={`Colores de ${product.name}`}>
              {product.colors.slice(0, 5).map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={i === colorIndex}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => setColorIndex(i)}
                  className="flex size-7 items-center justify-center rounded-full"
                >
                  <span
                    className={cn(
                      'size-4 rounded-full border border-ink/15 ring-offset-2 ring-offset-canvas transition-shadow duration-150',
                      i === colorIndex && 'ring-[1.5px] ring-forest',
                    )}
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              ))}
              {product.colors.length > 5 && <span className="self-center text-xs text-muted">+{product.colors.length - 5}</span>}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/** Envuelve en ViewTransition con nombre (morph tarjeta → producto) o deja el contenido tal cual. */
export function MaybeShared({ name, children }: { name: string | null; children: React.ReactNode }) {
  if (!name) return <>{children}</>;
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

export function ProductGrid({
  products,
  priorityCount = 0,
  sharedTransition = true,
}: {
  products: CatalogItem[];
  priorityCount?: number;
  sharedTransition?: boolean;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-4 md:gap-y-9 lg:grid-cols-4" data-stagger="">
      {products.map((p, i) => (
        <li key={p.id} style={{ '--i': i } as React.CSSProperties}>
          <ProductCard product={p} priority={i < priorityCount} sharedTransition={sharedTransition} />
        </li>
      ))}
    </ul>
  );
}
