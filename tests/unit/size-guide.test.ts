import { describe, expect, it } from 'vitest';
import { resolveSizeGuide, sizeGuideSchema, type SizeGuide } from '@/lib/size-guide';

const guide: SizeGuide = {
  unit: 'cm',
  sizes: ['S', 'M', 'L'],
  rows: [{ label: 'Busto', values: [88, 94, null] }],
  note: null,
};

describe('sizeGuideSchema', () => {
  it('acepta una guía válida, redondea a un decimal y convierte la nota vacía en null', () => {
    const r = sizeGuideSchema.safeParse({ ...guide, rows: [{ label: ' Busto ', values: [88.25, 94, null] }], note: '  ' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.rows[0]).toEqual({ label: 'Busto', values: [88.3, 94, null] });
      expect(r.data.note).toBeNull();
    }
  });

  it('rechaza filas con distinta cantidad de valores que de tallas', () => {
    expect(sizeGuideSchema.safeParse({ ...guide, rows: [{ label: 'Busto', values: [88, 94] }] }).success).toBe(false);
  });

  it('rechaza más de 12 tallas, tallas repetidas y medidas fuera de rango', () => {
    const many = Array.from({ length: 13 }, (_, i) => `T${i}`);
    expect(sizeGuideSchema.safeParse({ ...guide, sizes: many, rows: [{ label: 'Busto', values: many.map(() => 1) }] }).success).toBe(false);
    expect(sizeGuideSchema.safeParse({ ...guide, sizes: ['S', 'S', 'L'] }).success).toBe(false);
    expect(sizeGuideSchema.safeParse({ ...guide, rows: [{ label: 'Busto', values: [88, 501, null] }] }).success).toBe(false);
  });

  it('rechaza una guía sin filas', () => {
    expect(sizeGuideSchema.safeParse({ ...guide, rows: [] }).success).toBe(false);
  });
});

describe('resolveSizeGuide', () => {
  const own: SizeGuide = { ...guide, rows: [{ label: 'Largo', values: [60, 62, 64] }] };

  it('la guía del producto manda sobre la de la categoría', () => {
    expect(resolveSizeGuide(own, guide)).toEqual(own);
  });

  it('sin guía propia (o inválida) usa la de la categoría', () => {
    expect(resolveSizeGuide(null, guide)).toEqual(guide);
    expect(resolveSizeGuide({ unit: 'cm' }, guide)).toEqual(guide);
  });

  it('sin ninguna guía devuelve null', () => {
    expect(resolveSizeGuide(null, null)).toBeNull();
    expect(resolveSizeGuide(undefined, [])).toBeNull();
  });
});
