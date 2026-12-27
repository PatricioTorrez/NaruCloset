'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

/** Compartir con el menú nativo del teléfono; en la computadora (sin Web Share) copia el enlace. */
export function ShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
      } catch {
        // El cliente canceló el menú: no es un error.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copia este enlace:', url);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={share}
        aria-label={`Compartir ${title}`}
        className="inline-flex size-12 items-center justify-center rounded-full border border-line bg-white transition-[transform,border-color] duration-150 hover:border-stone active:scale-95"
      >
        {copied ? <Check className="size-5 text-forest" aria-hidden /> : <Share2 className="size-5" strokeWidth={1.75} aria-hidden />}
      </button>
      <span className="sr-only" role="status">
        {copied ? 'Enlace copiado' : ''}
      </span>
      {copied && (
        <span className="pointer-events-none absolute top-full right-0 mt-2 rounded-md bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-white" aria-hidden>
          Enlace copiado
        </span>
      )}
    </>
  );
}
