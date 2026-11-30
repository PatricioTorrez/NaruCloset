# Mi lista, galería, material y joyería — plan

> Ejecución nativa (el dueño pidió avanzar). Pasos con casillas.

**Goal:** Puntos 4, 5, 7–11 de la investigación + joyería, plantillas de guía, ocultar agotados y selector de color con muestras.
**Architecture:** Migración 11 (material/care, `sizes` y `p_ids` en `catalog_products`, Joyería + tallas de anillo). Listas en `localStorage` con datos vigentes desde `GET /api/productos`. Galería y compartir con APIs nativas.
**Tech Stack:** Next 16, Supabase, Zod, Vitest, Playwright, pgTAP.
**Spec:** `docs/superpowers/specs/2026-11-29-lista-galeria-joyeria-design.md`

## Global Constraints
- Sin dependencias nuevas. Sin datos personales en el servidor. No inventar materiales.
- Paleta actual sin cambios (la nueva está pendiente). Texto en español de México.
- `npm run check` y pgTAP en verde antes de cada commit relevante.

## Review Focus
- `localStorage` corrupto, lleno o bloqueado (modo privado): la página no truena; lista vacía.
- Producto de la lista archivado u oculto: desaparece de la lista sin error.
- `ids` inválidos o más de 30 en `/api/productos`: 400, sin consultar la base.
- Talla guardada que ya no existe en el producto: se pide elegir talla otra vez.
- Precio por color con promoción: el % se calcula sobre el precio regular solo si el precio vigente es el de promoción.

---

### Task 1: Migración 11 + tipos
- Create `supabase/migrations/20261129000002_material_lists_jewelry.sql`: `material` (≤200), `care` (≤500); recrear `catalog_products` con `p_ids uuid[] default null` (filtra `p.id = any(p_ids)`, y con `p_ids` ignora `show_sold_out_products`) y salida `sizes jsonb` `[{id,name,available}]`; tallas `5`…`10` (sort_order 100+); categoría Joyería (`joyeria`, ícono `jewelry`) con la guía de anillos.
- Test `supabase/tests/catalog_lists.sql`: `sizes` marca available; `p_ids` devuelve solo esos y en agotado igual; material check.
- [ ] Probar en transacción (`npm run test:db`), aplicar con `npx supabase db push --remote --yes` (autorizado), `npm run db:types`, commit.

### Task 2: Modelo (TS puro)
- `src/lib/size-guide.ts`: unidad `mm`. `src/lib/size-guide-templates.ts`: `SIZE_GUIDE_TEMPLATES: {id,label,guide}[]`.
- `src/lib/discount.ts`: `discountPercent(regular, current): number | null` (entero redondeado, null si no hay descuento).
- `src/lib/saved-lists.ts`: `type ListItem = {productId,colorId,sizeId,addedAt}`; `readList/addToList/removeFromList/toggleSaved/isSaved`, `readRecent/pushRecent` (máx. 30 / 12, dedupe, JSON corrupto → []), y `listMessage(lines, total)`.
- Tests: `tests/unit/{size-guide-templates,discount,saved-lists}.test.ts` (todas las plantillas pasan `sizeGuideSchema`; −18 % para 1090→890; corrupto → []; tope 30; recientes al frente sin duplicar; mensaje exacto del spec).
- [ ] Commit.

### Task 3: Panel
- `productSchema` + acción de producto: `material`, `care`. `product-form.tsx`: dos Textarea.
- `SizeGuideEditor`: «Usar plantilla» (Select de plantillas → reemplaza unidad, tallas, filas, nota tras confirmar si hay datos) y opción mm.
- `src/components/admin/color-select.tsx`: `<ColorSelect value colors onChange allowNew? disabled />` listbox con muestras; usar en `color-rows-editor.tsx` e `inventory-controls.tsx`.
- [ ] Unit test de schema; commit.

### Task 4: Público — tarjeta, producto, galería, compartir
- `CatalogItem.sizes`; tarjeta: tallas («S · M · ~~L~~», máx. 6 y «+n»), «−18 %», corazón.
- Producto: galería móvil scroll-snap con contador y pantalla completa (`Dialog` variante full) con zoom nativo; corazón y compartir; tabla Material/Cuidado; % en precio.
- [ ] Commit.

### Task 5: Mi lista, Vistos, Regalos, navegación
- `src/app/api/productos/route.ts` (GET, valida ids, `detalle=1` agrega variantes).
- `/mi-lista` (client), `RecentlyViewed` en inicio y producto, `/regalos` (3 bandas con 4 productos y «Ver todos»), pestaña «Mi lista» con contador y corazón en encabezado, enlace Regalos en pie e inicio.
- E2E: mi lista en móvil (guardar desde producto → aparece en /mi-lista), regalos carga, `/api/productos?ids=x` → 400.
- [ ] Commit.

### Task 6: Ajuste y cierre
- `show_sold_out_products = false` (pedido del dueño). Regenerar caché (reiniciar dev).
- `npm run check`, pgTAP, E2E; docs (DECISIONS D-034…, TASKS, CHANGELOG, CONTEXT, SESSION_LOG); commit; pedir push.
