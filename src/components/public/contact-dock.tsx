'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { ChannelIcon } from '@/components/brand/channel-icon';
import type { ContactChannel } from '@/lib/contact';
import { cn } from '@/lib/cn';

const round =
  'flex size-14 items-center justify-center rounded-full bg-forest text-white shadow-[var(--shadow-float)] transition-[background-color,transform] duration-200 hover:bg-forest-hover active:scale-[0.96]';

/**
 * Botón flotante para escribirle a la tienda. Con un solo canal abre el chat directo; con varios, despliega la lista.
 * En la página de producto del teléfono no aparece: ahí la barra fija ya lleva el pedido (D-033).
 */
export function ContactDock({ channels }: { channels: ContactChannel[] }) {
  const pathname = usePathname();
  // Guarda la ruta en la que se abrió: al cambiar de página se cierra solo.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpenOn(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpenOn(null);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (channels.length === 0) return null;
  const [first] = channels;

  return (
    <div
      ref={ref}
      className={cn(
        'fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-3 md:right-6 md:bottom-6',
        pathname.startsWith('/producto/') && 'max-md:hidden',
      )}
    >
      {channels.length === 1 ? (
        <a href={first.href} target="_blank" rel="noopener noreferrer" aria-label={`Escríbenos por ${first.label}`} className={round}>
          <ChannelIcon channel={first.key} className="size-7" />
        </a>
      ) : (
        <>
          {open && (
            <ul id="contact-dock" className="animate-fade-in flex flex-col gap-1 rounded-xl border border-line bg-white p-2 shadow-[var(--shadow-float)]">
              {channels.map((c) => (
                <li key={c.key}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpenOn(null)}
                    className="flex h-12 items-center gap-3 rounded-md px-3 pr-5 font-medium transition-colors duration-150 hover:bg-sage-soft"
                  >
                    <ChannelIcon channel={c.key} className="size-6 text-forest" />
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <button
            ref={button}
            type="button"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="contact-dock"
            aria-label={open ? 'Cerrar opciones de contacto' : 'Escríbenos'}
            className={round}
          >
            {open ? <X className="size-6" aria-hidden /> : <MessageCircle className="size-7" strokeWidth={1.75} aria-hidden />}
          </button>
        </>
      )}
    </div>
  );
}
