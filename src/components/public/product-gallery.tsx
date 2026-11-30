'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { publicImageUrl } from '@/lib/env';
import { cn } from '@/lib/cn';
import { ImagePlaceholder, MaybeShared } from './product-card';

const DESKTOP = '(min-width: 768px)';

/** true/false según el ancho; null en el servidor y al hidratar (sin nombre de transición). */
function useIsDesktop(): boolean | null {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(DESKTOP);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(DESKTOP).matches,
    () => null,
  );
}

export type GalleryImage = { id: string; storage_path: string; thumb_path: string; alt_text: string | null };

/**
 * Galería del producto. Teléfono: fotos que se deslizan con el dedo (scroll-snap nativo) y contador.
 * Escritorio: fotos apiladas. Tocar una foto abre la vista de pantalla completa en alta resolución,
 * donde se amplía con el botón de lupa o pellizcando.
 */
export function ProductGallery({
  images,
  alt,
  sharedName = null,
}: {
  images: GalleryImage[];
  alt: string;
  /** Nombre de la transición compartida con la tarjeta; solo lo lleva la primera foto visible. */
  sharedName?: string | null;
}) {
  const isDesktop = useIsDesktop();
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const track = useRef<HTMLUListElement>(null);

  const onScroll = () => {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  if (images.length === 0) {
    return (
      <div className="aspect-[4/5] overflow-hidden rounded-md">
        <ImagePlaceholder />
      </div>
    );
  }

  const altOf = (img: GalleryImage) => img.alt_text || alt;

  return (
    <>
      {/* Teléfono */}
      <div className="relative md:hidden">
        <ul
          ref={track}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Fotografías"
        >
          {images.map((img, i) => (
            <li key={img.id} className="w-full shrink-0 snap-center">
              <MaybeShared name={i === 0 && isDesktop === false ? sharedName : null}>
              <button
                type="button"
                onClick={() => setViewer(i)}
                className="relative block aspect-[4/5] w-full bg-subtle"
                aria-label={`Ampliar fotografía ${i + 1} de ${images.length}`}
              >
                <Image
                  src={publicImageUrl(img.storage_path)!}
                  alt={altOf(img)}
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-cover"
                />
              </button>
              </MaybeShared>
            </li>
          ))}
        </ul>
        {images.length > 1 && (
          <>
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-2.5 py-0.5 text-xs tabular-nums" aria-hidden>
              {index + 1} / {images.length}
            </span>
            <p className="sr-only" aria-live="polite">
              Fotografía {index + 1} de {images.length}
            </p>
          </>
        )}
      </div>

      {/* Escritorio */}
      <div className="hidden grid-cols-2 gap-2 md:grid">
        {images.map((img, i) => (
          <MaybeShared key={img.id} name={i === 0 && isDesktop === true ? sharedName : null}>
          <button
            type="button"
            onClick={() => setViewer(i)}
            className={cn('relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-md bg-subtle', i === 0 && 'col-span-2')}
            aria-label={`Ampliar fotografía ${i + 1} de ${images.length}`}
          >
            <Image
              src={publicImageUrl(img.storage_path)!}
              alt={altOf(img)}
              fill
              sizes={i === 0 ? '55vw' : '28vw'}
              className="animate-fade-in object-cover"
            />
          </button>
          </MaybeShared>
        ))}
      </div>

      {viewer !== null && (
        <Viewer images={images} start={viewer} alt={altOf} onClose={() => setViewer(null)} />
      )}
    </>
  );
}

function Viewer({
  images,
  start,
  alt,
  onClose,
}: {
  images: GalleryImage[];
  start: number;
  alt: (img: GalleryImage) => string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(start);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    // Abre en la foto tocada, sin animación.
    const t = track.current;
    if (t) t.scrollLeft = start * t.clientWidth;
  }, [start]);

  const go = (i: number) => {
    const t = track.current;
    if (!t) return;
    const next = Math.max(0, Math.min(images.length - 1, i));
    setZoom(false);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollTo({ left: next * t.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(current + 1);
    if (e.key === 'ArrowLeft') go(current - 1);
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={onKeyDown}
      aria-label="Fotografías ampliadas"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-white backdrop:bg-ink"
    >
      <div
        ref={track}
        onScroll={() => {
          const t = track.current;
          if (t && t.clientWidth) setCurrent(Math.round(t.scrollLeft / t.clientWidth));
        }}
        className={cn(
          'flex h-full snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          zoom ? 'overflow-hidden' : 'overflow-x-auto',
        )}
      >
        {images.map((img, i) => (
          <div
            key={img.id}
            className={cn('relative h-full w-screen shrink-0 snap-center [touch-action:pan-x_pan-y_pinch-zoom]', zoom && i === current && 'overflow-auto')}
          >
            <div className={cn('relative', zoom && i === current ? 'h-[200%] w-[200%]' : 'h-full w-full')}>
              <Image
                src={publicImageUrl(img.storage_path)!}
                alt={alt(img)}
                fill
                sizes={zoom ? '200vw' : '100vw'}
                quality={90}
                className="object-contain"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3">
        <span className="pointer-events-auto rounded-full bg-black/50 px-3 py-1 text-sm tabular-nums">
          {current + 1} / {images.length}
        </span>
        <div className="pointer-events-auto flex gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => !z)}
            aria-pressed={zoom}
            aria-label={zoom ? 'Alejar' : 'Ampliar'}
            className="inline-flex size-11 items-center justify-center rounded-full bg-black/50 hover:bg-black/70"
          >
            {zoom ? <ZoomOut className="size-5" aria-hidden /> : <ZoomIn className="size-5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Cerrar"
            className="inline-flex size-11 items-center justify-center rounded-full bg-black/50 hover:bg-black/70"
            autoFocus
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(current - 1)}
            disabled={current === 0}
            aria-label="Fotografía anterior"
            className="absolute top-1/2 left-3 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 disabled:opacity-30 md:inline-flex"
          >
            <ChevronLeft className="size-6" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            disabled={current === images.length - 1}
            aria-label="Fotografía siguiente"
            className="absolute top-1/2 right-3 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 disabled:opacity-30 md:inline-flex"
          >
            <ChevronRight className="size-6" aria-hidden />
          </button>
        </>
      )}
    </dialog>
  );
}
