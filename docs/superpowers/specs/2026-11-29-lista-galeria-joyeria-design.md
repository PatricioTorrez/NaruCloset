# Mi lista, vistos, galería, material y joyería — diseño

Fecha: 2026-11-29 · Aprobado por el dueño en conversación («Sí, vamos así»).

## Intención

Completar la investigación de UX (puntos 4, 5, 7–11 y joyería) para que la experiencia se acerque a la de una tienda grande sin carrito ni pagos: que el cliente sepa antes de entrar qué tallas hay, vea bien la prenda, guarde lo que le gusta y lo pida todo en un solo WhatsApp. Naru Closet también vende joyería.

## Metas

1. **Tallas en la tarjeta (4):** «S · M · ~~L~~» con las tallas del producto; tachadas las que no tienen existencias en ningún color.
2. **Galería móvil (5):** deslizar entre fotos con el dedo (scroll-snap nativo) con indicador de posición; tocar abre pantalla completa en alta resolución, donde se amplía pellizcando (zoom nativo del navegador).
3. **Mi lista (7):** corazón en la tarjeta (guarda producto + color visto) y en el producto (producto + color + talla elegidos). Página `/mi-lista`: precio y existencias actuales, elegir talla si falta, marca lo agotado, quitar, y «Enviar mi lista por WhatsApp» con un solo mensaje. Sin WhatsApp configurado: lleva a Contacto.
4. **Vistos recientemente (8):** al final del inicio y de cada producto (sin el producto actual); máximo 12, el más reciente primero.
5. **Material y cuidado (9):** dos campos de texto del producto, editables en el panel y mostrados en una tablita en el producto (solo si tienen contenido).
6. **Descuento (10):** «−18 %» junto al precio tachado en la tarjeta y en el producto, redondeado al entero.
7. **Compartir (11):** `navigator.share` en el producto; si no existe, copia el enlace y confirma «Enlace copiado».
8. **Joyería:** unidad «mm» en la guía de tallas (medidas de collares, anillos, aretes); el metal va en Material. Página `/regalos` con tres rangos fijos (menos de $300, $300–$600, más de $600) que abren `/catalogo` filtrado por precio.

## No metas / anti-metas

- Sin cuentas de cliente ni datos personales en el servidor: Mi lista y Vistos viven en `localStorage` del navegador.
- Sin dependencias nuevas (galería, zoom, compartir con APIs nativas).
- Nada de urgencia falsa ni contadores inventados. No inventar materiales para los productos de prueba.
- Mi lista no aparta ni descuenta existencias: el apartado lo registra el dueño en el panel al recibir el mensaje.
- No mostrar precios guardados: siempre se piden los actuales.

## Enfoques considerados

- **Listas en el navegador (elegido)** vs. en el servidor con cuentas: el servidor exige cuentas y datos de clientes.
- **Material y cuidado como dos textos (elegido)** vs. composición en porcentajes e íconos de lavado: más captura, poco valor para una tienda pequeña.
- **Joyería reutilizando guía + Material (elegido)** vs. ficha especial de joyería: duplicaría lo existente.
- **Galería nativa (elegido)** vs. librería: dependencia nueva que requiere aprobación.

## Datos (migración 11, requiere autorización para aplicarse)

- `products.material text` (≤ 200) y `products.care text` (≤ 500), nulos por defecto.
- `catalog_products` agrega a su salida `sizes jsonb` = `[{id, name, available}]` ordenadas por `sizes.sort_order`, de variantes activas del producto (available = hay existencias disponibles en algún color), y un parámetro `p_ids uuid[] default null` que limita a esos productos (para Mi lista y Vistos). Se recrea con los mismos permisos.
- La guía de tallas acepta unidad `mm` (solo cambio en Zod/TS; la columna ya es JSONB).

## Obtención de datos en el navegador

Ruta pública `GET /api/productos?ids=<uuid,…>` (máx. 30 ids, validados) que devuelve los `CatalogItem` vigentes y visibles en el orden pedido; los que ya no son visibles se omiten (y el cliente los quita de su lista). Mi lista necesita además existencias por variante para validar la talla elegida: la misma ruta con `detalle=1` devuelve por producto `variants: [{colorId, sizeId, available}]`. Solo datos públicos (sin costos).

## Almacenamiento local

- `naru:list:v1` → `[{productId, colorId|null, sizeId|null, addedAt}]`, máx. 30, sin duplicados por (producto, color, talla).
- `naru:recent:v1` → `[productId]`, máx. 12.
- Lectura con `useSyncExternalStore` y evento `storage` para sincronizar pestañas; JSON corrupto se descarta.

## Interfaz

- Barra inferior del teléfono: 5 pestañas (Inicio, Catálogo, Novedades, Mi lista con contador, Contacto). Encabezado de escritorio: ícono de corazón con contador hacia `/mi-lista`.
- Página de producto: corazón «Guardar en mi lista» junto a compartir, bajo el nombre. En la barra fija móvil no cambia nada.
- Mensaje de Mi lista:
  ```
  Hola, quiero apartar estas prendas de Naru Closet:
  1. Blusa de lino — Beige, talla M — $590
  2. Falda plisada — Negro, talla S — $450
  Total: $1,040
  ```
  Solo incluye las prendas con talla elegida y existencias; las demás se señalan en la página («Elige talla», «Agotado»).
- Regalos: enlace en el pie de página y una banda en el inicio («Regalos por precio»).

## Queda al constructor

Textos menores, íconos de Lucide, estados vacíos («Tu lista está vacía» con enlace al catálogo), y pruebas: unitarias del almacenamiento local, del mensaje y del porcentaje; pgTAP de `sizes`/`p_ids`; E2E de compartir no aplica (API nativa), sí de Mi lista y galería en móvil.

## Agregados del dueño (2026-11-29)

- **Plantillas de guía** («Usar plantilla» en el editor): Ropa de mujer (busto, cintura, cadera), Ropa de hombre (pecho, cintura, largo), Pantalones y faldas (cintura, cadera, entrepierna), Anillos (mm: diámetro interior y circunferencia, tallas 5–10), Collares (cm: gargantilla 40, princesa 45, matiné 55, ópera 75), Pulseras (cm: S 16.5, M 18, L 19.5). Las de anillos y collares son medidas estándar; las de ropa son de referencia y lo dice la nota («Medidas de referencia: ajústalas a tus prendas»).
- La guía acepta unidad **mm**.
- **Categoría Joyería** (ícono `jewelry`) creada por la migración 11 con la guía de anillos, y las **tallas 5 a 10** (de anillo) en el catálogo de tallas. Collares y pulseras usan «Medidas propias» con su plantilla.
- **Ocultar agotados**: el dueño lo pidió; ya existe el ajuste `show_sold_out_products`, se pone en falso. Mi lista y Vistos sí muestran los agotados (con «Agotado») para que el cliente sepa qué pasó.
- **Selector de color con muestras** en el panel (producto y existencias): lista desplegable propia con el círculo de color junto al nombre, operable con teclado.
- La paleta nueva queda pendiente: el dueño la dará después.
