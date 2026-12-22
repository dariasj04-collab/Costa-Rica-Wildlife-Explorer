/* Conservación: línea de tiempo del bosque, metas y árbol de compromisos */
(function () {
  'use strict';
  var d = document, CR = window.CR, M = CR.motion, F = window.FOREST;
  var DATA = F.filter(function (f) { return f.v != null; });

  function cover(y) {
    if (y <= DATA[0].y) return DATA[0].v;
    for (var i = 1; i < DATA.length; i++) if (y <= DATA[i].y) {
      var a = DATA[i - 1], b = DATA[i], t = (y - a.y) / (b.y - a.y);
      return a.v + (b.v - a.v) * t;
    }
    return DATA[DATA.length - 1].v;
  }

  /* ---------- Bosque en el lienzo ---------- */
  var cv = d.getElementById('tl-canvas'), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  var trees = [], seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var CORES = [[720, 560, 1], [808, 842, .8], [382, 312, .6], [690, 215, .5]]; /* Talamanca, Osa, Monteverde, Tortuguero */
  for (var y = 40; y < 940; y += 17) for (var x = 40; x < 960; x += 17) {
    var px = x + (rnd() - .5) * 12, py = y + (rnd() - .5) * 12;
    if (!CR.inLand(px, py)) continue;
    var near = 0; CORES.forEach(function (c) { near = Math.max(near, c[2] * Math.max(0, 1 - Math.hypot(px - c[0], py - c[1]) / 330)); });
    trees.push({ x: px, y: py, s: .7 + rnd() * .6, score: near * .75 + rnd() * .35, a: 1 });
  }
  trees.sort(function (a, b) { return b.score - a.score; });
  trees.forEach(function (t, i) { t.rank = i / trees.length * 100; });
  var land = new Path2D(CR.landD(.55));

  function size() { var r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; }
  var pct = 91.3;
  function draw() {
    var w = cv.width, h = cv.height, k = Math.min(w / 1000, h / 973);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.setTransform(k, 0, 0, k, (w - 1000 * k) / 2, (h - 973 * k) / 2);
    ctx.fillStyle = '#2a2a1c'; ctx.fill(land);
    ctx.strokeStyle = 'rgba(200,245,96,.45)'; ctx.lineWidth = 1.5; ctx.stroke(land);
    var moving = false;
    for (var i = 0; i < trees.length; i++) {
      var t = trees[i], target = t.rank < pct ? 1 : 0;
      t.a += (target - t.a) * .14; if (Math.abs(target - t.a) > .01) moving = true;
      if (t.a < .03) { ctx.fillStyle = 'rgba(216,200,168,.28)'; ctx.fillRect(t.x - 1.5, t.y - 1.5, 3, 3); continue; }
      var s = 7 * t.s * (.4 + .6 * t.a);
      ctx.fillStyle = t.score > .55 ? 'rgba(200,245,96,' + t.a + ')' : 'rgba(95,160,90,' + t.a + ')';
      ctx.beginPath(); ctx.moveTo(t.x, t.y - s); ctx.lineTo(t.x + s * .72, t.y + s * .6); ctx.lineTo(t.x - s * .72, t.y + s * .6); ctx.closePath(); ctx.fill();
    }
    return moving;
  }
  var raf = 0;
  function loop() { raf = draw() ? requestAnimationFrame(loop) : 0; }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  size(); trees.forEach(function (t) { t.a = 1; }); draw();
  window.addEventListener('resize', function () { size(); draw(); });

  /* ---------- Controles ---------- */
  var rng = d.getElementById('tl-range'), yEl = d.getElementById('tl-year'), pEl = d.getElementById('tl-pct');
  var tT = d.getElementById('tl-t'), tD = d.getElementById('tl-d'), marks = d.getElementById('tl-marks'), lastM = null;
  F.forEach(function (f, i) {
    var li = CR.el('li', { style: 'left:' + ((f.y - 1800) / 219 * 100) + '%', class: i && f.y - F[i - 1].y < 6 ? 'is-low' : null });
    var b = CR.el('button', { type: 'button', 'data-y': f.y, 'aria-label': f.y + ': ' + f.t }, '<span>' + f.y + '</span>');
    b.addEventListener('click', function () { goTo(f.y, 1.2); });
    li.appendChild(b); marks.appendChild(li);
  });
  function set(y) {
    y = Math.round(y); rng.value = y;
    pct = cover(y);
    yEl.textContent = y; pEl.textContent = Math.round(pct);
    var m = F[0]; F.forEach(function (f) { if (y >= f.y) m = f; });
    if (m !== lastM) {
      lastM = m; tT.textContent = m.y + ' · ' + m.t; tD.textContent = m.d;
      if (M) gsap.fromTo('.tl__card', { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: 'expo.out' });
      marks.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-on', +b.dataset.y === m.y); });
    }
    rng.setAttribute('aria-valuetext', y + ': ' + Math.round(pct) + ' % de cobertura forestal');
    if (M) kick(); else { trees.forEach(function (t) { t.a = t.rank < pct ? 1 : 0; }); draw(); }
  }
  var tw = null, obj = { y: 1800 };
  function goTo(y, dur) {
    if (tw) tw.kill();
    if (!M) { set(y); return; }
    obj.y = +rng.value;
    tw = gsap.to(obj, { y: y, duration: dur, ease: 'power2.inOut', onUpdate: function () { set(obj.y); } });
  }
  rng.addEventListener('input', function () { if (tw) tw.kill(); set(+rng.value); });
  var play = d.getElementById('tl-play');
  function story() {
    if (!M) { set(2019); return; }
    if (tw) tw.kill(); set(1800); obj.y = 1800;
    tw = gsap.timeline()
      .to(obj, { y: 1950, duration: 2.2, ease: 'power1.inOut', onUpdate: function () { set(obj.y); } })
      .to(obj, { y: 1987, duration: 2.6, ease: 'power1.inOut', onUpdate: function () { set(obj.y); } }, '+=.5')
      .to(obj, { y: 2019, duration: 3.2, ease: 'power1.inOut', onUpdate: function () { set(obj.y); } }, '+=1');
  }
  play.addEventListener('click', story);
  set(1800);
  if (M && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(story, 400); } }, { threshold: .45 });
    io.observe(d.getElementById('tl'));
  } else set(2019);

  /* ---------- Metas ---------- */
  CR.inView(d.querySelector('.rings'), 'is-in', .3);
  if (M) gsap.from('.threat__list li', { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.threat__list', start: 'top 88%' } });

  /* ---------- Árbol de compromisos ---------- */
  var svg = d.getElementById('tree-svg'), msg = d.getElementById('tree-msg'), boxes = d.querySelectorAll('#pledge input');
  var MSG = ['Tu árbol todavía es una semilla.', 'Ha brotado. Buen comienzo.', 'Ya tiene sus primeras ramas.', 'Crece fuerte.', 'Da sombra y refugio.', 'Un árbol completo: hogar para la fauna.'];
  var LEAVES = [[150, 110, 46], [96, 150, 38], [204, 150, 38], [120, 86, 30], [180, 86, 30], [150, 60, 28], [70, 186, 26], [230, 186, 26], [112, 196, 28], [188, 196, 28]];
  function tree(n) {
    var h = n === 0 ? 0 : 60 + n * 34, top = 330 - h;
    var s = '<ellipse cx="150" cy="334" rx="' + (40 + n * 14) + '" ry="8" fill="#050d09" opacity=".12"/>';
    s += '<path d="M150 330 q-8 -20 -2 -40" stroke="#12291f" stroke-width="3" fill="none" opacity="' + (n ? 0 : 1) + '"/><ellipse cx="150" cy="324" rx="9" ry="6" fill="#80664c"/>';
    if (n) {
      s += '<path d="M150 332 C146 ' + (330 - h * .5) + ' 154 ' + (330 - h * .7) + ' 150 ' + top + '" stroke="#5b4632" stroke-width="' + (6 + n * 2) + '" stroke-linecap="round" fill="none"/>';
      if (n > 1) s += '<path d="M150 ' + (330 - h * .55) + ' Q 115 ' + (330 - h * .7) + ' 100 ' + (330 - h * .78) + ' M150 ' + (330 - h * .62) + ' Q 185 ' + (330 - h * .76) + ' 200 ' + (330 - h * .82) + '" stroke="#5b4632" stroke-width="5" stroke-linecap="round" fill="none"/>';
      var count = Math.min(LEAVES.length, n * 2);
      var sc = h / 230;
      for (var i = 0; i < count; i++) {
        var L = LEAVES[i], lx = 150 + (L[0] - 150) * sc, ly = 330 - (330 - L[1] - 40) * sc - 30 * sc;
        s += '<circle class="leaf" cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="' + (L[2] * (.6 + .4 * sc)).toFixed(1) + '" fill="' + (i % 3 === 0 ? '#c8f560' : i % 3 === 1 ? '#5f7f5a' : '#1f4a35') + '" opacity=".92"/>';
      }
      if (n === 5) s += '<g fill="#ff7a45"><circle cx="122" cy="120" r="5"/><circle cx="186" cy="104" r="5"/><circle cx="150" cy="150" r="5"/></g>';
    }
    svg.innerHTML = s;
    msg.textContent = MSG[n];
    if (M) gsap.from(svg.querySelectorAll('.leaf'), { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: .8, ease: 'back.out(2)', stagger: .03 });
  }
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem('crwe-pledge') || '[]'); } catch (e) {}
  boxes.forEach(function (b) {
    if (saved.indexOf(b.value) > -1) b.checked = true;
    b.addEventListener('change', function () {
      var on = [].filter.call(boxes, function (x) { return x.checked; }).map(function (x) { return x.value; });
      try { localStorage.setItem('crwe-pledge', JSON.stringify(on)); } catch (e) {}
      tree(on.length);
    });
  });
  tree([].filter.call(boxes, function (x) { return x.checked; }).length);
})();
