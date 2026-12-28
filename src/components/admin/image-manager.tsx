'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Star } from 'lucide-react';
import {
  deleteProductImage,
  reorderImages,
  setPrimaryImage,
  updateProductImage,
} from '@/lib/actions/catalog';
import { uploadProductImage } from '@/lib/images/upload';
import { ACCEPTED_IMAGES } from '@/lib/images/process';
import { formatBytes } from '@/lib/format';
import { publicImageUrl } from '@/lib/env';
import { FormMessage } from '@/components/ui/form';
import { ColorSelect } from '@/components/admin/color-select';
import { Badge } from '@/components/ui/misc';
import { ConfirmAction } from '@/components/ui/confirm';

type Img = {
  id: string;
  storage_path: string;
  thumb_path: string;
  alt_text: string | null;
  color_id: string | null;
  sort_order: number;
  is_primary: boolean;
  width: number;
  height: number;
};

export function ImageManager({
  productId,
  productName,
  images,
  colors,
  uploadColorId = null,
  inputId = 'image-upload',
  uploadLabel = 'Subir fotografías',
}: {
  productId: string;
  productName: string;
  images: Img[];
  colors: { id: string; name: string; hex?: string }[];
  /** Color con el que se etiquetan las fotos nuevas (null = generales). */
  uploadColorId?: string | null;
  inputId?: string;
  uploadLabel?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  async function upload(files: FileList) {
    setMsg(null);
    let done = 0;
    let before = 0;
    let after = 0;
    const formats = new Set<string>();
    for (const file of Array.from(files).slice(0, 10)) {
      try {
        const r = await uploadProductImage(file, { productId, alt: productName, colorId: uploadColorId, onProgress: setProgress });
        done += 1;
        before += r.before;
        after += r.after;
        formats.add(r.format);
      } catch (e) {
        setMsg({ tone: 'error', text: `${file.name}: ${e instanceof Error ? e.message : 'error desconocido'}` });
      }
    }
    setProgress(null);
    if (done > 0) {
      const saved = after < before ? ` (${Math.round((1 - after / before) * 100)} % menos)` : '';
      const text = `${done === 1 ? 'Fotografía agregada' : `${done} fotografías agregadas`} en ${[...formats].join(' y ')}: ${formatBytes(before)} → ${formatBytes(after)}${saved}.`;
      setMsg((m) => m ?? { tone: 'success', text });
      router.refresh();
    }
    if (inputRef.current) inputRef.current.value = '';
  }

  function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) setMsg({ tone: 'error', text: r.error ?? 'Error' });
      router.refresh();
    });
  }

  function move(index: number, dir: -1 | 1) {
    const ids = images.map((i) => i.id);
    const target = index + dir;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    run(() => reorderImages(productId, ids));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_IMAGES}
          multiple
          className="sr-only"
          id={inputId}
          onChange={(e) => e.target.files?.length && upload(e.target.files)}
          disabled={Boolean(progress)}
        />
        <label
          htmlFor={inputId}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-forest px-5 text-[0.9375rem] font-medium text-white hover:bg-forest-hover"
        >
          <ImagePlus className="size-4" aria-hidden />
          {uploadLabel}
        </label>
        <p className="text-sm text-muted">JPG, PNG, AVIF, GIF o WebP: se comprimen solas a WebP (alrededor de 250 KB o menos), sin recortar.</p>
      </div>
      {progress && <p role="status" className="text-sm text-muted">{progress}</p>}
      {msg && <FormMessage tone={msg.tone}>{msg.text}</FormMessage>}

      {images.length === 0 ? (
        <p className="text-sm text-muted">Sin fotografías. En el catálogo se mostrará un espacio neutro.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li key={img.id} className="flex flex-col gap-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-subtle/40">
                <Image src={publicImageUrl(img.thumb_path)!} alt={img.alt_text ?? ''} fill sizes="200px" className="object-cover" />
                {img.is_primary && (
                  <Badge tone="soldout" className="absolute top-2 left-2">
                    Principal
                  </Badge>
                )}
              </div>
              <div className="flex items-center justify-between gap-1">
                <div className="flex">
                  <IconBtn label="Mover antes" disabled={pending || i === 0} onClick={() => move(i, -1)}>
                    <ArrowLeft className="size-4" />
                  </IconBtn>
                  <IconBtn label="Mover después" disabled={pending || i === images.length - 1} onClick={() => move(i, 1)}>
                    <ArrowRight className="size-4" />
                  </IconBtn>
                  {!img.is_primary && (
                    <IconBtn label="Hacer principal" disabled={pending} onClick={() => run(() => setPrimaryImage(productId, img.id))}>
                      <Star className="size-4" />
                    </IconBtn>
                  )}
                </div>
                <ConfirmAction
                  trigger="Eliminar"
                  triggerVariant="ghost"
                  title="Eliminar fotografía"
                  description="Se borra del almacenamiento y del catálogo. Para reemplazarla, suba la nueva y elimine esta."
                  confirmLabel="Eliminar"
                  action={() => deleteProductImage(img.id)}
                  onDone={() => router.refresh()}
                />
              </div>
              {colors.length > 0 && (
                <div className="flex flex-col gap-1 text-xs text-muted">
                  Color de la foto
                  <ColorSelect
                    size="sm"
                    aria-label="Color de la foto"
                    value={img.color_id ?? ''}
                    onChange={(v) => run(() => updateProductImage(img.id, { color_id: v || null }))}
                    options={[{ value: '', label: 'Todos los colores' }, ...colors.map((c) => ({ value: c.id, label: c.name, hex: c.hex }))]}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex size-9 items-center justify-center rounded-md hover:bg-subtle/50 disabled:opacity-30"
    >
      {children}
    </button>
  );
}
