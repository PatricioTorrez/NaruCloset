const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export function formatPrice(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '';
  return mxn.format(typeof value === 'string' ? Number(value) : value);
}

/** Peso de un archivo: «840 KB», «3.2 MB». */
export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const DEFAULT_TIMEZONE = 'America/Mexico_City';

export function formatDateTime(value: string | Date, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(
    typeof value === 'string' ? new Date(value) : value,
  );
}

export function formatDate(value: string | Date, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeZone }).format(
    typeof value === 'string' ? new Date(value) : value,
  );
}

/** Convierte un texto en slug URL: "Sudadera Básica" → "sudadera-basica". */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Dirección de un producto o categoría a partir de su nombre; si ya está ocupada, agrega -2, -3… */
export function freeSlug(name: string, taken: Iterable<string>, fallback: string): string {
  const used = new Set(taken);
  const base = slugify(name).slice(0, 74).replace(/-+$/, '') || fallback;
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** true si la fecha ya pasó. */
export function isPast(value: string | null | undefined): boolean {
  return Boolean(value) && new Date(value as string).getTime() < Date.now();
}

export function effectivePrice(price: number, salePrice: number | null | undefined): number {
  return salePrice ?? price;
}

/** Enlace de WhatsApp con mensaje prellenado. El número va en formato E.164 (+52...). */
export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
}

/**
 * Mensaje de WhatsApp desde la ficha: pregunta por lo que la persona eligió e incluye el enlace del producto.
 * Sin talla elegida pregunta por las tallas; si lo elegido está agotado, pregunta si volverá.
 */
export function productMessage(p: { name: string; url: string; price: number; color?: string | null; size?: string | null; hasSizes: boolean; soldOut: boolean }): string {
  const question = p.soldOut
    ? 'Hola, ¿volverán a tener disponible esta prenda?'
    : p.size || !p.hasSizes
      ? 'Hola, ¿está disponible esta prenda?'
      : 'Hola, me interesa esta prenda. ¿Qué tallas tienen disponibles?';
  return [question, p.name, p.color && `Color: ${p.color}`, p.size && `Talla: ${p.size}`, `Precio: ${formatPrice(p.price)}`, p.url].filter(Boolean).join('\n');
}

export const AUDIENCE_LABEL = { women: 'Mujer', men: 'Hombre', unisex: 'Unisex' } as const;

export const PAYMENT_LABEL = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  card: 'Tarjeta',
  other: 'Otro',
} as const;

export const SALE_STATUS_LABEL = {
  completed: 'Completada',
  partially_returned: 'Devolución parcial',
  returned: 'Devuelta',
  cancelled: 'Cancelada',
} as const;

export const RESERVATION_STATUS_LABEL = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  completed: 'Completado',
  cancelled: 'Cancelado',
  expired: 'Vencido',
} as const;

export const MOVEMENT_LABEL = {
  stock_entry: 'Entrada de mercancía',
  sale: 'Venta',
  sale_cancellation: 'Cancelación de venta',
  return: 'Devolución',
  reservation: 'Apartado',
  reservation_release: 'Liberación de apartado',
  manual_adjustment: 'Ajuste manual',
  admin_correction: 'Corrección administrativa',
} as const;

/** «Queda 1» / «Quedan N» cuando hay entre 1 y `threshold` piezas; si no, null. */
export function lowStockLabel(stock: number, threshold: number): string | null {
  if (stock <= 0 || stock > threshold) return null;
  return stock === 1 ? 'Queda 1' : `Quedan ${stock}`;
}
