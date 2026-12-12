/* SAMSOMA - Section 03 : The Lost Mermaid Kingdom -> The Last Sunset. Même système d'événements que les Sections 01 et 02. */
(function () {
  'use strict';
  var sec = document.getElementById('section-03');
  if (!sec) { return; }

  /* #MESSAGE : message personnel (zone "message in a bottle"). Laisse '' pour afficher le texte d'exemple. */
  var PERSONAL_MESSAGE = 'If youre reading this, it means Ive chosen to dive into Sema s world. No need to search for me, no need to worry. Ive found my place, somewhere between the waves and her world. And honestly, I wouldnt want to be anywhere else. ';
  var SIGNATURE = '';
  var PLACEHOLDER = '';

  var msg = document.getElementById('s03-msg');
  msg.textContent = PERSONAL_MESSAGE || PLACEHOLDER;
  if (!PERSONAL_MESSAGE) { msg.className = 'is-ph'; }
  document.getElementById('s03-sign').textContent = SIGNATURE;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
  var bg = document.getElementById('s03-bg');
  var asc = document.getElementById('s03-ascent');
  var io = null, raf = 0, started = false, lastP = -1;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* Bulles + particules : créées une seule fois, à l'arrivée dans la section (rien si mouvement réduit) */
  function populate() {
    if (reduce) { return; }
    var base = document.getElementById('s03-bubs'), fast = document.getElementById('s03-fast'), sp = document.getElementById('s03-sparks');
    function bubbles(box, n, dMin, dMax) {
      var f = document.createDocumentFragment();
      for (var i = 0; i < n; i++) {
        var b = document.createElement('span'), d = rnd(dMin, dMax);
        b.className = 's03-bub';
        b.style.cssText = '--x:' + rnd(2, 98).toFixed(1) + '%;--s:' + rnd(6, 22).toFixed(0) + 'px;--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's;--sw:' + rnd(-40, 40).toFixed(0) + 'px';
        f.appendChild(b);
      }
      box.appendChild(f);
    }
    bubbles(base, small ? 10 : 18, 14, 26);   /* lentes, discrètes */
    bubbles(fast, small ? 14 : 26, 4, 8);      /* rapides, visibles seulement pendant la remontée (--b) */
    var f = document.createDocumentFragment();
    for (var i = 0; i < (small ? 14 : 26); i++) {
      var s = document.createElement('span'), d = rnd(5, 11);
      s.className = 's03-spark';
      s.style.cssText = '--x:' + rnd(2, 98).toFixed(1) + '%;--y:' + rnd(8, 92).toFixed(1) + '%;--s:' + rnd(2, 4).toFixed(1) + 'px;--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's';
      f.appendChild(s);
    }
    sp.appendChild(f);
  }

  /* Transition : la position du bloc #s03-ascent donne p (0 = sous l'eau, 1 = surface).
     Seules deux variables CSS sont écrites, sur le fond fixe : le contenu n'est pas recalculé. */
  function update() {
    raf = 0;
    var r = asc.getBoundingClientRect(), vh = sec.clientHeight || window.innerHeight;
    var t = (vh - r.top) / r.height; t = t < 0 ? 0 : t > 1 ? 1 : t;
    var p = Math.round(t * t * (3 - 2 * t) * 1000) / 1000;
    if (p === lastP) { return; }
    lastP = p;
    bg.style.setProperty('--p', p);
    bg.style.setProperty('--b', (4 * p * (1 - p)).toFixed(3));
    bg.classList.toggle('s03-surfaced', p > 0.985);
  }
  function onScroll() { if (!raf) { raf = requestAnimationFrame(update); } }

  function start() {
    if (started) { return; } started = true;
    populate();
    sec.scrollTop = 0;
    var els = sec.querySelectorAll('.s03-reveal,#s03-beach');
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { threshold: 0.15 });
      Array.prototype.forEach.call(els, function (el) { io.observe(el); });
    } else {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('is-in'); });
    }
    sec.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  function stop() {
    if (io) { io.disconnect(); io = null; }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    sec.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    started = false;
  }

  /* La Section 02 envoie cet événement puis affiche #section-03 : on démarre juste après. */
  document.addEventListener('samsoma:section-02-finished', function () { setTimeout(start, 0); });

  /* Bouton vers la Section 04 : même principe que les Sections 01 et 02. */
  document.getElementById('s03-next').addEventListener('click', function () {
    document.dispatchEvent(new CustomEvent('samsoma:section-03-finished'));
    var next = document.getElementById('section-04');
    if (next) { stop(); sec.hidden = true; next.hidden = false; }
  });
})();
