/* SAMSOMA - Section 01 : scrapbook d'enfance */
(function () {
  'use strict';
  var sec = document.getElementById('section-01');
  if (!sec) { return; }

  /* #PHOTOS FOLDER : dossier des photos p1.png à p10.png */
  var PHOTO_FOLDER = 'assets/baby/';
  var PHOTO_EXT = '.png';

  /* #CAPTIONS : légendes optionnelles. Laisse '' = aucune légende affichée. */
  var CAPTIONS = ['', '', '', '', '', '', '', '', '', ''];

  var figs = sec.querySelectorAll('.polaroid');
  Array.prototype.forEach.call(figs, function (fig, i) {
    var img = fig.querySelector('img');
    var cap = fig.querySelector('figcaption');
    var name = 'p' + (i + 1) + PHOTO_EXT;
    var base = PHOTO_FOLDER + 'p' + (i + 1), t = 0;
    var tries = [img.getAttribute('src')].concat(['.png', '.jpeg', '.jpg', '.webp'].map(function (x) { return base + x; }))
      .filter(function (s, k, a) { return s && a.indexOf(s) === k; });
    img.addEventListener('error', function onErr() {
      if (++t < tries.length) { img.src = tries[t]; return; }
      img.removeEventListener('error', onErr);   /* image absente : repère visible, pas de photo inventée */
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480"><rect width="400" height="480" fill="#dff1fc"/>' +
        '<text x="200" y="240" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#1d5f9a">' + name + ' introuvable</text></svg>');
    });
    if (!img.getAttribute('src')) { img.src = tries[0]; }
    cap.textContent = CAPTIONS[i] || fig.getAttribute('data-caption') || '';
  });

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;


  /* Cats : si un fichier manque, la décoration est simplement masquée */
  Array.prototype.forEach.call(sec.querySelectorAll('.s01-pet'), function (c) {
    c.addEventListener('error', function () { c.style.display = 'none'; }, { once: true });
  });

  /* Neige douce propre à la section : un seul canvas, arrêté quand la section est masquée */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = null, cx = null, flakes = [], raf = 0, last = 0, W = 0, H = 0;
  function mkFlake(top) {
    var r = 1.2 + Math.random() * 3;
    return { x: Math.random() * W, y: top ? -r * 2 : Math.random() * H, r: r, v: 16 + r * 9 + Math.random() * 14,
             s: Math.random() * 6.28, sw: 8 + Math.random() * 14, a: 0.35 + Math.random() * 0.5 };
  }
  function snowSize() {
    if (!cv) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function snowFrame(t) {
    var dt = Math.min((t - last) / 1000, 0.05); last = t;
    cx.clearRect(0, 0, W, H);
    cx.strokeStyle = 'rgba(140,175,220,.45)'; cx.lineWidth = 0.8; cx.fillStyle = '#ffffff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.s += dt * 0.9; f.x += Math.sin(f.s) * f.sw * dt;
      if (f.y > H + f.r * 2) { flakes[i] = mkFlake(true); continue; }
      cx.globalAlpha = f.a;
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.2832); cx.fill(); cx.stroke();
    }
    cx.globalAlpha = 1;
    raf = requestAnimationFrame(snowFrame);
  }
  function snowStop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  function snowStart() {
    if (reduce || sec.hidden) { return; }
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 's01-snow'; cv.setAttribute('aria-hidden', 'true');
      sec.appendChild(cv); cx = cv.getContext('2d');
      snowSize();
      var n = Math.min(window.innerWidth, window.innerHeight) < 600 ? 38 : 70;
      for (var i = 0; i < n; i++) { flakes.push(mkFlake(false)); }
      var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(snowSize, 200); });
    }
    if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(snowFrame); }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { snowStop(); } else { snowStart(); } });
  if ('MutationObserver' in window) {
    new MutationObserver(function () { if (sec.hidden) { snowStop(); } })
      .observe(sec, { attributes: true, attributeFilter: ['hidden'] });
  }

  var shown = false;
  function show() {
    if (shown) { return; } shown = true;
    var cd = document.getElementById('countdown-screen');
    if (cd) { cd.style.display = 'none'; }        /* masque seulement l'écran, sans toucher à son code */
    sec.hidden = false;
    document.body.classList.add('s01-open');
    snowStart();
    sec.scrollTop = 0;
    Array.prototype.forEach.call(sec.querySelectorAll('.reveal'), function (el) {
      io ? io.observe(el) : el.classList.add('is-in');
    });
  }
  document.addEventListener('samsoma:invitation-finished', show); /* après mot de passe + bienvenue */

  /* Bouton vers la Section 02 : le site n'a pas encore de navigation, on utilise le même
     principe d'événement que le compte à rebours. La Section 02 n'a qu'à écouter ceci. */
  var btn = document.getElementById('s01-next');
  btn.addEventListener('click', function () {
    document.dispatchEvent(new CustomEvent('samsoma:section-01-finished'));
    var next = document.getElementById('section-02');
    if (next) { next.hidden = false; (window.samsomaRetire ? window.samsomaRetire(sec) : (sec.hidden = true)); document.body.classList.remove('s01-open'); }
  });
})();
