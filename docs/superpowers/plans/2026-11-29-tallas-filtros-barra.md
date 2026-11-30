# Guía de tallas, filtros aplicados, precio y barra fija — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Guía de tallas (categoría con reemplazo por producto) + ajuste, pastillas de filtros aplicados y filtros rápidos móviles, filtro de precio y barra fija de producto en móvil.

**Architecture:** Una migración (10) agrega `fit`, `size_guide` (JSONB) y parámetros de precio a `catalog_products`. La forma de la guía vive en `src/lib/size-guide.ts` (Zod + resolución). El panel guarda guías con una server action dedicada; el sitio público las lee en `getProductBySlug`. Filtros y barra son componentes del sitio público sin dependencias nuevas.

**Tech Stack:** Next.js 16 (Cache Components), React 19, TypeScript, Tailwind 4, Supabase, Zod 4, Vitest, pgTAP, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-29-tallas-filtros-barra-design.md`

## Global Constraints

- Sin dependencias nuevas. Primitivos de `src/components/ui`. Paleta y tipografías de `PROJECT_BRIEF §3`.
- Nada de medidas inventadas: sin tabla precargada; sin guía, no hay enlace.
- Textos en español, tono de la tienda; nunca llamar «marca» a Naru Closet (D-031).
- `db:push` solo con autorización explícita del dueño, después de probar la migración en `BEGIN … ROLLBACK`.
- Commits locales en `main` por tarea; **push solo con autorización** (Vercel despliega desde `main`).
- Toda lectura pública cacheada sigue con `'use cache'` + `cacheTag('catalog', …)`; escrituras del panel llaman `refreshCatalog`.
- Terminado = `npm run check` + `npm run test:db` + `npm run test:e2e` en verde y revisión visual.

## Review Focus

- URL con `min`/`max` basura (`min=abc`, `max=-5`, `min=900&max=100`): se ignora lo inválido y se intercambian si min > max → test en Tarea 4.
- Guía con tallas que el producto no tiene o con celdas vacías: se muestra igual, celdas vacías como «—» → test en Tarea 2 (`resolveSizeGuide`) y render en Tarea 3.
- Producto con guía propia cuya categoría cambia: la propia sigue mandando → test en Tarea 2.
- Barra fija tapando el pie/relacionados en móvil: reservar `pb` en la página → e2e en Tarea 6.
- Quitar un filtro conserva búsqueda y orden y vuelve a la página 1 → test en Tarea 5 (`removeFilterHref`).

---

### Task 1: Migración 10 (ajuste, guías, precio en catálogo)

**Files:**
- Create: `supabase/migrations/20261129000001_size_guides_price_filter.sql`
- Create: `supabase/tests/size_guides.sql`
- Modify: `src/types/database.ts` (regenerado)

**Interfaces:**
- Produces: enum `public.product_fit ('loose','regular','fitted')`; `products.fit`, `products.size_guide jsonb`, `categories.size_guide jsonb` (nullables, `CHECK (size_guide is null or (jsonb_typeof(size_guide) = 'object' and pg_column_size(size_guide) < 16384))`); `catalog_products(..., p_price_min numeric default null, p_price_max numeric default null)` con la misma salida que la migración 8.

- [ ] **Step 1:** Escribir `supabase/tests/size_guides.sql` (`plan(6)`): `fit` acepta `'loose'` y rechaza `'xl'` (`22P02`); `size_guide = '[]'` lanza `23514`; con producto `500` y color propio `620` (de `_setup`), `catalog_products(p_search => 'Sudadera prueba', p_price_min => 600)` devuelve 1 fila, `p_price_max => 400` devuelve 0, `p_price_min => 100, p_price_max => 550` devuelve 1.
- [ ] **Step 2:** Escribir la migración: tipo, columnas, checks; `drop function public.catalog_products(<firma de la migración 8>)` y `create` copiando el cuerpo de la migración 8 con la condición de precio en `visible` (`(p_price_min is null or b.price_max >= p_price_min) and (p_price_max is null or b.price_min <= p_price_max)`); `revoke … from public; grant execute … to anon, authenticated, service_role`.
- [ ] **Step 3:** Probar en transacción: script temporal en el scratchpad que abre `BEGIN`, ejecuta la migración, `_setup.sql` y `size_guides.sql`, imprime resultados TAP y hace `ROLLBACK`. Esperado: `ok 1..6`.
- [ ] **Step 4:** **Pedir autorización al dueño** y aplicar con `npm run db:push`; luego `npm run db:types` (si falla por login de la CLI, generar con `npx supabase gen types typescript --db-url "$SUPABASE_DB_URL" --schema public`). Correr `npm run test:db` → todos en verde.
- [ ] **Step 5:** Commit `feat(db): guías de tallas, ajuste y filtro de precio en el catálogo`.

### Task 2: Modelo de la guía y acciones del panel

**Files:**
- Create: `src/lib/size-guide.ts`
- Modify: `src/lib/validations/schemas.ts` (productSchema gana `fit`)
- Modify: `src/lib/actions/catalog.ts` (nueva acción)
- Test: `tests/unit/size-guide.test.ts`, `tests/unit/schemas.test.ts`

**Interfaces:**
- Produces:
  - `type SizeGuide = { unit: 'cm' | 'in'; sizes: string[]; rows: { label: string; values: (number | null)[] }[]; note: string | null }`
  - `sizeGuideSchema` (Zod): 1–12 tallas únicas (1–20 caracteres), 1–12 filas, `label` 1–30, `values.length === sizes.length`, valores `0–500` redondeados a 1 decimal o `null`, `note` ≤ 200 (vacío → null).
  - `resolveSizeGuide(own: unknown, category: unknown): SizeGuide | null` — devuelve la propia si es válida, si no la de la categoría si es válida, si no `null`.
  - `FIT_LABEL: Record<'loose'|'regular'|'fitted', string>` = `{ loose: 'Holgado', regular: 'Regular', fitted: 'Ajustado' }`.
  - Server action `saveSizeGuide(target: 'category' | 'product', id: string, guide: SizeGuide | null): Promise<ActionResult>` en `src/lib/actions/catalog.ts`; valida con `sizeGuideSchema`, actualiza la columna, `refreshCatalog()` (para producto, con su slug).
  - `productSchema` acepta `fit: '' | 'loose' | 'regular' | 'fitted'` → `null` si vacío.

- [ ] **Step 1:** Tests en `tests/unit/size-guide.test.ts`: acepta una guía válida y redondea `88.25 → 88.3`; rechaza `values` de distinta longitud que `sizes`; rechaza 13 tallas; `resolveSizeGuide(own, cat)` devuelve `own` si ambas existen, `cat` si `own` es `null` o inválida, `null` si ninguna. En `schemas.test.ts`: `fit: ''` → `null`, `fit: 'loose'` → `'loose'`, `fit: 'xl'` falla.
- [ ] **Step 2:** `npm test` → fallan.
- [ ] **Step 3:** Implementar `src/lib/size-guide.ts`, `fit` en `productSchema`, y `saveSizeGuide`.
- [ ] **Step 4:** `npm test` → pasan; `npm run typecheck` limpio.
- [ ] **Step 5:** Commit `feat: modelo de guía de tallas y ajuste`.

### Task 3: Panel — editor de guía y ajuste

**Files:**
- Create: `src/components/admin/size-guide-editor.tsx`
- Modify: `src/app/admin/(panel)/categorias/category-manager.tsx`, `src/app/admin/(panel)/categorias/page.tsx` (seleccionar `size_guide`)
- Modify: `src/components/admin/product-form.tsx` (select «Ajuste»), `src/app/admin/(panel)/productos/[id]/page.tsx` (sección guía)

**Interfaces:**
- Consumes: `SizeGuide`, `sizeGuideSchema`, `saveSizeGuide` (Tarea 2); `sizes` activas (`{ id, name, sort_order }`).
- Produces: `<SizeGuideEditor initial={SizeGuide | null} sizes={SizeOption[]} onSave={(g: SizeGuide | null) => Promise<ActionResult>} />` (cliente): unidad cm/pulgadas, tallas como casillas en el orden de `sizes`, filas con etiqueta + un input numérico por talla, «Agregar medida», quitar fila, nota, «Guardar» y «Quitar guía».

- [ ] **Step 1:** Implementar el editor (inputs `inputMode="decimal"`, celdas vacías = `null`; errores de Zod mostrados arriba).
- [ ] **Step 2:** Categorías: botón «Guía de tallas» por categoría que abre `Dialog` con el editor.
- [ ] **Step 3:** Producto: `select name="fit"` (Sin especificar / Holgado / Regular / Ajustado) en el formulario; sección «Guía de tallas» que muestra «Usa la de {categoría}» con vista previa, o el editor si tiene propia; «Usar medidas propias» precarga la de la categoría; «Volver a la de la categoría» guarda `null`.
- [ ] **Step 4:** `npm run typecheck && npm run lint`; probar en Chrome: crear guía en Blusas, reemplazarla en un producto, volver a la de la categoría.
- [ ] **Step 5:** Commit `feat(panel): editor de guía de tallas y ajuste`.

### Task 4: Público — guía y ajuste en producto + parámetros de precio

**Files:**
- Modify: `src/lib/queries/catalog.ts` (`ProductDetail` gana `fit` y `sizeGuide`; `CatalogQuery` gana `priceMin?`/`priceMax?`; `searchCatalog` pasa `p_price_min`/`p_price_max`)
- Create: `src/components/public/size-guide-dialog.tsx`
- Modify: `src/components/public/product-purchase.tsx`
- Modify: `src/lib/catalog-params.ts`
- Test: `tests/unit/catalog-params.test.ts`

**Interfaces:**
- Consumes: `resolveSizeGuide`, `FIT_LABEL` (Tarea 2).
- Produces: `ProductDetail.fit: 'loose'|'regular'|'fitted'|null`, `ProductDetail.sizeGuide: SizeGuide | null`; `CatalogQuery.priceMin?: number`, `CatalogQuery.priceMax?: number`; URL `min`/`max`; `catalogHref` los conserva.
- `<SizeGuideDialog guide={SizeGuide} highlight={string | null} />`: enlace «Guía de tallas» + `Dialog` con tabla (scroll horizontal, columna `highlight` resaltada, `null` → «—», nota al pie).

- [ ] **Step 1:** Tests: `parseCatalogParams({ min: '200', max: '800' })` → `priceMin 200, priceMax 800`; `{ min: 'abc', max: '-5' }` → ambos `undefined`; `{ min: '900', max: '100' }` → `100/900`; `catalogHref` incluye `min=200&max=800`.
- [ ] **Step 2:** `npm test` → fallan. Implementar `catalog-params.ts` (enteros 0–100000) y `searchCatalog`. `npm test` → pasan.
- [ ] **Step 3:** `getProductBySlug`: seleccionar `fit, size_guide` y `category.size_guide`; devolver `sizeGuide: resolveSizeGuide(...)`.
- [ ] **Step 4:** `product-purchase.tsx`: leyenda «Talla» con `SizeGuideDialog` a la derecha si hay guía; debajo de las tallas «Ajuste: Holgado» si hay `fit`.
- [ ] **Step 5:** `npm run typecheck && npm run lint`; ver en Chrome un producto con guía y uno sin guía (sin enlace).
- [ ] **Step 6:** Commit `feat: guía de tallas y ajuste en la página de producto; parámetros de precio`.

### Task 5: Filtros — precio, pastillas aplicadas y filtros rápidos

**Files:**
- Create: `src/components/public/applied-filters.tsx`
- Modify: `src/components/public/catalog-filters.tsx` (precio en `FilterForm`, `HiddenCarry`, `activeCount`, fila rápida móvil)
- Modify: `src/components/public/catalog-view.tsx` (pastillas sobre resultados; `filtered` incluye precio)
- Modify: `src/lib/catalog-params.ts` (`removeFilterHref`)
- Test: `tests/unit/catalog-params.test.ts`

**Interfaces:**
- Produces: `type FilterKey = { kind: 'category' } | { kind: 'size'; id: string } | { kind: 'color'; id: string } | { kind: 'price' } | { kind: 'available' }`; `removeFilterHref(basePath: string, q: CatalogQuery, key: FilterKey): string` (siempre página 1; conserva `q` y `orden`).
- `<AppliedFilters basePath query categories colors sizes />` (servidor): pastillas `Link` con nombre legible («Talla M», color con punto, «$200 – $800», «Desde $200», «Hasta $800», «Disponible») y «Quitar todo» (→ `basePath` + `q`/`orden`) si hay ≥ 2.

- [ ] **Step 1:** Tests de `removeFilterHref`: quitar una talla deja la otra; quitar precio borra `min` y `max`; conserva `q=blusa` y `orden=price_asc`; nunca incluye `pagina`.
- [ ] **Step 2:** `npm test` → fallan; implementar; `npm test` → pasan.
- [ ] **Step 3:** `FilterForm`: bloque «Precio» con dos inputs numéricos («Desde», «Hasta», prefijo `$`, `name="min"`/`"max"`); `HiddenCarry` y `activeCount` incluyen precio.
- [ ] **Step 4:** Fila rápida (solo `< lg`) bajo la barra de búsqueda: «Talla» y «Precio» abren la hoja (`setOpen(true)`), «Disponible» es un `Link` que alterna `disponible=1` (estado activo con fondo espresso).
- [ ] **Step 5:** `AppliedFilters` en `catalog-view.tsx` arriba de la grilla.
- [ ] **Step 6:** `npm run typecheck && npm run lint`; Chrome: filtrar por talla + precio, quitar cada pastilla.
- [ ] **Step 7:** Commit `feat: filtro de precio, filtros aplicados y filtros rápidos`.

### Task 6: Barra fija de producto en móvil

**Files:**
- Create: `src/components/public/product-sticky-bar.tsx`
- Modify: `src/components/public/product-purchase.tsx` (renderiza la barra; oculta el botón del cuerpo en `< md`)
- Modify: `src/components/public/mobile-tab-bar.tsx` (no se muestra en `/producto/*`)
- Modify: `src/app/(public)/producto/[slug]/page.tsx` (espacio inferior `pb-28 md:pb-0`)
- Test: `tests/e2e/public.spec.ts`

**Interfaces:**
- `<ProductStickyBar price={number} onSale={boolean} regularPrice={number} state={'order' | 'choose' | 'soldout' | 'contact'} href={string | null} onChoose={() => void} />` — `md:hidden`, fija abajo con `env(safe-area-inset-bottom)`; `choose` desplaza al fieldset de talla (`scrollIntoView` + foco).

- [ ] **Step 1:** e2e (proyecto móvil): en un producto, la barra con «Elige talla» es visible y no existe `nav[aria-label="Navegación rápida"]`; en escritorio la barra no es visible. En `/catalogo`, la navegación rápida sigue visible.
- [ ] **Step 2:** Implementar; `npm run test:e2e` → pasan.
- [ ] **Step 3:** Commit `feat: barra fija de producto en móvil`.

### Task 7: Cierre

- [ ] `npm run check`, `npm run test:db`, `npm run test:e2e` en verde.
- [ ] Revisión visual en Chrome (móvil y escritorio): guía, pastillas, precio, barra.
- [ ] Docs: `TASKS`, `DECISIONS` (D-032 guías JSONB por categoría con reemplazo; D-033 barra fija móvil reemplaza pestañas en producto), `SESSION_LOG`, `PROJECT_CONTEXT`, `CHANGELOG`.
- [ ] Commit de docs; **pedir autorización para push**.
