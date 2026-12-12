/* SAMSOMA - Section 05 : Gotham's Two Shadows. Même système d'événements que les Sections 01 à 03.
   Démarre sur "samsoma:section-04-finished" (à envoyer par le bouton "chapter 5" de la Section 04).
   Aperçu isolé pendant le développement : ouvrir index.html#s05-preview */
(function () {
  'use strict';
  var sec = document.getElementById('section-05');
  if (!sec) { return; }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
  var bg = document.getElementById('s05-bg');
  var asc = document.getElementById('s05-ascent');
  var io = null, raf = 0, started = false, lastP = -1, rainRaf = 0, rainLast = 0;

  /* ---------- Skyline de Gotham : générée une fois (aléatoire déterministe, rien à charger) ---------- */
  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function skyline(seed, W, H, o) {
    var r = mulberry(seed), x = -10, b = '', w = '', i = Math.round;
    while (x < W) {
      var bw = o.w0 + r() * (o.w1 - o.w0), h = o.h0 + r() * (o.h1 - o.h0), y = H - h, k = r();
      b += 'M' + i(x) + ' ' + H + 'V' + i(y);
      if (k < o.spire) {                                  /* flèche néo-gothique */
        var m = x + bw / 2, sp = 20 + r() * 55;
        b += 'H' + i(m - bw * .18) + 'L' + i(m) + ' ' + i(y - sp) + 'L' + i(m + bw * .18) + ' ' + i(y);
      } else if (k < o.spire + .25) {                     /* couronne en retrait */
        var s = bw * .2;
        b += 'H' + i(x + s) + 'V' + i(y - 14) + 'H' + i(x + bw - s) + 'V' + i(y);
      }
      b += 'H' + i(x + bw) + 'V' + H + 'Z';
      if (o.win) {
        for (var wy = y + 10; wy < H - 8; wy += 11) {
          for (var wx = x + 6; wx < x + bw - 8; wx += 9) {
            if (r() < o.win) { w += 'M' + i(wx) + ' ' + i(wy) + 'h3v5h-3z'; }
          }
        }
      }
      x += bw + (r() < .3 ? r() * 14 : 0);
    }
    return '<path d="' + b + '"/>' + (w ? '<path class="w" d="' + w + '"/>' : '');
  }
  function buildCity() {
    var far = document.getElementById('s05-far'), near = document.getElementById('s05-near'), win = document.getElementById('s05-wsky');
    if (far) { far.innerHTML = skyline(5, 1600, 400, { w0: 50, w1: 110, h0: 120, h1: 300, spire: .2, win: 0 }); }
    if (near) { near.innerHTML = skyline(11, 1600, 400, { w0: 60, w1: 130, h0: 70, h1: 210, spire: .14, win: .1 }); }
    if (win) { win.innerHTML = '<g fill="#1a1d3f">' + skyline(23, 580, 250, { w0: 30, w1: 70, h0: 40, h1: 130, spire: .22, win: 0 }) +
      '</g><g fill="#090c1c">' + skyline(31, 580, 250, { w0: 40, w1: 80, h0: 25, h1: 80, spire: .1, win: 0 }) + '</g>'; }
  }

  /* ---------- Pluie : un seul canvas, arrêté quand on n'est plus sur le toit ---------- */
  var canvas = document.getElementById('s05-rain'), ctx = canvas && canvas.getContext('2d'), drops = [], cw = 0, ch = 0;
  function sizeRain() {
    if (!canvas) { return; }
    cw = canvas.width = window.innerWidth; ch = canvas.height = window.innerHeight;
    drops = [];
    for (var i = 0; i < (small ? 70 : 130); i++) {
      drops.push({ x: Math.random() * cw, y: Math.random() * ch, l: 10 + Math.random() * 16, v: 700 + Math.random() * 500 });
    }
  }
  function rainFrame(t) {
    var dt = Math.min((t - rainLast) / 1000, 0.05); rainLast = t;
    ctx.clearRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(175,195,255,.32)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      d.y += d.v * dt; d.x -= d.v * dt * .18;
      if (d.y > ch) { d.y = -d.l; d.x = Math.random() * (cw + 200); }
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * .18, d.y - d.l);
    }
    ctx.stroke();
    rainRaf = (started && lastP < .95 && !document.hidden) ? requestAnimationFrame(rainFrame) : 0;
  }
  function rainStart() {
    if (reduce || !ctx || rainRaf || document.hidden || lastP >= .95) { return; }
    rainLast = performance.now(); rainRaf = requestAnimationFrame(rainFrame);
  }

  /* ---------- Photos : chargées seulement à l'arrivée ; repère visible si le fichier manque ---------- */
  function placeholder(label, path, w, h) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"><rect width="' + w + '" height="' + h + '" fill="#0d1230"/>' +
      '<g text-anchor="middle" font-family="Georgia,serif" fill="#f6cf8e"><text x="' + w / 2 + '" y="' + h * .42 + '" font-size="' + w * .07 + '" font-weight="700">INSERT PHOTO HERE</text>' +
      '<text x="' + w / 2 + '" y="' + h * .52 + '" font-size="' + w * .055 + '" fill="#eef2ff">' + label + '</text>' +
      '<text x="' + w / 2 + '" y="' + h * .62 + '" font-size="' + w * .04 + '" fill="#9db4e6">' + path + '</text></g></svg>');
  }
  function loadPhotos() {
    Array.prototype.forEach.call(sec.querySelectorAll('img[data-photo]'), function (img) {
      var path = img.getAttribute('data-photo');
      img.addEventListener('error', function () {
        img.src = placeholder(img.getAttribute('data-label') || 'PHOTO', path, +img.getAttribute('data-w') || 400, +img.getAttribute('data-h') || 500);
        img.parentNode.classList.add('is-ph');
      }, { once: true });
      img.src = path;
    });
  }

  /* ---------- Transition toit -> appartement : la position de #s05-ascent donne p (0 = toit, 1 = appartement) ---------- */
  function update() {
    raf = 0;
    var r = asc.getBoundingClientRect(), vh = sec.clientHeight || window.innerHeight;
    var t = (vh - r.top) / r.height; t = t < 0 ? 0 : t > 1 ? 1 : t;
    var p = Math.round(t * t * (3 - 2 * t) * 1000) / 1000;
    if (p === lastP) { return; }
    lastP = p;
    bg.style.setProperty('--p', p);
    bg.classList.toggle('s05-warmed', p > 0.985);
    rainStart();
  }
  function onScroll() { if (!raf) { raf = requestAnimationFrame(update); } }
  function onVis() { if (!document.hidden) { rainStart(); } }
  var rt;
  function onResize() { clearTimeout(rt); rt = setTimeout(function () { sizeRain(); onScroll(); }, 200); }

  function start() {
    if (started) { return; } started = true;
    if (sec.hidden) { sec.hidden = false; }
    buildCity(); sizeRain(); loadPhotos();
    sec.scrollTop = 0;
    var els = sec.querySelectorAll('.s05-reveal,#s05-signal');
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { threshold: 0.15 });
      Array.prototype.forEach.call(els, function (el) { io.observe(el); });
    } else {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('is-in'); });
    }
    sec.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    update(); rainStart();
  }

  function stop() {
    if (io) { io.disconnect(); io = null; }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (rainRaf) { cancelAnimationFrame(rainRaf); rainRaf = 0; }
    sec.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    started = false;
  }

  /* La Section 04 envoie cet événement puis affiche #section-05 : on démarre juste après. */
  document.addEventListener('samsoma:section-04-finished', function () { setTimeout(start, 0); });

  /* PONT TEMPORAIRE : tant que #section-04 n'existe pas, le bouton "chapter 4" de la Section 03 ne fait rien.
     Dans ce cas seulement, on passe directement à la Section 05. Dès qu'une Section 04 existe dans index.html,
     ce pont s'éteint tout seul (on peut alors le supprimer). */
  document.addEventListener('samsoma:section-03-finished', function () {
    setTimeout(function () {
      if (document.getElementById('section-04')) { return; }
      var prev = document.getElementById('section-03');
      if (prev) { prev.hidden = true; }
      start();
    }, 0);
  });

  /* Aperçu isolé : index.html#s05-preview (à retirer de l'URL une fois la Section 04 branchée) */
  if (/s05-preview/.test(location.hash + location.search)) {
    document.body.classList.add('s05-preview');
    start();
  }
})();
