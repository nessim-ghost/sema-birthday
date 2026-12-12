/* SAMSOMA - Neige globale : un seul canvas, monté une fois sur <body>, pour tout le site. */
/* Retire une section APRÈS le fondu de la suivante (évite la coupure sèche). Utilisé par les boutons "chapter". */
window.samsomaRetire = function (el, ms) {
  if (!el) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.hidden = true; return; }
  el.style.pointerEvents = 'none';
  setTimeout(function () { el.hidden = true; el.style.pointerEvents = ''; }, ms || 950);
};
(function () {
  'use strict';
  if (window.__samsomaSnow) { return; }          /* garde : jamais deux fois */
  window.__samsomaSnow = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { return; }                         /* pas de neige si mouvement réduit */

  /* #SNOW AMOUNT : nombre max de flocons (moins sur petit écran) */
  var small = Math.min(window.innerWidth, window.innerHeight) < 600;
  var COUNT = small ? 35 : 70;

  var c = document.createElement('canvas');
  c.id = 'snow-canvas';
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;';
  document.body.appendChild(c);
  var ctx = c.getContext('2d');
  var w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth; h = window.innerHeight;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(top) {
    var r = 1 + Math.random() * 3;                /* tailles variées */
    return { x: Math.random() * w, y: top ? -r : Math.random() * h, r: r,
             v: 20 + r * 12 + Math.random() * 15, /* px/s : gros = plus rapide */
             s: Math.random() * 6.28, a: 0.4 + Math.random() * 0.5 };
  }
  function init() { resize(); flakes = []; for (var i = 0; i < COUNT; i++) { flakes.push(make(false)); } }

  function frame(t) {
    var dt = Math.min((t - last) / 1000, 0.05); last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.s += dt;
      f.x += Math.sin(f.s) * 12 * dt;
      if (f.y > h + f.r) { flakes[i] = make(true); continue; }
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 200); });
  init(); start();
})();
