# Sistema de diseño — Naru Closet

> Identidad (D-034, 2026-11-29): base estricta **blanco + negro** (~75–80 % del área), **verde oliva** como acento principal (acción, estado activo, disponibilidad) y **dorado** como detalle editorial (promociones, destacados, cápsulas). Reemplaza al «Warm Minimalism» original.
> La identidad no se modifica sin autorización del dueño. Tokens en `src/app/globals.css`.

## 1. Sistema de color y tokens

| Token (Tailwind) | Hex | Uso |
|---|---|---|
| `canvas` | #FFFFFF | Fondo de páginas públicas, fichas, modales |
| `white` | #FFFFFF | Tarjetas y superficies |
| `subtle` | #F6F6F4 | Superficies secundarias, filas, barras, lienzo del panel, marcador de foto |
| `ink` | #0A0A0A | Texto principal, encabezados, bordes de alto contraste, selección de talla/color |
| `muted` | #5C5C57 | Texto secundario |
| `line` | #E5E5E0 | Divisores y bordes |
| `stone` | #A3A39C | Bordes en hover y punteados |
| `olive` / `olive-hover` / `olive-soft` | #4A6B53 / #3A5541 / #EEF3EF | CTA principal (WhatsApp, Guardar), filtros y pestañas activas, «Novedad», disponible |
| `gold` / `gold-hover` / `gold-soft` | #C5A059 / #AE8B46 / #FAF6EE | Bordes, íconos y fondos de promoción/destacado; punto del logotipo; «Últimas piezas» |
| `gold-ink` | #7A5C1E | Texto dorado legible (sobre `gold-soft` o blanco) |
| `danger` / `danger-soft` | #B42318 / #FEF3F2 | Error, agotado, cancelado |
| `success` | #4A6B53 | Igual a oliva |

### Contraste (WCAG 2.x, calculado)

| Combinación | Razón | Uso permitido |
|---|---|---|
| ink sobre blanco | 19.8 | Todo |
| muted sobre blanco / subtle | 6.6 / 6.1 | Texto secundario |
| blanco sobre olive | 6.0 | Botones |
| olive sobre olive-soft | 5.3 | Etiquetas |
| gold-ink sobre gold-soft | 5.7 | Etiquetas de promoción |
| ink sobre gold | 8.1 | Texto sobre dorado sólido |
| **gold sobre blanco** | **2.5 ✗** | **Nunca texto**: solo bordes, íconos ≥ 24 px y fondos |
| danger sobre danger-soft | 6.2 | Errores, agotado |

## 2. Tienda (cliente)

- **Encabezado y navegación:** fondo blanco, texto e íconos en ink; la sección activa se marca con subrayado oliva de 2 px.
- **Categorías y filtros:** pastillas blancas con borde `line`; seleccionado = relleno oliva con texto blanco. Radios y casillas en oliva.
- **Tarjeta de producto:** foto sobre fondo claro; nombre y precio en ink (Playfair para títulos editoriales, DM Sans para precio, tallas y SKU). Etiquetas: «Novedad» olive-soft + olive; «Promoción» gold-soft + borde gold + texto gold-ink; «Agotado» danger-soft + danger. Favorito: trazo ink en reposo, relleno dorado al guardar.
- **Botones:** principal (Pedir por WhatsApp, Enviar mi lista) sólido oliva con hover más oscuro; secundario (Guía de tallas, Filtrar, Limpiar) blanco con borde ink; especial (Regalos) borde dorado con texto ink.
- **Mi lista** (equivalente al carrito, sin pagos): prendas con miniatura, talla, color y precio en ink sobre blanco; total y botón oliva; avisos especiales en gold-soft con borde gold.
- **Disponibilidad:** punto oliva (disponible), dorado (últimas piezas), rojo (agotado), siempre con texto.

## 3. Panel de administración

- Lienzo `subtle` (#F6F6F4); barra lateral blanca con borde `line`; encabezados en ink.
- Ítem activo del menú: fondo olive-soft, texto ink, barra izquierda e ícono oliva.
- KPIs: tarjetas blancas con borde `line`, cifra grande en ink con `tabular-nums`; tendencia positiva oliva; meta o destacado dorado.
- Tablas: filas de 48–56 px, números a la derecha; estados con etiquetas: publicado/en existencia (olive-soft + olive), destacado/pendiente (gold-soft + gold-ink), borrador/oculto (subtle + ink), error/cancelado (danger-soft + danger).
- Formularios: campos blancos con borde `line`, foco ink, etiquetas arriba y ayuda breve. Selecciones de opción (motivos, íconos, tallas de la guía) en oliva.

## 4. Lista de coherencia visual

- [ ] ¿El blanco y el negro dominan (~80 %)? El oliva marca acción/estado; el dorado, solo detalle.
- [ ] ¿Ningún texto pequeño en dorado sobre blanco?
- [ ] ¿Cada estado de color va acompañado de texto (nunca solo color)?
- [ ] ¿Hover, focus-visible (anillo ink 2 px), disabled, carga (esqueleto) y vacío definidos?
- [ ] ¿Objetivos táctiles ≥ 44 × 44 px y filtros que no tapan el catálogo?
- [ ] ¿Un solo botón principal oliva por vista?

## 5. Tipografía

Fuentes autoalojadas con `next/font/google`: **Playfair Display** (titulares editoriales) y **DM Sans** (interfaz, productos, precios, botones).

| Estilo | Fuente | Tamaño móvil → escritorio | Peso | Interlineado |
|---|---|---|---|---|
| Display (hero) | Playfair | 40 → 64 px | 500 | 1.05 |
| H1 | Playfair | 32 → 48 px | 500 | 1.1 |
| H2 | Playfair | 24 → 32 px | 500 | 1.2 |
| H3 | DM Sans | 18 → 20 px | 500 | 1.3 |
| Cuerpo | DM Sans | 16 px | 400 | 1.6 |
| Pequeño | DM Sans | 14 px | 400 | 1.5 |
| Etiqueta / overline | DM Sans | 12 px, mayúsculas, tracking 0.12em | 500 | 1.4 |
| Precio | DM Sans | 16 → 18 px, `tabular-nums` | 500 | — |

## 6. Espaciado, rejilla y forma

- Escala de 8 px (más 4 px para ajustes finos): 4, 8, 16, 24, 32, 48, 64, 96, 128.
- Contenedor máximo de 1280 px; márgenes laterales de 16 px (móvil), 24 px (tablet) y 32 px (escritorio).
- Rejilla de productos: 2 columnas en móvil, 3 en tablet y 4 en escritorio; separación de 16 a 24 px.
- Fotos de producto en **4:5** (`aspect-[4/5]`, `object-cover`). Las fotos originales no se deforman; si no hay foto, se muestra un marcador `subtle` con el logotipo.
- Radios: 8 px (inputs, botones), 12 px (tarjetas, diálogos). Las fotos de producto de la rejilla llevan un radio mínimo o ninguno, por estética editorial.
- Sombras: casi ninguna. Bordes `border` de 1 px; los elementos flotantes (menús, diálogos) usan como máximo `0 8px 24px rgb(10 10 10 / 0.08)`.

## 7. Componentes base

| Componente | Notas |
|---|---|
| Botón primario | Fondo oliva, texto blanco, alto 48 px en móvil (objetivo táctil) |
| Botón secundario | Borde ink, fondo blanco |
| Botón de texto | Subrayado al pasar el cursor |
| Tarjeta de producto | Foto 4:5, nombre, precio (y precio anterior tachado en muted), etiquetas "Nuevo" o "Agotado" |
| Selector de color | Círculos de 32 px con el hex, anillo ink cuando está seleccionado y nombre accesible; tachados si no hay existencias |
| Selector de talla | Botones con borde; deshabilitados y tachados si la combinación no tiene existencias |
| Indicador de disponibilidad | Texto: "Disponible", "Últimas piezas" (≤ `low_stock_threshold`) o "Agotado" |
| Filtros | Hoja inferior en móvil; barra lateral en escritorio |
| Tablas del panel | En móvil se convierten en listas de tarjetas |
| Diálogo de confirmación | Obligatorio en cancelar venta, archivar, ajustes y borrar imágenes |
| Notificaciones | Toasts discretos abajo al centro (móvil) o abajo a la derecha (escritorio) |
| Estados | Esqueleto de carga, estado vacío con mensaje y acción real, y error con opción de reintentar |

## 8. Logotipo

Archivos oficiales entregados por el dueño (2026-11-30) en `public/images/` (PNG y SVG, con fondo crema y transparentes). El sitio usa copias recortadas al contorno en `public/brand/` (componentes en `src/components/brand/logo.tsx`):
- `Logo` — gato + «Naru» (`naru-wordmark.svg`): encabezado y panel.
- `LogoStacked` — gato + «Naru» + «CLOSET» (`naru-logo.svg`): pie, Nosotros, acceso al panel, 404, portada sin fotos.
- `LogoMark` — gato con la N (`naru-mark.svg`): `src/app/icon.svg`, marcador de fotos faltantes; `apple-icon` y la imagen para redes se generan desde los PNG transparentes.
- Se usan siempre sobre blanco (versiones transparentes). No recolorear ni deformar; el tamaño se controla con la altura.

## 9. Movimiento

- Duración de 180 a 250 ms. Curva de salida `cubic-bezier(0.22, 1, 0.36, 1)` para entradas; `ease-out` para cambios de estado.
- Solo se animan `transform` y `opacity`.
- Usos: aparición sutil de secciones, hover de tarjeta (escala de la foto de 1 a 1.03), transición entre fotos de la galería, menú móvil, diálogos y selección de talla o color.
- `prefers-reduced-motion: reduce` desactiva los desplazamientos y conserva solo los cambios de opacidad.
- Nada de parallax ni animaciones que muevan el contenido ya cargado. Única animación continua: la portada en rotación del inicio (pedida por el dueño, D-039), que se pausa con el mouse, con la pestaña oculta y con «reducir movimiento».
- Las skills de `.claude/skills/` (animate, review-animations, mobile-native, break-ui) se usan como criterio de revisión.

## 10. Accesibilidad

- Contraste AA según la tabla del §1.
- Foco visible: anillo de 2 px ink con 2 px de separación.
- Objetivos táctiles de al menos 44 × 44 px.
- `alt` en todas las fotos de producto (nombre + color).
- Formularios con `label` visibles y errores asociados con `aria-describedby`.
- Idioma `lang="es-MX"`.
