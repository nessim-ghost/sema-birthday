/* SAMSOMA - Final cinématique d'anniversaire.
   Ajouté après la lettre (Section 07). Ce fichier crée lui-même le bouton et l'écran du final :
   index.html n'a besoin que de 2 lignes (voir les commentaires en bas de ce fichier).
   Ne modifie ni la lettre, ni l'enveloppe, ni les stickers, ni la navigation. */
(function () {
  'use strict';
  var s07 = document.getElementById('section-07');
  var read = s07 && s07.querySelector('.s07-read');
  if (!s07 || !read) { return; }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;

  var PHOTO_FOLDER = 'assets/sema/';
  var PHOTO_PREFIX = 'f';
  var PHOTO_COUNT = 17;
  var PHOTO_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
   var PHOTO_OVERRIDES = [
    'assets/sema/s1.jpeg', 'assets/sema/s2.jpeg', 'assets/sema/s4.jpeg', 'assets/sema/s5.jpeg',
    'assets/sema/s6.jpeg', 'assets/sema/s7.jpeg', 'assets/sema/s8.jpeg', 'assets/sema/s9.jpeg',
    'assets/sema/s10.jpeg', 'assets/sema/s11.jpeg', 'assets/sema/s12.jpeg', 'assets/sema/s13.jpeg',
    'assets/sema/s14.jpeg', 'assets/sema/s15.jpeg', 'assets/sema/s16.jpeg', 'assets/sema/s17.jpeg',
    'assets/sema/s18.jpeg','assets/sema/s19.jpeg'
  ];
  ;

  /* ==========================================================================
     #MUSIC : musique de fond du final (ne joue QUE depuis le clic sur le bouton du final).
     >>> METS TA CHANSON ICI : copie ton fichier dans  assets/music/  et mets son nom ci-dessous.
         (Formats conseillés : .mp3 ou .m4a. Si le fichier est absent, le final fonctionne sans musique.)
     ========================================================================== */
  var MUSIC_SRC = 'assets/music/h.mp3';  /* <<< AUDIO FILE PLACEHOLDER : chemin de ta chanson */
  var MUSIC_VOLUME = 0.7;     /* volume de départ (0 à 1) */
  var MUSIC_FADE_IN = 2500;   /* fondu d'entrée en ms */
  var MUSIC_LOOP = true;      /* true = la chanson reprend à la fin (le grand final reste affiché) */
  /* #MUSIC SYNC : pour caler les photos sur le rythme, indique le tempo de la chanson (battements par minute).
     0 = désactivé (timings d'origine). Avec un BPM, chaque paire de photos démarre sur le prochain temps fort
     (toutes les 4 pulsations) de la chanson. MUSIC_BEAT_OFFSET = secondes avant le premier temps fort du fichier. */
  var MUSIC_BPM = 0;
  var MUSIC_BEAT_OFFSET = 0;

  /* #TIMING : durées en millisecondes (divisées par 2 si l'appareil demande moins d'animations) */
  var T = {
    intro: 4800,      /* durée du titre "And the story celebrates YOU..." */
    enter: 1500,      /* entrée d'une photo (doit rester égale à --fn-enter) */
    gap: 900,         /* délai entre la photo de droite et celle de gauche */
    hold: 2600,       /* temps où les deux photos restent visibles */
    exit: 1100,       /* sortie des photos (doit rester égale à --fn-exit) */
    between: 500,     /* pause entre deux paires */
    firstHold: 2600,  /* "Happy Birthday, My Love." seul avant les titres */
    langHold: 900,    /* pause avant les titres dans chaque langue */
    stagger: 240,     /* délai entre deux titres affectueux */
    afterTitles: 1500 /* temps de lecture une fois tous les titres affichés */
  };

  /* ==========================================================================
     #TRANSLATIONS : phrase principale + 7 titres, dans cet ordre :
     Princess, World, Vampire, Queen, Life, Sema, Sunshine.
     Pour ajouter une langue : copie un bloc et change code / dir / name / wish / titles.
     ========================================================================== */
  var LANGS = [
    { code: 'en', name: 'English', wish: 'Happy Birthday, My Love.',
      titles: ['My Princess', 'My World', 'My Vampire', 'My Queen', 'My Life', 'My Sema', 'My Sunshine'] },
    { code: 'fr', name: 'Français', wish: 'Joyeux anniversaire, mon amour.',
      titles: ['Ma princesse', 'Mon monde', 'Mon vampire', 'Ma reine', 'Ma vie', 'Ma Sema', 'Mon soleil'] },
    { code: 'ar', dir: 'rtl', name: 'العربية', wish: 'عيد ميلاد سعيد يا حبيبتي.',
      titles: ['أميرتي', 'عالمي', 'مصّاصة دمائي', 'ملكتي', 'حياتي', 'سيمتي', 'شمسي'] },
    { code: 'es', name: 'Español', wish: 'Feliz cumpleaños, mi amor.',
      titles: ['Mi princesa', 'Mi mundo', 'Mi vampira', 'Mi reina', 'Mi vida', 'Mi Sema', 'Mi rayito de sol'] },
    { code: 'it', name: 'Italiano', wish: 'Buon compleanno, amore mio.',
      titles: ['Mia principessa', 'Il mio mondo', 'La mia vampira', 'Mia regina', 'La mia vita', 'La mia Sema', 'Il mio raggio di sole'] },
    { code: 'de', name: 'Deutsch', wish: 'Alles Gute zum Geburtstag, meine Liebe.',
      titles: ['Meine Prinzessin', 'Meine Welt', 'Meine Vampirin', 'Meine Königin', 'Mein Leben', 'Meine Sema', 'Mein Sonnenschein'] },
    { code: 'pt', name: 'Português', wish: 'Feliz aniversário, meu amor.',
      titles: ['Minha princesa', 'Meu mundo', 'Minha vampira', 'Minha rainha', 'Minha vida', 'Minha Sema', 'Meu raio de sol'] },
    { code: 'ja', name: 'turkish', wish: 'Doğum Günün Kutlu Olsun, Aşkım',
      titles: ['Biricik Prensesim', 'Tüm Dünyam', 'Güzel Vampirim', 'Biricik Kraliçem', 'Ömrüm', 'Canım Semam', 'Güneşimin Işığı'] },
    { code: 'ko', name: '한국어', wish: '생일 축하해, 내 사랑.',
      titles: ['나의 공주님', '나의 세상', '나의 뱀파이어', '나의 여왕님', '나의 인생', '나의 세마', '나의 햇살'] }
  ];

  /* #TEXTS : textes fixes du final */
  var INTRO_HTML = 'Strong Sexy Mommy Smart Kind Annoying Funny Pretty vapmire mermaide batman and the goat <em>Sema</em>...';
  var GRAND_TITLE = ' Birthday in december cause they had to save the best for last  \u2764\uFE0F';
  var GRAND_SUB = 'I hope you love my simple gift ,doing my best to make it ure best day I LOVE YOU.';
  var BUTTON_TEXT = 'Doğum Günün Kutlu Olsun, Aşkım ❤️ \u2661';

  /* #PARTICLES : quantités volontairement faibles pour rester fluide sur téléphone */
  var N_SPARKS = small ? 10 : 18;
  var N_HEARTS = small ? 6 : 10;
  var N_PETALS = small ? 12 : 22;
  var N_BURST_HEARTS = small ? 8 : 14;

  /* ---------- Utilitaires ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (parent) { parent.appendChild(e); }
    return e;
  }
  function ms(n) { return reduce ? n / 2 : n; }

  /* Pause qui peut être interrompue par "Skip" */
  var skipped = false, wake = null;
  function sleep(n) {
    return new Promise(function (resolve) {
      if (skipped) { resolve(); return; }
      var t = setTimeout(done, ms(n));
      function done() { clearTimeout(t); wake = null; resolve(); }
      wake = done;
    });
  }

  /* ---------- Musique du final : un seul <audio>, jamais redémarré entre les étapes ---------- */
  var music = (function () {
    var audio = null, wrap = null, btn = null, vol = null;
    var began = false, resumeOnShow = false, volOk = true, fadeT = 0;
    var ICON_PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
    var ICON_PAUSE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';

    function target() { return vol ? parseFloat(vol.value) : MUSIC_VOLUME; }
    function setState(st) {                       /* st : playing | paused | blocked | error */
      if (!wrap) { return; }
      wrap.classList.toggle('is-playing', st === 'playing');
      wrap.classList.toggle('is-blocked', st === 'blocked');
      wrap.classList.toggle('is-error', st === 'error');
      btn.innerHTML = st === 'playing' ? ICON_PAUSE : ICON_PLAY;
      btn.setAttribute('aria-label', st === 'playing' ? 'Pause music' : 'Play music');
      btn.setAttribute('aria-pressed', st === 'playing' ? 'true' : 'false');
      btn.disabled = st === 'error';
      btn.title = st === 'error' ? 'Music file not found: ' + MUSIC_SRC : '';
    }
    function fade(to) {
      clearInterval(fadeT);
      if (!audio) { return; }
      if (!volOk || reduce) { try { audio.volume = to; } catch (e) {} return; }
      var from = 0, t0 = Date.now();
      audio.volume = 0;
      fadeT = setInterval(function () {
        var k = Math.min(1, (Date.now() - t0) / MUSIC_FADE_IN);
        try { audio.volume = from + (to - from) * k; } catch (e) {}
        if (k >= 1) { clearInterval(fadeT); }
      }, 50);
    }
    function ensure() {
      if (audio) { return; }
      audio = new Audio();
      audio.preload = 'auto';
      audio.loop = MUSIC_LOOP;
      audio.addEventListener('play', function () { setState('playing'); });
      audio.addEventListener('pause', function () { if (!audio.error) { setState('paused'); } });
      audio.addEventListener('ended', function () { setState('paused'); });
      audio.addEventListener('error', function () {
        console.warn('[SAMSOMA] Finale music not found: ' + MUSIC_SRC + ' (put your song in assets/music/).');
        setState('error');
      });
      try { audio.volume = 0.5; volOk = Math.abs(audio.volume - 0.5) < 0.01; } catch (e) { volOk = false; }
      if (!volOk && vol) { vol.hidden = true; }   /* iOS Safari ignore le volume JS : on masque le curseur */
    }
    function tryPlay(withFade) {
      ensure();
      if (!audio.getAttribute('src')) { audio.src = MUSIC_SRC; }
      var p = audio.play();
      if (withFade) { fade(target()); } else { try { audio.volume = target(); } catch (e) {} }
      if (p && p.catch) {
        p.catch(function (e) {                     /* lecture refusée : on garde le final, le bouton ♪ pulse */
          if (e && e.name === 'AbortError') { return; }
          setState(e && e.name === 'NotAllowedError' ? 'blocked' : 'error');
        });
      }
    }

    return {
      /* Crée le petit contrôle (play/pause + volume) dans l'écran du final */
      mount: function (host) {
        wrap = el('div', 'fn-music', host);
        btn = el('button', 'fn-music-btn', wrap);
        btn.type = 'button';
        vol = el('input', 'fn-music-vol', wrap);
        vol.type = 'range'; vol.min = '0'; vol.max = '1'; vol.step = '0.01'; vol.value = String(MUSIC_VOLUME);
        vol.setAttribute('aria-label', 'Music volume');
        vol.style.setProperty('--pct', (MUSIC_VOLUME * 100) + '%');
        vol.addEventListener('input', function () {
          vol.style.setProperty('--pct', (vol.value * 100) + '%');
          if (audio && volOk) { clearInterval(fadeT); audio.volume = parseFloat(vol.value); }
        });
        btn.addEventListener('click', function () {
          ensure();
          if (audio.paused) { tryPlay(true); } else { audio.pause(); }
        });
        setState('paused');
        if ('MutationObserver' in window) {        /* final ou section masqués : la musique s'arrête */
          var mo = new MutationObserver(function () { if (host.hidden || s07.hidden) { music.stop(); } });
          mo.observe(host, { attributes: true, attributeFilter: ['hidden'] });
          mo.observe(s07, { attributes: true, attributeFilter: ['hidden'] });
        }
      },
      /* Appelé directement dans le clic du bouton : le navigateur autorise alors la lecture. Une seule fois. */
      begin: function () {
        if (began) { return; }
        began = true;
        tryPlay(true);
      },
      /* Arrêt complet (on quitte le final) */
      stop: function () {
        clearInterval(fadeT); resumeOnShow = false;
        if (audio) { audio.pause(); try { audio.currentTime = 0; } catch (e) {} }
      },
      /* Pause automatique quand l'onglet est caché, reprise au retour (sans redémarrer) */
      hide: function () {
        if (audio && !audio.paused) { resumeOnShow = true; audio.pause(); }
      },
      show: function () {
        if (resumeOnShow && audio) { resumeOnShow = false; tryPlay(false); }
      },
      /* Millisecondes jusqu'au prochain temps fort de la chanson (0 si pas de BPM ou musique à l'arrêt) */
      untilBeat: function () {
        if (!MUSIC_BPM || !audio || audio.paused || !isFinite(audio.currentTime)) { return 0; }
        var bar = 240 / MUSIC_BPM, t = audio.currentTime - MUSIC_BEAT_OFFSET;
        if (t < 0) { return 0; }
        var rem = bar - (t % bar);
        return (rem < 0.12 || rem > bar - 0.02) ? 0 : Math.round(rem * 1000);
      }
    };
  })();

  document.addEventListener('visibilitychange', function () { if (document.hidden) { music.hide(); } else { music.show(); } });
  window.addEventListener('pagehide', function () { music.hide(); });
  window.addEventListener('pageshow', function () { music.show(); });

  /* Attend le prochain temps fort de la chanson (si #MUSIC SYNC est activé), sinon ne fait rien */
  function beatWait() {
    var w = music.untilBeat();
    return w > 0 ? sleep(w * (reduce ? 2 : 1)) : Promise.resolve();
  }

  /* ---------- 1. Bouton à la fin de la lettre ---------- */
  var cta = el('p', 'fn-cta s07-reveal');   /* s07-reveal : apparition douce comme le reste de la lettre */
  var openBtn = el('button', 'fn-cta-btn', cta);
  openBtn.type = 'button';
  openBtn.textContent = BUTTON_TEXT;
  read.appendChild(cta);                      /* tout en bas de .s07-read, sous "Happy Birthday, my love" */

  /* ---------- 2. Écran du final (créé une seule fois, au premier clic) ---------- */
  var overlay, stage, slotA, slotB, skipBtn, started = false, grandShown = false;

  function buildOverlay() {
    overlay = el('section', 'fn');
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Birthday finale');
    overlay.style.setProperty('--fn-enter', ms(T.enter) + 'ms');
    overlay.style.setProperty('--fn-exit', ms(T.exit) + 'ms');
    el('div', 'fn-bar t', overlay); el('div', 'fn-bar b', overlay);
    var amb = el('div', 'fn-amb', overlay);
    amb.setAttribute('aria-hidden', 'true');
    stage = el('div', 'fn-stage', overlay);
    skipBtn = el('button', 'fn-skip', overlay);
    skipBtn.type = 'button'; skipBtn.textContent = 'Skip \u203A';
    skipBtn.addEventListener('click', function () { skipped = true; if (wake) { wake(); } });
    music.mount(overlay);                     /* contrôle musique (lecture/pause + volume) */
    document.body.appendChild(overlay);
    ambience(amb);
  }

  /* Étincelles dorées + petits cœurs roses qui montent (créés une fois, animés en CSS) */
  function ambience(box) {
    if (reduce) { return; }
    var f = document.createDocumentFragment(), i, e, d;
    for (i = 0; i < N_SPARKS; i++) {
      e = el('span', 'fn-spark'); d = rnd(4, 9);
      e.style.cssText = '--x:' + rnd(2, 98).toFixed(1) + '%;--y:' + rnd(8, 92).toFixed(1) + '%;--s:' + rnd(2, 5).toFixed(1) +
        'px;--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's';
      f.appendChild(e);
    }
    var hc = ['#f5dce8', '#e58fb7', '#c9b2ea', '#f2a6c4'];
    for (i = 0; i < N_HEARTS; i++) {
      e = el('span', 'fn-heart'); d = rnd(12, 20); e.textContent = '\u2665';
      e.style.cssText = '--x:' + rnd(3, 97).toFixed(1) + '%;--s:' + rnd(12, 26).toFixed(0) + 'px;--c:' + hc[i % hc.length] +
        ';--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's;--sw:' + rnd(-50, 50).toFixed(0) + 'px';
      f.appendChild(e);
    }
    box.appendChild(f);
  }

  /* ---------- 3. Titre d'ouverture ---------- */
  function intro() {
    var box = el('div', 'fn-open', stage);
    var h = el('h2', '', box);
    h.innerHTML = INTRO_HTML;
    return sleep(T.intro).then(function () {
      box.classList.add('is-out');
      return sleep(1200);
    }).then(function () { box.remove(); });
  }

  /* ---------- 4. Les photos : droite, gauche, puis les deux disparaissent ---------- */
  var cache = {};

  function placeholder(n, path) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#3a1236"/>' +
      '<rect x="14" y="14" width="372" height="472" fill="none" stroke="#f2d9a0" stroke-width="2" stroke-dasharray="8 8" opacity=".7"/>' +
      '<g text-anchor="middle" font-family="Georgia,serif" fill="#f5dce8"><text x="200" y="215" font-size="26" font-weight="700">INSERT PHOTO HERE</text>' +
      '<text x="200" y="260" font-size="34">#' + n + '</text>' +
      '<text x="200" y="300" font-size="15" fill="#e58fb7">' + path + '</text></g></svg>');
  }

  /* Charge la photo n°(i+1) ; essaie chaque extension, sinon affiche le repère */
  function loadPhoto(i) {
    if (cache[i]) { return cache[i]; }
    var list = PHOTO_OVERRIDES[i] ? [PHOTO_OVERRIDES[i]] :
      PHOTO_EXTS.map(function (x) { return PHOTO_FOLDER + PHOTO_PREFIX + (i + 1) + '.' + x; });
    var k = 0, img = new Image();
    img.alt = 'Birthday memory ' + (i + 1);
    img.decoding = 'async';
    img.onerror = function () {
      k++;
      if (k < list.length) { img.src = list[k]; }
      else { img.onerror = null; img.src = placeholder(i + 1, list[0]); }
    };
    img.src = list[0];
    cache[i] = img;
    return img;
  }

  /* Attend que la photo soit prête (maximum 3 s, pour ne jamais bloquer la séquence) */
  function ready(img) {
    return new Promise(function (resolve) {
      if (img.complete && img.naturalWidth > 0) { resolve(); return; }
      var t = setTimeout(resolve, 3000);
      img.addEventListener('load', function () { clearTimeout(t); resolve(); }, { once: true });
    });
  }

  /* Petites variations : rotation (-5 à +5°, jamais 0) et taille (0.88 à 1) différentes pour chaque photo */
  function tilt(i) { var r = ((i * 37) % 9) - 4; return r === 0 ? 3 : r; }
  function size(i) { return (0.88 + ((i * 13) % 5) * 0.03).toFixed(2); }

  function makePic(i, side) {
    var slot = side === 'a' ? slotA : slotB;
    var fig = el('figure', 'fn-pic', slot);
    fig.style.setProperty('--r', tilt(i) + 'deg');
    fig.style.setProperty('--sc', size(i));
    fig.style.setProperty('--dir', side === 'a' ? 1 : -1);   /* 1 = vient de la droite, -1 = vient de la gauche */
    el('div', 'fn-frame', fig).appendChild(loadPhoto(i));
    void fig.offsetWidth;                                     /* force le départ propre de l'animation */
    fig.classList.add('is-in');
    return fig;
  }

  function pair(i) {
    var hasB = i + 1 < PHOTO_COUNT, a, b;
    if (i + 2 < PHOTO_COUNT) { loadPhoto(i + 2); }                      /* précharge la paire suivante */
    if (i + 3 < PHOTO_COUNT) { loadPhoto(i + 3); }
    return Promise.all([ready(loadPhoto(i)), hasB ? ready(loadPhoto(i + 1)) : 0]).then(function () {
      if (skipped) { return; }
      return beatWait().then(function () {                    /* #MUSIC SYNC : démarre sur le temps fort (si BPM renseigné) */
        if (skipped) { return; }
        a = makePic(i, 'a');                                  /* 1re, 3e, 5e... : entre par la DROITE */
        return sleep(T.gap);
      });
    }).then(function () {
      if (skipped) { return; }
      if (hasB) { b = makePic(i + 1, 'b'); }                  /* 2e, 4e, 6e... : entre par la GAUCHE */
      return sleep(T.enter + T.hold);
    }).then(function () {
      [a, b].forEach(function (p) { if (p) { p.classList.remove('is-in'); p.classList.add('is-out'); } });
      return sleep(T.exit);
    }).then(function () {
      [a, b].forEach(function (p) { if (p) { p.remove(); } });
      return sleep(T.between);
    });
  }

  function photos() {
    if (PHOTO_COUNT < 1) { return Promise.resolve(); }
    slotA = el('div', 'fn-slot a', stage);
    slotB = el('div', 'fn-slot b', stage);
    loadPhoto(0); loadPhoto(1);
    var chain = Promise.resolve();
    for (var i = 0; i < PHOTO_COUNT; i += 2) {
      (function (n) { chain = chain.then(function () { return skipped ? null : pair(n); }); })(i);
    }
    return chain.then(function () { slotA.remove(); slotB.remove(); });
  }

  /* ---------- 5. Message multilingue : une langue après l'autre ---------- */
  function scene(L, first) {
    var s = el('div', 'fn-scene' + (first ? ' is-first' : ''), stage);
    s.lang = L.code;
    if (L.dir) { s.dir = L.dir; }
    if (!first) { el('p', 'fn-lang', s).textContent = L.name; }
    el('h2', 'fn-wish', s).textContent = L.wish;
    var ul = el('ul', 'fn-titles', s), items = [];
    L.titles.forEach(function (t) { items.push(el('li', '', ul)); items[items.length - 1].textContent = t; });
    void s.offsetWidth;
    s.classList.add('is-on');
    return sleep(first ? T.firstHold : T.langHold).then(function () {
      var chain = Promise.resolve();
      items.forEach(function (li) {
        chain = chain.then(function () { if (!skipped) { li.classList.add('is-in'); } return sleep(T.stagger); });
      });
      return chain;
    }).then(function () {
      return sleep(T.afterTitles);
    }).then(function () {
      s.classList.add('is-out');
      return sleep(900);
    }).then(function () { s.remove(); });
  }

  function messages() {
    var chain = Promise.resolve();
    LANGS.forEach(function (L, idx) {
      chain = chain.then(function () { return skipped ? null : scene(L, idx === 0); });
    });
    return chain;
  }

  /* ---------- 6. Grand final : reste affiché, aucune redirection ---------- */
  function grand() {
    if (grandShown) { return; }
    grandShown = true;
    skipBtn.hidden = true;
    stage.innerHTML = '';
    var g = el('div', 'fn-grand', stage);
    el('h1', '', g).textContent = GRAND_TITLE;
    el('p', '', g).textContent = GRAND_SUB;
    if (reduce) { return; }

    /* Pétales de fleurs qui tombent en boucle (léger : quelques éléments seulement) */
    var layer = el('div', 'fn-petals', overlay);
    layer.setAttribute('aria-hidden', 'true');
    var pc = ['#f5dce8', '#f2a6c4', '#e58fb7', '#c9b2ea'], f = document.createDocumentFragment(), i, e, d;
    for (i = 0; i < N_PETALS; i++) {
      e = el('span', 'fn-petal'); d = rnd(8, 15);
      e.style.cssText = '--x:' + rnd(0, 100).toFixed(1) + '%;--s:' + rnd(10, 20).toFixed(0) + 'px;--c:' + pc[i % pc.length] +
        ';--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's;--sw:' + rnd(-90, 90).toFixed(0) + 'px';
      f.appendChild(e);
    }
    layer.appendChild(f);

    /* Grosse montée de cœurs lumineux */
    var amb = overlay.querySelector('.fn-amb'), hc = ['#ffc4dc', '#ff8fb8', '#f5dce8'];
    for (i = 0; i < N_BURST_HEARTS; i++) {
      e = el('span', 'fn-heart', amb); d = rnd(6, 11); e.textContent = '\u2665';
      e.style.cssText = '--x:' + rnd(3, 97).toFixed(1) + '%;--s:' + rnd(18, 40).toFixed(0) + 'px;--c:' + hc[i % hc.length] +
        ';--d:' + d.toFixed(1) + 's;--dl:-' + rnd(0, d).toFixed(1) + 's;--sw:' + rnd(-60, 60).toFixed(0) + 'px';
    }
  }

  /* ---------- Démarrage ---------- */
  function start() {
    if (started) { return; }
    started = true;
    openBtn.disabled = true;
    if (!overlay) { buildOverlay(); }
    music.begin();                            /* la musique démarre ICI, dans le clic (jamais dans la lettre) */
    overlay.hidden = false;
    document.body.classList.add('fn-active');
    void overlay.offsetWidth;
    overlay.classList.add('is-on');           /* fondu plein écran + bandes cinéma */
    sleep(1500)
      .then(function () { return skipped ? null : intro(); })
      .then(function () { return skipped ? null : photos(); })
      .then(function () { return skipped ? null : messages(); })
      .then(grand, grand)                     /* même en cas d'erreur, on termine sur le grand final */
      .then(function () { openBtn.disabled = false; });
  }
  openBtn.addEventListener('click', start);

  /* Si "Skip" est pressé en plein milieu, le nettoyage ci-dessus s'enchaîne vite puis grand() s'affiche. */

  /* ==========================================================================
     INSTALLATION dans index.html (2 lignes, sans rien changer d'autre) :
       - dans <head>, après section07.css :
           <link rel="stylesheet" href="css/finale.css">
       - en bas de <body>, APRÈS js/section07.js :
           <script src="js/finale.js"></script>
     ========================================================================== */
})();
