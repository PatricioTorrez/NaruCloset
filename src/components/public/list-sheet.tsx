'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dialog } from '@/components/ui/dialog';
import { OPEN_LIST_EVENT } from '@/lib/saved-lists';
import { MyList } from './my-list';

/** Mi lista como panel lateral (se abre con `openListSheet()`); `/mi-lista` sigue siendo la página completa. */
export function ListSheet({ whatsapp, storeName }: { whatsapp: string | null; storeName: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_LIST_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_LIST_EVENT, onOpen);
  }, []);

  const close = () => setOpen(false);

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Mi lista"
      variant="side"
      footer={
        <Link href="/mi-lista" onClick={close} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
          Abrir Mi lista en página completa
        </Link>
      }
    >
      {open && <MyList whatsapp={whatsapp} storeName={storeName} layout="sheet" onNavigate={close} />}
    </Dialog>
  );
}
