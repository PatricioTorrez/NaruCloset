# Contexto del proyecto — Naru Closet

> **Leer primero en cada sesión.** Fotografía breve del estado actual. Se actualiza al terminar cada sesión de trabajo.
> Última actualización: 2026-12-28

## Qué es

Catálogo web público + panel administrativo privado para **Naru Closet**, tienda de ropa para mujer y hombre (revende; el sitio no lo dice ni la llama «marca», D-031), venta local, promoción por Instagram, contacto opcional por WhatsApp.
**No** es una tienda con carrito/checkout/pagos en línea.

Especificación completa: [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) (fuente de verdad de requisitos).

## Estado actual

- **2026-12-28:** WhatsApp activo en la base; botones de contacto, guía de tallas `/guia-de-tallas`, sin Nosotros ni Regalos (D-044, D-045). Panel: Productos e inventario fusionados, sin Entradas ni slug, enlace secreto (D-046, D-047). Incluye las ilustraciones RD-05. Enlace secreto activo en producción. **Siguiente paso:** RED-01 (del dueño); retirar productos de prueba (DEMO-02).
- **2026-12-26:** rediseño integral con nueva identidad (D-042) aplicado y verificado en local, junto con MWG-01…MWG-03 (guías Modern Web Guidance). Publicado en `main` (RD-02). La base tiene 20 productos **de prueba** (`DEMO-`, D-043), visibles en el sitio en vivo. **Siguiente paso:** retirarlos con autorización al cargar productos reales (DEMO-02) y configurar WhatsApp.
- **2026-11-30:** diseño editorial (D-038) según la maqueta aprobada: encabezado de tres zonas, portada dividida, Mi lista en panel lateral, avisos al guardar, tarjetas del Resumen. Después: carruseles y animaciones (D-039), portada en rotación y logotipo oficial (D-040). Push autorizado a `main` (23a0e45). Base reseteada (D-041): sin productos ni historial, con categorías, colores y tallas. Siguiente: el dueño carga productos reales; ver el Resumen del panel con su sesión y revisar en teléfono real.
- **2026-11-29 (tarde):** nueva paleta blanco/negro + oliva + dorado (D-034); Mi lista, Vistos, galería con zoom, Material/Cuidado, Regalos, compartir, tallas y −% en tarjetas (D-035); Joyería con plantillas de guía y tallas de anillo (D-036; migración 11 aplicada); agotados ocultos (D-037); selector de color con muestras en el panel. Publicado con autorización (push 5ea8f54, 2026-11-30).
- **2026-11-29:** guía de tallas + ajuste, filtro de precio, pastillas de filtros, filtros rápidos y barra fija móvil (D-032, D-033; migración 10). 20 productos **de prueba** (SKU `DEMO-`) siguen en la base y en el sitio en vivo (DEMO-01).
- **Siguiente paso:** el dueño captura guías reales (con plantilla), material y cuidado; configurar WhatsApp para que Mi lista envíe; revisar QA-01; reseteo autorizado de los datos de prueba.

- **Rediseño 2026-11-27 implementado** (D-023…D-027): colores por producto con precio y fotos, inventario con ojo de visibilidad, íconos, Inicio B + Producto A. Pruebas y build en verde; **falta revisión visual en navegador**.
- **Fases 2–4 completas y verificadas** contra Supabase en la nube (proyecto `yohrwgppkxonwzefiryh`, us-west-2).
- **Fase 5:** lógica verificada (53 pruebas pgTAP + concurrencia); falta probarla desde la interfaz con productos reales.
- **Fase 6:** SEO y seguridad listos; faltan Lighthouse, prueba en teléfono, E2E (descarga de Chromium no autorizada) y hosting (D-001).
- **Owner del panel:** creado (perfil activo). Registro público desactivado en Supabase.
- **Base de datos:** 12 migraciones. Sin productos reales todavía (2 de prueba del dueño); catálogo precargado de categorías, tallas y colores.
- **Repositorio:** commits directos a `main` (D-015).

## Stack previsto

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Lucide · Supabase (Postgres, Auth, Storage, RLS) · Zod · Vitest · pgTAP · Playwright.

## Entorno de desarrollo verificado (2026-11-26)

Node 24.19 · npm 11.17 · Git 2.56 · Docker 29.7 · Supabase CLI 3.4.0 (vía `npx`) · `gh` autenticado. pnpm no instalado → se usa npm.

## Contenido existente en la carpeta

- `.claude/skills/` — skills de diseño/animación (emilkowalski/skills). Usar como criterios de UI.
- `.agents/skills/`, `.aider-desk/skills/` — duplicados de las mismas skills.
- `.idea/` — configuración de WebStorm (`workspace.xml` no se versiona).

## Siguiente paso

0. Revisar el rediseño en teléfono y tablet (escritorio ya verificado; subido a `main` en 4fc1581).
1. El dueño carga sus primeros productos reales (categorías, colores, tallas, producto, variantes, fotos, entrada de mercancía).
2. Con esos datos, verificar desde la interfaz ventas, devoluciones y apartados (F5-V) y revisar en un teléfono.
3. Decidir hosting (D-001) y desplegar con autorización.

## Archivos de seguimiento

| Archivo | Propósito |
|---|---|
| `PROJECT_CONTEXT.md` | Este archivo: estado actual en una página |
| `PROYECTO.md` | Resumen completo para explicar el proyecto: idea, estética, colores, formas, pantallas y reglas |
| `PROJECT_BRIEF.md` | Requisitos completos del negocio (prompt maestro) |
| `TASKS.md` | Tareas en curso, pendientes, bloqueadas y finalizadas |
| `DECISIONS.md` | Decisiones aprobadas y pendientes de aprobación |
| `SESSION_LOG.md` | Bitácora breve de cada sesión de trabajo |
| `ROADMAP.md` | Fases de alto nivel |
| `CHANGELOG.md` | Cambios relevantes |
| `ARCHITECTURE.md` · `DATABASE.md` · `SECURITY.md` · `DESIGN_SYSTEM.md` · `QA.md` | Documentación técnica |
