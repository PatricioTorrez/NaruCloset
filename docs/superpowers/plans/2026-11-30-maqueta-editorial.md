# Ajustes de UI según la maqueta editorial — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Llevar al sitio real el aspecto de la maqueta aprobada (encabezado de tres zonas, portada dividida, Mi lista lateral, avisos, detalles y tarjetas del panel).

**Architecture:** Ajustes sobre componentes existentes. Mi lista lateral reutiliza `MyList` dentro del `Dialog` propio; abrirla y avisar se comunican con eventos de ventana (`naru:open-list`, `naru:toast`) para no acoplar componentes cliente que viven en árboles distintos.

**Tech Stack:** Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, Lucide, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-maqueta-editorial-design.md`

## Global Constraints

- Sin dependencias nuevas, sin cambios de base de datos.
- Solo tokens existentes de `globals.css` (D-034). Dorado nunca como texto pequeño sobre blanco (usar `text-gold-ink` sobre `bg-gold-soft`).
- Áreas táctiles ≥ 44px (`size-11`/`h-11`).
- Sin carrito ni cantidades en Mi lista.
- Todo lo que lea cookies/ruta va dentro de `<Suspense>`.
- Respetar `prefers-reduced-motion` en animaciones nuevas (`motion-safe:`).

## Review Focus

- WhatsApp desactivado: el panel lateral muestra «Contáctanos para apartar» igual que la página.
- Lista vacía en el panel lateral: estado vacío con «Ver catálogo» que cierra el panel.
- Lista llena (30): el aviso dice que está llena, no «Guardaste».
- Portada sin productos con foto: muestra el logo apilado, no un hueco.
- Escape / clic fuera cierra el panel lateral y devuelve el foco.

---

### Task 1: Eventos de lista y etiqueta de pocas piezas (lógica pura)

**Files:**
- Modify: `src/lib/saved-lists.ts` (añadir constantes y emisores)
- Modify: `src/lib/format.ts` (añadir `lowStockLabel`)
- Test: `tests/unit/lists.test.ts`, `tests/unit/format.test.ts`

**Interfaces:**
- Produces: `OPEN_LIST_EVENT = 'naru:open-list'`, `TOAST_EVENT = 'naru:toast'`, `openListSheet(): void`, `showToast(message: string, action?: 'list'): void` (CustomEvent con `detail: { message, action }`), `lowStockLabel(stock: number, threshold: number): string | null` → `null` si `stock <= 0 || stock > threshold`, `'Queda 1'` si 1, `'Quedan N'` si >1.

- [ ] Tests: `lowStockLabel(0,2)===null`, `(1,2)==='Queda 1'`, `(2,2)==='Quedan 2'`, `(3,2)===null`; `showToast` despacha `naru:toast` con `detail.message`.
- [ ] Correr `npm test` (falla), implementar, correr (pasa).

### Task 2: Aviso (toast) y panel lateral de Mi lista

**Files:**
- Create: `src/components/public/toaster.tsx` — escucha `TOAST_EVENT`, muestra un aviso negro abajo al centro 2.8 s, `role="status"`, botón «Ver lista» si `action==='list'` (en `md+` llama `openListSheet()`, en móvil enlaza a `/mi-lista`).
- Create: `src/components/public/list-sheet.tsx` — `ListSheet({ whatsapp, storeName })`: escucha `OPEN_LIST_EVENT`, abre `Dialog` con nueva variante `'side'`, título «Mi lista», contenido `<MyList layout="sheet" onNavigate={close} />`.
- Modify: `src/components/ui/dialog.tsx` — variante `'side'`: anclada a la derecha, alto completo, `w-[min(420px,100vw)]`, animación de entrada desde la derecha (keyframe `side-in` en `globals.css`, `--animate-side-in`).
- Modify: `src/components/public/my-list.tsx` — prop `layout?: 'page' | 'sheet'` (sheet = una columna, resumen debajo) y `onNavigate?: () => void` en enlaces.
- Modify: `src/components/public/save-button.tsx` — al guardar llama `showToast('Guardaste «X»', 'list')`; lista llena → `showToast('Tu lista está llena…')`.
- Modify: `src/app/(public)/layout.tsx` — monta `<Toaster />` y `<ListSheet />`.

- [ ] Implementar; `npm run typecheck && npm run lint`.

### Task 3: Encabezado de tres zonas y pie en columnas

**Files:**
- Modify: `src/components/public/site-header.tsx` — `md+`: grid `1fr auto 1fr`, logo | enlaces de texto (Novedades, Mujer, Hombre, Regalos, Catálogo; activo con subrayado negro) | botón Buscar (despliega barra de búsqueda bajo el encabezado, `form action="/catalogo"`, foco al abrir, Escape cierra) + `HeaderListLink`. Sin Instagram. Móvil sin cambios salvo quitar Instagram.
- Modify: `src/components/public/list-count.tsx` — contador oliva (`bg-olive text-white`), anima con `motion-safe` al cambiar; `HeaderListLink` pasa a botón que llama `openListSheet()`.
- Modify: `src/components/public/site-footer.tsx` — columnas: marca+eslogan | Tienda | Ayuda (Guía en Contacto, Nosotros, Mi lista) | Contacto (WhatsApp si activo, Instagram, correo, teléfono); fondo `bg-subtle`.

- [ ] Implementar; typecheck + lint.

### Task 4: Portada dividida, círculos debajo y detalles

**Files:**
- Modify: `src/app/(public)/page.tsx` — portada: `md:grid-cols-[1.1fr_.9fr]`, texto (eyebrow con raya dorada, h1 display grande, descripción, botones «Ver novedades» primario y «Joyería y regalos» con borde dorado → `/regalos`), foto de la prenda más reciente a la derecha (`priority`). Sin foto → `LogoStacked`. Círculos de categorías justo debajo. Se retira el mosaico.
- Modify: `src/components/public/applied-filters.tsx` — pastillas `bg-olive-soft text-olive-hover`, sin borde.
- Modify: `src/components/public/product-purchase.tsx` — bajo cada talla con existencias, `lowStockLabel(stock, lowStockThreshold)` en texto 10–11px `text-muted`.

- [ ] Implementar; typecheck + lint.

### Task 5: Tarjetas del Resumen del panel

**Files:**
- Modify: `src/app/admin/(panel)/page.tsx` — `Stat` como tarjetas separadas (`grid gap-3`, `rounded-xl border bg-white`); `tone="alert"` para Agotados y Pocas existencias cuando > 0 (`bg-gold-soft border-gold/40`, valor `text-gold-ink`).

- [ ] Implementar; `npm run check`.

### Task 6: Verificación visual y documentación

- [ ] `npm run check` en verde.
- [ ] `npm run dev` y revisar en Chrome escritorio y móvil: inicio, catálogo con filtros, producto, guardar → aviso → panel lateral, panel Resumen.
- [ ] Actualizar TASKS, DECISIONS (D-038), SESSION_LOG, PROJECT_CONTEXT, CHANGELOG. Commit local; push solo con autorización.
