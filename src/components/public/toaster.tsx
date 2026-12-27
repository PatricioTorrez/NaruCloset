'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { TOAST_EVENT, openListSheet, type ToastDetail } from '@/lib/saved-lists';
import { cn } from '@/lib/cn';

const DURATION = 4000;

/** Aviso breve abajo al centro (p. ej. «Guardaste …»). Se dispara con `showToast()`. */
export function Toaster() {
  const [toast, setToast] = useState<(ToastDetail & { id: number }) | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastDetail>).detail;
      setToast({ ...detail, id: Date.now() });
      setVisible(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setVisible(false), DURATION);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      clearTimeout(timer.current);
    };
  }, []);

  const hide = () => setVisible(false);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-4 rounded-lg bg-forest px-4 py-3 text-[0.9375rem] text-white shadow-[var(--shadow-float)] md:bottom-6',
        'transition-[opacity,transform] duration-200 ease-[var(--ease-out-soft)]',
        visible ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
      )}
    >
      {toast && (
        <>
          <span key={toast.id}>{toast.message}</span>
          {toast.action === 'list' && (
            <>
              {/* En escritorio abre el panel lateral; en teléfono, la página. */}
              <button
                type="button"
                onClick={() => {
                  hide();
                  openListSheet();
                }}
                className="hidden shrink-0 text-pistachio underline underline-offset-4 md:inline"
              >
                Ver lista
              </button>
              <Link href="/mi-lista" onClick={hide} className="shrink-0 text-pistachio underline underline-offset-4 md:hidden">
                Ver lista
              </Link>
            </>
          )}
        </>
      )}
    </div>
  );
}
