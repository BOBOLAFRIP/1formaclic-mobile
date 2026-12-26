/* 1Formaclic Mobile — fonctions communes à toutes les pages.
   Le catalogue (js/catalogue.js) doit être chargé avant ce fichier sur les pages qui l'utilisent. */
(function () {
  'use strict';

  var CAT = window.CATALOGUE || { releve: null, modeles: [] };
  var M = CAT.modeles || [];
  var ANNEE = new Date().getFullYear();

  /* ---------- Outils ---------- */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function nombre(n) { return Number(n).toLocaleString('fr-FR'); }
  function euro(n) { return n == null ? 'Prix non relevé' : nombre(n) + ' €'; }

  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  // '2026-12-12' -> '12 décembre 2026' ; '2026-09' -> 'septembre 2026'
  function dateFr(iso) {
    if (!iso) return '';
    var p = String(iso).split('-');
    var mois = MOIS[+p[1] - 1] || '';
    if (p.length >= 3) return (+p[2] === 1 ? '1er' : +p[2]) + ' ' + mois + ' ' + p[0];
    return (mois + ' ' + p[0]).trim();
  }

  function parId(id) {
    for (var i = 0; i < M.length; i++) if (M[i].id === id) return M[i];
    return null;
  }

  // « Motorola Moto G06 », mais « Honor 600 » et non « Honor Honor 600 »
  function nomComplet(m) {
    return m.nom.toLowerCase().indexOf(m.marque.toLowerCase()) === 0 ? m.nom : m.marque + ' ' + m.nom;
  }
  // Nom sans la marque, là où elle est déjà écrite au-dessus (« Core-M6 » sous « Crosscall »).
  // On garde le nom entier si le reste ne commence pas par une lettre (« Xiaomi 17T », « Fairphone (Gen. 6) »).
  function nomCourt(m) {
    var reste = m.nom.toLowerCase().indexOf(m.marque.toLowerCase() + ' ') === 0 ? m.nom.slice(m.marque.length + 1) : m.nom;
    return /^[a-z]/i.test(reste) ? reste : m.nom;
  }
  // Téléobjectif présent : grossissement connu (zoomOptique) ou seulement signalé (tele: true)
  function aTele(m) { return m.zoomOptique > 0 || m.tele === true; }

  // Adresse de la fiche détaillée d'un modèle
  function lienFiche(m) { return 'fiche.html?id=' + encodeURIComponent(m.id); }
  // « jusqu'en 2031 », ou « au moins jusqu'en 2031 » quand l'année est un minimum garanti (majMin)
  function majTexte(m) { return (m.majMin ? 'au moins ' : '') + 'jusqu’en ' + m.majJusqua; }

  function borne(v, min, max) { return Math.min(max, Math.max(min, v)); }
  // Ramène v (entre a et b) sur une note de 2 à 10.
  function echelle(v, a, b) {
    if (b <= a) return 6;
    return 2 + borne((v - a) / (b - a), 0, 1) * 8;
  }
  function etendue(valeurs) {
    if (!valeurs.length) return null;
    return { min: Math.min.apply(null, valeurs), max: Math.max.apply(null, valeurs) };
  }

  /* ---------- Notes, calculées à partir des caractéristiques relevées ----------
     Aucune note n'est saisie à la main : la méthode est expliquée sur la page Guide. */

  /* Autonomie : on affiche partout la capacité de la batterie (mAh), mais on ne note pas d'après elle seule,
     car à capacité égale un iPhone tient plus longtemps qu'un téléphone Android.
     La jauge part de la durée du test de l'étiquette énergie européenne (heures par charge) ;
     quand elle manque, on l'estime : capacité × durée moyenne par mAh des modèles du même système. */
  var avecH = M.filter(function (m) { return m.labelUE && m.labelUE.autonomieH; });
  var hParMah = {};
  ['iOS', 'Android'].forEach(function (os) {
    var r = avecH.filter(function (m) { return m.os === os && m.batterie; })
      .map(function (m) { return m.labelUE.autonomieH / m.batterie; });
    if (r.length) hParMah[os] = r.reduce(function (a, b) { return a + b; }, 0) / r.length;
  });
  function heuresAutonomie(m) {
    if (m.labelUE && m.labelUE.autonomieH) return m.labelUE.autonomieH;
    if (m.batterie && hParMah[m.os]) return m.batterie * hParMah[m.os];
    return null;
  }

  function notePhoto(m) {
    var n = 3;
    if (m.ultraGrandAngle) n += 2;
    if (m.zoomOptique >= 3) n += 3; else if (aTele(m)) n += 2;
    if (m.puceNiveau === 3) n += 2; else if (m.puceNiveau === 2) n += 1;
    return n;
  }
  var etA = etendue(M.map(heuresAutonomie).filter(function (h) { return h != null; }));
  function noteAutonomie(m) {
    var h = heuresAutonomie(m);
    return h == null || !etA ? null : echelle(h, etA.min, etA.max);
  }
  function notePuissance(m) {
    return m.puceNiveau === 3 ? 10 : m.puceNiveau === 2 ? 7 : m.puceNiveau === 1 ? 4 : null;
  }
  function noteLongevite(m) {
    if (!m.majJusqua) return null;
    var n = 2 + borne(m.majJusqua - ANNEE, 0, 7);
    var r = m.labelUE && m.labelUE.reparabilite;
    if (r === 'A') n += 1; else if (r === 'B') n += 0.5;
    return borne(n, 2, 10);
  }
  function noteLegerete(m) {
    if (!m.poids) return null;
    return 2 + borne((230 - m.poids) / 70, 0, 1) * 8;
  }

  function notes(m) {
    return {
      photo: notePhoto(m),
      autonomie: noteAutonomie(m),
      puissance: notePuissance(m),
      longevite: noteLongevite(m),
      legerete: noteLegerete(m)
    };
  }

  var AXES = [
    { cle: 'photo', nom: 'Photo' },
    { cle: 'autonomie', nom: 'Autonomie' },
    { cle: 'puissance', nom: 'Puissance' },
    { cle: 'longevite', nom: 'Longévité' }
  ];

  // Jauges d'un modèle ; `priorites` met en couleur les critères choisis par le visiteur.
  function jauges(m, priorites) {
    var n = notes(m);
    priorites = priorites || [];
    return '<dl class="bars">' + AXES.map(function (a) {
      var v = n[a.cle];
      var chaud = priorites.indexOf(a.cle) !== -1 ? ' hot' : '';
      var texte = v == null ? 'non noté' : Math.round(v) + ' sur 10';
      return '<div class="bar' + chaud + '"><dt>' + a.nom + '<span class="sr-only"> : ' + texte + '</span></dt>' +
        '<dd aria-hidden="true"><i style="width:' + (v == null ? 0 : Math.round(v * 10)) + '%"></i></dd></div>';
    }).join('') + '</dl>';
  }

  /* ---------- Points forts et points faibles, en clair ---------- */

  function atouts(m, priorites) {
    priorites = priorites || [];
    var plus = [], moins = [];
    var ajoute = function (liste, axe, texte) { liste.push({ axe: axe, texte: texte }); };

    if (aTele(m)) ajoute(plus, 'photo', 'Téléobjectif' + (m.zoomOptique > 0 ? ' ×' + nombre(m.zoomOptique) : ''));
    else if (m.zoomOptique === 0 && priorites.indexOf('photo') !== -1) ajoute(moins, 'photo', 'Pas de téléobjectif');
    if (m.ultraGrandAngle === false) ajoute(moins, 'photo', 'Pas d’ultra grand-angle');

    if (m.batterie && noteAutonomie(m) >= 6.5) ajoute(plus, 'autonomie', 'Batterie ' + nombre(m.batterie) + ' mAh');
    if (m.charge >= 60) ajoute(plus, 'autonomie', 'Charge rapide ' + m.charge + ' W');

    if (m.puceNiveau === 3) ajoute(plus, 'puissance', 'Puce haut de gamme');
    else if (m.puceNiveau === 1 && priorites.indexOf('puissance') !== -1) ajoute(moins, 'puissance', 'Puce d’entrée de gamme');

    if (m.majJusqua) {
      if (m.majJusqua - ANNEE >= 5) ajoute(plus, 'longevite', 'Mises à jour ' + majTexte(m));
      else if (m.majJusqua - ANNEE <= 2) ajoute(moins, 'longevite', m.majMin ? 'Mises à jour garanties jusqu’en ' + m.majJusqua + ' seulement' : 'Mises à jour jusqu’en ' + m.majJusqua + ' seulement');
    }
    if (m.labelUE && (m.labelUE.reparabilite === 'A' || m.labelUE.reparabilite === 'B')) {
      ajoute(plus, 'longevite', 'Réparabilité classe ' + m.labelUE.reparabilite);
    }

    if (m.poids && m.poids <= 175) ajoute(plus, 'legerete', 'Léger : ' + m.poids + ' g');
    else if (m.poids >= 215) ajoute(moins, 'legerete', 'Lourd : ' + m.poids + ' g');

    if (m.ip === 'IP68' || m.ip === 'IP69' || m.ip === 'IP68/IP69') ajoute(plus, 'autre', 'Étanche ' + m.ip);
    if (m.sansFil) ajoute(plus, 'autre', 'Recharge sans fil');

    // Les critères prioritaires du visiteur passent en premier.
    var tri = function (a, b) {
      return (priorites.indexOf(b.axe) !== -1) - (priorites.indexOf(a.axe) !== -1);
    };
    plus.sort(tri); moins.sort(tri);
    return {
      plus: plus.slice(0, 4).map(function (x) { return x.texte; }),
      moins: moins.slice(0, 2).map(function (x) { return x.texte; })
    };
  }

  function listeAtouts(m, priorites) {
    var a = atouts(m, priorites);
    if (!a.plus.length && !a.moins.length) return '';
    return '<ul class="reasons">' +
      a.plus.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      a.moins.map(function (t) { return '<li class="minus">' + esc(t) + '</li>'; }).join('') +
      '</ul>';
  }

  /* ---------- Dessin schématique d'un téléphone (vu de dos) ----------
     Utilisé quand il n'y a pas de photo officielle : la taille suit la diagonale de l'écran,
     le nombre d'objectifs suit la fiche (principal, ultra grand-angle, téléobjectif). */

  function dessin(m) {
    var teinte = '#ebe4d8';
    var livre = m.pliant && m.ecran >= 7.2;   // pliant « livre », plus large que haut une fois ouvert
    var w, h;
    if (livre) { w = 54; h = 62; }
    else {
      w = borne(34 + ((m.ecran || 6.4) - 6) * 12, 30, 46);
      h = Math.min(100, w * 2.08);
    }
    var x = (60 - w) / 2, y = (110 - h) / 2;
    var objectifs = 1 + (m.ultraGrandAngle ? 1 : 0) + (aTele(m) ? 1 : 0);
    var s = '<svg class="phone-art" viewBox="0 0 60 110" role="img" aria-label="Schéma : ' + esc(nomComplet(m)) +
      ', ' + objectifs + (objectifs > 1 ? ' objectifs' : ' objectif') + '">';
    s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + teinte + '" stroke="#1d1d1f" stroke-width="1.1"/>';
    if (m.pliant) {
      s += livre
        ? '<line x1="30" y1="' + (y + 3) + '" x2="30" y2="' + (y + h - 3) + '" stroke="#1d1d1f" stroke-width="0.8" stroke-dasharray="2 2"/>'
        : '<line x1="' + (x + 3) + '" y1="55" x2="' + (x + w - 3) + '" y2="55" stroke="#1d1d1f" stroke-width="0.8" stroke-dasharray="2 2"/>';
    }
    var cx = x + 9, cy = y + 10;
    for (var i = 0; i < objectifs; i++) {
      var px = cx + (i === 2 ? 9 : 0);
      var py = cy + (i === 1 ? 10 : i === 2 ? 5 : 0);
      s += '<circle cx="' + px + '" cy="' + py + '" r="3.6" fill="#1d1d1f"/><circle cx="' + px + '" cy="' + py + '" r="1.3" fill="#6e6e73"/>';
    }
    return s + '</svg>';
  }

  /* Visuel d'un modèle : une photo dont la licence permet l'usage (champ photo, chemin dans
     assets/photos/), sinon le dessin schématique. */
  function visuel(m) {
    if (!m.photo) return dessin(m);
    return '<img class="phone-photo' + (m.photoDetouree ? ' photo-detouree' : m.photoFondBlanc ? '' : ' photo-scene') + '" src="' + esc(m.photo) + '" alt="Photo : ' + esc(nomComplet(m)) +
      '" loading="lazy" decoding="async">';
  }
  // Mention exigée par les licences : auteur, source et licence
  function creditPhoto(m) {
    if (!m.photo) return '';
    return '<a href="' + esc(m.photoSource) + '">' + esc(m.photoCredit) + '</a>' +
      (m.photoLicence ? ' · <a href="' + esc(m.photoLicenceUrl) + '">' + esc(m.photoLicence) + '</a>, ' + (m.photoDetouree ? 'détourée et retouchée' : 'redimensionnée') : '');
  }

  /* ---------- Phrases toutes faites ---------- */

  /* Offres d'un modèle : neuf (prix relevé chez un revendeur) et reconditionné
     (prix « à partir de » relevé chez Back Market). `etat` vaut 'neuf', 'occasion' ou 'tous'. */
  function offres(m) {
    var liste = [];
    if (m.prix != null) {
      liste.push({ type: 'neuf', prix: m.prix, habituel: m.prixHabituel, revendeur: m.revendeur, url: m.url });
    }
    if (m.occasion && m.occasion.prix != null) {
      liste.push({ type: 'occasion', prix: m.occasion.prix, revendeur: m.occasion.revendeur || 'Back Market', url: m.occasion.url });
    }
    return liste;
  }
  // L'offre retenue pour un état donné ; avec 'tous', la moins chère des deux.
  function offre(m, etat) {
    var liste = offres(m).filter(function (o) { return !etat || etat === 'tous' || o.type === etat; });
    liste.sort(function (a, b) { return a.prix - b.prix; });
    return liste[0] || null;
  }

  function prixOffre(o) {
    return '<span class="price">' + (o.type === 'occasion' ? '<small>dès </small>' : '') + euro(o.prix) +
      (o.habituel && o.habituel > o.prix ? '<s>' + euro(o.habituel) + '</s>' : '') + '</span>';
  }
  function lienOffre(o) {
    if (!o.url) return '';
    return '<a class="shop" href="' + esc(o.url) + '" target="_blank" rel="noopener noreferrer">Voir chez ' +
      esc(o.revendeur || 'le revendeur') + '<span class="sr-only"> (nouvel onglet)</span> ↗</a>';
  }
  var ETATS = { neuf: 'Neuf', occasion: 'Reconditionné' };

  // Toutes les offres d'un modèle, une ligne par état (cartes du catalogue)
  function offresHtml(m) {
    var liste = offres(m);
    if (!liste.length) return '<p class="offer"><span class="offer-kind">Prix non relevé</span></p>';
    return liste.map(function (o) {
      return '<p class="offer"><span class="offer-kind">' + ETATS[o.type] + '</span>' + prixOffre(o) + lienOffre(o) + '</p>';
    }).join('');
  }

  // Résumé en texte : « neuf 969 € » ou « reconditionné dès 451 € »
  function offreTexte(o) {
    return o.type === 'occasion' ? 'reconditionné dès ' + euro(o.prix) : 'neuf ' + euro(o.prix);
  }

  function sousTitre(m) {
    var t = [];
    if (m.stockage) t.push(m.stockage >= 1024 ? (m.stockage / 1024) + ' To' : m.stockage + ' Go');
    if (m.ecran) t.push(String(m.ecran).replace('.', ',') + ' pouces');
    t.push(m.os);
    return t.join(' · ');
  }

  /* ---------- Comportements communs ---------- */

  var root = document.documentElement;

  // Mentions qui dépendent du catalogue (date du relevé, nombre de modèles…)
  [].forEach.call(document.querySelectorAll('[data-releve]'), function (el) { el.textContent = dateFr(CAT.releve); });
  [].forEach.call(document.querySelectorAll('[data-nb-modeles]'), function (el) { el.textContent = M.length; });
  [].forEach.call(document.querySelectorAll('[data-nb-marques]'), function (el) {
    var vues = {};
    M.forEach(function (m) { vues[m.marque] = 1; });
    el.textContent = Object.keys(vues).length;
  });

  var header = document.querySelector('.site-header');
  if (header) {
    var surDefilement = function () { header.classList.toggle('scrolled', (window.scrollY || window.pageYOffset) > 8); };
    window.addEventListener('scroll', surDefilement, { passive: true });
    surDefilement();
  }

  var menu = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (menu && nav) {
    menu.addEventListener('click', function () {
      var ouvert = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
        menu.focus();
      }
    });
  }

  // Apparition douce des blocs (la classe « anim » n'est posée que si les animations sont permises)
  if (root.classList.contains('anim')) {
    var blocs = [].slice.call(document.querySelectorAll('.reveal'));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      blocs.forEach(function (el) { io.observe(el); });
    } else {
      blocs.forEach(function (el) { el.classList.add('in'); });
    }
  }

  window.Mobile = {
    catalogue: CAT, modeles: M, parId: parId,
    nomComplet: nomComplet, nomCourt: nomCourt, aTele: aTele, majTexte: majTexte, lienFiche: lienFiche,
    esc: esc, euro: euro, nombre: nombre, dateFr: dateFr,
    notes: notes, jauges: jauges, listeAtouts: listeAtouts, dessin: dessin, visuel: visuel, creditPhoto: creditPhoto,
    offres: offres, offre: offre, prixOffre: prixOffre, lienOffre: lienOffre,
    offresHtml: offresHtml, offreTexte: offreTexte, ETATS: ETATS, sousTitre: sousTitre
  };
})();
