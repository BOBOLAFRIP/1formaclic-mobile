/* 1Formaclic Mobile — animations liées au défilement.
   Rien ne s'exécute si le visiteur a demandé à réduire les animations
   (la classe « anim » n'est alors pas posée) : la page reste complète et lisible. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('anim')) return;

  try {
    var borne = function (v) { return Math.min(1, Math.max(0, v)); };

    var hero = document.querySelector('.hero');
    var heroInner = document.querySelector('.hero-inner');
    var scene = document.querySelector('.scene');
    var etapes = scene ? [].slice.call(scene.querySelectorAll('.scene-step')) : [];
    var ecrans = scene ? [].slice.call(scene.querySelectorAll('.screen')) : [];
    var appareil = scene ? scene.querySelector('.device') : null;
    var grandir = document.querySelector('.cta-grow');
    var etapeActive = -1;

    // Phrase qui s'éclaire : chaque ligne est découpée en mots
    var phrases = [].slice.call(document.querySelectorAll('.statement'));
    phrases.forEach(function (st) {
      [].forEach.call(st.querySelectorAll('.line'), function (ligne) {
        var mots = ligne.textContent.trim().split(/\s+/);
        ligne.textContent = '';
        mots.forEach(function (mot, i) {
          var span = document.createElement('span');
          span.className = 'w';
          span.textContent = mot;
          ligne.appendChild(span);
          if (i < mots.length - 1) ligne.appendChild(document.createTextNode(' '));
        });
      });
    });

    var enAttente = false;
    var maj = function () {
      enAttente = false;
      var vh = window.innerHeight;
      var y = window.scrollY || window.pageYOffset;

      // Ouverture : le titre s'efface et recule légèrement
      if (hero && heroInner) heroInner.style.setProperty('--hp', borne(y / (hero.offsetHeight * 0.85)).toFixed(3));

      // Scène épinglée : le téléphone se redresse en arrivant, puis son écran change à chaque étape
      if (scene && etapes.length) {
        var r = scene.getBoundingClientRect();
        if (appareil) appareil.style.setProperty('--in', borne((vh - r.top) / vh).toFixed(3));
        var f = borne(-r.top / Math.max(1, r.height - vh)) * etapes.length;
        var active = Math.min(etapes.length - 1, Math.floor(f));
        if (active !== etapeActive) {
          etapeActive = active;
          etapes.forEach(function (el, i) { el.classList.toggle('active', i === active); });
          ecrans.forEach(function (el, i) { el.classList.toggle('on', i === active); });
        }
      }

      phrases.forEach(function (st) {
        var r2 = st.getBoundingClientRect();
        var p = borne((vh * 0.82 - r2.top) / (r2.height + vh * 0.25));
        var mots = st.querySelectorAll('.w');
        var allumes = Math.round(p * mots.length);
        for (var i = 0; i < mots.length; i++) mots[i].classList.toggle('on', i < allumes);
      });

      // Bandeau d'appel : grandit en entrant dans l'écran
      if (grandir) {
        var g = grandir.getBoundingClientRect();
        grandir.style.setProperty('--g', borne((vh - g.top) / (vh * 0.6)).toFixed(3));
      }
    };

    var demander = function () {
      if (!enAttente) { enAttente = true; requestAnimationFrame(maj); }
    };
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    maj();

    // Chiffres qui défilent jusqu'à leur valeur quand ils apparaissent
    var chiffres = [].slice.call(document.querySelectorAll('[data-compte]'));
    if (chiffres.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          var el = e.target;
          var fin = parseInt(el.textContent, 10);
          if (!(fin > 0)) return;
          var debut = null, duree = 1400;
          var pas = function (t) {
            if (debut === null) debut = t;
            var k = borne((t - debut) / duree);
            el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 4)));
            if (k < 1) requestAnimationFrame(pas);
          };
          el.textContent = '0';
          requestAnimationFrame(pas);
        });
      }, { threshold: 0.6 });
      chiffres.forEach(function (el) { io.observe(el); });
    }
  } catch (err) {
    // En cas de souci, on coupe les animations pour que tout reste lisible.
    root.classList.remove('anim');
  }
})();
