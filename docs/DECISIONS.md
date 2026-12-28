# Decisiones — Naru Closet

> Registro de decisiones técnicas y de negocio. Las decisiones aprobadas no se cambian en silencio: si se revierte una, se agrega una nueva entrada que la reemplace.
> Estados: **Pendiente** · **Aprobada** · **Rechazada** · **Reemplazada por D-XXX**

## Pendientes de aprobación

| ID | Tema | Recomendación | Estado |
|---|---|---|---|
| — | Sin pendientes | — | — |

## Aprobadas

El dueño aprobó el 2026-11-26 todas las recomendaciones de la auditoría ("Tú dale").

| ID | Decisión | Fecha |
|---|---|---|
| D-000 | Stack: Next.js + TypeScript + Tailwind + Supabase, según `PROJECT_BRIEF.md` §4 | 2026-11-26 |
| D-001 | Hosting: se decide en la Fase 6. El código se mantiene portable (Vercel Hobby no permite uso comercial) | 2026-11-26 |
| D-002 | Los apartados **comprometen existencias** por defecto (`stock_reserved`); se puede configurar. Cada apartado guarda la política vigente al crearse (`holds_stock`) | 2026-11-26 |
| D-003 | Los apartados vencen **automáticamente** con `pg_cron` y se liberan con movimiento en el historial | 2026-11-26 |
| D-004 | Roles `owner` y `staff`. Solo `owner` puede cambiar la configuración, ver costos, hacer ajustes de inventario y gestionar usuarios | 2026-11-26 |
| D-005 | Los productos agotados se muestran por defecto con la etiqueta "Agotado" (configurable) | 2026-11-26 |
| D-006 | Las tallas son un catálogo editable desde el panel (letras, números o talla única) | 2026-11-26 |
| D-007 | Variantes = color + talla, extensibles con una migración (`DATABASE.md` §7) | 2026-11-26 |
| D-008 | Se versiona solo `.claude/skills/`; `.agents/` y `.aider-desk/` se excluyen | 2026-11-26 |
| D-009 | ~~Una rama y un PR por fase~~ **Reemplazada por D-015** | 2026-11-26 |
| D-010 | Desarrollo con Supabase local (Docker) primero. Al pasar a la nube se agrega una tarea anti-pausa gratuita | 2026-11-26 |
| D-011 | Sin material de marca: espacios neutros y textos editables, sin fotos de stock que parezcan productos reales | 2026-11-26 |
| D-012 | El proyecto se sube a `github.com/PatricioTorrez/NaruCloset`, rama `main` | 2026-11-26 |
| D-015 | **Sin ramas por fase.** Todo el trabajo va con commit y push directo a `main` del repositorio NaruCloset. Las fases se completan una tras otra sin esperar revisión intermedia | 2026-11-26 |
| D-016 | **Sin Docker.** La base de desarrollo y producción es un proyecto Supabase en la nube (plan gratuito). Migraciones con `npm run db:push`, pruebas SQL con un runner propio en Node (`npm run test:db`) | 2026-11-26 |
| D-017 | Sin shadcn/ui, React Hook Form ni Recharts: primitivos propios con `<dialog>` nativo, `useActionState` + Zod en servidor y una gráfica HTML propia. Menos dependencias, mismo resultado | 2026-11-26 |
| D-018 | Next.js 16 con Cache Components: catálogo con `use cache` + `cacheTag`, invalidado con `updateTag` desde las Server Actions; perfil `catalog` (revalidación 60 s) | 2026-11-26 |
| D-019 | Gráfica del panel en Dusty Rose: única serie; mejor croma de la paleta, banda de luminosidad y contraste ≥ 3:1 validados | 2026-11-26 |
| D-020 | El rol `service_role` recibe privilegios explícitos (migración 7): los proyectos nuevos de Supabase no los conceden. Solo lo usan scripts de servidor | 2026-11-26 |
| D-021 | Panel con `instant = false` en cada página y `loading.tsx`: depende de la sesión en cada petición; `createClient()` llama `connection()` | 2026-11-26 |
| D-022 | El primer owner lo crea el dueño en Supabase (Authentication → Users) y `npm run create-owner` solo lo promueve: los scripts nunca manejan contraseñas | 2026-11-26 |
| D-023 | Un producto tiene varios **colores** (`product_colors`), cada uno con sus fotos y **precio opcional**; precio vigente = color › promoción › precio. Spec: `docs/superpowers/specs/2026-11-27-colores-inventario-rediseno-design.md` | 2026-11-27 |
| D-024 | Formulario de producto sin "Visible" ni "Destacar"; se conserva **Novedad** (va primero en "recientes"). Un producto nuevo nace oculto | 2026-11-27 |
| D-025 | La visibilidad se decide en **Inventario** con un ojo (abierto = visible, tachado = oculto) y modal de confirmación; ahí se capturan tallas y piezas por color (entrada de mercancía transaccional) | 2026-11-27 |
| D-026 | Íconos: Lucide + `@lucide/lab` (dependencia aprobada); categorías guardan la clave en `categories.icon` | 2026-11-27 |
| D-027 | Sitio público: Inicio estilo "Lookbook tipo app" (opción B) y Producto estilo "Boutique editorial" (opción A); misma paleta y tipografías | 2026-11-27 |
| D-028 | Inventario: el owner corrige existencias de varias tallas a la vez con `adjust_stock_many` (todo o nada, motivo obligatorio); reemplaza el botón «Ajustar» por talla | 2026-11-27 |
| D-029 | Un producto sin piezas ni apartados muestra «Quitar»: se elimina si nunca tuvo movimientos; si los tuvo, se archiva | 2026-11-27 |
| D-030 | En el sitio público, la píldora «Todo» lleva al inicio (botón visible para volver) | 2026-11-27 |
| D-031 | Naru Closet revende ropa, pero el sitio no lo dice ni la presenta como «marca»: se quitó «Conoce la marca» del inicio y el texto por defecto de Nosotros dice «tienda de ropa» | 2026-11-29 |
| D-032 | Guía de tallas como JSONB en `categories.size_guide` y `products.size_guide` (la del producto reemplaza a la de la categoría); ajuste por producto (holgado/regular/ajustado). Sin guía, no hay enlace: nunca medidas inventadas | 2026-11-29 |
| D-033 | En teléfono, la página de producto muestra una barra fija con precio y «Pedir por WhatsApp» (o «Contáctanos») en lugar de la barra de pestañas | 2026-11-29 |
| D-014 | ~~Rosa más oscuro para texto~~ **Obsoleta por D-034** (ya no hay rosa en la paleta) | 2026-11-29 |
| D-034 | Nueva identidad de color pedida por el dueño: blanco #FFFFFF + negro #0A0A0A como base (~80 %), verde oliva #4A6B53 como acento de acción y estado activo, dorado #C5A059 como detalle editorial; tokens semánticos (`canvas`, `ink`, `subtle`, `olive`, `gold`…). El dorado nunca va como texto pequeño sobre blanco (2.5:1). Se descartó ese mismo día una paleta menta. Reemplaza la paleta de `PROJECT_BRIEF.md` §3 | 2026-11-29 |
| D-035 | «Mi lista» y «Vistos recientemente» viven solo en el navegador (localStorage, máx. 30 y 12), sin cuentas ni datos de clientes en el servidor; precio y existencias se piden al sitio (`GET /api/productos`). Mi lista no aparta: arma un solo mensaje de WhatsApp con las prendas que tienen talla y existencias | 2026-11-29 |
| D-036 | Joyería reutiliza lo existente: guía de tallas con unidad mm y plantillas (anillos, collares, pulseras), metal en «Material»; tallas de anillo 5–10 en el catálogo de tallas. Página «Regalos» con tres rangos fijos (hasta $300, $300–$600, más de $600) | 2026-11-29 |
| D-037 | Los productos agotados se ocultan del catálogo (ajuste `show_sold_out_products`, pedido del dueño); su página sigue abierta con «Agotado», y Mi lista los sigue mostrando como agotados. Reemplaza el valor por defecto de D-005 | 2026-11-29 |
| D-038 | Diseño editorial según la maqueta aprobada por el dueño (spec `docs/superpowers/specs/2026-11-30-maqueta-editorial-design.md`): encabezado de tres zonas, portada dividida con círculos de categorías debajo, Mi lista como panel lateral en escritorio, avisos al guardar, tarjetas del Resumen. Sin carrito ni cantidades: la «Bolsa» de la idea original se adaptó a Mi lista + WhatsApp | 2026-11-30 |
| D-039 | Movimiento sin dependencias: CSS + IntersectionObserver para entradas del inicio (no en catálogo ni panel), `<ViewTransition>` de React 19.3 para tarjeta → producto y carga de la ficha, carruseles con scroll-snap nativo. Todo respeta `prefers-reduced-motion` | 2026-11-30 |
| D-040 | Logotipo oficial del dueño (gato + «Naru», archivos en `public/images`) reemplaza al tipográfico provisional en sitio, panel, íconos e imagen para redes; versiones transparentes sobre blanco | 2026-11-30 |
| D-041 | Reseteo de datos de prueba: el dueño autorizó dejar la base sin productos ni historial y conservar el catálogo base. El trigger de historial inmutable se desactivó solo dentro de la transacción del reseteo; no se vuelve a hacer salvo autorización expresa | 2026-11-30 |
| D-042 | Nueva identidad visual y rediseño integral pedidos por el dueño (reemplaza a D-034 y a la propuesta «El perchero»): marfil #F7F3E9, salvia #87977A, bosque #294333, pistache #C3CDA5, negro #20221E, dorado #C5A15A, terracota #C98268; Playfair + DM Sans; radios 6/10/14/20; formas orgánicas, estrellas, ramas y gato de línea. En el pie verde el logotipo va sobre placa marfil: no hay original para fondo oscuro y no se recolorea | 2026-12-26 |
| D-043 | Logotipo completo (gato + «Naru» + «CLOSET») en el encabezado del sitio y 20 productos de prueba (`DEMO-`) cargados a pedido del dueño para ver el diseño publicado; no son mercancía real y se retiran solo con autorización expresa | 2026-12-26 |
| D-044 | Se eliminan las páginas «Nosotros» y «Regalos» (y su bloque del inicio): para presupuesto basta el filtro de precio. Sus direcciones redirigen al inicio y al catálogo. Contacto por WhatsApp, Instagram y Messenger con botón flotante, pie y Contacto; cada canal aparece solo si tiene dato en Configuración | 2026-12-28 |
| D-045 | Medidas de referencia por talla, mujer y hombre, tomadas de guías publicadas (fuentes en `src/lib/size-guide-templates.ts`): plantillas del editor, página `/guia-de-tallas` y respaldo en la ficha cuando el producto no tiene guía propia ni de categoría. Siempre se avisa que son de referencia. Ajusta D-032 | 2026-12-28 |
| D-046 | Enlace secreto del panel: con `ADMIN_ACCESS_KEY`, `/admin` responde 404 a quien no tenga sesión o no haya entrado con `/admin/login?llave=…` (cookie httpOnly de 90 días). Es una capa extra; contraseña, rol en servidor y RLS siguen siendo la barrera | 2026-12-28 |
| D-047 | Panel: «Productos» e «Inventario» son una sola lista con Total, Vendidas y Disponibles; se elimina «Entradas» (las piezas se agregan por color y siguen registrándose como entrada en Movimientos; proveedor y costo ya no se capturan). El slug se genera solo al crear y no cambia al renombrar. Reemplaza en parte a D-025 | 2026-12-28 |
| D-048 | En cada producto siempre se puede escribir por WhatsApp: el mensaje lleva nombre, color, precio y enlace, y la pregunta cambia (¿está disponible?, ¿qué tallas tienen?, ¿volverán a tener?). Ajusta la barra fija de D-033 | 2026-12-28 |
| D-013 | Mantener los archivos MD de contexto (`PROJECT_CONTEXT`, `TASKS`, `DECISIONS`, `SESSION_LOG`) actualizados en cada sesión | 2026-11-26 |

## Decisiones técnicas de arquitectura

Ver `ARCHITECTURE.md` §2 (A1–A10). Las más importantes:
- El inventario solo se modifica con funciones PostgreSQL transaccionales con bloqueo de fila.
- Restricciones `CHECK` contra existencias negativas; `inventory_movements` solo admite inserciones.
- Las ventas conservan el precio y los nombres al momento de la operación y nunca se borran.
- Las imágenes se convierten a WebP 4:5 en el navegador.
- Registro público desactivado; los administradores entran por invitación.
