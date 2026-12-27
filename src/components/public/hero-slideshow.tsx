'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { cn } from '@/lib/cn';

export type HeroSlide = { id: string; href: string; src: string; alt: string; name: string; price: string };

const INTERVAL = 5500;
const REDUCE = '(prefers-reduced-motion: reduce)';

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(REDUCE);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(REDUCE).matches,
    () => true, // En el servidor no avanza: la primera foto queda fija hasta hidratar.
  );
}

/**
 * Foto de la portada que rota entre las prendas más recientes: fundido cruzado con un acercamiento lento,
 * barras de progreso y etiqueta con nombre y precio. Se pausa con su botón, al pasar el mouse, con el foco del
 * teclado dentro o con la pestaña oculta; con «reducir movimiento» no avanza sola (las barras siguen sirviendo para cambiar de foto).
 */
export function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  // Veces que se activó cada foto: cambia la clave de la imagen y reinicia su acercamiento solo al entrar.
  const [gen, setGen] = useState<number[]>(() => slides.map(() => 0));
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reduce = useReducedMotion();
  // El avance lo marca la barra de progreso (onAnimationEnd); pausar la barra pausa la portada.
  const auto = slides.length > 1 && !reduce;
  const paused = stopped || hovered || hidden;

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState !== 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const go = (n: number) => {
    setIndex(n);
    setGen((g) => g.map((v, k) => (k === n ? v + 1 : v)));
  };
  const next = () => go((index + 1) % slides.length);

  const toggle = () => {
    // Al reanudar arranca de inmediato, aunque el mouse o el foco sigan sobre la portada.
    if (stopped) setHovered(false);
    setStopped(!stopped);
  };

  const current = slides[index];

  return (
    <div
      className="absolute inset-0"
      // Solo mouse y teclado: un toque en el teléfono no debe dejar la portada detenida.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setHovered(true)}
      onBlur={() => setHovered(false)}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Prendas recién llegadas"
    >
      {slides.map((s, i) => {
        const active = i === index;
        return (
          <Link
            key={s.id}
            href={s.href}
            aria-label={`Ver ${s.name}`}
            aria-hidden={!active}
            tabIndex={active ? 0 : -1}
            className={cn(
              'absolute inset-0 block transition-opacity duration-500 ease-[var(--ease-out-soft)]',
              active ? 'z-[1] opacity-100' : 'pointer-events-none opacity-0',
            )}
          >
            <Image
              key={gen[i]}
              src={s.src}
              alt={s.alt}
              fill
              // La primera es la imagen principal de la página; las demás están ocultas y no deben competir con ella.
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
              sizes="(min-width: 768px) 45vw, 100vw"
              // La foto que sale conserva su acercamiento mientras se desvanece (no «salta»).
              className="object-cover motion-safe:animate-kenburns"
            />
          </Link>
        );
      })}

      {/* Etiqueta de la prenda visible */}
      {current && (
        <div
          key={current.id}
          className="pointer-events-none absolute bottom-4 left-4 z-[2] flex flex-col rounded-lg bg-white/92 px-3.5 py-2.5 shadow-[var(--shadow-float)] backdrop-blur-sm motion-safe:animate-rise md:bottom-6 md:left-6"
          aria-hidden
        >
          <span className="text-xs text-forest">Nuevo</span>
          <span className="max-w-[22ch] truncate text-sm font-medium">{current.name}</span>
          <span className="text-sm text-muted tabular-nums">{current.price}</span>
        </div>
      )}

      {auto && (
        <button
          type="button"
          onClick={toggle}
          aria-label={stopped ? 'Reanudar la rotación de fotos' : 'Pausar la rotación de fotos'}
          className="absolute right-4 bottom-4 z-[2] inline-flex size-11 items-center justify-center rounded-full bg-white/92 shadow-[var(--shadow-float)] backdrop-blur-sm transition-transform duration-200 ease-[var(--ease-out-soft)] active:scale-95 md:right-6 md:bottom-6"
        >
          {stopped ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
      )}

      {/* Barras de progreso: también cambian de foto */}
      {slides.length > 1 && (
        <div className="absolute top-4 right-4 z-[2] flex w-36 gap-1.5 md:top-6 md:right-6 md:w-48">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Mostrar ${s.name}`}
              aria-current={i === index}
              className="group/bar relative h-6 flex-1"
            >
              <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-ink/15">
                <span
                  key={i === index ? `on-${index}` : 'off'}
                  className={cn(
                    'block h-full origin-left rounded-full bg-ink/70',
                    i < index && 'scale-x-100',
                    i > index && 'scale-x-0',
                    i === index && !auto && 'scale-x-100',
                  )}
                  style={
                    {
                      // Los @keyframes «progress» viven en globals.css (registrados con --animate-progress).
                      ...(i === index && auto
                        ? {
                            animationName: 'progress',
                            animationDuration: `${INTERVAL}ms`,
                            animationTimingFunction: 'linear',
                            animationFillMode: 'both',
                            animationPlayState: paused ? 'paused' : 'running',
                          }
                        : {}),
                    } as React.CSSProperties
                  }
                  onAnimationEnd={i === index && auto ? next : undefined}
                />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
