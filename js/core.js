/* =========================================================
   Núcleo compartido: imágenes, scroll suave, cabecera, menú,
   cursor, transiciones, revelados, contadores y créditos.
   ========================================================= */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var MOTION = root.classList.contains('motion') && !!window.gsap;
  var FINE = root.classList.contains('fine');
  var CR = window.CR = { motion: MOTION, fine: FINE };

  /* ---------- Imágenes ---------- */
  CR.media = function (k) { return window.MEDIA[k] || null; };
  CR.hydrate = function (scope) {
    (scope || d).querySelectorAll('img[data-media]').forEach(function (im) {
      var m = CR.media(im.dataset.media);
      if (!m) return;
      if (!im.getAttribute('src')) im.src = m.src;
      if (!im.alt) im.alt = m.alt;
    });
  };
  CR.hydrate();

  /* ---------- Silueta de Costa Rica (esquemática) ---------- */
  var LAND = [[112,90],[137,52],[219,82],[329,123],[392,88],[479,137],[521,167],[603,186],[663,126],[699,178],[740,279],[800,370],[841,386],[899,452],[953,493],[918,526],[868,548],[890,638],[866,707],[896,814],[879,923],[836,863],[822,822],[767,762],[767,808],[770,827],[699,814],[652,767],[663,734],[699,693],[616,589],[534,540],[405,488],[403,444],[348,392],[288,351],[233,315],[274,370],[318,433],[271,504],[219,466],[156,419],[121,392],[68,301],[66,274],[110,219],[41,142]];
  CR.LAND = LAND;
  CR.landD = function (t) {
    t = t == null ? .5 : t;
    var p = LAND, n = p.length, s = 'M' + p[0][0] + ',' + p[0][1];
    for (var i = 0; i < n; i++) {
      var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6 * t * 2, c1y = p1[1] + (p2[1] - p0[1]) / 6 * t * 2;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6 * t * 2, c2y = p2[1] - (p3[1] - p1[1]) / 6 * t * 2;
      s += 'C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + p2[0] + ',' + p2[1];
    }
    return s + 'Z';
  };
  CR.inLand = function (x, y) {
    var c = false, p = LAND;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      if (((p[i][1] > y) !== (p[j][1] > y)) && (x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0])) c = !c;
    }
    return c;
  };
  d.querySelectorAll('.land-path').forEach(function (el) { el.setAttribute('d', CR.landD(.55)); });

  CR.el = function (tag, attrs, html) {
    var ns = /^(svg|g|path|circle|text|line|rect|ellipse)$/.test(tag);
    var e = ns ? d.createElementNS('http://www.w3.org/2000/svg', tag) : d.createElement(tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* ---------- Scroll suave ---------- */
  var lenis = null;
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (MOTION && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  CR.lenis = lenis;
  CR.scrollTo = function (target) {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else { var t = typeof target === 'string' ? d.querySelector(target) : target; if (t) t.scrollIntoView(); }
  };
  CR.lock = function (on) { if (lenis) on ? lenis.stop() : lenis.start(); d.body.classList.toggle('menu-open', on); };

  d.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length > 1 && d.querySelector(id)) { e.preventDefault(); CR.scrollTo(id); }
    });
  });

  /* ---------- Cabecera ---------- */
  var hdr = d.getElementById('hdr'), lastY = 0;
  function themeAt(y) {
    var els = d.elementsFromPoint(window.innerWidth / 2, y);
    for (var i = 0; i < els.length; i++) {
      var s = els[i].closest('section, footer, .stratum');
      if (s && !s.closest('.hdr')) return s.closest('[data-theme="dark"]') ? 'dark' : 'light';
    }
    return 'dark';
  }
  function onScroll() {
    var y = window.scrollY;
    if (!d.body.classList.contains('menu-open')) hdr.classList.toggle('is-hidden', y > 300 && y > lastY + 2);
    if (y < lastY - 2 || y < 300) hdr.classList.remove('is-hidden');
    hdr.classList.toggle('is-solid', y > 40);
    hdr.classList.toggle('is-light', themeAt(40) === 'light');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', onScroll);
  onScroll();

  /* ---------- Menú ---------- */
  var burger = d.getElementById('burger'), menu = d.getElementById('menu');
  var prev = menu.querySelector('.menu__preview img');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open);
    burger.querySelector('.burger__txt').textContent = open ? 'Cerrar' : 'Menú';
    if (open) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('is-open'); }); hdr.classList.remove('is-hidden', 'is-light'); }
    else { menu.classList.remove('is-open'); setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 900); onScroll(); }
    CR.lock(open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
  menu.querySelectorAll('a[data-img]').forEach(function (a) {
    a.addEventListener('mouseenter', function () { if (prev.getAttribute('src') !== a.dataset.img) { prev.style.opacity = 0; setTimeout(function () { prev.src = a.dataset.img; prev.style.opacity = 1; }, 180); } });
  });

  /* ---------- Cursor ---------- */
  var cur = d.querySelector('.cursor');
  if (FINE && cur) {
    var dot = cur.querySelector('.cursor__dot'), ring = cur.querySelector('.cursor__ring'), lbl = cur.querySelector('.cursor__label');
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    d.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; }, { passive: true });
    (function loop() { rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(loop); })();
    d.addEventListener('mouseover', function (e) {
      var l = e.target.closest('[data-cursor]');
      var h = e.target.closest('a, button, input, label, [role="button"], .pin, .dpin');
      cur.classList.toggle('is-label', !!l);
      lbl.textContent = l ? l.dataset.cursor : '';
      cur.classList.toggle('is-hover', !l && !!h);
      cur.classList.toggle('is-hidden', !!e.target.closest('[data-cursor-hide]'));
    });
    d.addEventListener('mouseleave', function () { cur.classList.add('is-hidden'); });
    d.addEventListener('mouseenter', function () { cur.classList.remove('is-hidden'); });
  }

  /* ---------- Transiciones entre páginas ---------- */
  var wipe = d.querySelectorAll('.wipe span');
  if (MOTION) {
    if (sessionStorage.getItem('crwe-nav')) {
      sessionStorage.removeItem('crwe-nav');
      gsap.set(wipe, { scaleY: 1, transformOrigin: 'top' });
      gsap.to(wipe, { scaleY: 0, duration: .8, ease: 'expo.inOut', stagger: .07, delay: .05 });
    }
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      var href = a.getAttribute('href');
      if (!/^[a-z-]+\.html(#.*)?$/.test(href)) return;
      if (href.split('#')[0] === location.pathname.split('/').pop() && href.indexOf('#') > -1) return;
      e.preventDefault();
      try { sessionStorage.setItem('crwe-nav', '1'); } catch (err) {}
      gsap.set(wipe, { transformOrigin: 'bottom' });
      gsap.to(wipe, { scaleY: 1, duration: .6, ease: 'expo.inOut', stagger: .06, onComplete: function () { location.href = href; } });
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) gsap.set(wipe, { scaleY: 0 }); });
  }

  /* ---------- Revelados ---------- */
  CR.reveal = function () {
    if (!MOTION) return;
    d.querySelectorAll('.phero__h, .h2, .atlas__h').forEach(function (h) {
      if (h.closest('.hero, .stratum, .night') || h.dataset.done) return;
      h.dataset.done = 1;
      gsap.from(h, { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
    d.querySelectorAll('.phero .ln > span').forEach(function (s, i) {
      gsap.from(s, { yPercent: 110, duration: 1.3, ease: 'expo.out', delay: .25 + i * .1 });
    });
    d.querySelectorAll('.phero__p, .phero .eyebrow').forEach(function (p) { gsap.from(p, { y: 30, opacity: 0, duration: 1.2, delay: .6, ease: 'expo.out' }); });
    d.querySelectorAll('.phero__bg img').forEach(function (im) {
      gsap.fromTo(im, { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'expo.out' });
      gsap.to(im, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: im.closest('.phero'), start: 'top top', end: 'bottom top', scrub: true } });
    });
    d.querySelectorAll('[data-parallax]').forEach(function (el) {
      gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    d.querySelectorAll('.sec-h__p, .eyebrow:not(.phero .eyebrow):not(.hero .eyebrow)').forEach(function (el) {
      gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
  };

  /* ---------- Contadores ---------- */
  CR.fmt = function (n, dec) { return Number(n).toLocaleString('es-ES', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0, useGrouping: true }).replace(/\./g, '\u202f'); };
  CR.counters = function (scope) {
    (scope || d).querySelectorAll('[data-count]').forEach(function (el) {
      var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
      if (!MOTION || !('IntersectionObserver' in window)) { el.textContent = CR.fmt(to, dec); return; }
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var o = { v: 0 };
        gsap.to(o, { v: to, duration: 1.8, ease: 'expo.out', onUpdate: function () { el.textContent = CR.fmt(o.v, dec); } });
      }, { threshold: .4 });
      io.observe(el);
    });
  };
  CR.inView = function (el, cls, th) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add(cls); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { el.classList.add(cls); io.disconnect(); } }, { threshold: th || .3 });
    io.observe(el);
  };

  /* ---------- Diálogos ---------- */
  var last = null;
  CR.dialog = function (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) CR.close(dlg); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); CR.close(dlg); });
  };
  CR.open = function (dlg) {
    last = document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    CR.lock(true);
    if (CR.motion) gsap.fromTo(dlg, { opacity: 0, y: 40, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: 'expo.out' });
  };
  CR.close = function (dlg) {
    function done() { if (dlg.open && dlg.close) dlg.close(); dlg.removeAttribute('open'); CR.lock(false); if (last) last.focus(); }
    if (CR.motion) gsap.to(dlg, { opacity: 0, y: 30, duration: .35, ease: 'power2.in', onComplete: done }); else done();
  };

  /* ---------- Créditos ---------- */
  var dlg = d.getElementById('credits');
  if (dlg) {
    var so = d.getElementById('credits-sources'), me = d.getElementById('credits-media');
    window.SOURCES.forEach(function (s) { so.appendChild(CR.el('li', null, '<a href="' + s[1] + '" target="_blank" rel="noopener">' + s[0] + '</a>')); });
    Object.keys(window.MEDIA).forEach(function (k) {
      var m = window.MEDIA[k];
      me.appendChild(CR.el('li', null, m.alt + ' — ' + m.by + ' · ' + m.lic + (m.page ? ' · <a href="' + m.page + '" target="_blank" rel="noopener">Wikimedia Commons</a>' : '')));
    });
    CR.dialog(dlg);
    d.querySelectorAll('[data-open-credits]').forEach(function (b) { b.addEventListener('click', function () { CR.open(dlg); }); });
  }

  CR.counters();
  setTimeout(function () { CR.reveal(); }, 0);
  window.addEventListener('load', function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();

