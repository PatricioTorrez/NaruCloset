import type { SizeGuide } from '@/lib/size-guide';

/**
 * Plantillas de medidas (D-045). Se usan en el editor («Usar plantilla»), en /guia-de-tallas y como respaldo
 * en la ficha de un producto que no tiene guía propia ni de categoría.
 *
 * Las de ropa son medidas del CUERPO tomadas de guías publicadas (consultadas el 2026-12-28). Cuando la fuente da
 * un rango se guarda su punto medio, redondeado al centímetro:
 *  - Mujer: Levi's México, https://www.levi.com.mx/guia-de-tallas (tablas de tops, y de cintura y cadera por talla de jeans).
 *  - Hombre, arriba y entrepierna: Smartwool, https://www.smartwool.com/en-us/pages/mens-clothing-size-chart
 *  - Hombre, abajo por letra: Under Armour México, https://www.underarmour.com.mx/es-mx/t/sizechart-men-bottoms.html
 *  - Hombre, pantalón por número: PDMX Jeans, https://pantalonesdemezclilla.mx/pages/guia-de-tallas
 */
export type SizeGuideTemplate = {
  id: string;
  label: string;
  guide: SizeGuide;
  /** Solo ropa: dónde aparece en /guia-de-tallas. */
  page?: { audience: 'women' | 'men'; title: string; hint: string };
};

const REFERENCE = 'Medidas del cuerpo, como referencia general: cada prenda puede variar unos centímetros. Entre dos tallas, elige la mayor.';

export const SIZE_GUIDE_TEMPLATES: SizeGuideTemplate[] = [
  {
    id: 'mujer-arriba',
    label: 'Mujer: blusas, playeras y abrigos',
    page: { audience: 'women', title: 'Prendas de arriba', hint: 'Blusas, playeras, camisas, suéteres, sudaderas y abrigos' },
    guide: {
      unit: 'cm',
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        { label: 'Busto', values: [84, 89, 94, 100, 108, 115] },
        { label: 'Cintura', values: [66, 71, 76, 83, 90, 99] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'mujer-vestidos',
    label: 'Mujer: vestidos',
    page: { audience: 'women', title: 'Vestidos', hint: 'Fíjate primero en la medida donde el vestido va más ceñido' },
    guide: {
      unit: 'cm',
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        { label: 'Busto', values: [84, 89, 94, 100, 108, 115] },
        { label: 'Cintura', values: [66, 71, 76, 83, 90, 99] },
        { label: 'Cadera', values: [91, 97, 102, 108, 116, 123] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'mujer-abajo',
    label: 'Mujer: pantalones, faldas y shorts (letra)',
    page: { audience: 'women', title: 'Pantalones, faldas y shorts', hint: 'Tallas por letra' },
    guide: {
      unit: 'cm',
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        { label: 'Cintura', values: [66, 71, 76, 83, 90, 99] },
        { label: 'Cadera', values: [91, 97, 102, 108, 116, 123] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'mujer-jeans',
    label: 'Mujer: jeans y pantalones (1 a 17)',
    page: { audience: 'women', title: 'Jeans y pantalones por número', hint: 'Tallas 1 a 17; la numeración cambia mucho entre fabricantes' },
    guide: {
      unit: 'cm',
      sizes: ['1', '3', '5', '7', '9', '11', '13', '15', '17'],
      rows: [
        { label: 'Cintura', values: [66, 69, 72, 74, 77, 79, 83, 87, 90] },
        { label: 'Cadera', values: [89, 91.5, 94, 96.5, 99, 101, 105, 109, 113] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'hombre-arriba',
    label: 'Hombre: playeras, camisas y abrigos',
    page: { audience: 'men', title: 'Prendas de arriba', hint: 'Playeras, camisas, suéteres, sudaderas y abrigos' },
    guide: {
      unit: 'cm',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        { label: 'Pecho', values: [92, 99, 107, 115, 122] },
        { label: 'Cintura', values: [74, 81, 89, 97, 104] },
        { label: 'Nuca a muñeca', values: [80, 83, 85, 88, 90] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'hombre-abajo',
    label: 'Hombre: pantalones y shorts (letra)',
    page: { audience: 'men', title: 'Pantalones y shorts', hint: 'Tallas por letra' },
    guide: {
      unit: 'cm',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        { label: 'Cintura', values: [72, 79, 89, 99, 109] },
        { label: 'Cadera', values: [88, 96, 105, 115, 125] },
        { label: 'Entrepierna', values: [77, 80, 83, 85, 88] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'hombre-pantalones',
    label: 'Hombre: jeans y pantalones (28 a 42)',
    page: { audience: 'men', title: 'Jeans y pantalones por número', hint: 'El número es la cintura en pulgadas' },
    guide: {
      unit: 'cm',
      sizes: ['28', '30', '32', '34', '36', '38', '40', '42'],
      rows: [
        { label: 'Cintura', values: [71, 76, 81, 86, 91, 97, 102, 107] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'anillos',
    label: 'Anillos (mm)',
    guide: {
      unit: 'mm',
      sizes: ['5', '6', '7', '8', '9', '10'],
      rows: [
        { label: 'Diámetro interior', values: [15.7, 16.5, 17.3, 18.1, 18.9, 19.8] },
        { label: 'Circunferencia', values: [49.3, 51.9, 54.4, 57, 59.5, 62.1] },
      ],
      note: 'Mide el diámetro interior de un anillo que te quede bien.',
    },
  },
  {
    id: 'collares',
    label: 'Collares (largo en cm)',
    guide: {
      unit: 'cm',
      sizes: ['Gargantilla', 'Princesa', 'Matiné', 'Ópera'],
      rows: [{ label: 'Largo', values: [40, 45, 55, 75] }],
      note: 'Gargantilla: al cuello. Princesa: en la clavícula. Matiné: sobre el pecho. Ópera: a la altura del busto.',
    },
  },
  {
    id: 'pulseras',
    label: 'Pulseras (largo en cm)',
    guide: {
      unit: 'cm',
      sizes: ['S', 'M', 'L'],
      rows: [{ label: 'Largo', values: [16.5, 18, 19.5] }],
      note: 'Mide tu muñeca y suma 1 a 2 cm para que quede cómoda.',
    },
  },
];

const TOPS = ['abrigos', 'blusas', 'playeras', 'camisas', 'sueteres', 'sudaderas'];
const BOTTOMS = ['faldas', 'pantalones', 'shorts'];

/** Categorías de ropa con tallas de cuerpo (no calzado, accesorios ni joyería). */
export function isSizedClothing(categorySlug: string): boolean {
  return TOPS.includes(categorySlug) || BOTTOMS.includes(categorySlug) || categorySlug === 'vestidos';
}

/**
 * Guía de referencia para un producto sin guía propia ni de categoría. Devuelve null si no hay una que le quede:
 * prendas unisex (las medidas cambian entre mujer y hombre), unitalla u otras categorías.
 */
export function referenceGuide(audience: 'women' | 'men' | 'unisex', categorySlug: string, sizeNames: string[]): SizeGuide | null {
  if (audience === 'unisex' || !isSizedClothing(categorySlug)) return null;
  const ids =
    audience === 'women'
      ? categorySlug === 'vestidos'
        ? ['mujer-vestidos']
        : TOPS.includes(categorySlug)
          ? ['mujer-arriba']
          : ['mujer-abajo', 'mujer-jeans']
      : TOPS.includes(categorySlug)
        ? ['hombre-arriba']
        : BOTTOMS.includes(categorySlug)
          ? ['hombre-abajo', 'hombre-pantalones']
          : [];
  return SIZE_GUIDE_TEMPLATES.find((t) => ids.includes(t.id) && t.guide.sizes.some((s) => sizeNames.includes(s)))?.guide ?? null;
}
