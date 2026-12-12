/* 1Formaclic Mobile — guide d'achat « Quel smartphone pour moi ? »
   Le visiteur indique son budget, l'état accepté (neuf, reconditionné), son système,
   la taille voulue et jusqu'à deux priorités ; la page classe les modèles du catalogue
   et en retient trois. */
(function () {
  'use strict';
  var K = window.Mobile;
  if (!K || !K.modeles.length) return;

  var M = K.modeles.filter(function (m) { return K.offre(m, 'tous'); });
  var form = document.getElementById('guide-form');
  var sortie = document.getElementById('guide-resultats');
  var budget = document.getElementById('budget');
  var budgetOut = document.getElementById('budget-out');
  var MAX_PRIORITES = 2;

  // Bornes du curseur de budget, d'après les prix du catalogue (neuf et reconditionné)
  var mini = M.map(function (m) { return K.offre(m, 'tous').prix; });
  var maxi = M.map(function (m) { return Math.max.apply(null, K.offres(m).map(function (o) { return o.prix; })); });
  var pMin = Math.ceil(Math.min.apply(null, mini) / 50) * 50;
  var pMax = Math.ceil(Math.max.apply(null, maxi) / 50) * 50;
  budget.min = pMin; budget.max = pMax; budget.step = 50;
  document.getElementById('budget-min').textContent = K.euro(pMin);
  document.getElementById('budget-max').textContent = K.euro(pMax);

  // Un choix n'est proposé que si le catalogue le permet
  var masquer = function (nom, valeur) {
    var el = form.querySelector('input[name="' + nom + '"][value="' + valeur + '"]');
    if (el) el.parentNode.hidden = true;
  };
  if (!M.some(function (m) { return m.pliant; })) masquer('taille', 'pliant');
  if (!M.some(function (m) { return K.offre(m, 'occasion'); })) {
    var etats = form.querySelector('[data-etats]');
    if (etats) etats.hidden = true;
  }

  /* ---------- État <-> adresse de la page (lien partageable) ---------- */

  function lire() {
    var priorites = [].filter.call(form.querySelectorAll('input[name="priorite"]'), function (c) { return c.checked; })
      .map(function (c) { return c.value; });
    return {
      b: +budget.value,
      e: form.etat.value,
      os: form.os.value,
      t: form.taille.value,
      p: priorites
    };
  }

  function ecrireAdresse(e) {
    var h = 'b=' + e.b + (e.e !== 'tous' ? '&e=' + e.e : '') + (e.os !== 'tous' ? '&os=' + e.os : '') +
      (e.t !== 'toutes' ? '&t=' + e.t : '') + (e.p.length ? '&p=' + e.p.join(',') : '');
    try { history.replaceState(null, '', '#' + h); } catch (err) { /* ouverture en fichier local : sans gravité */ }
  }

  function lireAdresse() {
    var e = {};
    location.hash.replace(/^#/, '').split('&').forEach(function (part) {
      var kv = part.split('=');
      if (kv[0]) e[kv[0]] = decodeURIComponent(kv[1] || '');
    });
    var b = Math.round(+e.b / 50) * 50;
    // Budget absent ou illisible : 500 € ; hors bornes : ramené à la borne la plus proche.
    budget.value = Math.min(pMax, Math.max(pMin, b > 0 ? b : 500));
    var coche = function (nom, valeur) {
      var el = form.querySelector('input[name="' + nom + '"][value="' + valeur + '"]');
      if (el && !el.parentNode.hidden) el.checked = true;
    };
    if (e.e) coche('etat', e.e);
    if (e.os) coche('os', e.os);
    if (e.t) coche('taille', e.t);
    (e.p ? e.p.split(',') : []).slice(0, MAX_PRIORITES).forEach(function (p) { coche('priorite', p); });
  }

  /* ---------- Classement ---------- */

  // L'offre retenue pour ce visiteur (selon l'état accepté), ou null si le modèle ne convient pas.
  function retenir(m, e) {
    if (e.os === 'ios' && m.os !== 'iOS') return null;
    if (e.os === 'android' && m.os !== 'Android') return null;
    if (e.t === 'pliant' && !m.pliant) return null;
    if (e.t === 'compact' && (m.pliant || !(m.ecran <= 6.3))) return null;
    if (e.t === 'grand' && (m.pliant || !(m.ecran >= 6.6))) return null;
    var o = K.offre(m, e.e);
    return o && o.prix <= e.b ? o : null;
  }

  // Moyenne pondérée des notes : un critère prioritaire compte trois fois.
  // La légèreté n'entre dans le calcul que si le visiteur la choisit.
  function score(m, o, e) {
    var n = K.notes(m);
    var poids = { photo: 1, autonomie: 1, puissance: 1, longevite: 1, legerete: 0 };
    e.p.forEach(function (p) { poids[p] = 3; });
    var somme = 0, total = 0;
    Object.keys(poids).forEach(function (cle) {
      if (!poids[cle]) return;
      somme += poids[cle] * (n[cle] == null ? 5 : n[cle]);
      total += poids[cle];
    });
    // À notes proches, le moins cher passe devant.
    return somme / total + (1 - o.prix / e.b) * 0.8;
  }

  var RANGS = ['Premier choix', 'Deuxième choix', 'Troisième choix'];

  function carte(c, rang, e) {
    var m = c.m, o = c.o;
    // L'autre offre du même modèle, à titre d'information (ex. le prix neuf d'un modèle retenu en reconditionné)
    var autre = K.offres(m).filter(function (x) { return x.type !== o.type; })[0];
    return '<article class="pick' + (rang === 0 ? ' first' : '') + '">' +
      '<a class="pick-art" href="' + K.lienFiche(m) + '" tabindex="-1" aria-hidden="true">' + K.visuel(m) + '</a>' +
      '<div>' +
        '<span class="pick-rank">' + RANGS[rang] + ' · ' + K.ETATS[o.type] + '</span>' +
        '<div class="pick-top"><h3><a href="' + K.lienFiche(m) + '">' + K.esc(K.nomComplet(m)) + '</a></h3>' + K.prixOffre(o) + '</div>' +
        '<p class="sub">' + K.esc(K.sousTitre(m)) + '</p>' +
        K.listeAtouts(m, e.p) +
        K.jauges(m, e.p) +
        '<p class="pick-links">' + K.lienOffre(o) + '<a class="arrow" href="' + K.lienFiche(m) + '">Voir la fiche<span class="sr-only"> ' + K.esc(K.nomComplet(m)) + '</span></a>' +
          (autre ? '<span class="also">Aussi ' + K.esc(K.offreTexte(autre)) + ' chez ' + K.esc(autre.revendeur || 'le revendeur') + '</span>' : '') +
        '</p>' +
      '</div>' +
    '</article>';
  }

  function afficher() {
    var e = lire();
    budgetOut.textContent = K.euro(e.b);
    ecrireAdresse(e);

    var candidats = [];
    M.forEach(function (m) {
      var o = retenir(m, e);
      if (o) candidats.push({ m: m, o: o, s: score(m, o, e) });
    });
    candidats.sort(function (a, b) { return b.s - a.s || a.o.prix - b.o.prix; });

    if (!candidats.length) {
      var sansBudget = { b: Infinity, e: e.e, os: e.os, t: e.t };
      var moinsCher = M.map(function (m) { return { m: m, o: retenir(m, sansBudget) }; })
        .filter(function (c) { return c.o; })
        .sort(function (a, b) { return a.o.prix - b.o.prix; })[0];
      sortie.innerHTML = '<div class="results-head"><h2>Aucun modèle ne correspond</h2></div>' +
        '<div class="empty"><p>' + (moinsCher
          ? 'Avec ces choix, le premier modèle du catalogue est à ' + K.euro(moinsCher.o.prix) + ' (' + K.esc(K.nomComplet(moinsCher.m)) + ', ' + K.ETATS[moinsCher.o.type].toLowerCase() + '). Augmentez le budget ou élargissez vos choix.'
          : 'Aucun modèle du catalogue ne réunit ces choix. Élargissez l’état, le système ou la taille.') +
        '</p></div>';
      return;
    }

    var top = candidats.slice(0, 3);
    var ids = top.map(function (c) { return c.m.id; }).join(',');
    sortie.innerHTML =
      '<div class="results-head"><h2>' + (top.length > 1 ? 'Nos ' + top.length + ' recommandations' : 'Notre recommandation') + '</h2>' +
      '<p>' + candidats.length + (candidats.length > 1 ? ' modèles correspondent' : ' modèle correspond') + ' à vos choix.</p></div>' +
      top.map(function (c, i) { return carte(c, i, e); }).join('') +
      '<div class="actions">' +
        '<a class="btn" href="contact.html#modeles=' + ids + '">Demander un avis sur cette sélection</a>' +
        (top.length > 1 ? '<a class="arrow" href="catalogue.html#cmp=' + ids + '">Comparer en détail</a>' : '') +
      '</div>';
  }

  // Deux priorités au maximum : les autres cases se grisent.
  function limiterPriorites() {
    var cases = [].slice.call(form.querySelectorAll('input[name="priorite"]'));
    var n = cases.filter(function (c) { return c.checked; }).length;
    cases.forEach(function (c) { c.disabled = !c.checked && n >= MAX_PRIORITES; });
  }

  lireAdresse();
  limiterPriorites();
  afficher();

  form.addEventListener('input', function () { limiterPriorites(); afficher(); });
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  window.addEventListener('hashchange', function () {
    [].forEach.call(form.querySelectorAll('input[name="priorite"]'), function (c) { c.checked = false; c.disabled = false; });
    form.etat.value = 'tous'; form.os.value = 'tous'; form.taille.value = 'toutes';
    lireAdresse(); limiterPriorites(); afficher();
  });
})();
