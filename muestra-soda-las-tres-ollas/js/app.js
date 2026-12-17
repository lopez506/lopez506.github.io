/* Soda Las Tres Ollas — proyecto de muestra (negocio ficticio).
   JavaScript puro, sin librerías. Lee los platos de js/menu.js.
   Animaciones: solo transform y opacity; todo respeta prefers-reduced-motion. */
(function () {
  'use strict';

  var M = window.MENU;
  if (!M) { return; }
  var CATEGORIAS = M.CATEGORIAS, PLATOS = M.PLATOS, PLATO_DIA = M.PLATO_DIA, DIAS = M.DIAS;

  var POR_ID = {};
  PLATOS.forEach(function (p) { POR_ID[p.id] = p; });
  PLATO_DIA.forEach(function (p) { if (p) { POR_ID[p.id] = p; } });

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMov = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TIPOS = ['Para llevar', 'Recoger en la soda', 'Comer aquí'];

  document.documentElement.classList.add('js');

  /* ------------------------------------------------------------------
     Formato y horario (zona America/Costa_Rica)
     ------------------------------------------------------------------ */
  function fmt(n) {
    return '₡' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  var DIA_CORTO = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function ahoraCR(fecha) {
    fecha = fecha || new Date();
    try {
      var partes = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Costa_Rica', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(fecha);
      var g = function (t) { return partes.filter(function (p) { return p.type === t; })[0].value; };
      return { dow: DIA_CORTO[g('weekday')], min: (+g('hour') % 24) * 60 + (+g('minute')) };
    } catch (e) {
      // Costa Rica no usa horario de verano: UTC-6 todo el año.
      var t = new Date(fecha.getTime() - 6 * 3600 * 1000);
      return { dow: t.getUTCDay(), min: t.getUTCHours() * 60 + t.getUTCMinutes() };
    }
  }

  var ABRE = 6 * 60, CIERRA = 16 * 60;

  function estadoSoda(ahora) {
    var laboral = ahora.dow >= 1 && ahora.dow <= 6;
    if (laboral && ahora.min >= ABRE && ahora.min < CIERRA) {
      return { abierta: true, texto: 'Abierto ahora · cierra a las 4:00 p.m.' };
    }
    var cuando;
    if (laboral && ahora.min < ABRE) { cuando = 'abrimos hoy a las 6:00 a.m.'; }
    else if (ahora.dow === 6) { cuando = 'abrimos el lunes a las 6:00 a.m.'; }
    else { cuando = 'abrimos mañana a las 6:00 a.m.'; }
    return { abierta: false, texto: 'Cerrado · ' + cuando };
  }

  /* ------------------------------------------------------------------
     Estado del pedido (se guarda en localStorage)
     ------------------------------------------------------------------ */
  var LLAVE = 'tresollas.pedido.v1';
  var estado = { items: [], nombre: '', tipo: TIPOS[0], hora: '', nota: '', sonido: false };
  var pendientes = {};          // líneas nuevas que se "escriben" en la comanda
  var timerEscribir = null;

  function cargar() {
    try {
      var raw = localStorage.getItem(LLAVE);
      if (!raw) { return; }
      var d = JSON.parse(raw);
      if (Array.isArray(d.items)) {
        estado.items = d.items.filter(function (i) {
          return i && POR_ID[i.id] && i.cant > 0;
        }).map(function (i) {
          return {
            id: i.id,
            opts: Array.isArray(i.opts) ? i.opts.filter(function (o) { return typeof o === 'string'; }).slice(0, 4) : [],
            cant: Math.min(99, Math.floor(i.cant))
          };
        });
      }
      if (typeof d.nombre === 'string') { estado.nombre = d.nombre.slice(0, 60); }
      if (TIPOS.indexOf(d.tipo) !== -1) { estado.tipo = d.tipo; }
      if (typeof d.hora === 'string' && /^\d{2}:\d{2}$/.test(d.hora)) { estado.hora = d.hora; }
      if (typeof d.nota === 'string') { estado.nota = d.nota.slice(0, 200); }
      estado.sonido = d.sonido === true;
    } catch (e) { /* sin almacenamiento: la página funciona igual */ }
  }

  function guardar() {
    try { localStorage.setItem(LLAVE, JSON.stringify(estado)); } catch (e) { /* ignorar */ }
  }

  function llave(it) { return it.id + '|' + it.opts.join(','); }
  function total() {
    return estado.items.reduce(function (s, it) { return s + POR_ID[it.id].precio * it.cant; }, 0);
  }
  function cantidad() {
    return estado.items.reduce(function (s, it) { return s + it.cant; }, 0);
  }

  function hora12(hhmm) {
    var p = hhmm.split(':'), h = +p[0], m = p[1];
    var suf = h >= 12 ? 'p.m.' : 'a.m.';
    h = h % 12; if (h === 0) { h = 12; }
    return h + ':' + m + ' ' + suf;
  }

  function construirMensaje() {
    var l = ['¡Hola, Soda Las Tres Ollas! Quiero hacer un pedido:'];
    estado.items.forEach(function (it) {
      var p = POR_ID[it.id];
      var extra = it.opts.length ? ' (' + it.opts.join(', ') + ')' : '';
      l.push('• ' + it.cant + ' x ' + p.nombre + extra + ' — ' + fmt(p.precio * it.cant));
    });
    l.push('Total: ' + fmt(total()));
    l.push('Nombre: ' + estado.nombre.trim());
    l.push('Tipo: ' + estado.tipo);
    if (estado.hora) { l.push('Hora aproximada: ' + hora12(estado.hora)); }
    if (estado.nota.trim()) { l.push('Nota: ' + estado.nota.trim()); }
    return l.join('\n');
  }

  /* ------------------------------------------------------------------
     Anuncios para lectores de pantalla (único role="status")
     ------------------------------------------------------------------ */
  var anuncioEl = $('#anuncio');
  var timerAnuncio = null;
  function anunciar(msg) {
    clearTimeout(timerAnuncio);
    anuncioEl.textContent = '';
    timerAnuncio = setTimeout(function () { anuncioEl.textContent = msg; }, 60);
  }

  /* ------------------------------------------------------------------
     Estado abierto/cerrado y plato del día
     ------------------------------------------------------------------ */
  var ultimoDia = -1;

  function pintarEstado() {
    var ahora = ahoraCR();
    var st = estadoSoda(ahora);
    var b = $('#estado');
    b.className = 'estado ' + (st.abierta ? 'abierto' : 'cerrado');
    $('#estado-txt').textContent = st.texto;
    if (ahora.dow !== ultimoDia) {
      ultimoDia = ahora.dow;
      pintarPlatoDia(ahora.dow);
      marcarHorarioHoy(ahora.dow);
    }
    var av = $('#aviso-cerrado');
    av.hidden = st.abierta;
    av.textContent = st.abierta ? '' : 'Ahora estamos cerrados: ' + st.texto.replace('Cerrado · ', '') + ' Su pedido se atiende cuando abramos.';
    return st;
  }

  function pintarPlatoDia(dow) {
    var p = PLATO_DIA[dow];
    $('#dia-nombre').textContent = 'Hoy, ' + DIAS[dow];
    var precio = $('#dia-precio'), btn = $('#dia-agregar');
    if (p) {
      $('#dia-plato').textContent = p.nombre;
      precio.textContent = fmt(p.precio); precio.hidden = false;
      btn.hidden = false; btn.dataset.id = p.id;
    } else {
      $('#dia-plato').textContent = 'Hoy descansamos. ¡Nos vemos el lunes!';
      precio.hidden = true; btn.hidden = true; delete btn.dataset.id;
    }
    // Lista de la semana (lunes a domingo)
    var ul = $('#semana-lista'); ul.textContent = '';
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var q = PLATO_DIA[d];
      var li = document.createElement('li');
      if (d === dow) { li.className = 'hoy'; }
      var a = document.createElement('span'); a.className = 's-dia';
      a.textContent = DIAS[d].charAt(0).toUpperCase() + DIAS[d].slice(1);
      var b = document.createElement('span'); b.className = 's-plato';
      b.textContent = q ? q.nombre : 'Cerrado, descansamos';
      var c = document.createElement('strong'); c.textContent = q ? fmt(q.precio) : '—';
      li.appendChild(a); li.appendChild(b); li.appendChild(c);
      ul.appendChild(li);
    });
  }

  function marcarHorarioHoy(dow) {
    $$('.tabla-horario tbody tr').forEach(function (tr) {
      var dias = tr.getAttribute('data-dias').split(',').map(Number);
      var es = dias.indexOf(dow) !== -1;
      var th = tr.querySelector('th');
      var tag = th.querySelector('.hoy-tag');
      tr.classList.toggle('hoy', es);
      if (es) {
        tr.setAttribute('aria-current', 'date');
        if (!tag) { tag = document.createElement('span'); tag.className = 'hoy-tag'; tag.textContent = '(hoy)'; th.appendChild(tag); }
      } else {
        tr.removeAttribute('aria-current');
        if (tag) { tag.remove(); }
      }
    });
  }

  /* ------------------------------------------------------------------
     Menú: filtros y tarjetas
     ------------------------------------------------------------------ */
  var filtroActual = 'todo';
  var observadorReveal = null;

  function construirMenu() {
    var cont = $('#lista-menu');
    CATEGORIAS.forEach(function (c) {
      var g = document.createElement('section');
      g.className = 'grupo'; g.dataset.cat = c.id; g.dataset.acento = c.acento;
      g.setAttribute('aria-labelledby', 'g-' + c.id);
      var h = document.createElement('h3'); h.id = 'g-' + c.id; h.textContent = c.nombre;
      g.appendChild(h);
      if (c.nota) { var n = document.createElement('p'); n.className = 'grupo-nota'; n.textContent = c.nota; g.appendChild(n); }
      var ul = document.createElement('ul'); ul.className = 'rejilla';
      PLATOS.filter(function (p) { return p.cat === c.id; }).forEach(function (p) { ul.appendChild(tarjeta(p)); });
      g.appendChild(ul);
      cont.appendChild(g);
    });

    // Chips de filtro (botones con aria-pressed)
    var chips = $('#chips');
    [{ id: 'todo', nombre: 'Todo' }].concat(CATEGORIAS).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.filtro = c.id; b.textContent = c.nombre;
      b.setAttribute('aria-pressed', c.id === 'todo' ? 'true' : 'false');
      chips.appendChild(b);
    });
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) { return; }
      aplicarFiltro(b.dataset.filtro);
    });

    // Aparición suave de tarjetas al hacer scroll
    var tarjetas = $$('.tarjeta');
    if ('IntersectionObserver' in window && !reduceMov.matches) {
      observadorReveal = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('visto'); observadorReveal.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -4% 0px' });
      tarjetas.forEach(function (t) { t.classList.add('reveal'); observadorReveal.observe(t); });
    }
  }

  function tarjeta(p) {
    var li = document.createElement('li');
    li.className = 'tarjeta'; li.dataset.id = p.id;

    var h = document.createElement('h4'); h.className = 't-nombre';
    var ab = document.createElement('button');
    ab.type = 'button'; ab.className = 'abrir'; ab.dataset.abrir = p.id; ab.setAttribute('aria-haspopup', 'dialog');
    ab.textContent = p.nombre;
    h.appendChild(ab);

    var pr = document.createElement('span'); pr.className = 't-precio'; pr.textContent = fmt(p.precio);
    var d = document.createElement('p'); d.className = 't-desc'; d.textContent = p.desc;

    var et = document.createElement('span'); et.className = 't-etiquetas';
    if (p.veg) {
      var v = document.createElement('span'); v.className = 'etiqueta-veg';
      v.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><use href="#i-hoja"/></svg>Vegetariano';
      et.appendChild(v);
    }

    var bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'btn-agregar'; bt.dataset.agregar = p.id;
    bt.innerHTML = '<span class="b-txt" aria-hidden="true">+ Agregar</span><span class="solo-lectores">Agregar ' + p.nombre + ' al pedido</span>';

    li.appendChild(h); li.appendChild(pr); li.appendChild(d); li.appendChild(et); li.appendChild(bt);
    return li;
  }

  function aplicarFiltro(id) {
    filtroActual = id;
    $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filtro === id ? 'true' : 'false'); });
    var visibles = 0;
    $$('.grupo').forEach(function (g) {
      var mostrar = id === 'todo' || g.dataset.cat === id;
      g.hidden = !mostrar;
      if (mostrar) { visibles += $$('.tarjeta', g).length; }
    });
    var nombre = id === 'todo' ? 'todo el menú' : $('.chip[data-filtro="' + id + '"]').textContent;
    anunciar('Mostrando ' + nombre + ': ' + visibles + ' platos.');
  }

  /* ------------------------------------------------------------------
     Operaciones del pedido
     ------------------------------------------------------------------ */
  var panel = $('#panel'), hoja = $('#hoja'), barra = $('#barra-pedido');

  function agregar(id, opts, cant) {
    opts = (opts || []).slice().sort();
    cant = cant || 1;
    var k = id + '|' + opts.join(',');
    var it = estado.items.filter(function (i) { return llave(i) === k; })[0];
    if (it) { it.cant = Math.min(99, it.cant + cant); }
    else { estado.items.push({ id: id, opts: opts, cant: Math.min(99, cant) }); pendientes[k] = true; }
    refrescar();
    anunciar(POR_ID[id].nombre + ' agregado. Total del pedido: ' + fmt(total()) + '.');
    rebotar($('.barra-resumen', barra)); rebotar($('#insignia-cant'));
  }

  function cambiarCant(k, delta) {
    var it = estado.items.filter(function (i) { return llave(i) === k; })[0];
    if (!it) { return; }
    it.cant += delta;
    var nombre = POR_ID[it.id].nombre;
    if (it.cant <= 0) { estado.items = estado.items.filter(function (i) { return i !== it; }); delete pendientes[k]; }
    else if (it.cant > 99) { it.cant = 99; }
    refrescar();
    anunciar((it.cant <= 0 ? nombre + ' quitado. ' : nombre + ': ' + it.cant + '. ') + 'Total del pedido: ' + fmt(total()) + '.');
  }

  function vaciar() {
    estado.items = []; pendientes = {};
    refrescar();
    anunciar('Pedido vacío.');
  }

  function rebotar(el) {
    if (!el || reduceMov.matches) { return; }
    el.classList.remove('rebote'); void el.offsetWidth; el.classList.add('rebote');
    el.addEventListener('animationend', function f() { el.classList.remove('rebote'); el.removeEventListener('animationend', f); });
  }

  function marcarOk(btn) {
    var t = $('.b-txt', btn); if (!t) { return; }
    clearTimeout(btn._t);
    if (!btn.dataset.orig) { btn.dataset.orig = t.textContent; }
    t.textContent = '✓ Agregado'; btn.classList.add('ok');
    btn._t = setTimeout(function () { t.textContent = btn.dataset.orig; btn.classList.remove('ok'); }, 1000);
  }

  /* ------------------------------------------------------------------
     Pintar: barra fija, insignia, comanda
     ------------------------------------------------------------------ */
  function refrescar() {
    guardar();
    pintarBarra();
    if (panel.open) { pintarPanel(); }
    actualizarEnlace();
  }

  function pintarBarra() {
    var n = cantidad(), visible = n > 0;
    barra.classList.toggle('visible', visible);
    barra.inert = !visible;
    barra.setAttribute('aria-hidden', visible ? 'false' : 'true');
    $('.b-cant', barra).textContent = n + (n === 1 ? ' producto' : ' productos');
    $('.b-total', barra).textContent = fmt(total());
    document.body.classList.toggle('tiene-pedido', visible);
    var ins = $('#insignia-cant'); ins.textContent = n; ins.hidden = !visible;
  }

  // La comanda "escribe" las líneas nuevas una tras otra.
  function escribirCola(cola) {
    clearTimeout(timerEscribir);
    var i = 0;
    (function linea() {
      if (i >= cola.length) { return; }
      var span = cola[i][0], texto = cola[i][1], n = 0; i += 1;
      (function paso() {
        n += 1; span.textContent = texto.slice(0, n);
        if (estado.sonido && n % 2 === 1) { tic(); }
        timerEscribir = setTimeout(n < texto.length ? paso : linea, n < texto.length ? 22 : 90);
      })();
    })();
  }

  function pintarPanel() {
    var lista = $('#lineas'), vacio = estado.items.length === 0;
    clearTimeout(timerEscribir);
    lista.textContent = '';
    $('#vacio').hidden = !vacio;
    lista.hidden = vacio;
    $('#form-pedido').hidden = vacio;
    $('#enviar').hidden = vacio;
    $('#vaciar').hidden = vacio;
    $('#vacio-dia').hidden = !PLATO_DIA[ahoraCR().dow];
    $('#total-panel').textContent = fmt(total());
    if (vacio) { return; }

    var cola = [];
    estado.items.forEach(function (it) {
      var p = POR_ID[it.id], k = llave(it);
      var li = document.createElement('li');
      li.className = 'linea'; li.dataset.k = k;

      var info = document.createElement('div');
      var nom = document.createElement('span'); nom.className = 'l-nombre';
      var lector = document.createElement('span'); lector.className = 'solo-lectores'; lector.textContent = p.nombre;
      var escrito = document.createElement('span'); escrito.setAttribute('aria-hidden', 'true');
      nom.appendChild(lector); nom.appendChild(escrito);
      info.appendChild(nom);
      if (it.opts.length) {
        var op = document.createElement('span'); op.className = 'l-opc'; op.textContent = it.opts.join(', ');
        info.appendChild(op);
      }
      var sub = document.createElement('span'); sub.className = 'l-sub'; sub.textContent = fmt(p.precio * it.cant);

      var ctrl = document.createElement('div'); ctrl.className = 'l-ctrl';
      var menos = document.createElement('button');
      menos.type = 'button'; menos.className = 'paso'; menos.dataset.paso = '-1';
      menos.setAttribute('aria-label', 'Quitar uno: ' + p.nombre); menos.textContent = '−';
      var cant = document.createElement('span'); cant.className = 'l-cant'; cant.textContent = it.cant;
      cant.setAttribute('aria-label', it.cant + (it.cant === 1 ? ' unidad' : ' unidades'));
      var mas = document.createElement('button');
      mas.type = 'button'; mas.className = 'paso'; mas.dataset.paso = '1';
      mas.setAttribute('aria-label', 'Agregar uno más: ' + p.nombre); mas.textContent = '+';
      ctrl.appendChild(menos); ctrl.appendChild(cant); ctrl.appendChild(mas);

      li.appendChild(info); li.appendChild(sub); li.appendChild(ctrl);
      lista.appendChild(li);

      if (pendientes[k] && !reduceMov.matches) { delete pendientes[k]; escrito.textContent = ''; cola.push([escrito, p.nombre]); }
      else { delete pendientes[k]; escrito.textContent = p.nombre; }
    });
    if (cola.length) { escribirCola(cola); }
  }

  /* ------------------------------------------------------------------
     Formulario y enlace de WhatsApp
     ------------------------------------------------------------------ */
  function leerCampos() {
    estado.nombre = $('#f-nombre').value;
    var r = $('input[name="tipo"]:checked'); estado.tipo = r ? r.value : TIPOS[0];
    estado.hora = $('#f-hora').value;
    estado.nota = $('#f-nota').value;
  }
  function escribirCampos() {
    $('#f-nombre').value = estado.nombre;
    $$('input[name="tipo"]').forEach(function (r) { r.checked = r.value === estado.tipo; });
    $('#f-hora').value = estado.hora;
    $('#f-nota').value = estado.nota;
  }
  function actualizarEnlace() {
    $('#enviar').href = 'https://wa.me/?text=' + encodeURIComponent(construirMensaje());
  }

  function validar() {
    var inp = $('#f-nombre'), err = $('#err-nombre');
    var ok = estado.nombre.trim().length > 0;
    inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
    err.hidden = ok;
    if (!ok) { inp.focus(); inp.scrollIntoView({ block: 'center' }); }
    return ok;
  }

  var enviando = false;
  function onEnviar(e) {
    if (enviando) { return; }              // clic programático: deja que el enlace abra WhatsApp
    e.preventDefault();
    leerCampos(); guardar();
    if (!estado.items.length || !validar()) { return; }
    actualizarEnlace();
    var enlace = $('#enviar'), talon = $('#talon');
    var abrir = function () { enviando = true; enlace.click(); enviando = false; };
    if (reduceMov.matches) { abrir(); return; }
    talon.classList.add('arrancando');      // la comanda se arranca por el borde perforado
    anunciar('Abriendo WhatsApp con su pedido.');
    setTimeout(function () {
      abrir();
      setTimeout(function () { talon.classList.remove('arrancando'); }, 600);
    }, 460);
  }

  /* ------------------------------------------------------------------
     Sonido de lápiz (opcional, apagado por defecto)
     ------------------------------------------------------------------ */
  var audio = null;
  function tic() {
    try {
      if (!audio) { return; }
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = 'square'; o.frequency.value = 700 + Math.random() * 400; g.gain.value = 0.012;
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 0.025);
    } catch (e) { /* sin audio */ }
  }
  function pintarSonido() {
    var b = $('#sonido');
    b.setAttribute('aria-pressed', estado.sonido ? 'true' : 'false');
    b.textContent = 'Sonido de lápiz: ' + (estado.sonido ? 'encendido' : 'apagado');
  }

  /* ------------------------------------------------------------------
     Diálogos: comanda y hoja inferior
     ------------------------------------------------------------------ */
  function abrirDialogo(d) {
    document.body.classList.add('modal-abierto');
    if (d.showModal) { d.showModal(); } else { d.setAttribute('open', ''); }
  }
  [panel, hoja].forEach(function (d) {
    d.addEventListener('close', function () {
      if (!$('dialog[open]')) { document.body.classList.remove('modal-abierto'); }
    });
    d.addEventListener('click', function (e) {
      // Clic en el fondo oscuro: cierra
      var r = d.getBoundingClientRect();
      var dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (e.target === d && !dentro) { d.close(); return; }
      if (e.target.closest('[data-cerrar]')) { d.close(); }
    });
  });

  function abrirPanel() {
    cerrarNav();
    pintarEstado();
    pintarPanel();
    abrirDialogo(panel);
  }

  var hojaId = null;
  function abrirHoja(id) {
    var p = POR_ID[id]; if (!p) { return; }
    hojaId = id;
    $('#t-hoja').textContent = p.nombre;
    $('#hoja-precio').textContent = fmt(p.precio);
    $('#hoja-veg').hidden = !p.veg;
    var ing = $('#hoja-ing'); ing.textContent = '';
    (p.ing || []).forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ing.appendChild(li); });
    var caja = $('#hoja-opc-caja'), opc = $('#hoja-opc'); opc.textContent = '';
    caja.hidden = !(p.opc && p.opc.length);
    (p.opc || []).forEach(function (o) {
      var l = document.createElement('label'); l.className = 'opcion';
      var i = document.createElement('input'); i.type = 'checkbox'; i.value = o;
      var s = document.createElement('span'); s.textContent = o;
      l.appendChild(i); l.appendChild(s); opc.appendChild(l);
    });
    $('#hoja-agregar').textContent = 'Agregar al pedido · ' + fmt(p.precio);
    abrirDialogo(hoja);
  }

  /* ------------------------------------------------------------------
     Navegación móvil
     ------------------------------------------------------------------ */
  var btnNav = $('#btn-nav'), nav = $('#nav-principal');
  function cerrarNav() {
    nav.classList.remove('abierto');
    btnNav.setAttribute('aria-expanded', 'false');
    btnNav.setAttribute('aria-label', 'Abrir el menú de navegación');
  }
  btnNav.addEventListener('click', function () {
    var abierto = nav.classList.toggle('abierto');
    btnNav.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    btnNav.setAttribute('aria-label', abierto ? 'Cerrar el menú de navegación' : 'Abrir el menú de navegación');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('abierto')) { cerrarNav(); btnNav.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('abierto') && !e.target.closest('.nav') && !e.target.closest('#btn-nav')) { cerrarNav(); }
    if (e.target.closest('.nav a')) { cerrarNav(); }
  });

  /* ------------------------------------------------------------------
     Eventos generales
     ------------------------------------------------------------------ */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-abrir-panel]'))) { abrirPanel(); return; }

    if ((t = e.target.closest('[data-agregar]'))) {
      agregar(t.dataset.agregar); marcarOk(t); return;
    }
    if ((t = e.target.closest('[data-agregar-dia]'))) {
      if (t.dataset.id) { agregar(t.dataset.id); marcarOk(t); }
      return;
    }
    if ((t = e.target.closest('[data-abrir]'))) { abrirHoja(t.dataset.abrir); return; }
  });

  $('#hoja-agregar').addEventListener('click', function () {
    if (!hojaId) { return; }
    var opts = $$('#hoja-opc input:checked').map(function (i) { return i.value; });
    agregar(hojaId, opts);
    var btn = $('.btn-agregar[data-agregar="' + hojaId + '"]'); if (btn) { marcarOk(btn); }
    hoja.close();
  });

  $('#vacio-dia').addEventListener('click', function () {
    var p = PLATO_DIA[ahoraCR().dow]; if (p) { agregar(p.id); }
  });

  $('#lineas').addEventListener('click', function (e) {
    var b = e.target.closest('.paso'); if (!b) { return; }
    var li = b.closest('.linea'), k = li.dataset.k, paso = b.dataset.paso;
    var sig = li.nextElementSibling;
    cambiarCant(k, +paso);
    var nueva = $('.linea[data-k="' + k.replace(/"/g, '\\"') + '"] .paso[data-paso="' + paso + '"]');
    if (nueva) { nueva.focus(); }
    else {
      var otro = sig && sig.dataset ? $('.linea[data-k="' + sig.dataset.k.replace(/"/g, '\\"') + '"] .paso') : null;
      (otro || $('#vacio .btn-secundario') || $('.cerrar', panel)).focus();
    }
  });

  var timerVaciar = null;
  $('#vaciar').addEventListener('click', function () {
    var b = $('#vaciar');
    if (b.dataset.seguro === '1') {
      clearTimeout(timerVaciar); b.dataset.seguro = ''; b.textContent = 'Vaciar pedido';
      vaciar(); $('.cerrar', panel).focus(); return;
    }
    b.dataset.seguro = '1'; b.textContent = '¿Seguro? Toque otra vez';
    anunciar('¿Vaciar el pedido? Toque el botón otra vez para confirmar.');
    timerVaciar = setTimeout(function () { b.dataset.seguro = ''; b.textContent = 'Vaciar pedido'; }, 3500);
  });

  $('#sonido').addEventListener('click', function () {
    estado.sonido = !estado.sonido;
    if (estado.sonido && !audio) {
      try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; }
    }
    pintarSonido(); guardar(); tic();
  });

  $('#form-pedido').addEventListener('input', function () {
    leerCampos(); guardar(); actualizarEnlace();
    if (estado.nombre.trim()) { $('#f-nombre').setAttribute('aria-invalid', 'false'); $('#err-nombre').hidden = true; }
  });
  $('#form-pedido').addEventListener('submit', function (e) { e.preventDefault(); $('#enviar').click(); });
  $('#enviar').addEventListener('click', onEnviar);

  /* ------------------------------------------------------------------
     Extras: ollas con profundidad, vapor del hero, hilo del menú
     ------------------------------------------------------------------ */
  var hero = $('.hero');

  function iniciarParallax() {
    if (reduceMov.matches || (navigator.hardwareConcurrency || 0) <= 4) { return; }
    var capas = $$('[data-prof]', hero);
    var tx = 0, ty = 0, pendiente = false, activo = false;
    var pintar = function () {
      pendiente = false;
      capas.forEach(function (c) {
        var f = +c.dataset.prof;
        c.style.transform = 'translate3d(' + (tx * f).toFixed(1) + 'px,' + (ty * f).toFixed(1) + 'px,0)';
      });
    };
    var pedir = function () { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
    var clamp = function (v) { return Math.max(-1, Math.min(1, v)); };

    var onMouse = function (e) {
      var r = hero.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2);
      pedir();
    };
    var onSalir = function () { tx = 0; ty = 0; pedir(); };
    var onOrient = function (e) {
      if (e.gamma == null) { return; }
      tx = clamp(e.gamma / 25); ty = clamp(((e.beta || 0) - 45) / 25); pedir();
    };
    var conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var conOrient = !conMouse && 'DeviceOrientationEvent' in window &&
      typeof window.DeviceOrientationEvent.requestPermission !== 'function'; // iOS pide permiso: ahí no se activa

    return {
      on: function () {
        if (activo) { return; } activo = true;
        if (conMouse) { hero.addEventListener('pointermove', onMouse, { passive: true }); hero.addEventListener('pointerleave', onSalir); }
        else if (conOrient) { window.addEventListener('deviceorientation', onOrient, { passive: true }); }
      },
      off: function () {
        if (!activo) { return; } activo = false;
        hero.removeEventListener('pointermove', onMouse); hero.removeEventListener('pointerleave', onSalir);
        window.removeEventListener('deviceorientation', onOrient);
        tx = 0; ty = 0; pintar();
      }
    };
  }

  function iniciarHero() {
    var par = iniciarParallax();
    if (!('IntersectionObserver' in window)) { return; }
    new IntersectionObserver(function (entradas) {
      var visible = entradas[0].isIntersecting;
      hero.classList.toggle('fuera', !visible);       // el vapor se pausa fuera de pantalla
      if (par) { visible ? par.on() : par.off(); }    // el efecto extra solo corre mientras se ve
    }, { threshold: 0 }).observe(hero);
  }

  function calcularHilo() {
    var m = $('#menu'); if (!m) { return; }
    var top = m.getBoundingClientRect().top + window.scrollY, vh = window.innerHeight;
    var ini = Math.max(0, top - vh * 0.3);
    var fin = Math.max(ini + 1, top + m.offsetHeight - vh * 0.7);
    m.style.setProperty('--r-ini', Math.round(ini) + 'px');
    m.style.setProperty('--r-fin', Math.round(fin) + 'px');
  }

  /* ------------------------------------------------------------------
     Arranque
     ------------------------------------------------------------------ */
  function iniciar() {
    cargar();
    construirMenu();
    pintarEstado();
    escribirCampos();
    pintarSonido();
    pintarBarra();
    actualizarEnlace();
    iniciarHero();

    calcularHilo();
    window.addEventListener('resize', calcularHilo);
    window.addEventListener('load', calcularHilo);
    if ('ResizeObserver' in window) { new ResizeObserver(calcularHilo).observe($('#menu')); }
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(calcularHilo); }

    setInterval(pintarEstado, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { pintarEstado(); } });
  }

  // Gancho para pruebas manuales o automáticas (no se usa en la página).
  window.TresOllas = {
    fmt: fmt, ahoraCR: ahoraCR, estadoSoda: estadoSoda, construirMensaje: construirMensaje,
    estado: estado, agregar: agregar, total: total, POR_ID: POR_ID
  };

  iniciar();
})();
