# Diseño — Guía de tallas, filtros aplicados, filtro de precio y barra fija móvil

Fecha: 2026-11-29 · Estado: propuesto (pendiente de aprobación del dueño)

## Intención

Que los clientes decidan talla y producto con más confianza y lleguen más rápido a WhatsApp. Sale de la revisión de UX de tiendas grandes (Baymard, Amazon, Shein, Liverpool, Zara/H&M): las cuatro mejoras de mayor impacto que el dueño eligió (1, 2, 3 y 6 de esa lista).

## Alcance

1. **Guía de tallas + ajuste**
   - Cada categoría puede tener una tabla de medidas; cada producto puede reemplazarla con la suya (decisión del dueño).
   - Campo opcional de **ajuste** por producto: holgado / regular / ajustado.
   - En la página de producto: enlace «Guía de tallas» junto a la leyenda «Talla» que abre un diálogo con la tabla; el ajuste se muestra junto a la talla («Ajuste: holgado»). Si no hay tabla (ni del producto ni de su categoría), no aparece el enlace.
2. **Filtros aplicados + filtros rápidos (móvil)**
   - Arriba de los resultados, una fila de pastillas con cada filtro activo (categoría, cada talla, cada color, precio, disponible) con «×» para quitarlo, y «Quitar todo» si hay 2 o más. En móvil y escritorio.
   - En móvil, debajo de la barra de búsqueda, una fila horizontal de filtros rápidos: «Talla», «Precio» (abren la hoja de filtros) y «Disponible» (se activa/desactiva con un toque).
3. **Filtro por precio**
   - «Desde / Hasta» en pesos enteros, en la hoja de filtros y en la barra lateral de escritorio. Parámetros de URL `min` y `max`.
   - Un producto pasa el filtro si su rango de precios vigente (`price_min`–`price_max`, que ya considera precio por color y promoción) se cruza con el rango pedido.
4. **Barra fija inferior en producto (móvil)**
   - En `/producto/[slug]`, por debajo de `md`, una barra fija abajo con el precio vigente (del color elegido) y el botón principal: «Pedir por WhatsApp» cuando hay color+talla con existencias; «Elige talla» (desplaza al selector) si falta elegir; «Sin existencias» deshabilitado si está agotado; «Contáctanos» (a `/contacto`) si WhatsApp no está configurado.
   - En esa página la barra de pestañas (`MobileTabBar`) no se muestra; en el resto del sitio sigue igual.
   - El botón de WhatsApp en el cuerpo de la página se mantiene en escritorio; en móvil la barra lo reemplaza.

## No objetivos

- Recomendador de talla, reseñas, medidas por variante, conversión internacional de tallas.
- Filtro por material (no existe el dato).
- Cambios al panel fuera de lo necesario para capturar tablas y ajuste.

## Anti-objetivos

- **Nada de medidas inventadas**: sin tabla estándar precargada. Si el dueño no captura medidas, el enlace no aparece.
- No romper la paleta/tipografía Warm Minimalism ni agregar dependencias.
- La barra fija no debe tapar contenido (reservar espacio inferior) ni duplicar dos barras abajo.

## Enfoques considerados

- **A. Columna JSONB con la tabla completa (elegido).** `categories.size_guide` y `products.size_guide` (nulo = usa la de la categoría). Una migración, lectura/escritura en bloque, editor simple. No permite consultar por medida (no se necesita).
- **B. Tablas normalizadas (`size_guides`, filas por medida×talla).** Más flexible para búsquedas futuras, pero más tablas, RLS y código para el mismo resultado visible. Descartado.

Para el precio solo hay un camino sensato: agregar `p_price_min`/`p_price_max` a `catalog_products` (filtrar en el cliente rompería la paginación y el total).

## Datos (migración 10)

- `create type public.product_fit as enum ('loose', 'regular', 'fitted')`; `products.fit public.product_fit null`.
- `categories.size_guide jsonb null`, `products.size_guide jsonb null`.
- Forma de la tabla:
  ```json
  { "unit": "cm", "sizes": ["XS","S","M","L"], "rows": [ { "label": "Busto", "values": [84, 88, 94, null] } ], "note": "Medidas de la prenda en plano." }
  ```
  `sizes` son nombres de talla (texto, no ids: la tabla es documento para el cliente). `values` alinea con `sizes`; `null` = sin dato. `CHECK` en SQL: `jsonb_typeof = 'object'` y tamaño razonable (`pg_column_size < 16 KB`); la validación fina va en Zod (máx. 12 tallas, 12 filas, etiquetas 1–30 caracteres, valores 0–500 con un decimal, nota ≤ 200).
- `catalog_products`: nuevos parámetros `p_price_min numeric default null`, `p_price_max numeric default null`; condición `(p_price_min is null or price_max >= p_price_min) and (p_price_max is null or price_min <= p_price_max)` sobre el CTE `priced`. Cambia la firma: `drop function` + `create` + grants, igual que la migración 8.
- RLS: columnas nuevas en tablas que ya tienen políticas; sin cambios de políticas. Revisar que los `grant update` por columna (si los hay en `products`/`categories`) incluyan las nuevas.
- Se aplica con `npm run db:push` **con autorización del dueño**, tras probarla en transacción (`BEGIN … ROLLBACK`). Regenerar `src/types/database.ts`.

## Panel

- **Categorías**: en cada categoría, «Guía de tallas» abre un editor de cuadrícula: unidad (cm/pulgadas), tallas (elegir de las tallas existentes, en su orden), filas (etiqueta + valor por talla), nota opcional; agregar/quitar filas; «Quitar guía».
- **Producto**: selector «Ajuste» (sin especificar/holgado/regular/ajustado) en el formulario; sección «Guía de tallas»: «Usa la de {categoría}» (vista previa) o «Usar medidas propias» (mismo editor, precargado con la de la categoría) y «Volver a la de la categoría».
- Server actions validan con Zod y usan `refreshCatalog`/`updateTag` como las existentes.

## Público

- `getProductBySlug` devuelve `fit` y `sizeGuide` resuelto (producto ?? categoría).
- `parseCatalogParams` lee `min`/`max` (enteros ≥ 0; si min > max se intercambian); `CatalogQuery` gana `priceMin`/`priceMax`; `HiddenCarry` los conserva; `activeCount` los cuenta como uno.
- Pastillas: componente `AppliedFilters` que arma enlaces con la URL actual menos ese filtro (sin JS necesario).
- Diálogo de guía: reutiliza `Dialog` de `src/components/ui`; tabla con encabezado de tallas y scroll horizontal en móvil; resalta la columna de la talla elegida.

## Pruebas y verificación

- pgTAP: filtro de precio (producto con precio por color dentro/fuera del rango, promoción), `CHECK` de `size_guide`, `fit` válido.
- Vitest: esquema Zod de la guía; `parseCatalogParams` con `min`/`max`; resolución producto ?? categoría.
- Playwright (solo lectura): pastillas visibles y quitables; barra fija visible en móvil y oculta en escritorio; sin `MobileTabBar` en producto.
- `npm run check` completo antes de dar por terminado; revisión visual en Chrome móvil y escritorio.

## A criterio del constructor

- Texto exacto de etiquetas y microcopias (en español, tono de la marca).
- Diseño fino del editor de cuadrícula en el panel.
- Si «Talla»/«Precio» rápidos abren la hoja con la sección enfocada o solo la abren.
