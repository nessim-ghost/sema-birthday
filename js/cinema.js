/* SAMSOMA - Cinema foundation (controller). Load AFTER finale.js.
   1) Chapter transitions: intercepts the chapter buttons, plays a cover, then re-fires the ORIGINAL click
      so every existing handler/event keeps working exactly as before.
   2) Masked word reveals for titles (words only, text nodes only: Unicode and spacing are preserved). */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* #TRANSITIONS : button id -> transition type (curtain | tide | shutter | sweep | iris) */
  var MAP = { 's01-next': 'curtain', 's02-next': 'tide', 's03-next': 'shutter', 's06-entry': 'sweep', 's06-next': 'iris' };
  var COUNT = { curtain: 2, shutter: 6 };

  var fx = document.createElement('div');
  fx.className = 'cn-fx';
  fx.setAttribute('aria-hidden', 'true');
  document.body.appendChild(fx);
  var busy = false;

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function run(type, action) {
    busy = true;
    fx.className = 'cn-fx cn-' + type;
    fx.innerHTML = '';
    for (var i = 0; i < (COUNT[type] || 1); i++) { var p = document.createElement('div'); p.className = 'cn-p'; fx.appendChild(p); }
    void fx.offsetWidth;
    fx.classList.add('is-in');
    return wait(1250).then(function () {
      action();
      return wait(250);
    }).then(function () {
      fx.classList.add('is-out');
      fx.classList.remove('is-in');
      return wait(1300);
    }).then(function () {
      fx.className = 'cn-fx'; fx.innerHTML = ''; busy = false;
    }, function () { fx.className = 'cn-fx'; fx.innerHTML = ''; busy = false; });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b || !MAP[b.id]) { return; }
    if (b.__cnGo) { b.__cnGo = false; return; }      /* the replayed click: let the original handlers run */
    e.preventDefault(); e.stopImmediatePropagation();
    if (busy) { return; }
    if (reduce) { b.__cnGo = true; b.click(); return; }
    run(MAP[b.id], function () { b.__cnGo = true; b.click(); });
  }, true);

  /* ---------- Word reveals ---------- */
  var TITLES = ['.s01-title', '.s02-title', '.s03-title', '.s05-title', '.s06-title', '.s07-title',
                '.s02-royal h2', '.s03-bt h2', '.s05-h', '.s05-tag', '.s03-hb'];

  function split(el) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (t) {
            if (!t) { return; }
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var w = document.createElement('span'), i = document.createElement('span');
            w.className = 'cn-w'; i.className = 'cn-wi'; i.style.setProperty('--i', n++); i.textContent = t;
            w.appendChild(i); frag.appendChild(w);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1) { walk(c); }
      });
    })(el);
    el.classList.add('cn-split');
  }

  if (!reduce) {
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('cn-go'); io.unobserve(e.target); } });
    }, { threshold: 0.3 }) : null;
    Array.prototype.forEach.call(document.querySelectorAll(TITLES.join(',')), function (el) {
      split(el);
      io ? io.observe(el) : el.classList.add('cn-go');
    });
  }
})();
