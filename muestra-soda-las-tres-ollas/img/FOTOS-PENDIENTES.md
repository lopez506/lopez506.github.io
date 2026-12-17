# Fotos pendientes

Fuentes libres: Unsplash (unsplash.com) y Pexels (pexels.com). Dé crédito al autor en el pie de página y en `CREDITOS.md`.
Formato WebP. Hero: ancho máximo 1200 px. Tarjetas: 600 px. Cada una con menos de 200 KB.
No use fotos de Facebook ni de Google de sodas reales, y no use imágenes hechas con IA que parezcan reales.

| Archivo | Para qué | Búsqueda sugerida | Ancho máx. |
|---|---|---|---|
| `hero-casado.webp` | Foto principal del hero: casado servido en plato, luz natural | "casado plate", "costa rica food" | 1200 px |
| `historia-ollas.webp` | Nuestra historia: cocina u ollas | "traditional kitchen pots" | 600 px |
| `gallo-pinto.webp` (opcional) | Tarjeta de desayunos | "gallo pinto", "rice and beans breakfast" | 600 px |
| `cafe-chorreado.webp` (opcional) | Tarjeta de bebidas | "coffee pour over cloth" | 600 px |
| `tamales.webp` (opcional) | Plato del sábado | "tamales" | 600 px |
| `platano-maduro.webp` (opcional) | Casados | "plantain" | 600 px |

## Cómo colocar una foto

En `index.html`, busque el comentario `FOTO PENDIENTE` (hero y Nuestra historia) y agregue, por ejemplo:

```html
<img src="img/hero-casado.webp" width="1200" height="800"
     alt="Casado servido en plato con arroz, frijoles, picadillo y plátano maduro">
```

La foto del hero va sin `loading="lazy"`; las demás sí llevan `loading="lazy"`. Siempre con `width`, `height` y un `alt` descriptivo.
