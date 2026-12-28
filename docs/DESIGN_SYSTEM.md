# Sistema de diseño — Naru Closet

> Identidad (D-042, 2026-12-26, pedida por el dueño): **editorial de moda contemporánea + minimalismo orgánico + elegancia natural**. Marfil y superficies claras de base; salvia, pistache y verde bosque identifican a la tienda sin saturar; dorado y terracota solo como acento. Reemplaza a D-034 (blanco, oliva y dorado).
> La identidad no se modifica sin autorización del dueño. Tokens en `src/app/globals.css`.

## 1. Sistema de color y tokens

Reparto orientativo: marfil y claros 45 %, salvia y pistache 20 %, negro suave 15 %, bosque 10 %, beige 7 %, dorado 2 %, terracota 1 %.

| Token (Tailwind) | Hex | Uso |
|---|---|---|
| `canvas` | #F7F3E9 | Marfil: fondo de página en sitio y panel |
| `white` | #FFFDF8 | Blanco cálido: tarjetas, campos, diálogos, menú del panel, texto sobre bosque |
| `subtle` | #EFE8D9 | Beige: superficies secundarias |
| `ink` | #20221E | Texto, íconos, «Agotado» |
| `muted` | #5D5F54 | Texto secundario |
| `line` / `stone` | #E0D8C6 / #8C8878 | Divisores / bordes en hover |
| `forest` / `forest-hover` | #294333 / #1E3326 | Botón principal, navegación y selección activas, pie, disponible (`success`) |
| `sage` / `sage-soft` | #87977A / #E6EADC | Franja de beneficios y formas / bloques claros, estados activos |
| `pistachio` | #C3CDA5 | Fondos secundarios y formas orgánicas |
| `gold` / `gold-soft` / `gold-ink` | #C5A15A / #F6EDD8 / #76591F | Estrellas, líneas y detalles / fondo / texto dorado legible |
| `terra` / `terra-soft` / `terra-ink` | #C98268 / #F7E6DD / #8A4630 | Corazón guardado y últimas piezas / promociones y avisos no críticos / su texto |
| `danger` / `danger-soft` | #B42318 / #FCEBE8 | Error, cancelado |

### Contraste (WCAG 2.x, calculado)

| Combinación | Razón | Uso permitido |
|---|---|---|
| ink sobre canvas / pistachio / sage | 14.5 / 9.6 / 5.1 | Todo |
| muted sobre canvas / subtle / sage-soft | 5.9 / 5.3 / 5.3 | Texto secundario |
| blanco sobre forest | 10.8 | Botones, pie |
| forest sobre sage-soft / pistachio | 8.8 / 6.5 | Texto e íconos |
| terra-ink sobre terra-soft | 5.8 | Etiquetas y avisos |
| gold-ink sobre gold-soft | 5.6 | Texto dorado |
| **blanco sobre sage** | **3.1 ✗** | **Nunca texto**: sobre salvia va ink o `forest-deep` #122F1F (4.6:1) |
| **gold, sage o terra sobre canvas** | **≤ 3.1 ✗** | **Nunca texto**: solo formas, líneas y detalles |

## 2. Tienda (cliente)

- **Encabezado:** marfil, logo a la izquierda, secciones al centro, búsqueda y Mi lista. Sección activa en bosque con subrayado; en teléfono, fondo salvia claro.
- **Portada:** texto a un lado y fotografía al otro, en un marco con la esquina superior izquierda muy curva, sobre formas pistache y salvia. Sin fotografías: `HeroEmpty`, un perchero dibujado con los íconos de categoría.
- **Categorías:** círculos salvia claro con ícono bosque; pistache al pasar el mouse.
- **Tarjeta de producto:** foto 4:5 con radio 14, sin caja. «Novedad» bosque sólido; descuento terracota; «Agotado» negro. Corazón relleno terracota al guardar.
- **Colecciones:** foto de la prenda más reciente de cada una; sin foto, superficie de color con su ícono.
- **Páginas interiores:** `PageHeading` (bloque salvia claro con curva y rama).
- **Filtros:** barra lateral en escritorio, hoja inferior en teléfono; seleccionado en bosque.
- **Disponibilidad:** punto bosque (disponible), terracota (últimas piezas), rojo (agotado), siempre con texto.
- **Franja y pie:** `BenefitsStrip` en salvia, borde ondulado y pie bosque.

## 3. Panel de administración

- Lienzo marfil, menú y superficies `white`, bordes `line`. Sin adornos (salvo el acceso).
- Menú activo: fondo salvia claro, texto e ícono bosque.
- Indicadores que requieren atención (agotados, pocas existencias): terracota suave.
- Etiquetas: completado = salvia claro; confirmado = pistache; pendiente, devuelto = terracota suave; **cancelado = rojo sólido; agotado = negro**; oculto, vencido = beige.
- En teléfono las tablas son tarjetas.

## 4. Lista de coherencia visual

- [ ] ¿Domina el marfil y el verde identifica sin saturar?
- [ ] ¿Dorado y terracota son detalles, nunca superficies grandes?
- [ ] ¿Ningún texto en dorado, salvia o terracota puros, ni blanco sobre salvia?
- [ ] ¿Uno o dos adornos por bloque como máximo?
- [ ] ¿Cada estado de color va acompañado de texto?
- [ ] ¿Hover, focus-visible, disabled, carga y vacío definidos?
- [ ] ¿Objetivos táctiles principales ≥ 44 × 44 px?
- [ ] ¿Un solo botón principal por vista?

## 5. Tipografía

Fuentes autoalojadas con `next/font/google`: **Playfair Display** (títulos y mensajes editoriales) y **DM Sans** (todo lo demás).

| Estilo | Fuente | Tamaño móvil → escritorio | Peso |
|---|---|---|---|
| Portada | Playfair | 40 → 68 px | 500 |
| Título de página | Playfair | 32 → 52 px | 500 |
| Título de sección | Playfair | 28 → 36 px | 500 |
| Título de filtro, pie y diálogo | Playfair | 18 → 24 px | 500 |
| Cuerpo | DM Sans | 16 px | 400 |
| Tarjeta, navegación | DM Sans | 15 px | 400–500 |
| Etiqueta | DM Sans | 12 px, sin mayúsculas forzadas | 500 |

## 6. Espaciado, rejilla y forma

- Escala de 8 px (más 4 px para ajustes finos).
- Contenedor máximo de 1280 px; márgenes laterales de 16, 24 y 32 px.
- Rejilla de productos: 2 columnas en móvil, 3 en tablet y 4 en escritorio.
- Fotos de producto en **4:5** (`object-cover`).
- **Radios:** etiquetas 6 (`rounded-sm`), botones y campos 10 (`md`), tarjetas 14 (`lg`/`xl`), bloques 20 (`2xl`). Redondo completo solo en botones de ícono, muestras de color, categorías y contadores.
- **Formas orgánicas:** óvalos irregulares con `rounded-[a_b_c_d/…]`, recortados por su bloque.
- Sombra: solo `--shadow-float` en elementos flotantes y el marco de la portada.
- **Adornos** (`src/components/brand/decor.tsx`): `Star`, `Sprig`, `CatLine`, `Wave`. `CatLine` es decoración: nunca sustituye al logotipo.
- **Ilustraciones** (`src/components/brand/illustrations.tsx`): `ClosetScene` (inicio), `MeasureFigure` (guía de tallas) y `SpotIllustration` (franja «Cómo comprar»). Formas planas con contorno bosque de 2 px y solo colores de la paleta. Los adornos no pasan detrás de texto.

## 7. Componentes base

| Componente | Notas |
|---|---|
| Botón primario | Fondo bosque, texto blanco, alto 48 px en móvil (objetivo táctil) |
| Botón secundario | Borde y texto bosque, sin fondo |
| Botón de texto | Subrayado al pasar el cursor |
| Tarjeta de producto | Foto 4:5, nombre, precio (y precio anterior tachado en muted), etiquetas "Nuevo" o "Agotado" |
| Selector de color | Miniatura con foto, nombre y precio; borde bosque al seleccionar |
| Selector de talla | Botones con borde; deshabilitados y tachados si la combinación no tiene existencias |
| Indicador de disponibilidad | Texto: "Disponible", "Últimas piezas" (≤ `low_stock_threshold`) o "Agotado" |
| Filtros | Hoja inferior en móvil; barra lateral en escritorio |
| Tablas del panel | En móvil se convierten en listas de tarjetas |
| Diálogo de confirmación | Obligatorio en cancelar venta, archivar, ajustes y borrar imágenes |
| Notificaciones | Toasts discretos abajo al centro (móvil) o abajo a la derecha (escritorio) |
| Estados | Esqueleto de carga, estado vacío con mensaje y acción real, y error con opción de reintentar |

## 8. Logotipo

Archivos oficiales entregados por el dueño (2026-11-30) en `public/images/` (PNG y SVG, con fondo crema y transparentes). El sitio usa copias recortadas al contorno en `public/brand/` (componentes en `src/components/brand/logo.tsx`):
- `Logo` — gato + «Naru» (`naru-wordmark.svg`): panel.
- `LogoStacked` — gato + «Naru» + «CLOSET» (`naru-logo.svg`): encabezado (56 px en teléfono, 68 px en escritorio), pie, acceso al panel, 404.
- `LogoMark` — gato con la N (`naru-mark.svg`): `src/app/icon.svg`, marcador de fotos faltantes; `apple-icon` y la imagen para redes se generan desde los PNG transparentes.
- Los originales son de trazo negro: solo sobre fondos claros. En el pie verde va sobre una placa marfil porque no existe un original para fondo oscuro. No recolorear, redibujar, deformar ni bajar su opacidad.

## 9. Movimiento

- Duración de 180 a 300 ms (el fundido de la portada, 500 ms). Curva de salida `cubic-bezier(0.22, 1, 0.36, 1)` para entradas; `ease-out` para cambios de estado.
- Solo se animan `transform` y `opacity`.
- Usos: aparición sutil de secciones, hover de tarjeta (escala de la foto de 1 a 1.02), transición entre fotos de la galería, menú móvil, diálogos y selección de talla o color.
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
