/* =========================================================
   Animaciones en JavaScript nativo (sin librerías externas)

   Anima.from(el, {...})          entra desde esos valores hasta su estado normal
   Anima.to(el, {...})            va desde su estado actual hasta esos valores
   Anima.fromTo(el, {...}, {...}) va de unos valores a otros
   Anima.timeline()               encadena varias animaciones
   Opción scroll: { trigger, start }             empieza al llegar a ese punto
   Opción scroll: { trigger, start, end, scrub } avanza y retrocede con el scroll

   Usa requestAnimationFrame y las propiedades CSS translate, rotate y scale,
   así no pisa los transform que ya están escritos en la hoja de estilos.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Curvas de velocidad (p va de 0 a 1) ---------- */
  function salida(n) { return function (p) { return 1 - Math.pow(1 - p, n); }; }
  function entrada(n) { return function (p) { return Math.pow(p, n); }; }
  function ambas(n) { return function (p) { return p < .5 ? Math.pow(2 * p, n) / 2 : 1 - Math.pow(2 * (1 - p), n) / 2; }; }
  var CURVAS = {
    'none': function (p) { return p; },
    'expo.out': function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); },
    'expo.inOut': function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? Math.pow(2, 20 * p - 10) / 2 : 1 - Math.pow(2, 10 - 20 * p) / 2; },
    'power1.inOut': ambas(2),
    'power2.in': entrada(3), 'power2.out': salida(3), 'power2.inOut': ambas(3),
    'power3.in': entrada(4),
    'back.out(2)': function (p) { return 1 + 3 * Math.pow(p - 1, 3) + 2 * Math.pow(p - 1, 2); }
  };

  /* Claves que configuran la animación: no son propiedades que se animen */
  var OPCIONES = { duration: 1, delay: 1, ease: 1, stagger: 1, scroll: 1, onUpdate: 1, onComplete: 1, immediateRender: 1, transformOrigin: 1, transformBox: 1 };
  var NEUTRO = { x: 0, y: 0, xPercent: 0, yPercent: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 };

  /* ---------- Leer y escribir valores ---------- */
  var estados = new WeakMap(); /* recuerda los transform de cada elemento */
  var duenos = new WeakMap();  /* qué animación controla cada propiedad */
  function estado(el) {
    if (!estados.has(el)) estados.set(el, Object.assign({}, NEUTRO));
    return estados.get(el);
  }
  function lista(o) {
    if (typeof o === 'string') return [].slice.call(document.querySelectorAll(o));
    if (o && !o.nodeType && typeof o.length === 'number') return [].slice.call(o);
    return o ? [o] : [];
  }
  function leer(el, prop) {
    if (!el.nodeType) return el[prop];
    if (prop in NEUTRO) return estado(el)[prop];
    if (prop === 'strokeDashoffset') return 0;
    if (prop.indexOf('--') === 0) return getComputedStyle(el).getPropertyValue(prop) || '0';
    var v = getComputedStyle(el)[prop];
    return prop === 'clipPath' && (!v || v === 'none') ? 'inset(0 0 0% 0)' : v;
  }
  function escribir(el, prop, valor) {
    if (!el.nodeType) { el[prop] = valor; return; }
    if (prop.indexOf('--') === 0) { el.style.setProperty(prop, valor); return; }
    if (!(prop in NEUTRO)) { el.style[prop] = valor; return; }
    var e = estado(el); e[prop] = +valor;
    if (prop === 'scaleX' || prop === 'scaleY') { el.style.transform = prop + '(' + e[prop] + ')'; return; }
    if (prop === 'rotate') { el.style.rotate = e.rotate ? e.rotate + 'deg' : ''; return; }
    if (prop === 'scale') { el.style.scale = e.scale === 1 ? '' : e.scale; return; }
    var quieto = !e.x && !e.y && !e.xPercent && !e.yPercent;
    el.style.translate = quieto ? '' : 'calc(' + e.xPercent + '% + ' + e.x + 'px) calc(' + e.yPercent + '% + ' + e.y + 'px)';
  }
  /* Mezcla dos valores. Si son textos ("0%", "inset(...)") mezcla sus números */
  function mezclar(a, b, p) {
    if (typeof b === 'number') { a = parseFloat(a) || 0; return a + (b - a) * p; }
    var na = String(a).match(/-?[\d.]+/g) || [], i = 0;
    return String(b).replace(/-?[\d.]+/g, function (n) { var x = parseFloat(na[i++]) || 0; return +(x + (n - x) * p).toFixed(3); });
  }

  /* ---------- Una animación ---------- */
  function crear(objetivo, desde, hasta, opc) {
    var els = lista(objetivo), dur = opc.duration == null ? .5 : opc.duration, paso = opc.stagger || 0;
    var curva = CURVAS[opc.ease] || CURVAS['power2.out'];
    var props = Object.keys(desde || hasta).filter(function (k) { return !OPCIONES[k]; });
    var a = { total: dur + paso * Math.max(0, els.length - 1), datos: null };
    a.iniciar = function () {
      a.datos = els.map(function (el) {
        if (el.nodeType) {
          if (opc.transformOrigin) el.style.transformOrigin = opc.transformOrigin;
          if (el.ownerSVGElement && 'scale' in (desde || hasta)) el.style.transformBox = 'fill-box';
        }
        if (!duenos.has(el)) duenos.set(el, {});
        var d = {};
        props.forEach(function (k) {
          d[k] = [desde ? desde[k] : leer(el, k), hasta ? hasta[k] : leer(el, k)];
          duenos.get(el)[k] = a; /* la animación más nueva manda sobre las anteriores */
        });
        return d;
      });
    };
    a.pintar = function (seg) {
      if (!a.datos) a.iniciar();
      els.forEach(function (el, i) {
        var p = dur ? Math.min(1, Math.max(0, (seg - paso * i) / dur)) : 1, v = curva(p);
        props.forEach(function (k) {
          if (duenos.get(el)[k] !== a) return;
          var par = a.datos[i][k];
          escribir(el, k, mezclar(par[0], typeof par[1] === 'string' && !isNaN(par[1]) ? +par[1] : par[1], v));
          /* al terminar una entrada se limpia el estilo en línea */
          if (p === 1 && !hasta && el.nodeType && !(k in NEUTRO) && k.indexOf('--') !== 0) el.style[k] = '';
        });
      });
      if (opc.onUpdate) opc.onUpdate();
    };
    return a;
  }

  /* ---------- Reloj común ---------- */
  var activas = new Set(), cuadro = 0;
  function tic(ahora) {
    cuadro = 0;
    activas.forEach(function (f) { if (f(ahora) === false) activas.delete(f); });
    if (activas.size) despertar();
  }
  function despertar() { if (!cuadro) cuadro = requestAnimationFrame(tic); }
  function cadaCuadro(f) { activas.add(f); despertar(); }

  function reproducir(a, opc) {
    var t0 = null, f = function (ahora) {
      if (t0 === null) t0 = ahora + (opc.delay || 0) * 1000;
      var s = (ahora - t0) / 1000;
      if (s < 0) return true;
      a.pintar(Math.min(s, a.total));
      if (s >= a.total) { if (opc.onComplete) opc.onComplete(); return false; }
      return true;
    };
    cadaCuadro(f);
    return { kill: function () { activas.delete(f); } };
  }

  /* ---------- Relación con el scroll ---------- */
  var puntos = [];
  var PARTES = { top: 0, center: .5, bottom: 1 };
  function parte(t) { return t in PARTES ? PARTES[t] : parseFloat(t) / 100; }
  /* "top 85%": píxeles que faltan para que lo alto del elemento llegue al 85% de la ventana */
  function falta(el, texto) {
    var t = texto.split(' '), r = el.getBoundingClientRect();
    return r.top + r.height * parte(t[0]) - innerHeight * parte(t[1]);
  }
  function revisar() { puntos = puntos.filter(function (f) { return f() !== false; }); }
  window.addEventListener('scroll', revisar, { passive: true });
  window.addEventListener('resize', revisar);
  window.addEventListener('load', revisar);

  /* Llama a fn(progreso) al mover la página, con un poco de inercia */
  function alHacerScroll(medir, fn) {
    var actual = null, meta = 0, andando = false;
    function seguir() {
      actual += (meta - actual) * .14;
      if (Math.abs(meta - actual) < .0005) { actual = meta; andando = false; }
      fn(actual);
      return andando;
    }
    function mirar() {
      meta = Math.min(1, Math.max(0, medir()));
      if (actual === null) { actual = meta; fn(actual); }
      else if (meta !== actual && !andando) { andando = true; cadaCuadro(seguir); }
    }
    puntos.push(mirar); mirar();
  }

  function lanzar(objetivo, desde, hasta, opc) {
    var a = crear(objetivo, desde, hasta, opc), s = opc.scroll;
    if (!s) { if (desde) a.pintar(0); return reproducir(a, opc); }
    var tr = lista(s.trigger)[0];
    if (!tr) return null;
    if (s.scrub) {
      alHacerScroll(function () { var i = falta(tr, s.start), f = falta(tr, s.end); return -i / (f - i); }, function (p) {
        if (p === 0 && opc.immediateRender === false && !a.datos) return;
        a.pintar(p * a.total);
      });
      return null;
    }
    if (desde) a.pintar(0);
    puntos.push(function () { if (falta(tr, s.start) > 0) return true; reproducir(a, opc); return false; });
    requestAnimationFrame(revisar);
    return null;
  }

  /* ---------- Secuencias ---------- */
  function timeline() {
    var pasos = [], fin = 0, inicioPrevio = 0, seg = 0, alFinal = null, vivo = true, t0 = null, hecho = false;
    function lugar(pos) { return pos === '<' ? inicioPrevio : typeof pos === 'string' ? fin + parseFloat(pos.replace('=', '')) : fin; }
    function meter(a, pos) { var en = Math.max(0, lugar(pos)); inicioPrevio = en; pasos.push({ en: en, a: a, listo: false }); fin = Math.max(fin, en + a.total); }
    function pintar() {
      pasos.forEach(function (p) {
        if (p.listo || seg < p.en) return;
        p.a.pintar(Math.min(seg - p.en, p.a.total));
        if (seg >= p.en + p.a.total) p.listo = true;
      });
      if (seg >= fin && !hecho) { hecho = true; vivo = false; if (alFinal) alFinal(); }
    }
    var tl = {
      to: function (o, v, pos) { meter(crear(o, null, v, v), pos); return tl; },
      from: function (o, v, pos) { var a = crear(o, v, null, v); a.pintar(0); meter(a, pos); return tl; },
      add: function (fn, pos) { meter({ total: 0, pintar: fn }, pos); return tl; },
      alTerminar: function (fn) { alFinal = fn; return tl; },
      saltar: function () { if (!hecho) { seg = fin; pintar(); } },
      kill: function () { vivo = false; }
    };
    cadaCuadro(function (ahora) { if (!vivo) return false; if (t0 === null) t0 = ahora; seg = (ahora - t0) / 1000; pintar(); return vivo; });
    return tl;
  }

  window.Anima = {
    set: function (o, v) { crear(o, null, v, { duration: 0, transformOrigin: v.transformOrigin }).pintar(0); },
    to: function (o, v) { return lanzar(o, null, v, v); },
    from: function (o, v) { return lanzar(o, v, null, v); },
    fromTo: function (o, a, b) { return lanzar(o, a, b, b); },
    /* Persigue un valor con suavidad: se usa para seguir al ratón */
    seguir: function (el, prop) {
      var meta = 0, v = 0, on = false;
      return function (n) {
        meta = n; if (on) return; on = true;
        cadaCuadro(function () { v += (meta - v) * .06; if (Math.abs(meta - v) < .05) { v = meta; on = false; } escribir(el, prop, v); return on; });
      };
    },
    alHacerScroll: alHacerScroll,
    timeline: timeline
  };
})();
