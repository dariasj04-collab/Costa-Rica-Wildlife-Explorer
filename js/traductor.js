/* =========================================================
   Selector de idioma: español, inglés, alemán y francés

   1. Recorre los textos de la página y guarda el original en español.
   2. Busca cada texto en el diccionario (idiomas.js) y lo cambia.
   3. Vigila la página: si otro script escribe un texto nuevo, también lo traduce.
   La elección se recuerda en el navegador al cambiar de página.
   ========================================================= */
(function () {
  'use strict';
  var d = document, CODIGOS = ['es', 'en', 'de', 'fr'], ATRIBUTOS = ['alt', 'aria-label', 'title', 'data-cursor', 'content'];
  var NO_TRADUCIR = 'script, style, [translate="no"], .card__sci, #sh-sci, .specimen figcaption i, .night__spot i, #credits-sources';
  var actual = 'es', dic = {}, moldes = [];

  function limpio(t) { return t.replace(/\s+/g, ' ').trim(); }
  window.IDIOMAS.forEach(function (fila) {
    if (fila[0].indexOf('#') > -1 && /(^| )#( |$)/.test(fila[0])) {
      /* "Desde #" se convierte en un patrón que acepta "Desde 1989" */
      var patron = fila[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(^| )#( |$)/, '$1(.+)$2');
      moldes.push({ re: new RegExp('^' + patron + '$'), fila: fila });
    } else dic[fila[0]] = fila;
  });

  function traducir(texto) {
    var i = CODIGOS.indexOf(actual), t = limpio(texto);
    if (!i || !t) return texto;
    var r = buscar(t, i);
    if (r === t) return texto;
    return texto.match(/^\s*/)[0] + r + texto.match(/\s*$/)[0];
  }
  function buscar(t, i) {
    if (dic[t]) return dic[t][i];
    for (var k = 0; k < moldes.length; k++) {
      var m = t.match(moldes[k].re);
      if (m) return moldes[k].fila[i].replace(/(^| )#( |$)/, function (_, a, b) { return a + buscar(m[1], i) + b; });
    }
    /* Textos compuestos: "01 · Fauna", "1987: El punto más bajo" */
    var sep = [' · ', ': '];
    for (var s = 0; s < sep.length; s++) {
      if (t.indexOf(sep[s]) > 0) return t.split(sep[s]).map(function (p) { return buscar(p, i); }).join(sep[s]);
    }
    return t;
  }

  /* ---------- Textos y atributos ---------- */
  var textos = new WeakMap(), atributos = new WeakMap();
  function ponTexto(n) {
    var p = n.parentElement;
    if (!p || p.closest(NO_TRADUCIR)) return;
    var g = textos.get(n);
    if (!g || g.visto !== n.data) { g = { es: n.data }; textos.set(n, g); }
    g.visto = traducir(g.es);
    if (n.data !== g.visto) n.data = g.visto;
  }
  function ponAtributo(el, a) {
    var v = el.getAttribute(a);
    if (v === null || !v || el.closest('[translate="no"]')) return;
    if (a === 'content' && el.name !== 'description') return;
    if (!atributos.has(el)) atributos.set(el, {});
    var caja = atributos.get(el), g = caja[a];
    if (!g || g.visto !== v) g = caja[a] = { es: v };
    g.visto = traducir(g.es);
    if (v !== g.visto) el.setAttribute(a, g.visto);
  }
  function recorrer(raiz) {
    if (raiz.nodeType === 3) { ponTexto(raiz); return; }
    if (raiz.nodeType !== 1) return;
    var w = d.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) ponTexto(w.currentNode);
    [raiz].concat([].slice.call(raiz.querySelectorAll('[alt], [aria-label], [title], [data-cursor], [content]'))).forEach(function (el) {
      ATRIBUTOS.forEach(function (a) { ponAtributo(el, a); });
    });
  }

  var vigia = new MutationObserver(function (cambios) {
    if (actual === 'es') return;
    cambios.forEach(function (c) {
      if (c.type === 'characterData') ponTexto(c.target);
      else if (c.type === 'attributes') ponAtributo(c.target, c.attributeName);
      else c.addedNodes.forEach(recorrer);
    });
  });

  /* ---------- Cambio de idioma ---------- */
  var selector = d.getElementById('idioma');
  function cambiar(cod) {
    actual = CODIGOS.indexOf(cod) > -1 ? cod : 'es';
    d.documentElement.lang = actual;
    recorrer(d.documentElement);
    selector.value = actual;
    try { localStorage.setItem('crwe-idioma', actual); } catch (e) {}
  }
  selector.addEventListener('change', function () { cambiar(selector.value); });

  var guardado = 'es';
  try { guardado = localStorage.getItem('crwe-idioma') || 'es'; } catch (e) {}
  recorrer(d.documentElement);
  vigia.observe(d.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
  if (guardado !== 'es') cambiar(guardado);
})();
