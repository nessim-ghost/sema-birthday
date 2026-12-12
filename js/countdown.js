/* ==========================================================================
   SAMSOMA - Étape 1 : logique du compte à rebours
   Chaque réglage est précédé d'un commentaire #HASHTAG.
   ========================================================================== */
(function () {
  'use strict';

  /* --------------------------- Éléments de la page --------------------------- */

  /* #COUNTDOWN SCREEN : écran principal (id défini dans index.html) */
  var screenEl = document.getElementById('countdown-screen');
  /* #COUNTDOWN NUMBER : élément qui affiche le chiffre (id défini dans index.html) */
  var numberEl = document.getElementById('countdown-number');
  /* #BLUE FALLING HEARTS LAYER : conteneur des cœurs (id défini dans index.html) */
  var heartsLayer = document.getElementById('hearts-layer');
  /* #COUNTDOWN MEMES : liste des 10 images, dans l'ordre du HTML (meme 01 à 10) */
  var memeEls = Array.prototype.slice.call(document.querySelectorAll('.meme'));

  if (!screenEl || !numberEl || !heartsLayer || memeEls.length === 0) {
    console.error('[SAMSOMA] Éléments du compte à rebours introuvables dans index.html.');
    return;
  }

  /* --------------------------- Préférence mouvement --------------------------- */

  /* #REDUCED MOTION : true si la personne a demandé de réduire les animations */
  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------- Durée du compte à rebours --------------------------- */

  /* #COUNTDOWN START NUMBER : chiffre de départ (10 = on compte de 10 à 1) */
  var COUNTDOWN_START = 10;

  /* #COUNTDOWN STEP DURATION : durée de chaque chiffre en millisecondes.
     10 chiffres x 1000 ms = exactement 10 secondes. */
  var STEP_DURATION_MS = 1000;

  /* --------------------------- Placeholders des memes --------------------------- */

  /* #IMAGE PRELOAD TIMEOUT : au bout de ce délai (ms), une image qui ne charge pas
     est remplacée par un placeholder pour ne pas bloquer le départ */
  var PRELOAD_TIMEOUT_MS = 5000;

  /* #PLACEHOLDER BACKGROUND COLOR : couleur de fond des placeholders */
  var PLACEHOLDER_BACKGROUND = '#bfe3ff';

  /* #PLACEHOLDER TEXT COLOR : couleur du texte des placeholders */
  var PLACEHOLDER_TEXT_COLOR = '#1d5f9a';

  /* #PLACEHOLDER MESSAGE : texte affiché sous le nom (ex. MEME 03) dans un placeholder */
  var PLACEHOLDER_MESSAGE = 'Ajoute ton image ici';

  /* Fabrique une image SVG de remplacement (aucun fichier nécessaire) */
  function makePlaceholder(label) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
      '<rect width="400" height="400" fill="' + PLACEHOLDER_BACKGROUND + '"/>' +
      '<text x="200" y="200" text-anchor="middle" font-family="sans-serif" font-size="44" ' +
      'font-weight="700" fill="' + PLACEHOLDER_TEXT_COLOR + '">' + label + '</text>' +
      '<text x="200" y="250" text-anchor="middle" font-family="sans-serif" font-size="22" ' +
      'fill="' + PLACEHOLDER_TEXT_COLOR + '">' + PLACEHOLDER_MESSAGE + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* Précharge une image : l'image réelle si elle existe, sinon le placeholder */
  function preloadMeme(imgEl) {
    return new Promise(function (resolve) {
      var realSrc = imgEl.getAttribute('data-src');
      var label = imgEl.getAttribute('data-placeholder-label') || 'MEME';
      var probe = new Image();
      var done = false;
      var timer;

      function finish(src, isPlaceholder) {
        if (done) { return; }
        done = true;
        clearTimeout(timer);
        imgEl.src = src;
        imgEl.setAttribute('data-state', isPlaceholder ? 'placeholder' : 'loaded');
        resolve(isPlaceholder);
      }

      timer = setTimeout(function () { finish(makePlaceholder(label), true); }, PRELOAD_TIMEOUT_MS);
      probe.onload = function () { finish(realSrc, false); };
      probe.onerror = function () { finish(makePlaceholder(label), true); };

      if (!realSrc) { finish(makePlaceholder(label), true); return; }
      probe.src = realSrc;
    });
  }

  /* --------------------------- Cœurs bleus qui tombent --------------------------- */

  /* #BLUE FALLING HEARTS COLORS : couleurs possibles des cœurs (une au hasard par cœur) */
  var HEART_COLORS = ['#2f80d1', '#4aa3e8', '#7cc4f5', '#ffffff'];

  /* #BLUE FALLING HEARTS SYMBOL : le caractère affiché (remplace par un autre emoji si tu veux) */
  var HEART_SYMBOL = '\u2665';

  /* #BLUE FALLING HEARTS SIZE : taille minimale et maximale d'un cœur, en pixels */
  var HEART_SIZE_MIN_PX = 14;
  var HEART_SIZE_MAX_PX = 34;

  /* #BLUE FALLING HEARTS AMOUNT : un nouveau cœur toutes les X ms, et maximum à l'écran */
  var HEART_SPAWN_INTERVAL_MS = 250;
  var HEART_MAX_ON_SCREEN = 40;

  /* #HEART ANIMATION SPEED : durée d'une chute, en secondes (plus petit = plus rapide) */
  var HEART_FALL_DURATION_MIN_S = 5;
  var HEART_FALL_DURATION_MAX_S = 9;

  /* #HEART SWAY : balancement horizontal maximum d'un cœur, en pixels */
  var HEART_SWAY_MAX_PX = 40;

  /* #BLUE FALLING HEARTS INITIAL COUNT : cœurs déjà en train de tomber à l'ouverture de la page */
  var HEART_INITIAL_COUNT = 15;

  function rand(min, max) { return min + Math.random() * (max - min); }

  function spawnHeart(startMidFall) {
    if (heartsLayer.childElementCount >= HEART_MAX_ON_SCREEN) { return; }
    var heart = document.createElement('span');
    var duration = rand(HEART_FALL_DURATION_MIN_S, HEART_FALL_DURATION_MAX_S);
    heart.className = 'heart';
    heart.textContent = HEART_SYMBOL;
    heart.style.left = rand(0, 100) + '%';
    heart.style.fontSize = rand(HEART_SIZE_MIN_PX, HEART_SIZE_MAX_PX) + 'px';
    heart.style.color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    heart.style.animationDuration = duration + 's';
    heart.style.setProperty('--heart-sway', rand(-HEART_SWAY_MAX_PX, HEART_SWAY_MAX_PX) + 'px');
    if (startMidFall) { heart.style.animationDelay = (-rand(0, duration)) + 's'; }
    heart.addEventListener('animationend', function () { heart.remove(); });
    heartsLayer.appendChild(heart);
  }

  function startHearts() {
    if (reducedMotion) { return; } /* pas de cœurs si les animations sont réduites */
    for (var i = 0; i < HEART_INITIAL_COUNT; i++) { spawnHeart(true); }
    setInterval(function () {
      if (!document.hidden) { spawnHeart(false); }
    }, HEART_SPAWN_INTERVAL_MS);
  }

  /* --------------------------- Affichage d'une étape --------------------------- */

  var activeMeme = null;

  function restartPop() {
    if (reducedMotion) { return; }
    numberEl.classList.remove('is-pop');
    void numberEl.offsetWidth; /* force le navigateur à relancer l'animation */
    numberEl.classList.add('is-pop');
  }

  /* Étape 0 = chiffre 10 + meme 01, étape 1 = chiffre 9 + meme 02, etc. */
  function showStep(step) {
    numberEl.textContent = String(COUNTDOWN_START - step);
    restartPop();
    if (activeMeme) { activeMeme.classList.remove('is-active'); }
    activeMeme = memeEls[step % memeEls.length]; /* séquence fixe, dans l'ordre */
    activeMeme.classList.add('is-active');
  }

  /* --------------------------- Fin du compte à rebours --------------------------- */

  /* #COUNTDOWN END EVENT NAME : nom de l'événement lancé à la fin des 10 secondes.
     L'étape suivante (célébration) écoutera cet événement. */
  var COUNTDOWN_END_EVENT = 'samsoma:countdown-finished';

  function finishCountdown() {
    screenEl.classList.add('is-finished');
    document.dispatchEvent(new CustomEvent(COUNTDOWN_END_EVENT, {
      detail: { totalSteps: COUNTDOWN_START, durationMs: COUNTDOWN_START * STEP_DURATION_MS }
    }));
  }

  /* #NEXT STEP HOOK : seulement un message dans la console pour l'instant.
     L'étape suivante remplacera ceci par le lancement de la célébration. */
  document.addEventListener(COUNTDOWN_END_EVENT, function () {
    console.info('[SAMSOMA] Compte à rebours terminé : événement "' + COUNTDOWN_END_EVENT + '" envoyé.');
  });

  /* --------------------------- Démarrage --------------------------- */

  /* Lance la séquence avec des horaires absolus : pas de décalage cumulé,
     la durée totale reste de 10 secondes. */
  function runCountdown() {
    var startTime = performance.now();

    function scheduleAt(offsetMs, fn) {
      setTimeout(fn, Math.max(0, startTime + offsetMs - performance.now()));
    }

    function tick(step) {
      showStep(step);
      if (step < COUNTDOWN_START - 1) {
        scheduleAt((step + 1) * STEP_DURATION_MS, function () { tick(step + 1); });
      } else {
        scheduleAt(COUNTDOWN_START * STEP_DURATION_MS, finishCountdown);
      }
    }
    tick(0);
  }

  startHearts();

  /* Préchargement de toutes les images, puis départ du compte à rebours */
  Promise.all(memeEls.map(preloadMeme)).then(function () {
    screenEl.classList.remove('is-loading');
    runCountdown();
  });
})();
