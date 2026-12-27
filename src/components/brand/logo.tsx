import Image from 'next/image';
import { cn } from '@/lib/cn';

/**
 * Logotipo de la marca (gato + «Naru»), entregado por el dueño en public/images (2026-11-30).
 * Las versiones de public/brand están recortadas al contorno del dibujo. El tamaño se controla con la altura
 * (`h-*`); el ancho se ajusta solo.
 */
export function Logo({ className, name = 'Naru Closet', priority = false }: { className?: string; name?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/naru-wordmark.svg"
      alt={name}
      width={776}
      height={332}
      preload={priority}
      className={cn('h-9 w-auto select-none', className)}
      draggable={false}
    />
  );
}

/** Versión completa: gato + «Naru» + «CLOSET». */
export function LogoStacked({ className, name = 'Naru Closet', priority = false }: { className?: string; name?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/naru-logo.svg"
      alt={name}
      width={776}
      height={398}
      preload={priority}
      className={cn('h-24 w-auto select-none', className)}
      draggable={false}
    />
  );
}

/** Solo el gato con la N (ícono). */
export function LogoMark({ className, name = 'Naru Closet' }: { className?: string; name?: string }) {
  return (
    <Image
      src="/brand/naru-mark.svg"
      alt={name}
      width={480}
      height={480}
      className={cn('size-10 select-none', className)}
      draggable={false}
    />
  );
}
