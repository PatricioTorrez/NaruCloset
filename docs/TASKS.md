# Tareas — Naru Closet

> Lista granular de trabajo. Mover las tareas entre secciones conforme avanzan; no borrar las finalizadas.
> Formato: `- [ ] ID — descripción` · finalizadas con fecha `(AAAA-MM-DD)`.
> Una tarea solo pasa a **Finalizadas** cuando está verificada (pruebas, build, revisión).

## En curso

- [ ] DEMO-02 — Retirar los 20 productos de prueba (SKU `DEMO-`, 137 variantes, 51 fotos, 2 entradas) antes de promocionar el sitio. `scripts/reset-catalog.mjs` borra **todos** los productos: si ya hay reales, no usarlo. Requiere autorización.
- [ ] RD-03 — El dueño mencionó una imagen de referencia que no llegó a la sesión: comparar con ella cuando la comparta.
- [ ] R1-V — Rediseño 2026-11-27: verificado en Chrome (escritorio) de punta a punta con un producto de prueba (archivado después). **Falta revisarlo en teléfono y tablet**: Chrome no permitió angostar la ventana.
- [ ] F5-V — Probar entradas, ventas, devoluciones y apartados desde la interfaz con los primeros productos reales.
- [ ] F6-V — Revisión en teléfono real; Lighthouse; decidir hosting (D-001). E2E Playwright ya corre (Chromium instalado 2026-11-29).
- [ ] QA-01 — E2E «producto inexistente… no se indexa» falla en los 3 tamaños: el navegador ve 2 metas `robots noindex` (el HTML del servidor trae 1). No lo causó UX-01; revisar.

## Bloqueadas

_(ninguna)_

## Pendientes

- [ ] SEC-01 — El dueño: `npm run access-key`, poner `ADMIN_ACCESS_KEY` en Vercel (Production), volver a desplegar y abrir el enlace una vez por dispositivo.
- [ ] RED-01 — El dueño comparte Instagram y Messenger; se capturan en Configuración → Contacto.

- [ ] F5-01…F5-05 (verificación de interfaz) — Ver "En curso". Implementado y cubierto por pgTAP.
- [ ] F6-02 — Rendimiento (Lighthouse).
- [ ] MWG-04 — Opcional: `[...x].sort()` → `toSorted()` en 5 lugares (solo limpieza).
- [ ] F6-05 — Guía de despliegue y despliegue (requiere decisión D-001 y autorización).

## Finalizadas

- [x] WEB-02 — Mensaje de WhatsApp por producto según color y talla (D-048) (2026-12-28)
- [x] WEB-01 — Texto verde en la franja «Cómo comprar», WhatsApp activo, botones de contacto, sin Nosotros ni Regalos, guía de tallas y adornos visibles en teléfono (D-044, D-045). Migración 12 (`messenger_username`) aplicada con autorización (2026-12-28)
- [x] ADM-02 — Productos e inventario en una lista con Total/Vendidas/Disponibles, sin Entradas ni slug, fotos a WebP con aviso de peso, enlace secreto (D-046, D-047). Probado en local con sesión y escrituras simuladas (2026-12-28)

- [x] RD-05 — Ilustraciones del inicio (clóset con gato, regalos, «Cómo comprar») a pedido del dueño. Check OK, E2E 61 ok, 2 omitidas, 3 de QA-01; sin desbordes de 320 a 1920 px. Sin publicar (2026-12-26)
- [x] RD-02 — Rediseño publicado en `main` (b655e5a) con autorización; despliegue correcto y sitio en vivo sin desbordes ni errores de consola a 1440, 820, 390 y 320 px (2026-12-26)
- [x] DATA-02 — Productos de prueba cargados de nuevo a pedido del dueño (D-043) con `seed-demo.mjs` y `seed-demo-images.mjs`; logotipo completo en el encabezado. Check OK, E2E 61 ok, 2 omitidas, 3 de QA-01; sin desbordes a 1440, 820, 390 y 320 px (2026-12-26)

- [x] RD-01 — Rediseño integral D-042 en sitio y panel: tokens, encabezado, portada (con y sin fotos), categorías, tarjetas, colecciones, regalos, franja de beneficios, pie, catálogo, ficha, Mi lista, Nosotros, Contacto y panel. Check OK (unit 46/46), E2E 55 ok, 8 omitidas, 3 de QA-01; pantallas públicas sin desbordes a 1440, 820, 390 y 320 px y panel a 1440 y 390 px con datos simulados locales; mensajes de WhatsApp de ficha y lista correctos (2026-12-26)
- [x] RD-04 — Desbordes en teléfono corregidos (aparecían con productos cargados): catálogo, Resumen del panel y puntos de color de la tarjeta (2026-12-26)

- [x] MWG-01…MWG-03 — Prioridad de la foto de portada (y `priority` → `preload`), fondo sin desplazamiento con diálogos abiertos y botón de pausa en la portada. Check OK, unit 46/46, E2E 55 ok, 8 omitidas, 3 de QA-01; pausa probada en Chromium móvil y escritorio, y fondo fijo en escritorio, con una página temporal ya borrada (2026-12-26)

- [x] DEMO-01 — Reseteo autorizado por el dueño: borrados los 23 productos (20 `DEMO-` y 3 de prueba del dueño), 167 variantes, 55 fotos (110 archivos), 148 movimientos y 6 entradas, con `scripts/reset-catalog.mjs` (simulación + `--apply`). Se conservan 13 categorías, 11 colores, 13 tallas, configuración y owner. pgTAP 88/88; sitio en vivo vacío (2026-11-30)

- [x] BRAND-01 — Logotipo oficial en sitio, panel, íconos y OG (D-040). Check OK, E2E 61 ok (3 de QA-01); revisado en Chrome y generadas las imágenes de ícono y OG (2026-11-30)

- [x] UI-04 — Portada en rotación y foto del siguiente color al pasar el mouse. Check OK, E2E 61 ok (3 de QA-01); revisado en Chrome escritorio (2026-11-30)

- [x] UI-03 — Animaciones, tarjetas mejoradas y carruseles (D-039). Unit 46/46, check OK, E2E 61 ok (3 de QA-01) contra build de producción; revisado en Chrome escritorio (carrusel, tallas al pasar el mouse, transiciones de página) (2026-11-30)

- [x] UI-02 — Diseño editorial (D-038): encabezado, portada dividida, Mi lista lateral, avisos, pastillas, «Quedan N», pie y tarjetas del Resumen. Unit 46/46, typecheck/lint/build OK, E2E 61 ok (3 de QA-01); revisado en Chrome escritorio (inicio, producto, aviso, panel lateral, catálogo). Pendiente ver el Resumen del panel con sesión del dueño y el teléfono real (2026-11-30)

- [x] UX-02 — Mi lista (corazón, página, envío en un solo WhatsApp), Vistos recientemente, galería deslizable con pantalla completa y zoom, Material y Cuidado, tallas y «−%» en la tarjeta, compartir, Regalos por precio. Unit 44/44, pgTAP 88/88, E2E 61 ok (3 de QA-01), build OK; capturas de escritorio y teléfono (2026-11-29)
- [x] JOY-01 — Categoría Joyería con guía de anillos (mm), tallas de anillo 5–10 y plantillas de guía (mujer, hombre, pantalones, anillos, collares, pulseras) en el editor; migración 11 aplicada con autorización (2026-11-29)
- [x] UI-01 — Nueva paleta blanco/negro + verde oliva + dorado con tokens semánticos (D-034) en sitio y panel (2026-11-29)
- [x] ADM-01 — Selector de color con muestras en el panel (colores del producto, existencias y fotos) (2026-11-29)
- [x] CFG-01 — La tienda oculta productos agotados (`show_sold_out_products = false`), a pedido del dueño (2026-11-29)
- [x] UX-01 — Guía de tallas por categoría con reemplazo por producto + ajuste (migración 10), filtro de precio, pastillas de filtros aplicados, filtros rápidos móviles y barra fija de producto en móvil. Unit 31/31, pgTAP 78/78, E2E 46 ok (3 fallas de QA-01, ajenas), build OK; verificado en Chrome y capturas móviles (2026-11-29)
- [x] DATA-01 — 20 productos de prueba (`scripts/seed-demo.mjs`) y 51 ilustraciones de estudio (`scripts/seed-demo-images.mjs`) (2026-11-29)
- [x] COPY-01 — Quitado «Conoce la marca»; Nosotros dice «tienda de ropa» (D-031) (2026-11-29)

- [x] R1-02 — Inventario: «Editar existencias» por color (owner, varias tallas en una operación con motivo; migración 9 `adjust_stock_many`) y botón para quitar un producto sin existencias (elimina o archiva si tiene historial). pgTAP 70/70; probado en Chrome (2026-11-27)
- [x] R1-01 — Migración 8 aplicada: `product_colors` (precio opcional por color), `categories.icon`, precio vigente por color, catálogo público con colores; 12 categorías, 7 tallas y 10 colores precargados. pgTAP 63/63 (2026-11-27)
- [x] F1-01 — Auditoría inicial del proyecto y plan por fases (2026-11-26)
- [x] F1-02 — Archivos de contexto: `CLAUDE.md`, `PROJECT_CONTEXT.md`, `PROJECT_BRIEF.md`, `TASKS.md`, `DECISIONS.md`, `SESSION_LOG.md` (2026-11-26)
- [x] F1-03 — Aprobación de decisiones D-001…D-011 (2026-11-26)
- [x] F1-04 — `git init`, rama `main`, `.gitignore` (2026-11-26)
- [x] F1-05…F1-11 — README, ARCHITECTURE, DATABASE, DESIGN_SYSTEM (con contraste medido), SECURITY, QA, ROADMAP, CHANGELOG (2026-11-26)
- [x] F1-12 — Primer commit y push a `main` (2026-11-26)
- [x] F2-01…F2-10 — Next.js 16, tokens de marca, primitivos de UI, 7 migraciones aplicadas en Supabase, RLS, funciones de inventario, Storage, pg_cron, login del panel. Verificado: 53 pruebas pgTAP + concurrencia (2026-11-26)
- [x] F3-01…F3-08 — Sitio público completo; verificado en Chrome (escritorio) con datos reales y limpieza posterior (2026-11-26)
- [x] F4-01…F4-07 — Panel: resumen, productos, variantes, categorías, colores y tallas, fotografías WebP, configuración y usuarios; verificado en Chrome con owner real (2026-11-26)
- [x] F5-01…F5-05 (lógica) — Entradas, ventas, cancelaciones, devoluciones, apartados, vencimiento, ajustes e historial; verificado con pgTAP (2026-11-26)
- [x] F6-01, F6-03, F6-04 — SEO (metadatos, OG, sitemap, robots, JSON-LD), cabeceras de seguridad, S-7 sin secretos en el bundle, corrección de errores encontrados en QA (2026-11-26)
