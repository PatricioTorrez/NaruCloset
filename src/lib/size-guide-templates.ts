import type { SizeGuide } from '@/lib/size-guide';

/**
 * Plantillas para empezar una guía de tallas («Usar plantilla» en el editor).
 * Anillos y collares usan medidas estándar; las de ropa son de referencia y lo dicen en la nota.
 */
export type SizeGuideTemplate = { id: string; label: string; guide: SizeGuide };

const REFERENCE = 'Medidas de referencia: ajústalas a tus prendas.';

export const SIZE_GUIDE_TEMPLATES: SizeGuideTemplate[] = [
  {
    id: 'mujer',
    label: 'Ropa de mujer (busto, cintura, cadera)',
    guide: {
      unit: 'cm',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      rows: [
        { label: 'Busto', values: [82, 86, 92, 98, 104] },
        { label: 'Cintura', values: [64, 68, 74, 80, 86] },
        { label: 'Cadera', values: [88, 92, 98, 104, 110] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'hombre',
    label: 'Ropa de hombre (pecho, cintura, largo)',
    guide: {
      unit: 'cm',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      rows: [
        { label: 'Pecho', values: [92, 98, 104, 110, 116] },
        { label: 'Cintura', values: [78, 84, 90, 96, 102] },
        { label: 'Largo', values: [70, 72, 74, 76, 78] },
      ],
      note: REFERENCE,
    },
  },
  {
    id: 'pantalones',
    label: 'Pantalones y faldas (cintura, cadera, entrepierna)',
    guide: {
      unit: 'cm',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      rows: [
        { label: 'Cintura', values: [64, 68, 74, 80, 86] },
        { label: 'Cadera', values: [88, 92, 98, 104, 110] },
        { label: 'Entrepierna', values: [76, 77, 78, 79, 80] },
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
