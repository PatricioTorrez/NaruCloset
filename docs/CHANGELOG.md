# Changelog — Naru Closet

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Fechas en AAAA-MM-DD.

## [No publicado]

### Añadido — 2026-11-29 · Mi lista, joyería y nueva paleta
- Nueva identidad de color: blanco y negro con verde oliva para acciones y dorado como detalle.
- «Mi lista»: corazón en tarjetas y productos; página para elegir talla y enviar toda la lista en un solo mensaje de WhatsApp. Contador en el encabezado y en la barra del teléfono.
- «Vistos recientemente» en el inicio y en cada producto.
- Galería del teléfono que se desliza con el dedo y vista de pantalla completa con zoom.
- Material y Cuidado en el producto; tallas disponibles y porcentaje de descuento en la tarjeta; botón de compartir.
- Página «Regalos» por rango de precio y banda en el inicio.
- Categoría Joyería, tallas de anillo y plantillas de guía de tallas (ropa y joyería).
- Panel: selector de color con muestras.
- La tienda ya no muestra productos agotados en el catálogo.

### Añadido — 2026-11-29 · Tallas y filtros
- Guía de tallas: tabla de medidas por categoría (editable en Categorías) que cada producto puede reemplazar; enlace «Guía de tallas» junto a la talla, con la talla elegida resaltada.
- Ajuste por producto (holgado, regular o ajustado) mostrado junto a la talla.
- Filtro por precio (desde / hasta), pastillas de filtros aplicados con «Quitar todo» y filtros rápidos en el teléfono (Talla, Precio, Disponible).
- En el teléfono, la página de producto tiene una barra fija con el precio y «Pedir por WhatsApp».
- Se quitó «Conoce la marca» del inicio.

### Cambiado — 2026-11-27 · Colores, inventario y rediseño
- Un producto puede tener varios colores, cada uno con sus fotos y su propio precio opcional.
- Nuevo producto: categorías y colecciones con ícono, fotos por color en el mismo formulario; se quitaron "Visible" y "Destacar".
- Inventario por producto y color: ojo para mostrar u ocultar en la tienda (con confirmación) y captura de piezas por talla.
- 12 categorías, tallas XS–XXL/Unitalla y 10 colores básicos precargados.
- Inventario: editar existencias de varias tallas a la vez (con motivo) y quitar productos sin existencias.
- «Todo» en el encabezado lleva al inicio.
- Sitio público rediseñado: inicio tipo lookbook (categorías en círculos, mosaico, barra inferior en teléfono) y página de producto editorial con tarjetas de color.

### Añadido — 2026-11-26 · Fases 2–6
- Catálogo público: inicio, catálogo con búsqueda, filtros (categoría, colección, talla, color, disponibilidad), orden y paginación; detalle con disponibilidad por variante y WhatsApp configurable; Nosotros; Contacto.
- Panel: resumen con indicadores reales, productos, variantes, fotografías optimizadas a WebP, categorías, colores y tallas, inventario, entradas, ventas, devoluciones, apartados, ajustes, historial, configuración y usuarios.
- Base de datos: 7 migraciones con RLS, funciones de inventario transaccionales, vencimiento automático de apartados y bucket de fotos.
- SEO: metadatos, Open Graph, sitemap, robots, JSON-LD. Cabeceras de seguridad.
- Pruebas: Vitest, pgTAP (sin Docker), concurrencia y E2E con Playwright.

### Añadido — 2026-11-26 · Fase 1
- Documentación inicial: requisitos (`PROJECT_BRIEF`), contexto, tareas, decisiones, bitácora, arquitectura, base de datos, seguridad, sistema de diseño, QA y roadmap.
- `CLAUDE.md` con el protocolo de contexto entre sesiones.
- Repositorio git con `.gitignore`.
