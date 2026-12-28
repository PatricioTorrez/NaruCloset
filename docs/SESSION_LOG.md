# Bitácora de sesiones — Naru Closet

> Una entrada por sesión de trabajo, la más reciente arriba. Breve: qué se hizo, qué quedó pendiente, qué se aprendió.

---

## 2026-12-28 — Sesión 6: contacto, tallas y panel

**Hecho**
- Sitio (D-044, D-045) y panel (D-046, D-047) a pedido del dueño. Migración 12 y número de WhatsApp aplicados en la base con su autorización.
- Los adornos no se veían en teléfono porque tenían `hidden … md/lg/xl:block`; ahora tienen posición propia en móvil.

- Mensaje de WhatsApp por producto según color y talla, con su enlace (D-048). El dueño autorizó el push y la publicación.

**Pendiente**
- RED-01 (SEC-01 quedó activo y comprobado en vivo). Ventas reales en la columna «Vendidas»: se revisó con datos simulados.

**Notas**
- Safari no codifica WebP desde canvas: ahí las fotos se guardan en JPEG comprimido. Para WebP siempre haría falta convertir en el servidor (dependencia nueva, sin aprobar).
- `forest` sobre `sage` da 3.5:1; para texto usar `forest-deep` (4.6:1).

---

## 2026-12-26 — Sesión 5 (2.ª parte): rediseño integral D-042

**Hecho**
- Nueva identidad aplicada en sitio y panel a partir del encargo escrito del dueño. Tokens en `globals.css` (`olive` pasó a `forest`; nuevos `sage`, `pistachio`, `terra`). Piezas nuevas: `decor.tsx`, `PageHeading`, `HeroEmpty`, `BenefitsStrip`.
- `/regalos` carga sus prendas dentro de `<Suspense>` (Next avisaba en desarrollo). Desbordes en teléfono corregidos (RD-04).
- Sin cambios en esquema, rutas, reglas de negocio ni dependencias.
- A pedido del dueño: logotipo completo en el encabezado, 20 productos de prueba con 51 ilustraciones en la base compartida con producción (D-043), commit y push a `main`.
- Ilustraciones propias en el inicio (`illustrations.tsx`, RD-05). Sin commit ni push todavía.

**Pendiente**
- Retirar los datos de prueba (DEMO-02). Imagen de referencia (RD-03). Teléfono real y Safari.

**Notas**
- `cn` no fusiona clases de Tailwind: para cambiar la altura por defecto del logo usar variantes (`max-md:h-14`), no `h-14` a secas.
- Con el catálogo vacío no se ven los desbordes ni la portada con fotos. Se revisó con un Supabase simulado en memoria (`NEXT_PUBLIC_SUPABASE_URL` hacia un servidor local), sin tocar la base real. Las escrituras del panel no se probaron desde la interfaz.

---

## 2026-12-26 — Sesión 5: Modern Web Guidance

**Hecho**
- A pedido del dueño, instalado el plugin de Claude Code `modern-web-guidance@googlechrome` (1.0.5), alcance local: vive en `.claude/settings.local.json`, que no se versiona. `.mwgrc` desactiva su telemetría.
- Escáner sobre `src` (123 archivos): 5 avisos, todos `toSorted()`. Revisión con las guías de imágenes, carruseles y diálogos: MWG-01…MWG-04 en `TASKS.md`.
- Creado `docs/PROYECTO.md` a pedido del dueño: descripción completa del proyecto y su diseño actual, revisada contra el código.
- Aplicadas MWG-01…MWG-03 con aprobación del dueño. Sin commit ni push.

**Pendiente**
- ~~RD-01: aprobación de la maqueta «El perchero»~~ Descartada: el dueño entregó otra dirección (D-042, parte 2).

**Notas**
- El escáner cubre ~20 % de las guías; para lo demás: `npx -y modern-web-guidance@latest search "<consulta en inglés>"`.

---

## 2026-11-30 — Sesión 4: diseño editorial

**Hecho**
- El dueño compartió una guía genérica de UI (con carrito). Se hizo una maqueta HTML adaptada (sin carrito: Bolsa → Mi lista + WhatsApp) y la aprobó.
- Implementado D-038 (spec y plan en `docs/superpowers/`): encabezado de tres zonas con búsqueda desplegable, portada dividida, círculos debajo, Mi lista en panel lateral (`Dialog` variante `side`), `Toaster` por eventos de ventana (`showToast`, `openListSheet`), pastillas oliva, `lowStockLabel`, pie en columnas, tarjetas del Resumen y «Bajo stock» en Inventario.
- Verificado: unit 46/46, typecheck, lint, build, E2E 61 ok (3 de QA-01); Chrome escritorio.

**Pendiente**
- Ver el Resumen del panel con sesión del dueño (no se inició sesión). Revisar en teléfono real. ~~Push~~ hecho con autorización (23a0e45, 2026-11-30).

**Hecho (2.ª parte)**
- D-039: `ProductCarousel` (scroll-snap + flechas que avanzan tarjetas completas), `Reveal` (entrada al hacer scroll, `@media (scripting: enabled)`), tarjeta sin borde con tallas al pasar el mouse (`pointer-fine`), pop del corazón, entrada de la portada, `<ViewTransition>` tarjeta → galería (`MaybeShared`) y esqueleto → contenido en la ficha.

**Hecho (3.ª parte)**
- `HeroSlideshow` (rotación guiada por la barra de progreso: `onAnimationEnd`) y foto del siguiente color en la tarjeta. La franja de texto (`Marquee`) se probó y el dueño pidió quitarla.

**Hecho (4.ª parte)**
- Se quitó la franja de texto a pedido del dueño. Logotipo oficial (D-040): copias recortadas en `public/brand`, `icon.svg`, `apple-icon.tsx`, OG con el logo completo; `favicon.ico` regenerado con la N de la marca (PNG incrustado), porque algunos navegadores y Google lo piden directamente. Verificado en vivo tras el push: íconos, logo e imagen para redes responden 200.

**Hecho (5.ª parte)**
- DEMO-01 (D-041): base de producción sin productos, fotos ni historial; catálogo base, configuración y owner intactos. Sitio en vivo muestra «El catálogo se está preparando».

**Notas**
- Tailwind 4 solo emite `@keyframes` de `@theme` si alguna variable `--animate-*` los usa. Y el servidor de desarrollo puede quedarse con CSS viejo tras agregar una utilidad nueva: confirmar contra `npm run build` antes de depurar.
- El morph tarjeta → producto solo ocurre si la ficha ya está en caché del cliente (la ficha suspende por el slug dinámico); en la primera visita se ve la entrada «slide-up». Para tenerlo siempre haría falta `generateStaticParams` (no se hizo).
- Nunca escalar un contenedor que llegue al borde de la ventana: la prueba E2E de desbordamiento lo detecta (pasó con la portada).
- `cn()` no resuelve conflictos de clases: para sobrescribir estilos de `Button` usar el modificador `!` de Tailwind 4 (`rounded-full!`).

---

## 2026-11-29 — Sesión 3 (continuación): paleta, Mi lista y joyería

**Hecho**
- Push autorizado de tallas/filtros/barra fija.
- Paleta: el dueño descartó una propuesta menta (maquetas inventadas y luego sobre el sitio real) y entregó una nueva: blanco #FFFFFF, negro #0A0A0A, oliva #4A6B53 y dorado #C5A059. Tokens semánticos (`canvas`, `ink`, `subtle`, `olive`, `gold`…) en sitio y panel; DESIGN_SYSTEM reescrito; D-034.
- Migración 11 (material/cuidado, `sizes` y `p_ids` en `catalog_products`, Joyería con guía de anillos, tallas 5–10) probada en transacción y aplicada con autorización.
- Mi lista, Vistos recientemente, galería con pantalla completa y zoom, compartir, tallas y −% en tarjeta, Material/Cuidado, Regalos, plantillas de guía, selector de color con muestras, agotados ocultos.
- Verificado: unit 44/44, pgTAP 88/88, build OK, E2E 61 ok contra el build de producción (3 de QA-01); capturas de escritorio y teléfono.

**Pendiente**
- ~~Autorizar push~~ Hecho con autorización (5ea8f54, 2026-11-30); revisado en vivo en escritorio y teléfono sin errores de consola. DEMO-01 (reseteo). QA-01. Configurar WhatsApp en Configuración.

**Notas**
- Un servidor de producción viejo en :3001 dejó páginas en `.next/server/route-cache` y provocó un error de hidratación falso en el catálogo. Si las E2E fallan con React #418 solo en páginas del catálogo, borrar esa carpeta y reiniciar `next start`.
- Las pruebas pgTAP del catálogo no deben depender de `show_sold_out_products`: se fija dentro de la prueba.

---

## 2026-11-29 — Sesión 3: datos de prueba

**Hecho**
- A pedido del dueño, `scripts/seed-demo.mjs` cargó en la base (la misma de producción) **20 productos de prueba**: 5 novedades, 4 destacados, 4 con promoción, 2 con precio propio por color, 137 variantes con existencias (522 piezas) y algunas tallas agotadas. Las existencias entraron con `register_stock_entry` como owner (2 entradas, proveedor «Proveedor de prueba»).
- Marcas para limpiarlos: SKU con prefijo `DEMO-` y notas de entrada «Datos de prueba (seed-demo)». Los productos no tienen fotos.

- `scripts/seed-demo-images.mjs` generó y subió **51 fotos de prueba** (una por color): ilustraciones de estudio con la silueta de cada prenda en su color exacto, hechas con sharp (dependencia transitiva de Next, sin agregar paquetes). Se descartaron fotos libres de Openverse/Flickr: salían personas reales, muñecos y colores que no coincidían. `--preview <carpeta>` genera solo archivos locales.

- Se quitó «Conoce la marca» y «marca de ropa» del sitio (D-031): Naru Closet revende, pero el sitio no lo dice.
- Investigación de UX (Baymard, Amazon, Shein, Liverpool, Zara/H&M, Pandora) y propuesta priorizada. El dueño eligió 1, 2, 3 y 6.
- Diseño `docs/superpowers/specs/2026-11-29-tallas-filtros-barra-design.md` y plan `docs/superpowers/plans/2026-11-29-tallas-filtros-barra.md`, aprobados.
- Migración 10 (ajuste, `size_guide` en categorías y productos, `p_price_min`/`p_price_max` en `catalog_products`) probada en transacción y aplicada con autorización. La prueba pgTAP de `adjust_stock_many` contaba movimientos reales: se acotó a sus variantes.
- Panel: editor de guía en Categorías, «Medidas propias» y «Ajuste» en Producto. Público: guía con talla resaltada, ajuste, precio, pastillas, filtros rápidos, barra fija móvil (oculta las pestañas en producto).
- Verificado: unit 31/31, pgTAP 78/78, build OK, E2E 46 ok contra el build de producción. En Chrome se guardó una guía de prueba en Blusas, se vio en el sitio y se quitó (0 guías en la base).

**Pendiente**
- ~~Push a `main`~~ Hecho con autorización (6610bdd). Los productos de prueba siguen en la base y se ven en el sitio en vivo hasta el reseteo.
- QA-01: E2E de «producto inexistente» ve 2 metas noindex en el navegador (no es de este cambio).
- Borrarlos antes de operar en serio: el historial de movimientos es inmutable, así que habrá que hacer un reseteo autorizado (ver la conversación sobre los niveles de reseteo).

**Notas**
- El servidor de desarrollo no registró la nueva server action hasta reiniciarlo ("Cannot read properties of undefined (reading 'apply')"). Si una acción nueva falla así en dev, reiniciar `npm run dev`.
- `npx supabase db push` en modo agente exige `--yes` explícito: usarlo solo tras la autorización del dueño.
- Las escrituras directas a la base no invalidan la caché del catálogo (`updateTag` solo corre en las acciones del panel). Si no aparecen cambios, reiniciar `npm run dev` o editar cualquier producto en el panel.

---

## 2026-11-27 — Sesión 2: colores por producto, inventario con ojo y rediseño público

**Hecho**
- Maqueta del sitio público con 2 opciones + la actual (`.superpowers/brainstorm/…`, ignorado en git). El dueño eligió Inicio B + Producto A.
- Migración 8 (`product_colors`, `categories.icon`, precio por color, catálogo con colores, datos precargados) probada en transacción y aplicada con autorización. Nueva prueba pgTAP `product_colors.sql`.
- `@lucide/lab` agregado (aprobado). Registro de íconos en `src/lib/icons.tsx`; selector de ícono en Categorías.
- Producto: mosaicos de categoría y colección con ícono, Novedad, sección de colores con precio y fotos; edición con panel "Colores y fotografías". Se eliminó `variant-manager`.
- Inventario: agrupado por producto y color, ojo de visibilidad con modal, "Agregar piezas" por talla (crea variantes y registra entrada).
- Público: encabezado con buscador y píldoras, categorías en círculos, portada mosaico, tarjetas con cambio de color, barra inferior móvil; producto con galería apilada y tarjetas de color con foto y precio.

**Verificación en Chrome (escritorio)**
- Producto «PRUEBA - borrar sueter» creado con 2 colores (Negro, Rojo con precio propio $590) y una foto por color; nació oculto y abrió «Agregar piezas». Piezas registradas, ojo con modal, tarjeta con cambio de color (foto y precio), página de producto abriendo en el color elegido. Luego se **archivó** (queda en el historial de movimientos).
- Corregido durante la prueba: cambios rápidos en las filas de color se pisaban (ahora se actualizan sobre el estado más reciente); el mosaico del inicio dejaba hueco con pocas prendas; «Todo» ahora lleva al inicio (pedido del dueño).

- Pedido del dueño: editar existencias y quitar productos sin existencias. Migración 9 (`adjust_stock_many`) aplicada con autorización; «Editar existencias» por color con motivos rápidos y botón de quitar (con modal). Probado: el producto de prueba se restauró, se llevó a 0 y se quitó (quedó archivado por tener historial).

- El dueño no encontraba «Editar existencias»: su producto no tenía colores. Ahora Inventario tiene «Agregar color» (destacado si el producto no tiene colores, y al pie de cada producto).

**Pendiente**
- Revisar en teléfono y tablet.
- ~~Commit y push~~ Hecho con autorización: commit 4fc1581 en `main`.

**Notas**
- La extensión de Chrome volvió a fallar (capturas con timeout y luego desconexión). Las páginas públicas se verificaron por HTTP (200 con el contenido nuevo).
- `supabase db push` en modo agente exige `--yes` aunque el dueño ya autorizó.

---

## 2026-11-26 — Sesión 1 (continuación): verificación contra Supabase

**Hecho**
- Proyecto Supabase vinculado con la CLI (sin Docker). `.env.local` generado sin mostrar claves. 7 migraciones aplicadas; tipos generados desde la base.
- 53 pruebas pgTAP y la prueba de concurrencia en verde. Build de producción en verde.
- Registro público desactivado en Supabase (desde Chrome). Owner creado por el dueño y promovido con el script.
- QA en Chrome con el owner: se encontraron y corrigieron estos errores:
  - Las casillas sin marcar invalidaban el formulario (Zod 4); se agregaron pruebas unitarias.
  - React 19 vaciaba el formulario tras un error de validación; nuevo hook `useFormAction`.
  - El formulario de categoría no se limpiaba al crear.
  - Al rol `service_role` le faltaban privilegios (migración 7).
  - Next 16 marcaba `Date.now()` y datos sin caché en el panel; se resolvió con `connection()`, `loading.tsx` e `instant = false`.
  - Las cifras de Playfair se veían como letras; ahora usan `lining-nums`.
  - El hero era demasiado alto en ventanas bajas.
  - Un producto agotado invitaba a apartarlo; ya no lo hace.

**Pendiente**
- Ventas, devoluciones y apartados desde la interfaz con datos reales; prueba en teléfono; Lighthouse; E2E; hosting.

**Notas**
- Las capturas de pantalla de Chrome dejaron de responder a mitad de la sesión (CDP timeout), aunque la página seguía funcionando; la verificación siguió por DOM y base de datos.
- Con prerender parcial, un producto inexistente devuelve 200 con la página "no existe" y `noindex`.

---

## 2026-11-26 — Sesión 1 (continuación): Fases 2–6 implementadas

**Hecho**
- El dueño pidió completar todas las fases y subir directo a `main` sin ramas (D-015) y no usar Docker (D-016): Supabase en la nube.
- Next.js 16.4 (Cache Components, `proxy.ts`), 6 migraciones SQL, sitio público completo, panel completo, pruebas pgTAP con runner propio sin Docker, prueba de concurrencia, E2E de solo lectura, SEO.
- Se quitaron dependencias sin uso (react-hook-form, resolvers); no se instaló shadcn ni Recharts (D-017).

**Pendiente**
- `.env.local` con credenciales → aplicar migraciones y ejecutar todas las verificaciones.

**Notas / riesgos**
- El build pre-renderiza el catálogo: necesita la base accesible durante el build.
- Los tipos `src/types/database.ts` están escritos a mano; regenerarlos con `npm run db:types` (requiere `npx supabase login`).

---

## 2026-11-26 — Sesión 1 (continuación): cierre de la Fase 1

**Hecho**
- El dueño aprobó todas las recomendaciones (D-001…D-011).
- Escritos `ARCHITECTURE`, `DATABASE` (esquema completo, RPC, índices), `SECURITY` (capas, RLS, Storage), `DESIGN_SYSTEM`, `QA`, `ROADMAP`, `CHANGELOG`, `README` y `.gitignore`.
- Medido el contraste de la paleta: Mocha y Rose dan ≈ 2.8:1 sobre Ivory (no aptos para texto normal); Muted sobre Sand da 3.75:1. Se documentaron reglas de uso sin cambiar la paleta. Nueva decisión pendiente: D-014.
- `git init`, primer commit y push a `main`.

**Pendiente**
- Autorización para iniciar la Fase 2.

---

## 2026-11-26 — Sesión 1: auditoría y contexto

**Hecho**
- Auditoría de la carpeta: sin código de aplicación; solo skills de diseño (triplicadas en `.claude/`, `.agents/`, `.aider-desk/`), `.idea/` y `skills-lock.json`.
- Verificado el entorno: Node 24.19, npm 11.17, Git, Docker, Supabase CLI y `gh` autenticado.
- Verificado el repositorio remoto: privado y vacío.
- Presentados la arquitectura, la estructura de carpetas, las variables de entorno, el plan en 6 fases y 11 decisiones pendientes.
- Creados los archivos de contexto: `CLAUDE.md`, `docs/PROJECT_CONTEXT.md`, `docs/PROJECT_BRIEF.md`, `docs/TASKS.md`, `docs/DECISIONS.md` y `docs/SESSION_LOG.md`.

**Pendiente**
- Respuesta del usuario a D-001 … D-011.
- Resto de la Fase 1: git init, `.gitignore`, documentación técnica y primer push.

**Notas / riesgos**
- Vercel Hobby no permite uso comercial.
- Supabase Free pausa el proyecto tras unos 7 días de inactividad.
- Las transformaciones de imagen de Supabase son de pago.
