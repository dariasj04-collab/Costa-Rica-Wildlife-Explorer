/* Fauna: bestiario filtrable, ficha de especie y juego «¿Quién se esconde?» */
(function () {
  'use strict';
  var d = document, CR = window.CR, M = CR.motion, SP = window.SPECIES;
  var REG = {}; window.REGIONS.forEach(function (r) { REG[r.id] = r; });
  var UI = {}; window.UICN.forEach(function (u) { UI[u.k] = u.n; });

  /* ---------- Tarjetas ---------- */
  var list = d.getElementById('cards'), count = d.getElementById('count');
  SP.forEach(function (s, i) {
    var li = CR.el('li', { 'data-group': s.grupo });
    li.innerHTML = '<button class="card" type="button" data-id="' + s.id + '" data-cursor="Ver ficha" aria-haspopup="dialog">' +
      '<img data-media="' + s.img + '" alt="" loading="lazy">' +
      '<span class="card__no">' + String(i + 1).padStart(2, '0') + '</span>' +
      (s.uicn ? '<span class="card__uicn" data-k="' + s.uicn + '" title="' + UI[s.uicn] + '">' + s.uicn + '</span>' : '') +
      '<span class="card__txt"><span class="card__name">' + s.nombre + '</span><span class="card__sci">' + s.cientifico + '</span><span class="card__grp">' + s.grupo + '</span></span></button>';
    list.appendChild(li);
  });
  CR.hydrate(list);

  /* inclinación 3D */
  if (CR.fine && M) list.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = 'perspective(900px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)';
    });
    c.addEventListener('mouseleave', function () { c.style.transform = ''; });
  });
  if (M) gsap.from(list.children, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: list, start: 'top 85%' } });

  /* filtros */
  var fwrap = d.getElementById('filters');
  window.GROUPS.forEach(function (g, i) {
    var b = CR.el('button', { type: 'button', class: 'filter', 'aria-pressed': i === 0 ? 'true' : 'false' }, g);
    b.addEventListener('click', function () { filter(g); });
    fwrap.appendChild(b);
  });
  function filter(g) {
    fwrap.querySelectorAll('.filter').forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === g); });
    var shown = [];
    [].forEach.call(list.children, function (li) {
      var ok = g === 'Todos' || li.dataset.group === g;
      li.classList.toggle('is-out', !ok);
      if (ok) shown.push(li);
    });
    count.textContent = shown.length;
    if (M) gsap.fromTo(shown, { y: 40, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .8, ease: 'expo.out', stagger: .05 });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  /* ---------- Ficha ---------- */
  var sheet = d.getElementById('sheet'), cur = 0;
  CR.dialog(sheet);
  function fill(i) {
    var s = SP[i], m = CR.media(s.img); cur = i;
    var im = d.getElementById('sh-img'); im.src = m.src; im.alt = m.alt;
    d.getElementById('sh-group').innerHTML = '<span class="dot"></span> ' + s.grupo + ' · ' + String(i + 1).padStart(2, '0') + '/' + SP.length;
    d.getElementById('sh-name').textContent = s.nombre;
    d.getElementById('sh-sci').textContent = s.cientifico;
    var u = d.getElementById('sh-uicn');
    u.innerHTML = '<div class="uicn__scale" aria-hidden="true">' + window.UICN.map(function (c) { return '<span data-k="' + c.k + '"' + (c.k === s.uicn ? ' class="is-on"' : '') + '>' + c.k + '</span>'; }).join('') + '</div>' +
      '<p class="uicn__lbl">' + (s.uicn ? 'Lista Roja de la UICN: <b>' + UI[s.uicn] + '</b>' : 'Lista Roja de la UICN: <b>consulta la evaluación vigente en iucnredlist.org</b>') + '</p>';
    d.getElementById('sh-hab').textContent = s.habitat;
    d.getElementById('sh-where').innerHTML = s.donde.map(function (r) { return '<a href="ecosistemas.html#' + r + '">' + REG[r].nombre + '</a>'; }).join(', ');
    d.getElementById('sh-fact').textContent = s.dato;
    d.getElementById('sh-tags').innerHTML = s.tags.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    if (M && sheet.open) {
      gsap.fromTo(im, { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'expo.out' });
      gsap.fromTo('.sheet__body > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .03 });
    }
  }
  function openSp(id) { var i = SP.findIndex(function (s) { return s.id === id; }); if (i < 0) return; fill(i); if (!sheet.open) CR.open(sheet); history.replaceState(null, '', '#' + id); }
  list.addEventListener('click', function (e) { var c = e.target.closest('.card'); if (c) openSp(c.dataset.id); });
  d.getElementById('sh-prev').addEventListener('click', function () { fill((cur - 1 + SP.length) % SP.length); history.replaceState(null, '', '#' + SP[cur].id); });
  d.getElementById('sh-next').addEventListener('click', function () { fill((cur + 1) % SP.length); history.replaceState(null, '', '#' + SP[cur].id); });
  sheet.addEventListener('close', function () { history.replaceState(null, '', location.pathname); });
  sheet.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') d.getElementById('sh-next').click();
    if (e.key === 'ArrowLeft') d.getElementById('sh-prev').click();
  });
  var h = location.hash.slice(1);
  if (h && h !== 'juego') setTimeout(function () { openSp(h); }, 500);

  /* ---------- Juego ---------- */
  var frame = d.getElementById('g-frame'), pic = d.getElementById('g-pic'), opts = d.getElementById('g-opts');
  var msg = d.getElementById('g-msg'), next = d.getElementById('g-next'), rEl = d.getElementById('g-round'), sEl = d.getElementById('g-score');
  var round = 0, score = 0, deck = [];
  var CROPS = { jaguar: [42, 40], lapa: [45, 35], perezoso: [52, 38], rana: [50, 42], quetzal: [48, 30], tucan: [55, 40], capuchino: [50, 28], tortuga: [40, 55], oceanico: [50, 50] };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function start() { deck = shuffle(SP).slice(0, 5); round = 0; score = 0; sEl.textContent = 0; show(); }
  function show() {
    var s = deck[round], c = CROPS[s.id] || [50, 50];
    frame.classList.remove('is-revealed');
    pic.style.backgroundImage = 'url(' + CR.media(s.img).src + ')';
    pic.style.backgroundSize = '520%';
    pic.style.backgroundPosition = c[0] + '% ' + c[1] + '%';
    rEl.textContent = round + 1; msg.textContent = ''; next.hidden = true;
    var choices = shuffle([s].concat(shuffle(SP.filter(function (x) { return x.id !== s.id; })).slice(0, 2)));
    opts.innerHTML = '';
    choices.forEach(function (c2) {
      var b = CR.el('button', { type: 'button', class: 'opt' }, c2.nombre);
      b.addEventListener('click', function () { answer(b, c2.id === s.id, s); });
      opts.appendChild(b);
    });
    if (M) gsap.from(opts.children, { y: 20, opacity: 0, duration: .6, ease: 'expo.out', stagger: .06 });
  }
  function answer(btn, ok, s) {
    opts.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; if (b.textContent === s.nombre) b.classList.add('is-right'); });
    if (!ok) btn.classList.add('is-wrong'); else { score++; sEl.textContent = score; }
    frame.classList.add('is-revealed');
    msg.innerHTML = (ok ? '¡Exacto! ' : 'Era ') + '<em>' + s.nombre + '</em>' + (ok ? '.' : '.');
    next.hidden = false;
    next.innerHTML = (round < 4 ? 'Siguiente' : 'Ver resultado') + ' <svg class="arr" viewBox="0 0 20 12" aria-hidden="true"><path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    next.focus({ preventScroll: true });
  }
  var ended = false;
  next.addEventListener('click', function () {
    if (ended) { ended = false; start(); return; }
    if (round < 4) { round++; show(); return; }
    ended = true;
    var t = score === 5 ? 'Ojo de guardaparques: 5 de 5.' : score >= 3 ? score + ' de 5. ¡Buen ojo!' : score + ' de 5. El bosque sabe esconderse.';
    msg.innerHTML = '<em>' + t + '</em>';
    opts.innerHTML = '';
    next.innerHTML = 'Jugar otra vez';
  });
  start();
})();
