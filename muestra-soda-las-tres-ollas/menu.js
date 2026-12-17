/* Datos del menú y del plato del día — Soda Las Tres Ollas (negocio ficticio).
   Un solo lugar para los platos: la página y el pedido leen de aquí.
   Precios en colones, sin decimales (el formato ₡4.200 lo pone app.js). */
window.MENU = (function () {
  'use strict';

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  var CATEGORIAS = [
    { id: 'desayunos', nombre: 'Desayunos', acento: 'rojo' },
    { id: 'casados', nombre: 'Casados', acento: 'azul',
      nota: 'Los casados vienen con arroz, frijoles, ensalada, picadillo y plátano maduro.' },
    { id: 'bocas', nombre: 'Bocas', acento: 'verde' },
    { id: 'bebidas', nombre: 'Bebidas', acento: 'mostaza' },
    { id: 'postres', nombre: 'Postres', acento: 'rojo' }
  ];

  var SIN = ['sin cebolla', 'sin chile'];
  var BASE_CASADO = ['Arroz', 'Frijoles', 'Ensalada', 'Picadillo', 'Plátano maduro'];

  var PLATOS = [
    // Desayunos
    { id: 'gallo-pinto-sencillo', cat: 'desayunos', nombre: 'Gallo pinto sencillo', precio: 2800,
      desc: 'Con huevo frito y natilla.',
      ing: ['Gallo pinto', 'Huevo frito', 'Natilla'], opc: SIN },
    { id: 'gallo-pinto-completo', cat: 'desayunos', nombre: 'Gallo pinto completo', precio: 3900,
      desc: 'Huevo, plátano maduro, queso frito, natilla y tortilla.',
      ing: ['Gallo pinto', 'Huevo', 'Plátano maduro', 'Queso frito', 'Natilla', 'Tortilla'], opc: SIN },
    { id: 'tortilla-queso', cat: 'desayunos', nombre: 'Tortilla con queso', precio: 1800, veg: true,
      desc: 'Tortilla palmeada a mano con queso Turrialba.',
      ing: ['Tortilla palmeada a mano', 'Queso Turrialba'], opc: [] },
    { id: 'pan-casero', cat: 'desayunos', nombre: 'Pan casero con natilla y café', precio: 1900, veg: true,
      desc: 'Pan de la casa, natilla y una taza de café.',
      ing: ['Pan casero', 'Natilla', 'Café'], opc: [] },

    // Casados
    { id: 'casado-pollo', cat: 'casados', nombre: 'Casado de pollo en salsa', precio: 4200,
      desc: 'Pollo guisado en salsa con su acompañamiento completo.',
      ing: BASE_CASADO.concat(['Pollo en salsa']), opc: SIN },
    { id: 'casado-bistec', cat: 'casados', nombre: 'Casado de bistec encebollado', precio: 4700,
      desc: 'Bistec encebollado con su acompañamiento completo.',
      ing: BASE_CASADO.concat(['Bistec encebollado']), opc: SIN },
    { id: 'casado-pescado', cat: 'casados', nombre: 'Casado de pescado', precio: 4900,
      desc: 'Filete de pescado con su acompañamiento completo.',
      ing: BASE_CASADO.concat(['Filete de pescado']), opc: SIN },
    { id: 'casado-vegetariano', cat: 'casados', nombre: 'Casado vegetariano', precio: 3800, veg: true,
      desc: 'Con huevo y picadillo de papa.',
      ing: ['Arroz', 'Frijoles', 'Ensalada', 'Picadillo de papa', 'Huevo', 'Plátano maduro'], opc: SIN },
    { id: 'arroz-pollo', cat: 'casados', nombre: 'Arroz con pollo', precio: 3900,
      desc: 'Arroz amarillo con pollo y verduras.',
      ing: ['Arroz', 'Pollo', 'Verduras'], opc: SIN },

    // Bocas
    { id: 'chifrijo', cat: 'bocas', nombre: 'Chifrijo', precio: 3500,
      desc: 'Arroz, frijoles, chicharrón y pico de gallo.',
      ing: ['Arroz', 'Frijoles', 'Chicharrón', 'Pico de gallo'], opc: SIN },
    { id: 'patacones-frijoles', cat: 'bocas', nombre: 'Patacones con frijoles molidos', precio: 2900, veg: true,
      desc: 'Patacones crocantes con frijoles molidos.',
      ing: ['Patacones', 'Frijoles molidos'], opc: ['sin chile'] },
    { id: 'empanadas-papa', cat: 'bocas', nombre: 'Empanadas de papa (2 unidades)', precio: 1600, veg: true,
      desc: 'Dos empanadas fritas, rellenas de papa.',
      ing: ['Masa de maíz', 'Relleno de papa'], opc: [] },

    // Bebidas
    { id: 'cafe-chorreado', cat: 'bebidas', nombre: 'Café chorreado', precio: 900,
      desc: 'Chorreado en bolsita, como siempre.',
      ing: ['Café de la casa'], opc: ['sin azúcar'] },
    { id: 'agua-sapo', cat: 'bebidas', nombre: 'Agua de sapo', precio: 1200,
      desc: 'Jengibre, limón y dulce de tapa.',
      ing: ['Jengibre', 'Limón', 'Dulce de tapa'], opc: [] },
    { id: 'fresco-cas', cat: 'bebidas', nombre: 'Fresco de cas', precio: 1200,
      desc: 'Fruta de cas, natural y bien frío.',
      ing: ['Cas', 'Agua', 'Azúcar'], opc: ['sin azúcar'] },
    { id: 'horchata', cat: 'bebidas', nombre: 'Horchata', precio: 1200,
      desc: 'Con canela, bien fría.',
      ing: ['Arroz', 'Canela'], opc: [] },
    { id: 'fresco-mora-leche', cat: 'bebidas', nombre: 'Fresco de mora en leche', precio: 1500,
      desc: 'Mora fresca licuada con leche.',
      ing: ['Mora', 'Leche'], opc: ['sin azúcar'] },

    // Postres
    { id: 'arroz-con-leche', cat: 'postres', nombre: 'Arroz con leche', precio: 1300,
      desc: 'Cremoso, con canela.',
      ing: ['Arroz', 'Leche', 'Canela'], opc: [] },
    { id: 'tres-leches', cat: 'postres', nombre: 'Tres leches', precio: 1800,
      desc: 'Bizcocho esponjoso bien bañado.',
      ing: ['Bizcocho', 'Tres leches', 'Crema'], opc: [] },
    { id: 'tamal-asado', cat: 'postres', nombre: 'Tamal asado', precio: 1200,
      desc: 'Dulce de maíz, horneado.',
      ing: ['Maíz', 'Azúcar'], opc: [] }
  ];

  // Plato del día: el índice es el día de la semana (0 = domingo … 6 = sábado).
  var PLATO_DIA = [
    null, // domingo: "Hoy descansamos. ¡Nos vemos el lunes!"
    { id: 'dia-lunes', nombre: 'Olla de carne', precio: 4500 },
    { id: 'dia-martes', nombre: 'Arroz con pollo con ensalada rusa', precio: 3900 },
    { id: 'dia-miercoles', nombre: 'Sopa de mondongo', precio: 4200 },
    { id: 'dia-jueves', nombre: 'Chifrijo completo', precio: 3800 },
    { id: 'dia-viernes', nombre: 'Pescado entero frito con patacones', precio: 5500 },
    { id: 'dia-sabado', nombre: 'Tamal de cerdo cocinado en leña', precio: 1900 }
  ];

  return { DIAS: DIAS, CATEGORIAS: CATEGORIAS, PLATOS: PLATOS, PLATO_DIA: PLATO_DIA };
})();
