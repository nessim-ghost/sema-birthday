/* SAMSOMA - Section 06 : Our Little Soundtrack. Même système d'événements que les autres sections.
   Démarre sur "samsoma:section-05-finished". Aperçu isolé : index.html#s06-preview */
(function () {
  'use strict';
  var sec = document.getElementById('section-06');
  if (!sec) { return; }

  var cards = Array.prototype.slice.call(sec.querySelectorAll('.s06-card'));
  var started = false, io = null;

  function fmt(t) {
    if (!isFinite(t) || t < 0) { t = 0; }
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  var players = cards.map(function (card) {
    var audio = card.querySelector('audio');
    var playBtn = card.querySelector('.s06-play');
    var stopBtn = card.querySelector('.s06-stop');
    var seek = card.querySelector('.s06-seek');
    var time = card.querySelector('.s06-time');
    var err = card.querySelector('.s06-err');
    var missing = false;

    function update() {
      var d = audio.duration, c = audio.currentTime || 0;
      var pct = (isFinite(d) && d > 0) ? (c / d) * 100 : 0;
      seek.value = pct * 10;
      seek.style.setProperty('--pct', pct + '%');
      time.textContent = fmt(c) + ' / ' + fmt(d);
    }
    function setPlaying(on) {
      card.classList.toggle('is-playing', on);
      playBtn.textContent = on ? 'Pause' : 'Play';
    }
    function fail() {
      if (missing) { return; }
      missing = true;
      setPlaying(false);
      playBtn.disabled = true; stopBtn.disabled = true; seek.disabled = true;
      err.textContent = 'Audio file not found: ' + (audio.getAttribute('src') || '(no file set)');
      err.hidden = false;
    }
    function stop() {
      audio.pause();
      try { audio.currentTime = 0; } catch (e) { /* ignoré */ }
      update();
    }

    playBtn.addEventListener('click', function () {
      if (missing) { return; }
      if (!audio.paused) { audio.pause(); return; }
      players.forEach(function (p) { if (p.audio !== audio) { p.stop(); } }); /* un seul morceau à la fois */
      var pr = audio.play();
      if (pr && pr.catch) {
        pr.catch(function (e) { if (e && e.name !== 'AbortError') { fail(); } });
      }
    });
    stopBtn.addEventListener('click', stop);
    seek.addEventListener('input', function () {
      var d = audio.duration;
      if (isFinite(d) && d > 0) { audio.currentTime = (seek.value / 1000) * d; }
    });

    audio.addEventListener('play', function () { setPlaying(true); });
    audio.addEventListener('pause', function () { setPlaying(false); });
    audio.addEventListener('ended', function () { setPlaying(false); try { audio.currentTime = 0; } catch (e) {} update(); });
    audio.addEventListener('timeupdate', update);
    audio.addEventListener('loadedmetadata', update);
    audio.addEventListener('error', fail);
    if (!audio.getAttribute('src')) { fail(); }
    update();

    return { audio: audio, stop: stop };
  });

  function stopAll() { players.forEach(function (p) { p.stop(); }); }

  if ('MutationObserver' in window) {
    new MutationObserver(function () { if (sec.hidden) { stopAll(); } })
      .observe(sec, { attributes: true, attributeFilter: ['hidden'] });
  }

  function placeholder(label, path) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#0a1230"/>' +
      '<rect x="12" y="12" width="376" height="376" fill="none" stroke="#8fb8f0" stroke-width="2" stroke-dasharray="8 8" opacity=".6"/>' +
      '<g text-anchor="middle" font-family="Georgia,serif" fill="#d6e4ff"><text x="200" y="185" font-size="28" font-weight="700">INSERT PICTURE HERE</text>' +
      '<text x="200" y="225" font-size="22">' + label + '</text>' +
      '<text x="200" y="260" font-size="16" fill="#8fb8f0">' + path + '</text></g></svg>');
  }
  function loadPhotos() {
    Array.prototype.forEach.call(sec.querySelectorAll('img[data-photo]'), function (img) {
      if (img.getAttribute('src')) { return; }
      var path = img.getAttribute('data-photo');
      img.addEventListener('error', function () { img.src = placeholder(img.getAttribute('data-label') || 'PICTURE', path); }, { once: true });
      img.src = path;
    });
  }

  function floatNotes() {
    var box = document.getElementById('s06-notes');
    if (!box || box.childElementCount) { return; }
    ['\u266A', '\u266B', '\u266A', '\u266B', '\u266A', '\u266B', '\u266A'].forEach(function (ch, i) {
      var n = document.createElement('span'), d = 22 + Math.random() * 16;
      n.className = 's06-note n' + (i + 1);
      n.textContent = ch;
      n.style.cssText = '--x:' + (6 + i * 13 + Math.random() * 6).toFixed(1) + '%;--s:' + (18 + Math.random() * 16).toFixed(0) +
        'px;--d:' + d.toFixed(1) + 's;--dl:-' + (Math.random() * d).toFixed(1) + 's;--sw:' + (Math.random() * 60 - 30).toFixed(0) + 'px';
      box.appendChild(n);
    });
  }

  function start() {
    if (started) { return; } started = true;
    if (sec.hidden) { sec.hidden = false; }
    loadPhotos(); floatNotes();
    sec.scrollTop = 0;
    var els = sec.querySelectorAll('.s06-reveal');
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { threshold: 0.12 });
      Array.prototype.forEach.call(els, function (el) { io.observe(el); });
    } else {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('is-in'); });
    }
  }
  document.addEventListener('samsoma:section-05-finished', function () { setTimeout(start, 0); });

  /* Bouton "chapter 6" de la fin de la Section 05.
     Si <button id="s06-entry"> existe dans index.html (recommandé), le script le branche.
     Sinon, il en crée un automatiquement à la fin de la Section 05. */
  var s05 = document.getElementById('section-05');
  var entry = document.getElementById('s06-entry');
  if (!entry && s05) {
    var s05end = s05.querySelector('.s05-end');
    var host = (s05end && s05end.parentNode) || s05.querySelector('.s05-wrap:last-child') || s05;
    entry = document.createElement('button');
    entry.id = 's06-entry'; entry.type = 'button'; entry.className = 's06-entry';
    entry.innerHTML = 'chapter 6 &rarr;';
    host.appendChild(entry);
  }
  if (entry) {
    entry.addEventListener('click', function () {
      document.dispatchEvent(new CustomEvent('samsoma:section-05-finished'));
      if (s05) { s05.hidden = true; }
      sec.hidden = false;
    });
  }

  if (/s06-preview/.test(location.hash + location.search)) {
    document.body.classList.add('s06-preview');
    start();
  }
})();
