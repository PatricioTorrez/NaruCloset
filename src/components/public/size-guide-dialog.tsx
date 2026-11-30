'use client';

import { useState } from 'react';
import { Ruler } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { SizeGuideTable } from '@/components/size-guide-table';
import type { SizeGuide } from '@/lib/size-guide';

/** Enlace «Guía de tallas» junto al selector de talla; abre la tabla con la talla elegida resaltada. */
export function SizeGuideDialog({ guide, highlight }: { guide: SizeGuide; highlight: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-espresso underline underline-offset-4 hover:text-mocha"
      >
        <Ruler className="size-4" aria-hidden />
        Guía de tallas
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Guía de tallas" variant="sheet">
        <SizeGuideTable guide={guide} highlight={highlight} />
      </Dialog>
    </>
  );
}
