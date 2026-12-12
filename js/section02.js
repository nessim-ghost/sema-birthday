/* SAMSOMA - Section 02 : Royaume vampire. Utilise le même système d'événements que la Section 01. */
(function () {
  'use strict';
  var sec = document.getElementById('section-02');
  if (!sec) { return; }

  /* #SECRETS : anecdotes humoristiques (fictives). Modifie, ajoute ou supprime des lignes librement. */
  var SECRETS = [
    ['Dossier 001', 'Wiped out the entire human race. Nessim was the only one spared.'],
    ['Dossier 002', 'Older than every vampire in existence. Even Dracula fears her.'],
    ['Dossier 003', "Extremely dangerous. Watch your words. One wrong sentence and you're DONE."],
    ['Dossier 004', 'Has a serious taste for Nessim s blood. Apparently hes her favourite meal'],
    ['Dossier 005', 'she Wears a hot vampire dress and looks way too sexy for someone this dangerous Warning: Excessive staring may result in an extremely jealous Nessim. Viewer discretion is advised'],
    ['Dossier 006', "Dangerously smart. Never trust that innocent face. Shes already thinking of a way to outsmart you"]
  ];

  var box = document.getElementById('s02-cards');
  SECRETS.forEach(function (s) {
    var c = document.createElement('div');
    c.className = 's02-card s02-reveal';
    var b = document.createElement('b'); b.textContent = s[0];
    var p = document.createElement('p'); p.textContent = s[1];
    c.appendChild(b); c.appendChild(p); box.appendChild(c);
  });

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;

  /* La Section 01 envoie cet événement puis affiche #section-02 : on prépare l'apparition juste après. */
  document.addEventListener('samsoma:section-01-finished', function () {
    setTimeout(function () {
      sec.scrollTop = 0;
      Array.prototype.forEach.call(sec.querySelectorAll('.s02-reveal'), function (el) {
        io ? io.observe(el) : el.classList.add('is-in');
      });
    }, 0);
  });

  /* Bouton vers la Section 03 : même principe que la Section 01. */
  document.getElementById('s02-next').addEventListener('click', function () {
    document.dispatchEvent(new CustomEvent('samsoma:section-02-finished'));
    var next = document.getElementById('section-03');
    if (next) { sec.hidden = true; next.hidden = false; }
  });
})();
