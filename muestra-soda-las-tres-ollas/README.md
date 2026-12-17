# Soda Las Tres Ollas — Proyecto de muestra

> **Proyecto de muestra – negocio ficticio.** Soda Las Tres Ollas no existe: el negocio, los nombres, los comentarios y la ubicación son inventados para un portafolio. No hay teléfonos, correos ni direcciones reales en el código.

Página de una sola página (one-page) para una soda costarricense de Tres Ríos, Cartago. Pensada para celular primero: se ve el menú con precios de inmediato y se arma el pedido por WhatsApp con el total calculado.

**Ver en línea:** https://lopez506.github.io/muestra-soda-las-tres-ollas/

![Captura en celular: inicio, menú y la comanda "Mi pedido"](img/captura-movil.png)
![Captura en escritorio](img/captura-escritorio.png)

## Funciones principales

- **Menú con filtros** (Todo, Desayunos, Casados, Bocas, Bebidas, Postres), con precios en colones (₡4.200) y etiqueta "Vegetariano". Las categorías quedan ancladas arriba al bajar y un "hilo de vapor" lateral se llena con el scroll.
- **Plato del día** en una pizarra de soda; cambia solo según el día de la semana (hora de Costa Rica).
- **Insignia Abierto/Cerrado** calculada con JavaScript en la zona `America/Costa_Rica` (los sábados después de las 4 p.m. dice "abrimos el lunes").
- **Mi pedido**: una comanda tipo talonario con borde perforado. Botones − y + por plato, subtotal por línea y total; nombre, tipo de pedido, hora y nota. Se guarda en `localStorage` y al enviar la comanda se "arranca" y se abre WhatsApp.
- **WhatsApp sin número**: usa `https://wa.me/?text=` más el mensaje con `encodeURIComponent`, para elegir el contacto al abrir.
- **Vista rápida del plato** (hoja inferior) con ingredientes y opciones "sin cebolla / sin chile".
- **Comanda que se escribe**: cada línea nueva aparece "escrita". Sonido de lápiz opcional, apagado por defecto.
- **Ollas con profundidad** en el hero (capas con parallax por mouse o inclinación del celular; se desactiva con 4 núcleos o menos).
- **Accesibilidad**: filtros con `aria-pressed`, diálogos con manejo de foco y cierre con Esc, un solo `role="status"` para anunciar el total, `lang="es-CR"`, foco visible y botones de 44 px o más.
- **Movimiento**: solo `transform` y `opacity`; todo se apaga con `prefers-reduced-motion`.

## Tecnologías

HTML5 semántico, CSS y JavaScript puro. Sin frameworks, sin librerías y sin proceso de compilación. Solo se cargan de Google Fonts: Alfa Slab One y Nunito (`display=swap`). El rosetón, las ollas y la ilustración del barrio son SVG dibujados a mano.

## Estructura

```
index.html
css/estilos.css
js/menu.js          datos del menú y del plato del día (un solo arreglo)
js/app.js           pedido, horario, filtros, hoja, efectos
img/                favicon.svg, og.png, capturas y FOTOS-PENDIENTES.md
README.md
CREDITOS.md
```

Para cambiar un precio o un plato, edite solo `js/menu.js`.

## Probar en local

Abra `index.html` en el navegador, o levante un servidor simple desde la carpeta del proyecto:

```
python3 -m http.server 8000
```

y entre a `http://localhost:8000`. En la consola, `TresOllas.construirMensaje()` devuelve el texto exacto que se enviaría por WhatsApp (es un gancho de pruebas; la página no lo usa).

## Publicar en GitHub Pages (gratis)

1. Cree un repositorio público llamado `muestra-soda-las-tres-ollas` y suba todos los archivos a la rama `main`.
2. En **Settings → Pages → Source**, elija **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. La página queda en https://lopez506.github.io/muestra-soda-las-tres-ollas/

## Notas

- `index.html` lleva `<meta name="robots" content="noindex">` para que Google no la muestre como negocio real. Lighthouse marca "la página no es rastreable" por esa etiqueta y baja el puntaje de SEO; para medir el SEO, quítela temporalmente y vuélvala a poner.
- Las fotos todavía no están: ver `img/FOTOS-PENDIENTES.md` y `CREDITOS.md`.

Diseño y desarrollo: Fabián López. © 2026
