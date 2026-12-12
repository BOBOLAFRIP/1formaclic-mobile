/* 1Formaclic Mobile — page Catalogue : liste filtrable et comparaison de 3 modèles au plus. */
(function () {
  'use strict';
  var K = window.Mobile;
  if (!K || !K.modeles.length) return;

  var M = K.modeles;
  var MAX = 3;
  var liste = document.getElementById('modeles');
  var compteur = document.getElementById('compteur');
  var f = {
    q: document.getElementById('f-q'),
    marque: document.getElementById('f-marque'),
    os: document.getElementById('f-os'),
    etat: document.getElementById('f-etat'),
    budget: document.getElementById('f-budget'),
    tri: document.getElementById('f-tri')
  };
  var barre = document.getElementById('compare-bar');
  var barreTexte = document.getElementById('compare-texte');
  var dialog = document.getElementById('compare-dialog');
  var tableau = document.getElementById('compare-table');
  var choisis = [];

  /* ---------- Filtres ---------- */

  var marques = {};
  M.forEach(function (m) { marques[m.marque] = (marques[m.marque] || 0) + 1; });
  Object.keys(marques).sort(function (a, b) { return a.localeCompare(b, 'fr', { sensitivity: 'base' }); }).forEach(function (nom) {
    var o = document.createElement('option');
    o.value = nom; o.textContent = nom + ' (' + marques[nom] + ')';
    f.marque.appendChild(o);
  });

  function sansAccent(s) {
    s = String(s).toLowerCase();
    // NFD sépare la lettre de son accent ; on ne garde ensuite que les caractères simples.
    return s.normalize ? s.normalize('NFD').replace(/[^\x00-\x7f]/g, '') : s;
  }

  function filtrer() {
    var q = sansAccent(f.q.value.trim());
    var budget = +f.budget.value || Infinity;
    var res = M.filter(function (m) {
      if (q && sansAccent(m.marque + ' ' + m.nom + ' ' + (m.puce || '')).indexOf(q) === -1) return false;
      if (f.marque.value && m.marque !== f.marque.value) return false;
      if (f.os.value && m.os !== f.os.value) return false;
      var o = K.offre(m, f.etat.value);
      if (!o || o.prix > budget) return false;
      return true;
    });
    // Prix retenu pour le tri : celui de l'état filtré, sinon le moins cher des deux.
    var prix = function (m) { var o = K.offre(m, f.etat.value); return o ? o.prix : Infinity; };
    var note = function (cle) {
      return function (a, b) { return (K.notes(b)[cle] || 0) - (K.notes(a)[cle] || 0) || prix(a) - prix(b); };
    };
    var tris = {
      'prix': function (a, b) { return prix(a) - prix(b); },
      'prix-desc': function (a, b) { return prix(b) - prix(a); },
      'recent': function (a, b) { return String(b.sortie || '').localeCompare(String(a.sortie || '')) || prix(a) - prix(b); },
      'autonomie': note('autonomie'),
      'photo': note('photo'),
      'longevite': note('longevite')
    };
    return res.sort(tris[f.tri.value] || tris.prix);
  }

  /* ---------- Cartes ---------- */

  function carte(m) {
    var coche = choisis.indexOf(m.id) !== -1;
    var infos = [];
    if (m.ecran) infos.push(['Écran', String(m.ecran).replace('.', ',') + ' po' + (m.hz ? ' · ' + m.hz + ' Hz' : '')]);
    if (m.poids) infos.push(['Poids', m.poids + ' g']);
    if (m.labelUE && m.labelUE.autonomieH) infos.push(['Autonomie', K.nombre(m.labelUE.autonomieH) + ' h (test européen)']);
    else if (m.batterie) infos.push(['Batterie', K.nombre(m.batterie) + ' mAh']);
    if (m.majJusqua) infos.push(['Mises à jour', 'jusqu’en ' + m.majJusqua]);
    return '<li class="model' + (coche ? ' selected' : '') + '">' +
      '<div class="model-top"><div>' + K.dessin(m) + '</div><div>' +
        '<span class="brand-name">' + K.esc(m.marque) + '</span>' +
        '<h3>' + K.esc(K.nomCourt(m)) + '</h3>' +
        '<span class="sub">' + K.esc(K.sousTitre(m)) + '</span>' +
      '</div></div>' +
      '<ul class="specs">' + infos.map(function (i) { return '<li><span>' + i[0] + '</span>' + K.esc(i[1]) + '</li>'; }).join('') + '</ul>' +
      K.jauges(m) +
      '<div class="model-foot">' +
        '<div class="offers">' + K.offresHtml(m) + '</div>' +
        '<label class="compare-toggle"><input type="checkbox" data-id="' + K.esc(m.id) + '"' + (coche ? ' checked' : '') +
          (!coche && choisis.length >= MAX ? ' disabled' : '') + '> Comparer<span class="sr-only"> ' + K.esc(K.nomComplet(m)) + '</span></label>' +
      '</div>' +
    '</li>';
  }

  function afficher() {
    var res = filtrer();
    liste.innerHTML = res.map(carte).join('');
    compteur.textContent = res.length + (res.length > 1 ? ' modèles affichés' : ' modèle affiché') + ' sur ' + M.length;
    document.getElementById('vide').hidden = res.length > 0;
  }

  /* ---------- Comparaison ---------- */

  function majBarre() {
    var noms = choisis.map(function (id) { var m = K.parId(id); return m ? m.nom : ''; });
    barreTexte.textContent = choisis.length === 1
      ? noms[0] + ' : ajoutez un 2e modèle'
      : choisis.length + ' modèles : ' + noms.join(', ');
    barre.classList.toggle('show', choisis.length > 0);
    document.getElementById('compare-ouvrir').disabled = choisis.length < 2;
    try {
      history.replaceState(null, '', choisis.length ? '#cmp=' + choisis.join(',') : location.pathname + location.search);
    } catch (err) { /* ouverture en fichier local : sans gravité */ }
  }

  var ouiNon = function (v) { return v == null ? '—' : v ? 'Oui' : 'Non'; };
  var LIGNES = [
    { nom: 'Prix neuf', val: function (m) { return m.prix; }, txt: function (m) { return m.prix == null ? 'Plus vendu neuf' : K.euro(m.prix) + (m.revendeur ? ' (' + m.revendeur + ')' : ''); }, mieux: 'min' },
    { nom: 'Prix reconditionné', val: function (m) { return m.occasion && m.occasion.prix; }, txt: function (m) { return m.occasion && m.occasion.prix != null ? 'dès ' + K.euro(m.occasion.prix) + ' (Back Market)' : '—'; }, mieux: 'min' },
    { nom: 'Stockage · mémoire', txt: function (m) { return (m.stockage ? m.stockage + ' Go' : '—') + (m.ram ? ' · ' + m.ram + ' Go' : ''); } },
    { nom: 'Écran', txt: function (m) { return m.ecran ? String(m.ecran).replace('.', ',') + ' pouces' + (m.hz ? ', ' + m.hz + ' Hz' : '') + (m.pliant ? ', pliant' : '') : '—'; } },
    { nom: 'Poids', val: function (m) { return m.poids; }, txt: function (m) { return m.poids ? m.poids + ' g' : '—'; }, mieux: 'min' },
    { nom: 'Autonomie (test européen)', val: function (m) { return m.labelUE && m.labelUE.autonomieH; }, txt: function (m) { return m.labelUE && m.labelUE.autonomieH ? K.nombre(m.labelUE.autonomieH) + ' h' : '—'; }, mieux: 'max' },
    { nom: 'Batterie', val: function (m) { return m.batterie; }, txt: function (m) { return m.batterie ? K.nombre(m.batterie) + ' mAh' : '—'; }, mieux: 'max' },
    { nom: 'Charge', val: function (m) { return m.charge; }, txt: function (m) { return (m.charge ? m.charge + ' W' : '—') + (m.sansFil ? ', sans fil' : ''); }, mieux: 'max' },
    { nom: 'Puce', txt: function (m) { return m.puce || '—'; } },
    { nom: 'Photo', txt: function (m) {
        var t = [];
        if (m.photoPrincipal) t.push('principal ' + m.photoPrincipal + ' Mpx');
        if (m.ultraGrandAngle) t.push('ultra grand-angle');
        if (K.aTele(m)) t.push('téléobjectif' + (m.zoomOptique > 0 ? ' ×' + K.nombre(m.zoomOptique) : ''));
        return t.join(', ') || '—';
      } },
    { nom: 'Étanchéité', txt: function (m) { return m.ip || 'Non certifié'; } },
    { nom: 'Mises à jour jusqu’en', val: function (m) { return m.majJusqua; }, txt: function (m) { return m.majJusqua || '—'; }, mieux: 'max' },
    { nom: 'Réparabilité (classe UE)', txt: function (m) { return (m.labelUE && m.labelUE.reparabilite) || '—'; } },
    { nom: 'Résistance aux chutes (classe UE)', txt: function (m) { return (m.labelUE && m.labelUE.chutes) || '—'; } },
    { nom: 'eSIM', txt: function (m) { return ouiNon(m.esim); } },
    { nom: 'Sortie', txt: function (m) { return K.dateFr(m.sortie) || '—'; } }
  ];

  function ouvrirComparaison() {
    var ms = choisis.map(K.parId).filter(Boolean);
    if (ms.length < 2) return;
    var html = '<thead><tr><th scope="col"><span class="sr-only">Caractéristique</span></th>' +
      ms.map(function (m) { return '<th scope="col"><small>' + K.esc(m.marque) + '</small>' + K.esc(K.nomCourt(m)) + '</th>'; }).join('') +
      '</tr></thead><tbody>';
    LIGNES.forEach(function (l) {
      var best = null;
      if (l.mieux) {
        var vals = ms.map(l.val).filter(function (v) { return v != null && v !== false; });
        if (vals.length === ms.length) {
          best = Math[l.mieux].apply(null, vals);
          if (vals.every(function (v) { return v === best; })) best = null;   // égalité : rien à souligner
        }
      }
      html += '<tr><th scope="row">' + l.nom + '</th>' + ms.map(function (m) {
        var estMieux = best != null && l.val(m) === best;
        return '<td' + (estMieux ? ' class="best"' : '') + '>' + K.esc(l.txt(m)) +
          (estMieux ? '<span class="sr-only"> (meilleur des modèles comparés)</span>' : '') + '</td>';
      }).join('') + '</tr>';
    });
    html += '<tr><th scope="row">Fiches des revendeurs</th>' + ms.map(function (m) { return '<td>' + (K.offres(m).map(K.lienOffre).join('<br>') || '—') + '</td>'; }).join('') + '</tr></tbody>';
    tableau.innerHTML = html;
    document.getElementById('compare-avis').href = 'contact.html#modeles=' + choisis.join(',');
    if (dialog.showModal) { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
  }

  liste.addEventListener('change', function (e) {
    var id = e.target.getAttribute && e.target.getAttribute('data-id');
    if (!id) return;
    var i = choisis.indexOf(id);
    if (e.target.checked && i === -1 && choisis.length < MAX) choisis.push(id);
    if (!e.target.checked && i !== -1) choisis.splice(i, 1);
    afficher();
    majBarre();
    // L'affichage vient d'être reconstruit : on rend le focus à la case qui vient d'être cochée.
    var again = liste.querySelector('input[data-id="' + id + '"]');
    if (again) again.focus();
  });

  document.getElementById('compare-ouvrir').addEventListener('click', ouvrirComparaison);
  document.getElementById('compare-vider').addEventListener('click', function () { choisis = []; afficher(); majBarre(); });
  document.getElementById('compare-fermer').addEventListener('click', function () {
    if (dialog.close) dialog.close(); else dialog.removeAttribute('open');
  });
  // Un clic sur le fond assombri ferme la fenêtre
  dialog.addEventListener('click', function (e) { if (e.target === dialog && dialog.close) dialog.close(); });

  Object.keys(f).forEach(function (cle) { f[cle].addEventListener('input', afficher); });
  document.getElementById('filtres').addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('f-reset').addEventListener('click', function () {
    f.q.value = ''; f.marque.value = ''; f.os.value = ''; f.etat.value = 'tous'; f.budget.value = ''; f.tri.value = 'prix';
    afficher();
  });

  // Comparaison transmise par l'adresse (#cmp=id1,id2,id3), par exemple depuis le guide
  function lireAdresse() {
    var m = /cmp=([^&]+)/.exec(location.hash);
    if (!m) return false;
    choisis = [];
    decodeURIComponent(m[1]).split(',').forEach(function (id) {
      if (K.parId(id) && choisis.indexOf(id) === -1 && choisis.length < MAX) choisis.push(id);
    });
    return true;
  }
  function demarrer() {
    afficher();
    majBarre();
    if (choisis.length >= 2) ouvrirComparaison();
  }

  lireAdresse();
  demarrer();
  window.addEventListener('hashchange', function () { if (lireAdresse()) demarrer(); });
})();
