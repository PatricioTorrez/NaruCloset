import { formatPrice } from '@/lib/format';

/**
 * «Mi lista» y «Vistos recientemente»: viven solo en el navegador (localStorage), sin cuentas ni datos
 * en el servidor. Los precios y existencias se piden al sitio cada vez (GET /api/productos).
 * Si el almacenamiento falla (modo privado, lleno o JSON corrupto), se comporta como lista vacía.
 */

export type ListItem = { productId: string; colorId: string | null; sizeId: string | null; addedAt: number };

export const LIST_KEY = 'naru:list:v1';
export const RECENT_KEY = 'naru:recent:v1';
export const LIST_MAX = 30;
export const RECENT_MAX = 12;
/** Evento propio para avisar a los componentes de la misma pestaña (storage solo avisa a las otras). */
export const LISTS_EVENT = 'naru:lists';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function defaultStore(): Store | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function readJson(key: string, store: Store | null): unknown {
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown, store: Store | null) {
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Almacenamiento lleno o bloqueado: se ignora.
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(LISTS_EVENT));
}

const idOrNull = (v: unknown) => (typeof v === 'string' && UUID.test(v) ? v : null);

export function readList(store: Store | null = defaultStore()): ListItem[] {
  const data = readJson(LIST_KEY, store);
  if (!Array.isArray(data)) return [];
  const items: ListItem[] = [];
  for (const raw of data) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const productId = idOrNull(r.productId);
    if (!productId) continue;
    items.push({ productId, colorId: idOrNull(r.colorId), sizeId: idOrNull(r.sizeId), addedAt: typeof r.addedAt === 'number' ? r.addedAt : 0 });
  }
  return items.slice(0, LIST_MAX);
}

const same = (a: Omit<ListItem, 'addedAt'>, b: Omit<ListItem, 'addedAt'>) =>
  a.productId === b.productId && a.colorId === b.colorId && a.sizeId === b.sizeId;

/** Agrega al principio; si ya estaba la misma combinación, la sube. Devuelve false si la lista está llena. */
export function addToList(item: Omit<ListItem, 'addedAt'>, store: Store | null = defaultStore(), now = Date.now()): boolean {
  const list = readList(store).filter((x) => !same(x, item));
  if (list.length >= LIST_MAX) return false;
  write(LIST_KEY, [{ ...item, addedAt: now }, ...list], store);
  return true;
}

export function removeFromList(item: Omit<ListItem, 'addedAt'>, store: Store | null = defaultStore()) {
  write(LIST_KEY, readList(store).filter((x) => !same(x, item)), store);
}

export function updateListItem(
  item: Omit<ListItem, 'addedAt'>,
  patch: Partial<Pick<ListItem, 'colorId' | 'sizeId'>>,
  store: Store | null = defaultStore(),
) {
  const list = readList(store);
  const next = list.map((x) => (same(x, item) ? { ...x, ...patch } : x));
  // Si la nueva combinación ya existía, se queda una sola.
  const seen: ListItem[] = [];
  for (const x of next) if (!seen.some((y) => same(y, x))) seen.push(x);
  write(LIST_KEY, seen, store);
}

export function clearList(store: Store | null = defaultStore()) {
  write(LIST_KEY, [], store);
}

/** ¿El producto está guardado? Con color (y talla) busca esa combinación; sin ellos, cualquiera. */
export function isSaved(list: ListItem[], productId: string, colorId?: string | null, sizeId?: string | null): boolean {
  return list.some(
    (x) =>
      x.productId === productId &&
      (colorId === undefined || x.colorId === colorId) &&
      (sizeId === undefined || x.sizeId === sizeId),
  );
}

export function readRecent(store: Store | null = defaultStore()): string[] {
  const data = readJson(RECENT_KEY, store);
  if (!Array.isArray(data)) return [];
  return [...new Set(data.map(idOrNull).filter((x): x is string => x !== null))].slice(0, RECENT_MAX);
}

export function pushRecent(productId: string, store: Store | null = defaultStore()) {
  if (!UUID.test(productId)) return;
  const current = readRecent(store);
  if (current[0] === productId) return;
  write(RECENT_KEY, [productId, ...current.filter((x) => x !== productId)].slice(0, RECENT_MAX), store);
}

export type MessageLine = { name: string; color: string | null; size: string; price: number };

/** Mensaje de WhatsApp con toda la lista. */
export function listMessage(lines: MessageLine[], storeName = 'Naru Closet'): string {
  const total = lines.reduce((s, l) => s + l.price, 0);
  return [
    `Hola, quiero apartar estas prendas de ${storeName}:`,
    ...lines.map((l, i) => `${i + 1}. ${l.name} — ${l.color ? `${l.color}, ` : ''}talla ${l.size} — ${formatPrice(l.price)}`),
    `Total: ${formatPrice(total)}`,
  ].join('\n');
}

/** Abre el panel lateral de Mi lista (lo escucha `ListSheet`). */
export const OPEN_LIST_EVENT = 'naru:open-list';
/** Muestra un aviso breve (lo escucha `Toaster`). */
export const TOAST_EVENT = 'naru:toast';
export type ToastDetail = { message: string; action?: 'list' };

export function openListSheet() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(OPEN_LIST_EVENT));
}

export function showToast(message: string, action?: 'list') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail: { message, action } }));
}
