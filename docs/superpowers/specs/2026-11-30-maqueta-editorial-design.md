# Diseño — Ajustes de UI según la maqueta editorial (2026-11-30)

**Estado:** aprobado por el dueño el 2026-11-30 («sí, deja los círculos debajo y empieza»).

## Intención

Al dueño le pasaron una guía general de UI para tiendas de ropa (no hecha para este proyecto). Se hizo una maqueta adaptada a Naru Closet (paleta D-034, fuentes actuales, sin carrito) y le gustó. Objetivo: llevar ese aspecto al sitio real reutilizando lo que ya existe.

## Metas

Tienda:
1. **Encabezado** (escritorio): logo a la izquierda, categorías al centro, a la derecha solo Buscar y Mi lista con contador oliva. Instagram pasa al pie. Móvil conserva pastillas deslizables y barra inferior.
2. **Portada editorial dividida**: texto a la izquierda, foto (prenda más reciente con foto) a la derecha; dos acciones: Ver novedades (oliva) y Joyería y regalos (dorado). Los círculos de categorías quedan **debajo** de la portada.
3. **Mi lista como panel lateral** (desde la derecha) al tocar el ícono en escritorio; `/mi-lista` se conserva para móvil y enlaces directos.
4. **Confirmación al guardar**: aviso «Guardaste …» con «Ver lista» y animación del contador.
5. Detalles: pastillas de filtros en oliva suave, «Quedan N» en tallas con pocas piezas, pie de página en columnas.

Panel:
6. Resumen con tarjetas de indicadores separadas (alertas de existencias en dorado) y etiquetas de estado de existencias (En stock, Bajo stock, Agotado).

## No metas / anti-metas

- Sin carrito, checkout, pagos, pedidos con envío ni códigos de descuento (PROJECT_BRIEF).
- Sin «Cápsulas» ni cambios de base de datos, sin dependencias nuevas.
- Mi lista **no** gana cantidades: cada renglón es una pieza (el modelo `ListItem` no tiene cantidad). Decisión del implementador.
- No cambiar la identidad visual (D-034): solo se reutilizan tokens existentes.

## Enfoques considerados

- **A (elegido): ajustes sobre los componentes actuales.** Reutiliza `MyList`, `Dialog`, filtros y consultas; poco riesgo.
- B: reescribir la tienda con nuevos componentes según la maqueta. Descartado: duplica lógica ya probada (Mi lista, filtros, existencias).
- C: solo la tienda, el panel después. Descartado: el dueño aprobó ambas partes.

## Decisiones del implementador

- La búsqueda en escritorio pasa a ícono que despliega una barra de búsqueda bajo el encabezado.
- El aviso es un componente propio sin dependencias (evento de ventana), dentro del layout público.
- «Quedan N» se muestra con 1–2 piezas disponibles.
