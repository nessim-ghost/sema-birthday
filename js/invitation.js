/* ==========================================================================
   SAMSOMA - Étape 2 : écran d'invitation, mot de passe, bienvenue
   Chaque réglage est précédé d'un commentaire #HASHTAG.

   ATTENTION : c'est une surprise ludique, PAS une vraie sécurité.
   Le mot de passe est écrit dans ce fichier : n'importe qui peut le lire
   en inspectant le code source de la page.
   ========================================================================== */
(function () {
  'use strict';

  /* --------------------------- Éléments de la page --------------------------- */

  var countdownScreen = document.getElementById('countdown-screen');
  var invitationScreen = document.getElementById('invitation-screen');
  var invitationCard = document.getElementById('invitation-card');
  var invitationHearts = document.getElementById('invitation-hearts');
  var catImg = document.getElementById('invitation-cat');
  var form = document.getElementById('invitation-form');
  var input = document.getElementById('password-input');
  var button = document.getElementById('enter-button');
  var wrongMessage = document.getElementById('wrong-message');
  var welcomeScreen = document.getElementById('welcome-screen');
  var welcomeHearts = document.getElementById('welcome-hearts');

  if (!countdownScreen || !invitationScreen || !form || !input || !welcomeScreen) {
    console.error('[SAMSOMA] Éléments de l\'invitation introuvables dans index.html.');
    return;
  }

  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------- Réglages --------------------------- */

  /* #INVITATION PASSWORD : mot de passe attendu (comparaison exacte, sans espaces ajoutés ni majuscules ignorées) */
  var EXPECTED_PASSWORD = '18122006';

  /* #COUNTDOWN END EVENT NAME : événement envoyé par countdown.js (doit être identique) */
  var COUNTDOWN_END_EVENT = 'samsoma:countdown-finished';

  /* #INVITATION ACCEPTED EVENT NAME : événement envoyé quand le mot de passe est correct.
     L'étape suivante (célébration) pourra l'écouter. */
  var INVITATION_ACCEPTED_EVENT = 'samsoma:invitation-accepted';

  /* #COUNTDOWN TO INVITATION TRANSITION : durée du fondu de sortie du compte à rebours (ms, = css/invitation.css) */
  var COUNTDOWN_FADE_MS = 600;

  /* #WELCOME MESSAGE DURATION : temps d'affichage du message de bienvenue avant la Section 01 (ms) */
  var WELCOME_DURATION_MS = 4500;

  /* #WELCOME FADE OUT : durée du fondu de sortie de la bienvenue (ms, = css/invitation.css) */
  var WELCOME_FADE_MS = 700;

  /* #INVITATION FINISHED EVENT NAME : événement envoyé à la fin de la bienvenue, écouté par js/section01.js */
  var INVITATION_FINISHED_EVENT = 'samsoma:invitation-finished';

  /* #SUCCESS ANIMATION : durée de la sortie de l'invitation avant la bienvenue (ms, = css/invitation.css) */
  var SUCCESS_TRANSITION_MS = 700;

  /* #INVITATION CAT IMAGE FALLBACK : chat dessiné affiché si assets/cats/invitation-cat.png n'existe pas.
     Couleurs du chat : corps, oreilles intérieures, yeux, joues. */
  var CAT_BODY = '#ffffff';
  var CAT_EARS = '#f897de';
  var CAT_EYES = '#1d5f9a';
  var CAT_CHEEKS = '#8fd3f7';

  function makeCatFallback() {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">' +
      '<path d="M40 90 L50 25 L90 55 Z M160 90 L150 25 L110 55 Z" fill="' + CAT_BODY + '" stroke="' + CAT_EYES + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M54 70 L58 42 L76 58 Z M146 70 L142 42 L124 58 Z" fill="' + CAT_EARS + '"/>' +
      '<ellipse cx="100" cy="115" rx="68" ry="58" fill="' + CAT_BODY + '" stroke="' + CAT_EYES + '" stroke-width="5"/>' +
      '<ellipse cx="72" cy="108" rx="8" ry="11" fill="' + CAT_EYES + '"/>' +
      '<ellipse cx="128" cy="108" rx="8" ry="11" fill="' + CAT_EYES + '"/>' +
      '<circle cx="58" cy="130" r="10" fill="' + CAT_CHEEKS + '" opacity="0.7"/>' +
      '<circle cx="142" cy="130" r="10" fill="' + CAT_CHEEKS + '" opacity="0.7"/>' +
      '<path d="M94 126 L106 126 L100 134 Z" fill="' + CAT_EARS + '"/>' +
      '<path d="M100 134 Q92 148 84 140 M100 134 Q108 148 116 140" fill="none" stroke="' + CAT_EYES + '" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  if (catImg) {
    catImg.addEventListener('error', function () {
      catImg.src = makeCatFallback(); /* un seul remplacement : le SVG ne peut pas échouer */
    }, { once: true });
    if (catImg.complete && catImg.naturalWidth === 0) { catImg.src = makeCatFallback(); }
  }

  /* --------------------------- Cœurs bleus décoratifs --------------------------- */

  /* #BLUE HEARTS COLORS : couleurs possibles des cœurs */
  var HEART_COLORS = ['#2f80d1', '#4aa3e8', '#7cc4f5', '#ffffff'];
  /* #BLUE HEARTS SYMBOL : caractère affiché */
  var HEART_SYMBOL = '\u2665';
  /* #BLUE HEARTS SIZE : taille min / max (px) */
  var HEART_SIZE_MIN_PX = 14;
  var HEART_SIZE_MAX_PX = 32;
  /* #BLUE HEARTS AMOUNT : un nouveau cœur toutes les X ms, maximum à l'écran */
  var HEART_SPAWN_INTERVAL_MS = 450;
  var HEART_MAX_ON_SCREEN = 25;
  /* #BLUE HEARTS SPEED : durée de la montée (secondes, plus petit = plus rapide) */
  var HEART_RISE_DURATION_MIN_S = 6;
  var HEART_RISE_DURATION_MAX_S = 10;
  /* #BLUE HEARTS SWAY : balancement horizontal maximum (px) */
  var HEART_SWAY_MAX_PX = 40;
  /* #BLUE HEARTS BURST : nombre de cœurs lancés d'un coup à l'arrivée du message de bienvenue */
  var HEART_BURST_COUNT = 30;

  function rand(min, max) { return min + Math.random() * (max - min); }

  function spawnHeart(layer, startMidRise) {
    if (!layer || layer.childElementCount >= HEART_MAX_ON_SCREEN + HEART_BURST_COUNT) { return; }
    var heart = document.createElement('span');
    var duration = rand(HEART_RISE_DURATION_MIN_S, HEART_RISE_DURATION_MAX_S);
    heart.className = 'invitation-heart';
    heart.textContent = HEART_SYMBOL;
    heart.style.left = rand(0, 100) + '%';
    heart.style.fontSize = rand(HEART_SIZE_MIN_PX, HEART_SIZE_MAX_PX) + 'px';
    heart.style.color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    heart.style.animationDuration = duration + 's';
    heart.style.setProperty('--heart-sway', rand(-HEART_SWAY_MAX_PX, HEART_SWAY_MAX_PX) + 'px');
    if (startMidRise) { heart.style.animationDelay = (-rand(0, duration)) + 's'; }
    heart.addEventListener('animationend', function () { heart.remove(); });
    layer.appendChild(heart);
  }

  var heartTimer = null;
  function startHearts(layer) {
    if (reducedMotion) { return; }
    for (var i = 0; i < 10; i++) { spawnHeart(layer, true); }
    heartTimer = setInterval(function () {
      if (!document.hidden && layer.childElementCount < HEART_MAX_ON_SCREEN) { spawnHeart(layer, false); }
    }, HEART_SPAWN_INTERVAL_MS);
  }

  /* --------------------------- Compte à rebours -> invitation --------------------------- */

  var invitationShown = false;

  function showInvitation() {
    if (invitationShown) { return; } /* jamais deux fois, le compte à rebours ne redémarre pas */
    invitationShown = true;
    countdownScreen.classList.add('is-leaving');
    setTimeout(function () {
      countdownScreen.hidden = true;
      countdownScreen.style.display = 'none';
      invitationScreen.hidden = false;
      invitationScreen.classList.add('is-entering');
      startHearts(invitationHearts);
      try { input.focus({ preventScroll: true }); } catch (e) { /* ignoré */ }
    }, reducedMotion ? 0 : COUNTDOWN_FADE_MS);
  }

  document.addEventListener(COUNTDOWN_END_EVENT, showInvitation);

  /* --------------------------- Vérification du mot de passe --------------------------- */

  function restartClass(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; /* relance l'animation */
    el.classList.add(cls);
  }

  function showWrong() {
    wrongMessage.hidden = false;
    restartClass(wrongMessage, 'is-showing');
    restartClass(invitationCard, 'is-shaking');
    input.value = '';
    input.focus();
  }

  function showWelcome() {
    button.disabled = true;
    input.disabled = true;
    wrongMessage.hidden = true;
    invitationScreen.classList.add('is-leaving');
    setTimeout(function () {
      invitationScreen.hidden = true;
      clearInterval(heartTimer);
      welcomeScreen.hidden = false;
      welcomeScreen.classList.add('is-entering');
      if (!reducedMotion) {
        for (var i = 0; i < HEART_BURST_COUNT; i++) { spawnHeart(welcomeHearts, true); }
      }
      document.dispatchEvent(new CustomEvent(INVITATION_ACCEPTED_EVENT));
      setTimeout(function () {
        welcomeScreen.classList.add('is-leaving');
        setTimeout(function () {
          welcomeScreen.hidden = true;
          document.dispatchEvent(new CustomEvent(INVITATION_FINISHED_EVENT));
        }, reducedMotion ? 0 : WELCOME_FADE_MS);
      }, WELCOME_DURATION_MS);
    }, reducedMotion ? 0 : SUCCESS_TRANSITION_MS);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (input.value === EXPECTED_PASSWORD) { /* comparaison exacte */
      showWelcome();
    } else {
      showWrong();
    }
  });

})();
