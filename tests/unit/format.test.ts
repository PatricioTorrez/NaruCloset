import { describe, expect, it } from 'vitest';
import { effectivePrice, formatBytes, formatPrice, freeSlug, productMessage, slugify, whatsappLink } from '@/lib/format';
import { friendlyError } from '@/lib/errors';

describe('formatPrice', () => {
  it('formatea en pesos mexicanos', () => {
    expect(formatPrice(1299.5).replace(/\s/g, ' ')).toBe('$1,299.50');
    expect(formatPrice('450')).toBe('$450.00');
    expect(formatPrice(null)).toBe('');
  });
});

describe('freeSlug', () => {
  it('usa el nombre y numera si ya está ocupado', () => {
    expect(freeSlug('Blusa de Lino', [], 'producto')).toBe('blusa-de-lino');
    expect(freeSlug('Blusa de Lino', ['blusa-de-lino', 'blusa-de-lino-2'], 'producto')).toBe('blusa-de-lino-3');
  });
  it('un nombre sin letras usa el respaldo y nunca pasa de 80', () => {
    expect(freeSlug('¡¡!!', [], 'producto')).toBe('producto');
    expect(freeSlug('a'.repeat(120), ['a'.repeat(74)], 'producto').length).toBeLessThanOrEqual(80);
  });
});

it('formatBytes', () => {
  expect(formatBytes(860_160)).toBe('840 KB');
  expect(formatBytes(3_355_443)).toBe('3.2 MB');
});

describe('slugify', () => {
  it('quita acentos, espacios y símbolos', () => {
    expect(slugify('Sudadera Básica  Niño')).toBe('sudadera-basica-nino');
    expect(slugify('  ¡Oferta! 50%  ')).toBe('oferta-50');
    expect(slugify('ÁÉÍÓÚ ñ')).toBe('aeiou-n');
  });
});

describe('effectivePrice', () => {
  it('usa el precio promocional cuando existe', () => {
    expect(effectivePrice(500, 399)).toBe(399);
    expect(effectivePrice(500, null)).toBe(500);
  });
});

describe('whatsappLink', () => {
  it('limpia el número y codifica el mensaje', () => {
    expect(whatsappLink('+52 55 1234 5678', 'Hola, ¿tienen talla M?')).toBe(
      'https://wa.me/525512345678?text=Hola%2C%20%C2%BFtienen%20talla%20M%3F',
    );
  });
});

describe('productMessage', () => {
  const p = { name: 'Blusa', url: 'https://x.mx/producto/blusa', price: 100, color: 'Negro', hasSizes: true, soldOut: false };
  it('con talla pregunta si está disponible e incluye el enlace', () => {
    expect(productMessage({ ...p, size: 'M' })).toBe(
      ['Hola, ¿está disponible esta prenda?', 'Blusa', 'Color: Negro', 'Talla: M', `Precio: ${formatPrice(100)}`, p.url].join('\n'),
    );
  });
  it('sin talla pregunta por las tallas', () => {
    const m = productMessage(p);
    expect(m).toContain('¿Qué tallas tienen disponibles?');
    expect(m).not.toContain('Talla:');
    expect(m).toContain(p.url);
  });
  it('agotado pregunta si volverá', () => expect(productMessage({ ...p, size: 'M', soldOut: true })).toContain('¿volverán a tener'));
});

describe('friendlyError', () => {
  it('traduce códigos de las funciones de inventario', () => {
    expect(friendlyError({ message: 'insufficient_stock' })).toMatch(/existencias suficientes/);
    expect(friendlyError({ message: 'invalid_input', details: 'El motivo es obligatorio.' })).toBe(
      'El motivo es obligatorio.',
    );
    expect(friendlyError({ code: '23505', message: 'duplicate key' })).toMatch(/Ya existe/);
    expect(friendlyError({ message: 'algo raro' })).toMatch(/Ocurrió un error/);
  });
});

describe('lowStockLabel', () => {
  it('solo avisa con 1 a umbral piezas', async () => {
    const { lowStockLabel } = await import('@/lib/format');
    expect(lowStockLabel(0, 2)).toBeNull();
    expect(lowStockLabel(1, 2)).toBe('Queda 1');
    expect(lowStockLabel(2, 2)).toBe('Quedan 2');
    expect(lowStockLabel(3, 2)).toBeNull();
  });
});
