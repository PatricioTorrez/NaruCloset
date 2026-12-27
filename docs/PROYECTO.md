# Naru Closet — El proyecto en un documento

> Qué es, cómo se ve y cómo funciona hoy. Escrito a partir del código el 2026-12-26.
> Sirve para explicar el proyecto a otra persona, a un diseñador o a una IA.
> **El diseño descrito es el nuevo, ya aplicado en el código.** Falta publicarlo en el sitio en vivo.

## 1. La idea

Naru Closet es una tienda de **ropa y joyería para mujer y hombre**, con venta local. El proyecto tiene dos partes:

1. **Sitio público:** un catálogo para ver prendas, precios, tallas, colores y existencias.
2. **Panel privado:** donde se administran productos, inventario, ventas y apartados.

**No es una tienda en línea tradicional:** no hay carrito, pagos ni cuentas de clientes. La clienta guarda prendas en «Mi lista» y las pide en un solo mensaje de WhatsApp. La entrega se acuerda por mensaje.

**Recorrido esperado:** Instagram → sitio → prenda → color y talla → WhatsApp → entrega acordada.

**Eslogan:** «Tu estilo, a tu manera.» (se cambia desde el panel).

## 2. Estética

**Concepto:** editorial de moda contemporánea, minimalismo orgánico y elegancia natural (identidad del 2026-12-26).

**Se siente:** elegante, cálida, juvenil, cercana y con personalidad. Sin lujo excesivo, sin aire infantil y sin parecer plantilla.

**Cómo se logra:** fotografías protagonistas, fondo marfil, verdes naturales, curvas suaves y pocos detalles dibujados: estrellas de cuatro puntas, ramas y la silueta de un gato.

**Reglas**
- El verde identifica a la tienda, pero no llena la pantalla.
- Dorado y terracota son detalles, nunca fondos grandes.
- Uno o dos adornos por bloque, sin competir con las prendas.
- Un solo botón principal por vista.
- El teléfono es la prioridad.
- El sitio no se presenta como «marca»; dice «tienda de ropa».

## 3. Colores

Definidos en `src/app/globals.css`.

| Color | Código | Dónde se usa |
|---|---|---|
| **Marfil** | `#F7F3E9` | Fondo de todas las páginas |
| **Verde salvia** | `#87977A` | Franja de beneficios, formas de fondo |
| **Verde bosque** | `#294333` | Botones principales, sección activa, pie de página |
| **Verde pistache** | `#C3CDA5` | Fondos secundarios, curvas |
| **Negro suave** | `#20221E` | Textos, íconos, etiqueta «Agotado» |
| **Dorado champán** | `#C5A15A` | Estrellas, líneas, bordes de regalos |
| **Terracota suave** | `#C98268` | Corazón guardado, descuentos, últimas piezas |

**De apoyo:** blanco cálido `#FFFDF8` (tarjetas y campos), beige `#EFE8D9`, salvia claro `#E6EADC`, gris de texto `#5D5F54`, líneas `#E0D8C6` y rojo `#B42318` (errores y cancelado).

**Para que se lea bien:** el texto nunca va en dorado, salvia o terracota puros, y sobre salvia el texto es negro. Ningún estado se comunica solo con color.

## 4. Tipografía

| Letra | Uso |
|---|---|
| **Playfair Display** (serifa) | Títulos y mensajes editoriales |
| **DM Sans** | Menús, botones, prendas, precios, formularios |

| Elemento | Teléfono → escritorio |
|---|---|
| Portada | 40 → 68 px |
| Título de página | 32 → 52 px |
| Título de sección | 28 → 36 px |
| Texto normal | 16 px |
| Nombre y precio en tarjeta | 15 px |
| Etiquetas | 12 px |

## 5. Formas

| Forma | Medida | Dónde |
|---|---|---|
| Etiquetas | 6 px | Novedad, Agotado, descuento |
| Botones y campos | 10 px | Botones, buscador, tallas, filtros |
| Tarjetas | 14 px | Fotos de producto, paneles, ventanas |
| Bloques | 20 px | Encabezados de página, Regalos, colecciones |
| Círculo | redondo | Categorías, muestras de color, corazón |

- **Curvas orgánicas** detrás de la portada y dentro de los bloques; borde ondulado sobre el pie.
- **Fotos de producto:** siempre verticales, proporción **4:5**.
- **Rejilla:** 2 columnas en teléfono, 3 en tableta y 4 en escritorio. Ancho máximo de 1280 px.
- **Íconos:** de línea fina (Lucide).

## 6. Logotipo

Gato de trazo continuo cuya línea forma la N de «Naru», con una estrella de cuatro puntas. **No se redibuja, recolorea ni deforma.**

| Versión | Dónde |
|---|---|
| Gato + «Naru» | Panel |
| Gato + «Naru» + «CLOSET» | Encabezado, pie, Nosotros, acceso al panel |
| Gato con la N | Ícono del navegador y prendas sin foto |

Todos los originales son de trazo negro. En el pie verde el logo va sobre una placa marfil, porque no hay una versión para fondo oscuro.

## 7. Movimiento

- Transiciones de 180 a 300 ms, sin rebotes.
- Los bloques del inicio aparecen al bajar.
- La foto de la tarjeta se agranda apenas con el mouse y asoma la del siguiente color.
- Al abrir una prenda, su foto puede pasar de la tarjeta a la página.
- La portada rota cada 5.5 segundos y tiene botón de pausa.
- Con «reducir movimiento» activado en el dispositivo, las animaciones se quitan.

## 8. Sitio público, pantalla por pantalla

### Elementos fijos
- **Encabezado:** logo a la izquierda, menú al centro (Novedades, Mujer, Hombre, Regalos, Catálogo), búsqueda y Mi lista a la derecha. Se queda arriba al bajar.
- **Teléfono:** secciones deslizables bajo el logo (Todo, Mujer, Hombre, Novedades, Regalos) y barra inferior con Inicio, Catálogo, Novedades, Mi lista y Contacto.
- **Franja de beneficios:** entrega acordada, atención personal y pedido por mensaje.
- **Pie:** verde bosque con borde ondulado, logo sobre placa marfil, eslogan, enlaces y contacto.
- **Avisos:** franja verde abajo, por ejemplo «Guardaste “Vestido”», con enlace a la lista.

### Inicio `/`
1. **Portada:** eslogan y dos botones a un lado; al otro, fotos de prendas recientes en rotación, sobre formas orgánicas. Sin fotos, un perchero dibujado con un gato.
2. **Categorías** en círculos con ícono.
3. **Recién llegado:** fila deslizable de prendas.
4. **Colecciones:** Mujer, Hombre y Unisex, con la foto de su prenda más reciente.
5. **Regalos por precio**, en un bloque beige con tres rangos.
6. **Vistos recientemente.**
7. **Presentación** breve y botón a Instagram.

### Catálogo `/catalogo`, `/mujer`, `/hombre`, `/novedades`
- **Buscar** por nombre y **ordenar** por recientes o por precio.
- **Filtrar** por categoría, talla, color, precio y disponibilidad.
- En escritorio los filtros van a la izquierda; en teléfono se abren en una hoja desde abajo, con accesos rápidos a Talla, Precio y Disponible.
- Los filtros aplicados aparecen como etiquetas que se quitan con un toque y quedan en la dirección web, así que se pueden compartir.
- 24 prendas por página.

### Tarjeta de producto
Foto 4:5; etiqueta arriba a la izquierda (Novedad, −% o Agotado); corazón arriba a la derecha; nombre; tallas; precio y muestras de color que cambian la foto. En computadora, las tallas aparecen sobre la foto al pasar el mouse.

### Producto `/producto/[nombre]`
- **Fotos:** en escritorio, una grande y las demás en dos columnas; en teléfono se deslizan. Se abren en pantalla completa con zoom.
- **Color:** miniatura con foto, nombre y precio. Cada color puede tener su propio precio.
- **Talla:** botones; las agotadas van tachadas. Muestra «Quedan N» cuando hay pocas.
- **Guía de tallas:** en ventana, solo si hay medidas reales cargadas.
- **Disponibilidad:** punto verde, terracota o rojo, con texto.
- **Acciones:** Pedir por WhatsApp (con el mensaje ya escrito), guardar y compartir.
- **Detalles:** descripción, ajuste, material, cuidado y entrega.
- Prendas relacionadas y vistas recientemente.
- En teléfono, una barra fija abajo muestra precio y acción principal.

### Mi lista `/mi-lista`
En escritorio también se abre como panel lateral. Guarda hasta 30 prendas **solo en ese dispositivo**. Muestra foto, color, talla editable, precio y total. El botón envía todo en un mensaje de WhatsApp. **Guardar o enviar no aparta la prenda.**

### Regalos `/regalos`
Tres rangos: hasta $300, de $300 a $600 y más de $600. Solo prendas con existencias.

### Nosotros y Contacto
Texto de la tienda, y tarjetas con WhatsApp, Instagram, correo y teléfono. Solo aparece lo que esté configurado.

## 9. Panel privado `/admin`

**Aspecto:** fondo marfil, menú claro a la izquierda y bloques claros con borde fino. La sección activa va en salvia claro. Lo que pide atención va en terracota; lo cancelado, en rojo, y lo agotado, en negro. En teléfono, cada fila de las tablas se vuelve una tarjeta.

| Sección | Qué hace |
|---|---|
| **Resumen** | Ingresos, existencias, agotados, apartados, gráfica de 30 días, más vendidos y movimientos recientes |
| **Productos** | Crear y editar: colores, precios, promoción, fotos, tallas, material y cuidado |
| **Categorías** | Nombre, ícono y guía de tallas |
| **Colores y tallas** | Opciones disponibles para los productos |
| **Inventario** | Piezas por color y talla; un ojo muestra u oculta la prenda en la tienda |
| **Entradas** | Mercancía recibida; suma existencias |
| **Ventas** | Registro, cancelaciones y devoluciones |
| **Apartados** | Reservas para clientes con fecha límite; al vencer se liberan solas |
| **Movimientos** | Historial de cada cambio de existencias; no se puede editar |
| **Configuración** | Datos de la tienda, contacto, WhatsApp, reglas del catálogo y usuarios |

**Dos tipos de usuario:** `owner` (acceso total) y `staff` (no ve costos ni cambia la configuración, los usuarios o los ajustes de inventario).

## 10. Reglas del negocio

- Las existencias se cuentan por **color + talla**, nunca por producto completo.
- No puede haber existencias negativas ni venderse dos veces la última pieza.
- Las ventas no se borran: se cancelan o se devuelven, y todo queda registrado.
- Un producto nuevo nace oculto hasta que se activa en Inventario.
- Los agotados no aparecen en el catálogo (configurable).
- Los apartados descuentan de lo disponible (configurable).
- El sitio público nunca muestra costos, márgenes ni ventas.

**Catálogo base**
- **13 categorías:** Blusas, Playeras, Camisas, Suéteres, Sudaderas, Abrigos, Vestidos, Faldas, Pantalones, Shorts, Calzado, Accesorios y Joyería.
- **13 tallas:** XS, S, M, L, XL, XXL, Unitalla y anillos del 5 al 10.

## 11. Con qué está hecho

Next.js 16, React 19, TypeScript y Tailwind CSS 4 en el sitio. Supabase guarda los datos, las fotos y los accesos al panel. Sin librería de componentes: botones, ventanas y formularios son propios (`src/components/ui`).

| Carpeta | Contenido |
|---|---|
| `src/app/(public)` | Pantallas del sitio |
| `src/app/admin` | Pantallas del panel |
| `src/components` | Piezas visuales |
| `src/app/globals.css` | Colores, letras, esquinas y animaciones |
| `supabase/migrations` | Estructura de la base de datos |

## 12. Estado y pendientes

**Hecho:** sitio público, panel, inventario, ventas, apartados y Mi lista.

**Falta**
- Cargar productos reales y retirar los 20 de prueba (SKU `DEMO-`).
- Configurar el número de WhatsApp; sin él, el sitio dirige a Contacto.
- Probar en un teléfono real y medir la velocidad.

## 13. Más detalle

[`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) requisitos · [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) reglas visuales · [`ARCHITECTURE.md`](ARCHITECTURE.md) y [`DATABASE.md`](DATABASE.md) parte técnica · [`SECURITY.md`](SECURITY.md) seguridad · [`DECISIONS.md`](DECISIONS.md) decisiones · [`TASKS.md`](TASKS.md) pendientes
