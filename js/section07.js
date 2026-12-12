/* SAMSOMA - Section 07 : A Letter from Nessim. Même système d'événements que les autres sections.
   Démarre sur "samsoma:section-06-finished" (bouton "chapter 7" de la Section 06, branché ci-dessous).
   C'est la dernière section : pas de bouton suivant.
   Aperçu isolé : index.html#s07-preview */
(function () {
  'use strict';
  var sec = document.getElementById('section-07');
  if (!sec) { return; }

  /* #LETTER : TON TEXTE ICI. Un élément = un paragraphe. Remplace librement. */
  var LETTER_TO = 'My Sema,';
  var LETTER = [
     'Happy Birthday, my love. I tried to find the right words for you, and I realised none of them are big enough, so I will just say them plainly.',
    'December used to be just like any other month to me, until suddenly, it became my favourite month of the year. Funny how one person can make an ordinary month feel so special. ',
    'You are my favourite kind of trouble, my calm after a long day, and the first person I want to tell everything to, i wait you every day to tell u what happened in my day like a liltle child waiting for his mom',
    'Thank you for every laugh, every fight (even somtimes u make crazy), and every ordinary moment you made feel like a movie. you are the moon in my sky .',
    'Today is your birthday, a special day for me. Even though Im not there beside you, Im doing my best to make you feel my presence and remind you that youre not celebrating alone. I hope that next year, Ill be there to celebrate this beautiful day with you. It might be hard to make that happen, but finding a girl like you was already something rare, so I dont believe anything is too hard when it comes to you '
  ];
  var LETTER_SIGN = 'Yours, always,';
  var LETTER_NAME = 'Nessim';
  var SEAL_SYMBOL = '\u2665'; /* symbole sur le sceau : ♥ ou une initiale (ex. 'N') */

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
  var openBtn = document.getElementById('s07-open');
  var s06 = document.getElementById('section-06');
  var s06Next = document.getElementById('s06-next');
  var io = null, started = false, timers = [];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function later(fn, ms) { timers.push(setTimeout(fn, reduce ? 0 : ms)); }

  /* ---------- Texte de la lettre + sceau ---------- */
  document.getElementById('s07-seal').textContent = SEAL_SYMBOL;
  document.getElementById('s07-to').textContent = LETTER_TO;
  document.getElementById('s07-sign').textContent = LETTER_SIGN;
  document.getElementById('s07-name').textContent = LETTER_NAME;
  var body = document.getElementById('s07-body');
  LETTER.forEach(function (t) {
    var p = document.createElement('p');
    p.className = 's07-reveal'; p.textContent = t; body.appendChild(p);
  });

  /* ---------- Pétales + particules dorées (créés une seule fois) ---------- */
  function decorate() {
    if (reduce) { return; }
    var bg = document.getElementById('s07-bg');
    if (!bg || bg.childElementCount) { return; }
    var colors = ['#F5DCE8', '#B9A3D9', '#F2D9A0', '#F5DCE8'], f = document.createDocumentFragment(), i, d, el;
    for (i = 0; i < (small ? 12 : 22); i++) {
      el = document.createElement('span'); d = rnd(9, 17);
      el.className = 's07-petal';
      el.style.cssText = '--x:' + rnd(0, 100).toFixed(1) + '%;--s:' + rnd(10, 20).toFixed(0) + 'px;--c:' + colors[i % colors.length] +
        ';--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's;--sw:' + rnd(-90, 90).toFixed(0) + 'px';
      f.appendChild(el);
    }
    for (i = 0; i < (small ? 14 : 26); i++) {
      el = document.createElement('span'); d = rnd(4, 9);
      el.className = 's07-spark';
      el.style.cssText = '--x:' + rnd(2, 98).toFixed(1) + '%;--y:' + rnd(6, 94).toFixed(1) + '%;--s:' + rnd(2, 5).toFixed(1) +
        'px;--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's';
      f.appendChild(el);
    }
    bg.appendChild(f);
  }

  /* ---------- Stickers scrapbook : BIG decorative elements (assets/stick/p1, p2, p3 ...) ----------
     Fixed layer BEHIND the content. Drop p6, p7, p8... into assets/stick/ and they are detected and placed automatically.
     #STICKERS: x / y = centre in % of screen (outside 0-100 = partly off-screen), s / sm = size desktop / mobile (vmin),
     r = rotation (deg), d = float duration (s), mx / my = optional mobile position. */
  var STICKER_FOLDER = 'assets/stick/';
  var STICKER_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'gif'];
  var STICKER_MAX = 40;
  var STICKER_PRESETS = [
    { x: 10, y: 16,  s: 34, sm: 44, r: -12, d: 7,   mx: 8,   my: 11 },
    { x: 92, y: 12,  s: 30, sm: 38, r: 10,  d: 8,   mx: 97,  my: 9 },
    { x: 4,  y: 52,  s: 28, sm: 34, r: -8,  d: 6.5, mx: -3,  my: 46 },
    { x: 96, y: 58,  s: 36, sm: 42, r: 14,  d: 7.5, mx: 103, my: 62 },
    { x: 14, y: 90,  s: 32, sm: 40, r: 9,   d: 6,   mx: 8,   my: 93 },
    { x: 84, y: 91,  s: 26, sm: 32, r: -14, d: 8.5, mx: 92,  my: 96 },
    { x: 50, y: -3,  s: 24, sm: 30, r: 5,   d: 9,   mx: 52,  my: -3 },
    { x: 50, y: 105, s: 26, sm: 30, r: -6,  d: 7,   mx: 46,  my: 104 }
  ];
  function autoSlot(i) {
    var a = i * 2.39996, rad = 54 + ((i * 37) % 9);
    var x = 50 + rad * Math.cos(a), y = 50 + rad * 0.95 * Math.sin(a);
    var s = 22 + ((i * 13) % 14);
    return { x: x, y: y, s: s, sm: Math.round(s * 1.2), r: ((i * 29) % 41) - 20, d: 6 + ((i * 7) % 40) / 10 };
  }
  var stickerLayer = null;
  function addSticker(img, n) {
    var st = STICKER_PRESETS[n] || autoSlot(n), w = document.createElement('span');
    w.className = 's07-stk';
    w.style.cssText = '--x:' + st.x.toFixed(1) + '%;--y:' + st.y.toFixed(1) + '%;--s:' + st.s + 'vmin;--sm:' + st.sm + 'vmin;' +
      '--mx:' + (st.mx != null ? st.mx : st.x).toFixed(1) + '%;--my:' + (st.my != null ? st.my : st.y).toFixed(1) + '%;' +
      '--r:' + st.r + 'deg;--d:' + st.d + 's;--i:' + n;
    w.appendChild(img);
    stickerLayer.appendChild(w);
  }
  function loadSticker(n) {
    if (n >= STICKER_MAX) { return; }
    var k = 0, img = new Image();
    img.alt = ''; img.decoding = 'async'; img.setAttribute('aria-hidden', 'true');
    img.onload = function () { addSticker(img, n); loadSticker(n + 1); };
    img.onerror = function () {
      k++;
      if (k < STICKER_EXTS.length) { img.src = STICKER_FOLDER + 'p' + (n + 1) + '.' + STICKER_EXTS[k]; }
      else if (n < 5) { loadSticker(n + 1); }
    };
    img.src = STICKER_FOLDER + 'p' + (n + 1) + '.' + STICKER_EXTS[0];
  }
  function stickers() {
    if (stickerLayer) { return; }
    stickerLayer = document.createElement('div');
    stickerLayer.className = 's07-deco';
    stickerLayer.setAttribute('aria-hidden', 'true');
    var bgEl = document.getElementById('s07-bg');
    sec.insertBefore(stickerLayer, bgEl ? bgEl.nextSibling : sec.firstChild);
    loadSticker(0);
  }

  /* ---------- Ouverture : sceau -> rabat -> lettre qui sort -> lecture ---------- */
  function openLetter() {
    if (sec.classList.contains('is-opening')) { return; }
    openBtn.disabled = true;
    sec.classList.add('is-opening');           /* sceau qui se brise + rabat qui s'ouvre + lueur dorée */
    later(function () { sec.classList.add('is-rising'); }, 1300);   /* la lettre sort de l'enveloppe */
    later(function () {                                              /* fondu vers la lecture */
      sec.classList.add('is-reading');
      sec.scrollTop = 0;
      var els = sec.querySelectorAll('.s07-reveal');
      Array.prototype.forEach.call(els, function (el) { io ? io.observe(el) : el.classList.add('is-in'); });
    }, 3000);
    later(function () { sec.classList.add('is-gone'); sec.scrollTop = 0; }, 4100); /* enveloppe retirée une fois invisible */
  }
  openBtn.addEventListener('click', openLetter);

  function start() {
    if (started) { return; } started = true;
    if (sec.hidden) { sec.hidden = false; }
    sec.scrollTop = 0;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { threshold: 0.2 });
    }
    decorate(); stickers();
  }

  /* La Section 06 envoie cet événement puis affiche #section-07 : on démarre juste après. */
  document.addEventListener('samsoma:section-06-finished', function () { setTimeout(start, 0); });

  /* Bouton "chapter 7" à la fin de la Section 06 (section06.js arrête la musique tout seul quand elle est cachée). */
  if (s06Next) {
    s06Next.addEventListener('click', function () {
      document.dispatchEvent(new CustomEvent('samsoma:section-06-finished'));
      if (s06) { s06.hidden = true; }
      sec.hidden = false;
    });
  }

  /* Aperçu isolé : index.html#s07-preview */
  if (/s07-preview/.test(location.hash + location.search)) {
    document.body.classList.add('s07-preview');
    start();
  }
})();
