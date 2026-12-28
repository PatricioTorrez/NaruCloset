import type { ReactNode } from 'react';
import { Sprig, Star } from '@/components/brand/decor';

/** Encabezado de las páginas interiores: bloque salvia claro con una curva pistache y una rama. */
export function PageHeading({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative isolate mb-8 overflow-hidden rounded-2xl bg-sage-soft px-5 py-8 md:mb-10 md:px-12 md:py-12">
      <span className="absolute -right-16 -bottom-28 -z-10 h-56 w-72 rounded-[58%_42%_38%_62%/52%_60%_40%_48%] bg-pistachio/70 md:-right-10 md:h-72 md:w-[26rem]" aria-hidden />
      <Sprig className="absolute -z-10 text-forest/45 max-md:-top-6 max-md:right-4 max-md:h-24 max-md:rotate-[200deg] md:right-16 md:-bottom-6 md:h-44 md:rotate-12" />
      <h1 className="font-display flex items-start gap-2 text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.08] text-balance">
        {title}
        <Star className="mt-1 size-3.5 shrink-0 md:size-4" />
      </h1>
      {intro && <p className="mt-3 max-w-[52ch] text-ink/80 md:max-w-[58ch]">{intro}</p>}
      {children}
    </header>
  );
}
