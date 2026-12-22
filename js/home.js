/* Inicio: intro, héroe, descenso con altímetro, linterna y puertas */
(function () {
  'use strict';
  var d = document, CR = window.CR, M = CR.motion;

  /* ---------- Intro (una vez por sesión) ---------- */
  var intro = d.getElementById('intro'), seen = false;
  try { seen = sessionStorage.getItem('crwe-intro') === '1'; } catch (e) {}
  function heroIn(delay) {
    if (!M) return;
    gsap.from('.hero__title .ln > span', { yPercent: 110, duration: 1.5, ease: 'expo.out', stagger: .12, delay: delay });
    gsap.from('.hero__img', { scale: 1.25, duration: 2.4, ease: 'expo.out', delay: delay - .2 });
    gsap.from('.hero__eyebrow, .hero__lede, .hero__facts > div, .hero__cue', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, delay: delay + .4 });
  }
  if (!M || seen || !intro) {
    if (intro) intro.classList.add('is-done');
    heroIn(.2);
  } else {
    CR.lock(true);
    var num = d.getElementById('intro-num'), o = { v: 0 };
    var tl = gsap.timeline({ onComplete: finish });
    tl.from('.intro__in', { opacity: 0, y: 20, duration: .6, ease: 'power2.out' })
      .to(o, { v: 500000, duration: 2.1, ease: 'expo.inOut', onUpdate: function () { num.textContent = CR.fmt(o.v); } }, '<')
      .to('.intro__bar span', { scaleX: 1, duration: 2.1, ease: 'expo.inOut' }, '<')
      .to('.intro__in', { yPercent: -30, opacity: 0, duration: .6, ease: 'power3.in' }, '+=.25')
      .to(intro, { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.15')
      .add(function () { heroIn(0); }, '-=.55');
    var finish = function () {
      intro.classList.add('is-done'); CR.lock(false);
      try { sessionStorage.setItem('crwe-intro', '1'); } catch (e) {}
    };
    tl.eventCallback('onComplete', finish);
    var skip = function () { if (tl.progress() < 1) { tl.progress(1); } };
    d.getElementById('intro-skip').addEventListener('click', skip);
    d.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { skip(); d.removeEventListener('keydown', k); } });
  }

  /* ---------- Héroe ---------- */
  if (M) {
    gsap.to('.hero__media', { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__content', { yPercent: -25, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
    if (CR.fine) {
      var hm = d.querySelector('.hero__img');
      var qx = gsap.quickTo(hm, 'x', { duration: 1.2, ease: 'power3' }), qy = gsap.quickTo(hm, 'y', { duration: 1.2, ease: 'power3' });
      d.querySelector('.hero').addEventListener('mousemove', function (e) { qx((e.clientX / innerWidth - .5) * -30); qy((e.clientY / innerHeight - .5) * -20); });
    }
  }

  /* ---------- Descenso y altímetro ---------- */
  var desc = d.getElementById('descent');
  var strata = [].slice.call(desc.querySelectorAll('.stratum'));
  var alts = strata.map(function (s) { return +s.dataset.alt; });
  var zones = strata.map(function (s) { return s.dataset.zone; });
  var aNum = d.getElementById('alti-num'), aZone = d.getElementById('alti-zone'), aFill = d.getElementById('alti-fill');
  var seaIdx = alts.indexOf(0);
  d.querySelector('.alti__sea').style.top = (seaIdx / (alts.length - 1) * 100) + '%';
  var lastZone = '';
  function alti() {
    var r = desc.getBoundingClientRect(), vh = innerHeight;
    var total = r.height - vh;
    var p = Math.min(1, Math.max(0, -r.top / total));
    var f = p * (alts.length - 1), i = Math.min(alts.length - 2, Math.floor(f)), t = f - i;
    t = t < .35 ? 0 : t > .65 ? 1 : (t - .35) / .3; /* se queda quieto mientras lees cada capa */
    var v = Math.round(alts[i] + (alts[i + 1] - alts[i]) * t);
    aNum.textContent = CR.fmt(v);
    aFill.style.transform = 'scaleY(' + p + ')';
    var z = zones[Math.round(f)];
    if (z !== lastZone) {
      lastZone = z; aZone.textContent = z;
      if (M) gsap.fromTo(aZone, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out' });
    }
  }
  window.addEventListener('scroll', alti, { passive: true });
  window.addEventListener('resize', alti);
  alti();

  if (M) {
    strata.forEach(function (s) {
      var kids = s.querySelectorAll('.stratum__txt > *');
      gsap.from(kids, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: s, start: 'top 60%' } });
      var sp = s.querySelector('[data-float]');
      if (sp) gsap.fromTo(sp, { y: 120 }, { y: -120, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.paramo__ridge.r3', { yPercent: 0 }, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.stratum--paramo', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.paramo__ridge.r2', { yPercent: 0 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.stratum--paramo', start: 'top top', end: 'bottom top', scrub: true } });
  }
  /* burbujas */
  var bub = d.querySelector('.bubbles');
  if (bub && M) for (var b = 0; b < 26; b++) {
    var s = 4 + Math.random() * 14, el = d.createElement('i');
    el.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + s + 'px;height:' + s + 'px;animation-duration:' + (7 + Math.random() * 9) + 's;animation-delay:-' + (Math.random() * 12) + 's;--dx:' + (Math.random() * 60 - 30) + 'px';
    bub.appendChild(el);
  }

  /* ---------- Linterna ---------- */
  var stage = d.getElementById('night-stage'), dark = stage.querySelector('.night__dark'), spot = stage.querySelector('.night__spot');
  var lx = .3, ly = .4, tx = lx, ty = ly, rad = 150, trad = 150, idle = 0, found = false;
  stage.setAttribute('data-cursor-hide', '');
  function move(e) {
    var r = stage.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; idle = 0; trad = 190;
  }
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerdown', move);
  stage.addEventListener('pointerleave', function () { trad = 150; });
  var sx = parseFloat(spot.style.getPropertyValue('--x')) / 100, sy = parseFloat(spot.style.getPropertyValue('--y')) / 100;
  var visible = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: .05 }).observe(stage); else visible = true;
  var t0 = 0;
  (function tick(now) {
    requestAnimationFrame(tick);
    if (!visible || !CR.motion) return;
    idle += 1;
    if (idle > 150) { /* deambula sola si nadie la mueve */
      t0 += .006;
      tx = .5 + Math.sin(t0 * 1.3) * .32; ty = .5 + Math.sin(t0 * 2.1) * .25; trad = 160;
    }
    lx += (tx - lx) * .09; ly += (ty - ly) * .09; rad += (trad - rad) * .08;
    dark.style.setProperty('--x', (lx * 100) + '%'); dark.style.setProperty('--y', (ly * 100) + '%'); dark.style.setProperty('--r', rad + 'px');
    var r = stage.getBoundingClientRect();
    var dist = Math.hypot((lx - sx) * r.width, (ly - sy) * r.height);
    if (!found && dist < rad * .55) { found = true; spot.classList.add('is-found'); }
  })();
  spot.addEventListener('click', function () { spot.classList.add('is-found'); tx = sx; ty = sy; idle = 0; });

  /* ---------- Cifras ---------- */
  CR.inView(d.getElementById('bars'), 'is-in', .3);

  /* ---------- Puertas con imagen que sigue al cursor ---------- */
  var follow = d.querySelector('.follow'), fimg = follow.querySelector('img'), doors = d.querySelector('.doors');
  if (CR.fine) {
    var fx = 0, fy = 0, cx = 0, cy = 0, on = false;
    doors.addEventListener('mousemove', function (e) { var r = doors.getBoundingClientRect(); fx = e.clientX - r.left - 150; fy = e.clientY - r.top - 190; });
    doors.querySelectorAll('[data-hover-img]').forEach(function (a) {
      a.addEventListener('mouseenter', function () { fimg.src = a.dataset.hoverImg; follow.classList.add('is-on'); on = true; });
      a.addEventListener('mouseleave', function () { follow.classList.remove('is-on'); on = false; });
    });
    (function loop() { cx += (fx - cx) * .12; cy += (fy - cy) * .12; follow.style.translate = cx + 'px ' + cy + 'px'; requestAnimationFrame(loop); })();
  }
})();
