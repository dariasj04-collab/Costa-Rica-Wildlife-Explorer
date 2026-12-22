/* Ecosistemas: atlas con zoom a cada región + perfil de altitud */
(function () {
  'use strict';
  var d = document, CR = window.CR, M = CR.motion, R = window.REGIONS;
  var SPI = {}; window.SPECIES.forEach(function (s) { SPI[s.id] = s; });
  var svg = d.getElementById('atlas-svg'), cam = d.getElementById('atlas-cam');
  var HOME = [-40, -40, 1080, 1053];

  /* líneas del mar */
  var sea = d.getElementById('sea-lines');
  for (var y = -20; y < 1020; y += 26) {
    var p = 'M-60,' + y;
    for (var x = -60; x <= 1080; x += 60) p += ' Q' + (x + 15) + ',' + (y + 5) + ' ' + (x + 30) + ',' + y + ' T' + (x + 60) + ',' + y;
    sea.appendChild(CR.el('path', { d: p }));
  }
  /* curvas de nivel concéntricas hacia Talamanca */
  var cont = d.getElementById('contours'), cx = 720, cy = 560;
  [.86, .72, .58, .46, .34, .23, .13].forEach(function (k, i) {
    var pts = CR.LAND.map(function (q) { var j = Math.sin(q[0] * .05 + i) * 6; return [cx + (q[0] - cx) * k + j, cy + (q[1] - cy) * k + j * .6]; });
    var dd = 'M' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join('L') + 'Z';
    cont.appendChild(CR.el('path', { d: dd }));
  });

  /* pines */
  var pins = d.getElementById('pins'), listEl = d.getElementById('atlas-list');
  R.forEach(function (r, i) {
    var g = CR.el('g', { class: 'pin', tabindex: '0', role: 'button', 'aria-label': r.nombre + ': ' + r.eco, 'data-i': i, 'data-cursor': 'Viajar' });
    if (r.isla) g.appendChild(CR.el('path', { class: 'pin__isle', d: 'M' + (r.x - 22) + ',' + (r.y - 8) + ' q12,-16 34,-8 q16,8 10,22 q-14,12 -34,4 q-16,-6 -10,-18Z' }));
    g.appendChild(CR.el('circle', { class: 'pin__halo', cx: r.x, cy: r.y, r: 44 }));
    g.appendChild(CR.el('circle', { class: 'pin__ring', cx: r.x, cy: r.y, r: 20 }));
    g.appendChild(CR.el('circle', { class: 'pin__dot', cx: r.x, cy: r.y, r: 9 }));
    var left = r.x > 640;
    g.appendChild(CR.el('text', { class: 'pin__lbl', x: r.x + (left ? -28 : 28), y: r.y + 7, 'text-anchor': left ? 'end' : 'start' }, r.nombre));
    g.addEventListener('click', function () { open(i); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    pins.appendChild(g);
    var li = CR.el('li');
    li.innerHTML = '<button type="button" data-i="' + i + '"><i>' + String(i + 1).padStart(2, '0') + '</i>' + r.nombre + '<small>' + r.eco + '</small></button>';
    li.firstChild.addEventListener('click', function () { open(i); });
    listEl.appendChild(li);
  });

  /* cámara */
  var vb = { x: HOME[0], y: HOME[1], w: HOME[2], h: HOME[3] };
  function setVB() { svg.setAttribute('viewBox', vb.x + ' ' + vb.y + ' ' + vb.w + ' ' + vb.h); }
  function fly(x, y, w, h) {
    if (M) gsap.to(vb, { x: x, y: y, w: w, h: h, duration: 1.6, ease: 'expo.inOut', onUpdate: setVB });
    else { vb.x = x; vb.y = y; vb.w = w; vb.h = h; setVB(); }
  }
  function wide() { return innerWidth > 860; }

  /* panel */
  var panel = d.getElementById('region'), cur = -1;
  function contourArt() {
    var s = '<svg class="contour-art" viewBox="0 0 400 200" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><rect width="400" height="200" fill="#12291f"/>';
    for (var k = 1; k < 14; k++) s += '<ellipse cx="270" cy="150" rx="' + (k * 26) + '" ry="' + (k * 15) + '" fill="none" stroke="#c8f560" stroke-opacity="' + (.5 - k * .03) + '"/>';
    return s + '<text x="24" y="44" fill="#efebdf" font-size="34" font-weight="800" font-family="Inter Tight" letter-spacing="-1.5">3 821 m</text><text x="24" y="70" fill="#c8f560" font-size="15" font-style="italic" font-family="Newsreader">Cerro Chirripó</text></svg>';
  }
  function render(i) {
    var r = R[i];
    var med = d.getElementById('rg-media');
    if (r.img) { var m = CR.media(r.img); med.innerHTML = '<img src="' + m.src + '" alt="' + m.alt + '">'; } else med.innerHTML = contourArt();
    d.getElementById('rg-n').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(R.length).padStart(2, '0') + ' · ' + r.alt;
    d.getElementById('rg-name').textContent = r.nombre;
    d.getElementById('rg-eco').textContent = r.eco;
    d.getElementById('rg-text').textContent = r.texto;
    d.getElementById('rg-data').innerHTML = r.datos.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('');
    d.getElementById('rg-sp').innerHTML = r.especies.map(function (id) { var s = SPI[id], m = CR.media(s.img); return '<li><a href="fauna.html#' + id + '"><img src="' + m.src + '" alt="">' + s.nombre + '</a></li>'; }).join('');
    pins.querySelectorAll('.pin').forEach(function (p) { p.classList.toggle('is-active', +p.dataset.i === i); });
    listEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-active', +b.dataset.i === i); });
  }
  function open(i) {
    var first = panel.hidden;
    cur = i; render(i);
    panel.hidden = false;
    var r = R[i], w = r.isla ? 520 : 440, h = w * HOME[3] / HOME[2];
    /* en escritorio el panel tapa la izquierda: desplazamos el foco a la derecha */
    var off = wide() ? -w * .08 : 0;
    fly(r.x - w / 2 + off, r.y - h / 2, w, h);
    if (M) {
      if (first) gsap.fromTo(panel, { xPercent: wide() ? -8 : 0, yPercent: wide() ? 0 : 30, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: .9, ease: 'expo.out' });
      gsap.fromTo('.region__body > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .035 });
      gsap.fromTo('#rg-media > *', { scale: 1.15 }, { scale: 1, duration: 1.4, ease: 'expo.out' });
    }
    history.replaceState(null, '', '#' + r.id);
    if (first) d.getElementById('region-x').focus({ preventScroll: true });
  }
  function close() {
    if (cur < 0) return;
    var lastI = cur; cur = -1;
    fly(HOME[0], HOME[1], HOME[2], HOME[3]);
    function hide() { panel.hidden = true; }
    if (M) gsap.to(panel, { opacity: 0, y: 20, duration: .4, ease: 'power2.in', onComplete: function () { hide(); gsap.set(panel, { y: 0 }); } }); else hide();
    pins.querySelectorAll('.pin').forEach(function (p) { p.classList.remove('is-active'); });
    listEl.querySelectorAll('button').forEach(function (b) { b.classList.remove('is-active'); });
    history.replaceState(null, '', location.pathname);
    var b = listEl.querySelector('[data-i="' + lastI + '"]'); if (b) b.focus({ preventScroll: true });
  }
  d.getElementById('region-x').addEventListener('click', close);
  d.getElementById('rg-prev').addEventListener('click', function () { open((cur - 1 + R.length) % R.length); });
  d.getElementById('rg-next').addEventListener('click', function () { open((cur + 1) % R.length); });
  d.addEventListener('keydown', function (e) {
    if (cur < 0) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') open((cur + 1) % R.length);
    if (e.key === 'ArrowLeft') open((cur - 1 + R.length) % R.length);
  });
  var h = location.hash.slice(1), hi = R.findIndex(function (r) { return r.id === h; });
  if (hi > -1) setTimeout(function () { open(hi); }, 700);

  if (M) {
    gsap.from('.land-edge', { strokeDasharray: 4000, strokeDashoffset: 4000, duration: 3, ease: 'power2.inOut' });
    gsap.from('#contours path', { opacity: 0, duration: 1.5, stagger: .12, delay: .6 });
    gsap.from('.pin', { opacity: 0, scale: 0, transformOrigin: 'center', duration: .9, ease: 'back.out(2)', stagger: .08, delay: 1.2 });
    gsap.from('.atlas__list li', { x: -30, opacity: 0, duration: .9, ease: 'expo.out', stagger: .05, delay: .4 });
  }

  /* ---------- Perfil de altitud ---------- */
  var W = 1200, H = 420, PEAK = 3821, N = 240;
  function elev(t) { /* t: 0 Pacífico → 1 Caribe */
    var base;
    if (t < .43) base = Math.pow(t / .43, 1.7);
    else base = Math.pow(1 - (t - .43) / .57, 1.35);
    var n = Math.sin(t * 47) * .035 + Math.sin(t * 113) * .015;
    var v = Math.max(0, base + n * base);
    if (t > .97 || t < .015) v = 0;
    return Math.min(1, v) * PEAK;
  }
  function Y(a) { return H - 20 - a / PEAK * (H - 60); }
  var pts = [];
  for (var i = 0; i <= N; i++) { var t = i / N; pts.push([t * W, Y(elev(t))]); }
  var line = 'M' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join('L');
  d.getElementById('prof-line').setAttribute('d', line);
  d.getElementById('prof-area').setAttribute('d', line + 'L' + W + ',' + H + 'L0,' + H + 'Z');
  var bands = d.getElementById('prof-bands');
  [[500, 'Tierras bajas'], [1500, 'Premontano'], [3000, 'Nuboso · robledal'], [PEAK, 'Páramo']].forEach(function (b) {
    bands.appendChild(CR.el('line', { x1: 0, x2: W, y1: Y(b[0]), y2: Y(b[0]) }));
    bands.appendChild(CR.el('text', { x: W - 8, y: Y(b[0]) + 18, 'text-anchor': 'end' }, b[1]));
  });
  var ZONES = [
    [0, 'Costa', 'Playas, manglares y humedales donde el bosque se encuentra con el mar.'],
    [1, 'Bosque tropical de tierras bajas', 'Calor y lluvia todo el año. La mayor diversidad: jaguares, lapas, perezosos y ranas.'],
    [500, 'Bosque premontano', 'Laderas húmedas y templadas, cruzadas por ríos. Abundan las aves y los anfibios.'],
    [1500, 'Bosque nuboso y robledales', 'Niebla casi constante, robles cubiertos de musgo y orquídeas. Territorio del quetzal.'],
    [3000, 'Páramo', 'Frío y viento por encima del límite del bosque: pastos cortos, arbustos y lagunas glaciares.']
  ];
  var rng = d.getElementById('prof-range'), dot = d.getElementById('prof-dot'), curL = d.getElementById('prof-cur');
  var altEl = d.getElementById('prof-alt'), zEl = d.getElementById('prof-zone'), dEl = d.getElementById('prof-desc'), lastZ = '';
  function upd() {
    var t = rng.value / 1000, a = elev(t), x = t * W;
    dot.setAttribute('cx', x); dot.setAttribute('cy', Y(a)); curL.setAttribute('x1', x); curL.setAttribute('x2', x);
    var shown = Math.round(a / 10) * 10; if (a > PEAK - 15) shown = PEAK;
    altEl.textContent = CR.fmt(shown);
    var z = ZONES[0]; ZONES.forEach(function (q) { if (a >= q[0]) z = q; });
    if (a < 1) z = ZONES[0];
    if (z[1] !== lastZ) { lastZ = z[1]; zEl.textContent = z[1]; dEl.textContent = z[2]; if (M) gsap.fromTo([zEl, dEl], { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out', stagger: .05 }); }
    var side = t < .43 ? 'vertiente del Pacífico' : 'vertiente del Caribe';
    rng.setAttribute('aria-valuetext', CR.fmt(shown) + ' metros, ' + z[1] + ', ' + side);
  }
  rng.addEventListener('input', upd); upd();
  /* el marcador se pasea solo la primera vez que aparece */
  if (M) {
    var o = { v: 40 };
    gsap.to(o, { v: 430, duration: 3, ease: 'power2.inOut', scrollTrigger: { trigger: '#prof', start: 'top 70%' }, onUpdate: function () { rng.value = o.v; upd(); } });
    gsap.from('#prof-line', { strokeDasharray: 3000, strokeDashoffset: 3000, duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: '#prof', start: 'top 75%' } });
  }
})();
