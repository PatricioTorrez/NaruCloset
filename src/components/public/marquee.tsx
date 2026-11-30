import { cn } from '@/lib/cn';

/**
 * Franja de texto que corre de forma continua (decorativa, aria-hidden). El contenido se duplica para que el
 * ciclo no tenga cortes; se pausa al pasar el mouse y queda quieta con «reducir movimiento».
 */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;
  const row = (copy: number) => (
    <ul className="flex shrink-0 items-center" aria-hidden key={copy}>
      {items.map((t, i) => (
        <li key={`${copy}-${i}`} className="flex items-center">
          <span className="px-6 whitespace-nowrap">{t}</span>
          <span className="text-[0.625rem] text-gold" aria-hidden>
            ◆
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn('group/marquee overflow-hidden border-b border-line py-4', className)} aria-hidden>
      <div className="flex w-max motion-safe:animate-marquee group-hover/marquee:[animation-play-state:paused]">
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
}
