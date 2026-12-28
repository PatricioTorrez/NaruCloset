import { describe, expect, it } from 'vitest';
import { sizeGuideSchema } from '@/lib/size-guide';
import { SIZE_GUIDE_TEMPLATES, isSizedClothing, referenceGuide } from '@/lib/size-guide-templates';
import { discountPercent } from '@/lib/discount';
import { formatPrice } from '@/lib/format';
import {
  LIST_KEY,
  LIST_MAX,
  RECENT_KEY,
  addToList,
  isSaved,
  listMessage,
  pushRecent,
  readList,
  readRecent,
  removeFromList,
  updateListItem,
} from '@/lib/saved-lists';

const id = (n: number) => `00000000-0000-4000-a000-${String(n).padStart(12, '0')}`;

function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data };
}

describe('plantillas de guía', () => {
  it('todas pasan la validación de la guía', () => {
    for (const t of SIZE_GUIDE_TEMPLATES) expect(sizeGuideSchema.safeParse(t.guide).success, t.id).toBe(true);
  });
  it('anillos va en milímetros con tallas 5 a 10', () => {
    const rings = SIZE_GUIDE_TEMPLATES.find((t) => t.id === 'anillos')!;
    expect(rings.guide.unit).toBe('mm');
    expect(rings.guide.sizes).toEqual(['5', '6', '7', '8', '9', '10']);
  });
});

describe('guía de referencia por producto', () => {
  const byId = (id: string) => SIZE_GUIDE_TEMPLATES.find((t) => t.id === id)!.guide;
  it('elige según público, categoría y tipo de talla', () => {
    expect(referenceGuide('women', 'blusas', ['S', 'M'])).toBe(byId('mujer-arriba'));
    expect(referenceGuide('women', 'vestidos', ['M'])).toBe(byId('mujer-vestidos'));
    expect(referenceGuide('women', 'pantalones', ['7', '9'])).toBe(byId('mujer-jeans'));
    expect(referenceGuide('men', 'camisas', ['L'])).toBe(byId('hombre-arriba'));
    expect(referenceGuide('men', 'pantalones', ['M'])).toBe(byId('hombre-abajo'));
    expect(referenceGuide('men', 'pantalones', ['32'])).toBe(byId('hombre-pantalones'));
  });
  it('no inventa guía para unisex, unitalla ni categorías sin talla de cuerpo', () => {
    expect(referenceGuide('unisex', 'playeras', ['M'])).toBeNull();
    expect(referenceGuide('women', 'sueteres', ['Unitalla'])).toBeNull();
    expect(referenceGuide('women', 'calzado', ['5'])).toBeNull();
    expect(isSizedClothing('joyeria')).toBe(false);
  });
});

describe('discountPercent', () => {
  it('redondea al entero', () => expect(discountPercent(1090, 890)).toBe(18));
  it('sin descuento devuelve null', () => {
    expect(discountPercent(500, 500)).toBeNull();
    expect(discountPercent(500, 620)).toBeNull();
    expect(discountPercent(0, 10)).toBeNull();
  });
});

describe('Mi lista', () => {
  it('JSON corrupto o ajeno se lee como lista vacía', () => {
    const s = memory();
    s.setItem(LIST_KEY, '{no es json');
    expect(readList(s)).toEqual([]);
    s.setItem(LIST_KEY, JSON.stringify([{ productId: 'x' }, 5, null]));
    expect(readList(s)).toEqual([]);
  });

  it('sin almacenamiento disponible no truena', () => {
    expect(readList(null)).toEqual([]);
    expect(addToList({ productId: id(1), colorId: null, sizeId: null }, null)).toBe(true);
  });

  it('agrega al principio, no duplica la misma combinación y quita', () => {
    const s = memory();
    addToList({ productId: id(1), colorId: id(9), sizeId: null }, s, 1);
    addToList({ productId: id(2), colorId: null, sizeId: null }, s, 2);
    addToList({ productId: id(1), colorId: id(9), sizeId: null }, s, 3);
    expect(readList(s).map((x) => x.productId)).toEqual([id(1), id(2)]);
    expect(isSaved(readList(s), id(1))).toBe(true);
    expect(isSaved(readList(s), id(1), id(8))).toBe(false);
    removeFromList({ productId: id(1), colorId: id(9), sizeId: null }, s);
    expect(readList(s).map((x) => x.productId)).toEqual([id(2)]);
  });

  it('se llena en 30', () => {
    const s = memory();
    for (let i = 1; i <= LIST_MAX; i++) expect(addToList({ productId: id(i), colorId: null, sizeId: null }, s)).toBe(true);
    expect(addToList({ productId: id(99), colorId: null, sizeId: null }, s)).toBe(false);
    expect(readList(s)).toHaveLength(LIST_MAX);
  });

  it('elegir talla en una prenda guardada no deja duplicados', () => {
    const s = memory();
    addToList({ productId: id(1), colorId: id(9), sizeId: id(5) }, s, 1);
    addToList({ productId: id(1), colorId: id(9), sizeId: null }, s, 2);
    updateListItem({ productId: id(1), colorId: id(9), sizeId: null }, { sizeId: id(5) }, s);
    expect(readList(s)).toHaveLength(1);
  });
});

describe('Vistos recientemente', () => {
  it('el más reciente al frente, sin duplicados y con tope de 12', () => {
    const s = memory();
    for (let i = 1; i <= 14; i++) pushRecent(id(i), s);
    pushRecent(id(5), s);
    const r = readRecent(s);
    expect(r).toHaveLength(12);
    expect(r[0]).toBe(id(5));
    expect(new Set(r).size).toBe(12);
  });
  it('ignora valores inválidos', () => {
    const s = memory();
    s.setItem(RECENT_KEY, JSON.stringify(['x', id(1), id(1)]));
    expect(readRecent(s)).toEqual([id(1)]);
  });
});

describe('listMessage', () => {
  it('arma el mensaje con renglones numerados y total', () => {
    const msg = listMessage([
      { name: 'Blusa de lino', color: 'Beige', size: 'M', price: 590 },
      { name: 'Falda plisada', color: 'Negro', size: 'S', price: 450 },
    ]);
    expect(msg).toBe(
      [
        'Hola, quiero apartar estas prendas de Naru Closet:',
        `1. Blusa de lino — Beige, talla M — ${formatPrice(590)}`,
        `2. Falda plisada — Negro, talla S — ${formatPrice(450)}`,
        `Total: ${formatPrice(1040)}`,
      ].join('\n'),
    );
  });
});

describe('eventos de Mi lista', () => {
  it('showToast y openListSheet despachan sus eventos', async () => {
    const { showToast, openListSheet, TOAST_EVENT, OPEN_LIST_EVENT } = await import('@/lib/saved-lists');
    const target = new EventTarget();
    const g = globalThis as unknown as { window?: unknown };
    const prev = g.window;
    g.window = target;
    const seen: unknown[] = [];
    target.addEventListener(TOAST_EVENT, (e) => seen.push((e as CustomEvent).detail));
    target.addEventListener(OPEN_LIST_EVENT, () => seen.push('open'));
    try {
      showToast('Guardaste «Blusa»', 'list');
      openListSheet();
    } finally {
      g.window = prev;
    }
    expect(seen).toEqual([{ message: 'Guardaste «Blusa»', action: 'list' }, 'open']);
  });
});
