'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { SizeGuideEditor } from '@/components/admin/size-guide-editor';
import { SizeGuideTable } from '@/components/size-guide-table';
import { saveSizeGuide } from '@/lib/actions/catalog';
import { resolveSizeGuide } from '@/lib/size-guide';

/** Guía del producto: usa la de su categoría o medidas propias que la reemplazan. */
export function ProductSizeGuide({
  productId,
  own,
  categoryName,
  categoryGuide,
  sizes,
}: {
  productId: string;
  own: unknown;
  categoryName: string;
  categoryGuide: unknown;
  sizes: { id: string; name: string }[];
}) {
  const router = useRouter();
  const ownGuide = resolveSizeGuide(own, null);
  const catGuide = resolveSizeGuide(categoryGuide, null);
  const [editing, setEditing] = useState(Boolean(ownGuide));

  if (editing) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">Estas medidas reemplazan la guía de {categoryName} solo en este producto.</p>
        <SizeGuideEditor
          initial={ownGuide ?? catGuide}
          sizes={sizes}
          saveLabel="Guardar medidas propias"
          onSave={async (g) => {
            const r = await saveSizeGuide('product', productId, g);
            if (r.ok) router.refresh();
            return r;
          }}
        />
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              if (ownGuide) {
                const r = await saveSizeGuide('product', productId, null);
                if (!r.ok) return;
                router.refresh();
              }
              setEditing(false);
            }}
          >
            {ownGuide ? `Volver a la guía de ${categoryName}` : 'Cancelar'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {catGuide ? (
        <>
          <p className="text-sm text-muted">Usa la guía de {categoryName}.</p>
          <SizeGuideTable guide={catGuide} />
        </>
      ) : (
        <p className="text-sm text-muted">
          {categoryName} no tiene guía de tallas. Puede crearla en Categorías o capturar medidas solo para este producto. Sin guía, el sitio no muestra el enlace.
        </p>
      )}
      <div>
        <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
          Usar medidas propias
        </Button>
      </div>
    </div>
  );
}
