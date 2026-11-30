import { describe, expect, it } from 'vitest';
import { catalogHref, parseCatalogParams, removeFilterHref } from '@/lib/catalog-params';

const S1 = '0b0f7d2e-3c1a-4c55-9d9e-2f4b6a7c8d90';
const S2 = '1b0f7d2e-3c1a-4c55-9d9e-2f4b6a7c8d91';
const C1 = '2b0f7d2e-3c1a-4c55-9d9e-2f4b6a7c8d92';

describe('parseCatalogParams: precio', () => {
  it('lee min y max en pesos enteros', () => {
    const q = parseCatalogParams({ min: '200', max: '800' });
    expect(q.priceMin).toBe(200);
    expect(q.priceMax).toBe(800);
  });

  it('ignora valores inválidos o negativos', () => {
    const q = parseCatalogParams({ min: 'abc', max: '-5' });
    expect(q.priceMin).toBeUndefined();
    expect(q.priceMax).toBeUndefined();
  });

  it('intercambia min y max si vienen al revés', () => {
    const q = parseCatalogParams({ min: '900', max: '100' });
    expect([q.priceMin, q.priceMax]).toEqual([100, 900]);
  });

  it('catalogHref conserva el rango de precio', () => {
    expect(catalogHref('/catalogo', parseCatalogParams({ min: '200', max: '800' }), 1)).toBe('/catalogo?min=200&max=800');
  });
});

describe('removeFilterHref', () => {
  const q = parseCatalogParams({
    q: 'blusa',
    orden: 'price_asc',
    categoria: 'blusas',
    talla: [S1, S2],
    color: C1,
    min: '200',
    max: '800',
    disponible: '1',
    pagina: '3',
  });

  it('quitar una talla deja la otra, conserva búsqueda y orden, y vuelve a la página 1', () => {
    const href = removeFilterHref('/catalogo', q, { kind: 'size', id: S1 });
    const sp = new URL(href, 'http://x').searchParams;
    expect(sp.getAll('talla')).toEqual([S2]);
    expect(sp.get('q')).toBe('blusa');
    expect(sp.get('orden')).toBe('price_asc');
    expect(sp.has('pagina')).toBe(false);
  });

  it('quitar el precio borra min y max', () => {
    const sp = new URL(removeFilterHref('/catalogo', q, { kind: 'price' }), 'http://x').searchParams;
    expect(sp.has('min')).toBe(false);
    expect(sp.has('max')).toBe(false);
    expect(sp.get('categoria')).toBe('blusas');
  });

  it('quitar categoría, color y disponible', () => {
    const noCat = new URL(removeFilterHref('/catalogo', q, { kind: 'category' }), 'http://x').searchParams;
    expect(noCat.has('categoria')).toBe(false);
    const noColor = new URL(removeFilterHref('/catalogo', q, { kind: 'color', id: C1 }), 'http://x').searchParams;
    expect(noColor.has('color')).toBe(false);
    const noAvail = new URL(removeFilterHref('/catalogo', q, { kind: 'available' }), 'http://x').searchParams;
    expect(noAvail.has('disponible')).toBe(false);
  });
});
