/* Centros de rescate: iris, recorrido horizontal, directorio con mapa y tarjetas giratorias */
(function () {
  'use strict';
  var d = document, CR = window.CR, M = CR.motion, C = window.CENTERS;

  /* iris del héroe */
  var iris = d.querySelector('.iris__img');
  if (M) {
    Anima.fromTo(iris, { '--iris': '0%' }, { '--iris': '44%', duration: 1.8, ease: 'expo.out', delay: .2 });
    Anima.fromTo(iris, { '--iris': '44%' }, { '--iris': '150%', ease: 'none', immediateRender: false, scroll: { trigger: '#iris', start: 'top top', end: 'bottom top', scrub: true } });
  } else iris.style.setProperty('--iris', '150%');

  /* recorrido horizontal */
  var track = d.getElementById('jr-track'), bar = d.getElementById('jr-bar');
  if (M) {
    /* La sección se hace más alta y su contenido queda fijo con position: sticky.
       El avance del scroll vertical mueve la fila en horizontal. */
    var journey = d.getElementById('journey'), pin = journey.querySelector('.journey__pin'), pasos = track.querySelectorAll('.step__media img');
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    var extra = function () { return dist() + innerHeight * .3; };
    var medidas = function () { journey.style.height = pin.offsetHeight + extra() + 'px'; };
    pin.style.position = 'sticky'; pin.style.top = 0;
    medidas(); window.addEventListener('resize', medidas); window.addEventListener('load', medidas);
    Anima.alHacerScroll(function () { return -journey.getBoundingClientRect().top / extra(); }, function (p) {
      track.style.transform = 'translateX(' + -p * dist() + 'px)';
      bar.style.transform = 'scaleX(' + p + ')';
      pasos.forEach(function (im) { im.style.scale = 1.2 - .2 * p; });
    });
    Anima.from('.marquee li', { y: 40, opacity: 0, rotate: 3, duration: 1, ease: 'expo.out', stagger: .06, scroll: { trigger: '.marquee', start: 'top 85%' } });
  }

  /* directorio */
  var orgs = d.getElementById('orgs'), dp = d.getElementById('dir-pins'), zones = d.getElementById('zones');
  C.forEach(function (c, i) {
    var m = CR.media(c.img);
    var li = CR.el('li', { class: 'org', 'data-zone': c.zona, 'data-i': i, id: 'org-' + c.id });
    li.innerHTML = '<div class="org__img"><img src="' + m.src + '" alt="' + m.alt + ' (imagen ilustrativa)" loading="lazy"></div>' +
      '<div><div class="org__top"><span class="org__zone">' + c.zona + '</span><span class="org__year">Desde ' + c.anio + '</span></div>' +
      '<h3>' + c.nombre + '</h3><p class="org__place">' + c.lugar + ' · ' + c.foco + '</p><p class="org__p">' + c.texto + '</p>' +
      '<div class="org__foot"><p class="org__num"><b>' + c.cifra[0] + '</b><span>' + c.cifra[1] + '</span></p>' +
      '<a class="btn btn--ghost" href="' + c.web + '" target="_blank" rel="noopener">Web oficial <span class="visually-hidden">de ' + c.nombre + ' (se abre en otra pestaña)</span><svg class="arr" viewBox="0 0 20 12" aria-hidden="true"><path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a></div></div>';
    orgs.appendChild(li);
    var g = CR.el('g', { class: 'dpin', 'data-i': i, tabindex: '0', role: 'button', 'aria-label': c.nombre + ', ' + c.lugar });
    g.appendChild(CR.el('circle', { cx: c.x, cy: c.y, r: 11 }));
    var left = c.x > 600;
    g.appendChild(CR.el('text', { x: c.x + (left ? -22 : 22), y: c.y + 7, 'text-anchor': left ? 'end' : 'start' }, c.nombre.replace(' Wildlife Rescue Center', '')));
    dp.appendChild(g);
    function hi(on) { li.classList.toggle('is-on', on); g.classList.toggle('is-on', on); }
    li.addEventListener('mouseenter', function () { hi(true); });
    li.addEventListener('mouseleave', function () { hi(false); });
    function go() { CR.scrollTo(li); hi(true); setTimeout(function () { hi(false); }, 1800); }
    g.addEventListener('click', go);
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  ['Todas', 'Valle Central', 'Caribe', 'Pacífico'].forEach(function (z, i) {
    var b = CR.el('button', { type: 'button', class: 'filter', 'aria-pressed': i === 0 ? 'true' : 'false' }, z);
    b.addEventListener('click', function () {
      zones.querySelectorAll('.filter').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var shown = [];
      orgs.querySelectorAll('.org').forEach(function (li) { var ok = z === 'Todas' || li.dataset.zone === z; li.classList.toggle('is-out', !ok); if (ok) shown.push(li); });
      dp.querySelectorAll('.dpin').forEach(function (g) { g.classList.toggle('is-off', !(z === 'Todas' || C[+g.dataset.i].zona === z)); });
      if (M) Anima.fromTo(shown, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .06 });
    });
    zones.appendChild(b);
  });
  if (M) Anima.from('.org', { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scroll: { trigger: orgs, start: 'top 85%' } });

  /* tarjetas giratorias */
  d.querySelectorAll('.flip').forEach(function (f) {
    f.addEventListener('click', function () { f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true'); });
  });
  if (M) Anima.from('.flips li', { y: 60, rotate: -3, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scroll: { trigger: '.flips', start: 'top 85%' } });
})();
