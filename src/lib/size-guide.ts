import { z } from 'zod';

/**
 * Guía de tallas: tabla de medidas de una categoría que cada producto puede reemplazar (D-032).
 * Se guarda como JSONB en categories.size_guide / products.size_guide.
 */
export type SizeGuide = {
  unit: 'cm' | 'in' | 'mm';
  sizes: string[];
  rows: { label: string; values: (number | null)[] }[];
  note: string | null;
};

export type ProductFit = 'loose' | 'regular' | 'fitted';

export const FIT_LABEL: Record<ProductFit, string> = { loose: 'Holgado', regular: 'Regular', fitted: 'Ajustado' };

export const UNIT_LABEL: Record<SizeGuide['unit'], string> = { cm: 'cm', in: 'pulgadas', mm: 'mm' };

const measure = z
  .number({ error: 'Escriba un número.' })
  .finite()
  .min(0, 'No puede ser negativo.')
  .max(500, 'La medida es demasiado alta.')
  .transform((v) => Math.round(v * 10) / 10)
  .nullable();

export const sizeGuideSchema = z
  .object({
    unit: z.enum(['cm', 'in', 'mm']),
    sizes: z
      .array(z.string().trim().min(1).max(20))
      .min(1, 'Elija al menos una talla.')
      .max(12, 'Máximo 12 tallas.')
      .refine((s) => new Set(s).size === s.length, 'Hay tallas repetidas.'),
    rows: z
      .array(
        z.object({
          label: z.string().trim().min(1, 'Escriba el nombre de la medida.').max(30, 'Máximo 30 caracteres.'),
          values: z.array(measure),
        }),
      )
      .min(1, 'Agregue al menos una medida.')
      .max(12, 'Máximo 12 medidas.'),
    note: z
      .string()
      .trim()
      .max(200, 'Máximo 200 caracteres.')
      .nullable()
      .optional()
      .transform((v) => (v ? v : null)),
  })
  .refine((g) => g.rows.every((r) => r.values.length === g.sizes.length), {
    path: ['rows'],
    message: 'Cada medida debe tener un valor (o vacío) por talla.',
  });

function parse(value: unknown): SizeGuide | null {
  const r = sizeGuideSchema.safeParse(value);
  return r.success ? r.data : null;
}

/** La guía del producto si es válida; si no, la de su categoría; si no, ninguna. */
export function resolveSizeGuide(own: unknown, category: unknown): SizeGuide | null {
  return parse(own) ?? parse(category);
}
