/* 1Formaclic Mobile — fiche d'un smartphone (fiche.html?id=identifiant).
   Tout le texte de la page est composé à partir des données du catalogue :
   « pour qui » et « pourquoi » ne s'affichent que si une caractéristique relevée le justifie. */
(function () {
  'use strict';
  var K = window.Mobile;
  var racine = document.getElementById('fiche');
  if (!K || !racine) return;

  var trouve = /[?&]id=([^&#]+)/.exec(location.search);
  var m = trouve && K.parId(decodeURIComponent(trouve[1]));
  if (!m) {
    racine.innerHTML = '<section class="page-hero"><div class="container">' +
      '<a class="crumb" href="catalogue.html">‹ Tous les smartphones</a>' +
      '<div class="empty"><p>Ce modèle n’est pas au catalogue, ou n’y est plus. <a href="catalogue.html">Voir tous les smartphones</a>.</p></div>' +
      '</div></section>';
    return;
  }

  var ANNEE = new Date().getFullYear();
  var n = K.notes(m);
  var neuf = K.offre(m, 'neuf');
  var occ = K.offre(m, 'occasion');
  var mini = K.offre(m, 'tous');
  var nom = K.nomComplet(m);
  var livre = m.pliant && m.ecran >= 7.2;

  var pouces = function (v) { return String(v).replace('.', ',') + ' pouces'; };
  var capacite = function (v) { return v >= 1024 ? (v / 1024) + ' To' : v + ' Go'; };
  var ouiNon = function (v) { return v == null ? null : v ? 'Oui' : 'Non'; };
  var sur10 = function (v) { return v == null ? 'non noté' : Math.round(v) + ' sur 10'; };
  var liste = function (t) { return t.length > 1 ? t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1] : t[0] || ''; };
  var chez = function (o) { return o.revendeur ? ' chez ' + o.revendeur : ''; };
  var NIVEAUX = { 1: 'entrée de gamme', 2: 'milieu de gamme', 3: 'haut de gamme récent' };

  /* ---------- Pour qui, et pourquoi ---------- */

  function profils() {
    var p = [];
    var ajoute = function (titre, pourquoi) { p.push({ titre: titre, pourquoi: pourquoi }); };

    if (n.photo >= 8) {
      var photo = [];
      if (m.ultraGrandAngle) photo.push('un ultra grand-angle pour les paysages et les groupes');
      if (K.aTele(m)) photo.push('un téléobjectif' + (m.zoomOptique > 0 ? ' ×' + K.nombre(m.zoomOptique) : '') + ' pour les sujets éloignés');
      ajoute('Pour ceux qui photographient beaucoup',
        'Il a ' + liste(photo) + '.' + (m.puceNiveau === 3 ? ' Sa puce haut de gamme se charge du traitement des images.' : ''));
    }
    if (n.autonomie >= 7 && m.batterie) {
      ajoute('Pour ceux qui ne veulent pas recharger en cours de journée',
        'Sa batterie de ' + K.nombre(m.batterie) + ' mAh le place parmi les plus endurants du catalogue (autonomie : ' + sur10(n.autonomie) + ').' +
        (m.charge >= 60 ? ' Et la charge rapide de ' + m.charge + ' W raccourcit le temps passé branché.' : ''));
    }
    if (m.puceNiveau === 3) {
      ajoute('Pour les jeux et les applications exigeantes',
        'Sa puce' + (m.puce ? ', la ' + m.puce + ',' : '') + ' est un modèle haut de gamme récent' +
        (m.ram >= 12 ? ', avec ' + m.ram + ' Go de mémoire vive' : '') + '.');
    }
    if (m.majJusqua && m.majJusqua - ANNEE >= 5) {
      var rep = m.labelUE && m.labelUE.reparabilite;
      ajoute('Pour ceux qui gardent leur téléphone longtemps',
        'Les mises à jour de sécurité sont assurées ' + K.majTexte(m) + ', soit encore ' + (m.majJusqua - ANNEE) + ' ans.' +
        (rep === 'A' || rep === 'B' ? ' Sa réparabilité est classée ' + rep + ' sur l’étiquette énergie européenne.' : ''));
    }
    if (m.pliant) {
      if (livre) ajoute('Pour ceux qui veulent un grand écran dans la poche',
        'Déplié, son écran mesure ' + pouces(m.ecran) + ' ; replié, il reprend le format d’un téléphone.');
      else ajoute('Pour ceux qui veulent un téléphone à clapet',
        'Il se plie en deux : un écran de ' + pouces(m.ecran) + ' qui tient dans une petite poche une fois refermé.');
    } else if (m.ecran <= 6.3 && m.poids && m.poids <= 180) {
      ajoute('Pour ceux qui veulent un téléphone compact',
        'Écran de ' + pouces(m.ecran) + ' et ' + m.poids + ' g : il se manie d’une main et se glisse dans une poche.');
    } else if (m.ecran >= 6.7) {
      ajoute('Pour ceux qui regardent des vidéos ou lisent beaucoup',
        'Son écran de ' + pouces(m.ecran) + ' offre une grande surface d’affichage' +
        (m.hz >= 120 ? ', avec un défilement fluide à ' + m.hz + ' Hz' : '') + '.');
    }
    var chutes = m.labelUE && m.labelUE.chutes;
    var ip69 = m.ip && m.ip.indexOf('IP69') !== -1;
    if (ip69 || chutes === 'A') {
      var solide = [];
      if (ip69) solide.push('il est certifié ' + m.ip + ' contre l’eau et la poussière');
      if (chutes === 'A') solide.push('sa résistance aux chutes est classée A sur l’étiquette énergie européenne');
      var phrase = liste(solide);
      ajoute('Pour ceux qui malmènent leur téléphone', phrase.charAt(0).toUpperCase() + phrase.slice(1) + '.');
    }
    if (mini && mini.prix <= 300) {
      ajoute('Pour les petits budgets', (mini.type === 'occasion'
        ? 'Reconditionné, il démarre à ' + K.euro(mini.prix) + chez(mini)
        : 'Il coûte ' + K.euro(mini.prix) + ' neuf' + chez(mini)) + ' : il fait partie des modèles les moins chers du catalogue.');
    }
    if (occ && neuf && occ.prix <= neuf.prix * 0.85) {
      ajoute('Pour ceux qui acceptent le reconditionné',
        'Reconditionné, il démarre à ' + K.euro(occ.prix) + chez(occ) + ', contre ' + K.euro(neuf.prix) + ' neuf' + chez(neuf) +
        ' : ' + K.euro(neuf.prix - occ.prix) + ' d’écart.');
    } else if (occ && !neuf && occ.prix > 300) {
      ajoute('Pour ceux qui acceptent le reconditionné',
        'Il ne se vend plus neuf. Reconditionné, il démarre à ' + K.euro(occ.prix) + chez(occ) + '.');
    }
    if (!p.length) {
      ajoute('Pour un usage de tous les jours',
        'Aucun point ne se détache nettement, en bien comme en mal : photo ' + sur10(n.photo) + ', autonomie ' + sur10(n.autonomie) +
        ', puissance ' + sur10(n.puissance) + '.');
    }
    return p.slice(0, 6);
  }

  function limites() {
    var l = [];
    if (n.autonomie != null && n.autonomie <= 3.5 && m.batterie) l.push('vous passez vos journées loin d’une prise : sa batterie de ' + K.nombre(m.batterie) + ' mAh le classe parmi les moins endurants du catalogue');
    if (m.zoomOptique === 0 && !K.aTele(m)) l.push('vous photographiez souvent de loin : il n’a pas de téléobjectif');
    if (m.ultraGrandAngle === false) l.push('vous aimez les photos de paysage ou de groupe : il n’a pas d’ultra grand-angle');
    if (m.puceNiveau === 1) l.push('vous jouez à des jeux gourmands : sa puce est d’entrée de gamme');
    if (m.majJusqua && m.majJusqua - ANNEE <= 2) l.push('vous voulez le garder des années : les mises à jour de sécurité ne sont ' + (m.majMin ? 'garanties' : 'prévues') + ' que jusqu’en ' + m.majJusqua);
    if (m.majOS === 0) l.push('vous voulez profiter des nouvelles versions d’Android : aucune n’est promise pour ce modèle');
    if (m.poids >= 215) l.push('vous voulez un téléphone léger : il pèse ' + m.poids + ' g');
    if (!m.pliant && m.ecran >= 6.7) l.push('vous l’utilisez surtout d’une main : son écran mesure ' + pouces(m.ecran));
    if (m.hz === 60) l.push('vous êtes sensible à la fluidité de l’affichage : son écran est à 60 Hz');
    if (m.esim === false) l.push('vous comptez utiliser une eSIM : il n’en a pas');
    if (!neuf && occ) l.push('vous tenez à un appareil neuf : il ne se vend plus qu’en reconditionné');
    return l.slice(0, 5);
  }

  /* ---------- Jauges expliquées ---------- */

  function jauges() {
    var photo = [];
    if (m.photoPrincipal) photo.push('capteur principal de ' + m.photoPrincipal + ' Mpx');
    if (m.ultraGrandAngle) photo.push('ultra grand-angle'); else if (m.ultraGrandAngle === false) photo.push('pas d’ultra grand-angle');
    if (K.aTele(m)) photo.push('téléobjectif' + (m.zoomOptique > 0 ? ' ×' + K.nombre(m.zoomOptique) : ''));
    else if (m.zoomOptique === 0) photo.push('pas de téléobjectif');
    if (m.puceNiveau) photo.push('puce ' + NIVEAUX[m.puceNiveau] + (m.puceNiveau === 3 ? 'e' : ''));

    var auto = m.batterie ? 'Batterie de ' + K.nombre(m.batterie) + ' mAh. ' : '';
    auto += m.labelUE && m.labelUE.autonomieH
      ? 'Note fondée sur le test d’autonomie de l’étiquette énergie européenne.'
      : 'Note estimée d’après la capacité et les modèles ' + (m.os === 'iOS' ? 'iPhone' : 'Android') + ' déjà testés.';

    var longe = m.majJusqua ? 'Mises à jour de sécurité ' + K.majTexte(m) + '.' : 'Année de fin des mises à jour non connue.';
    if (m.labelUE && m.labelUE.reparabilite) longe += ' Réparabilité : classe ' + m.labelUE.reparabilite + '.';

    var lignes = [
      ['Photo', n.photo, photo.length ? photo.join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) + '.' : ''],
      ['Autonomie', n.autonomie, auto],
      ['Puissance', n.puissance, m.puce ? m.puce + (m.puceNiveau ? ' : puce ' + NIVEAUX[m.puceNiveau] + (m.puceNiveau === 3 ? 'e.' : '.') : '.') : ''],
      ['Longévité', n.longevite, longe]
    ];
    return '<dl class="gauges">' + lignes.map(function (l) {
      return '<div class="gauge"><dt>' + l[0] + ' <span>' + sur10(l[1]) + '</span></dt>' +
        '<dd><div class="track" aria-hidden="true"><i style="width:' + (l[1] == null ? 0 : Math.round(l[1] * 10)) + '%"></i></div>' +
        '<p>' + K.esc(l[2]) + '</p></dd></div>';
    }).join('') + '</dl>';
  }

  /* ---------- Toutes les caractéristiques ---------- */

  // Une ligne n'est affichée que si la valeur est connue.
  function groupe(titre, lignes, intro) {
    var connues = lignes.filter(function (l) { return l[1] != null && l[1] !== ''; });
    if (!connues.length) return '';
    return '<div class="spec-group"><h3>' + titre + '</h3>' + (intro ? '<p class="spec-intro">' + K.esc(intro) + '</p>' : '') + '<dl>' +
      connues.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + K.esc(l[1]) + '</dd></div>'; }).join('') + '</dl></div>';
  }

  function caracteristiques() {
    var ue = m.labelUE || {};
    var systeme = m.os === 'iOS'
      ? 'iOS est le système d’Apple, le même sur tous les iPhone. Les applications s’installent depuis l’App Store, et il fonctionne de pair avec les autres appareils Apple (Mac, iPad, Apple Watch).'
      : 'Android est le système de Google, utilisé par la plupart des fabricants. Les applications s’installent depuis Google Play' +
        (m.interface ? ', et ' + m.marque + ' y ajoute sa propre interface.' : '. Chaque fabricant y ajoute en général sa propre interface.');
    var tele = K.aTele(m) ? 'Oui' + (m.zoomOptique > 0 ? ', ×' + K.nombre(m.zoomOptique) : '') : m.zoomOptique === 0 ? 'Non' : null;

    return '<div class="spec-groups">' +
      groupe('Système', [
        ['Système', m.os === 'iOS' ? 'iOS (Apple)' : 'Android (Google)'],
        ['Version à la sortie', m.osSortie],
        ['Interface du fabricant', m.interface],
        ['Dernière version disponible', m.osActuel],
        ['Versions majeures promises', m.majOSTexte || (m.majOS === 0 ? 'Aucune' : m.majOS ? m.majOS + (m.majOS > 1 ? ' versions' : ' version') : null)],
        ['Mises à jour de sécurité', m.majJusqua ? K.majTexte(m) : null]
      ], systeme) +
      groupe('Général', [
        ['Marque', m.marque],
        ['Modèle', m.nom],
        ['Sortie', K.dateFr(m.sortie)],
        ['Stockage', m.stockage ? capacite(m.stockage) : null],
        ['Mémoire vive', m.ram ? m.ram + ' Go' : null],
        ['Dimensions', m.dimensions],
        ['Poids', m.poids ? m.poids + ' g' : null]
      ]) +
      groupe('Écran', [
        ['Diagonale', m.ecran ? pouces(m.ecran) : null],
        ['Technologie', m.ecranType],
        ['Définition', m.definition ? m.definition + ' pixels' : null],
        ['Fréquence', m.hz ? m.hz + ' Hz' : null],
        ['Format', m.pliant ? (livre ? 'Pliant, façon livre' : 'Pliant, à clapet') : 'Classique']
      ]) +
      groupe('Batterie et charge', [
        ['Capacité', m.batterie ? K.nombre(m.batterie) + ' mAh' : null],
        ['Charge rapide', m.charge ? (m.charge >= 18 ? 'Oui, ' : 'Non, ') + m.charge + ' W' : null],
        ['Recharge sans fil', ouiNon(m.sansFil)],
        ['Classe énergie (UE)', ue.energie]
      ]) +
      groupe('Puissance', [
        ['Puce', m.puce],
        ['Niveau', m.puceNiveau ? NIVEAUX[m.puceNiveau].replace(/^./, function (c) { return c.toUpperCase(); }) : null]
      ]) +
      groupe('Photo', [
        ['Capteur principal', m.photoPrincipal ? m.photoPrincipal + ' Mpx' : null],
        ['Caméra selfie', m.selfie ? K.nombre(m.selfie) + ' Mpx' : null],
        ['Ultra grand-angle', ouiNon(m.ultraGrandAngle)],
        ['Téléobjectif', tele]
      ]) +
      groupe('Résistance et réparation', [
        ['Étanchéité', m.ip],
        ['Résistance aux chutes (UE)', ue.chutes ? 'Classe ' + ue.chutes : null],
        ['Réparabilité (UE)', ue.reparabilite ? 'Classe ' + ue.reparabilite : null]
      ]) +
      groupe('Connexions', [
        ['Réseau mobile', m.reseau],
        ['Wi-Fi', m.wifi],
        ['Bluetooth', m.bluetooth],
        ['NFC (paiement sans contact)', ouiNon(m.nfc)],
        ['eSIM', ouiNon(m.esim)],
        ['Prise', m.prise],
        ['Prise casque 3,5 mm', ouiNon(m.jack)],
        ['Carte mémoire microSD', ouiNon(m.microSD)]
      ]) +
    '</div>';
  }

  /* ---------- Modèles au même prix ---------- */

  function voisins() {
    if (!mini) return '';
    var proches = K.modeles.filter(function (x) { return x.id !== m.id && K.offre(x, 'tous'); })
      .map(function (x) { return { m: x, o: K.offre(x, 'tous') }; })
      .sort(function (a, b) { return Math.abs(a.o.prix - mini.prix) - Math.abs(b.o.prix - mini.prix); })
      .slice(0, 3);
    if (!proches.length) return '';
    return '<ul class="minis">' + proches.map(function (v) {
      return '<li><a class="mini" href="' + K.lienFiche(v.m) + '"><span>' + K.visuel(v.m) + '</span><span>' +
        '<small>' + K.esc(v.m.marque) + '</small><strong>' + K.esc(K.nomCourt(v.m)) + '</strong>' +
        '<em>' + K.esc(K.offreTexte(v.o)) + '</em></span></a></li>';
    }).join('') + '</ul>';
  }

  /* ---------- En bref ---------- */

  function enBref() {
    var forts = [['photo', 'la photo'], ['autonomie', 'l’autonomie'], ['puissance', 'la puissance'], ['longevite', 'la longévité']]
      .filter(function (a) { return n[a[0]] >= 7.5; }).map(function (a) { return a[1]; });
    var t = (m.os === 'iOS' ? 'Un iPhone' : 'Un smartphone Android') + (m.pliant ? ' pliant' : '') +
      (m.ecran ? ' de ' + pouces(m.ecran) : '') + (m.sortie ? ', sorti en ' + K.dateFr(m.sortie) : '') + '. ';
    t += forts.length ? 'Ses points forts : ' + liste(forts) + '.' : 'Un modèle sans point fort marqué, à juger sur son prix.';
    return t;
  }

  /* ---------- Assemblage ---------- */

  var pour = profils();
  var moins = limites();
  var etat = neuf && occ ? 'Neuf et reconditionné' : neuf ? 'Neuf' : 'Reconditionné';
  var autres = voisins();

  racine.innerHTML =
    '<section class="page-hero"><div class="container">' +
      '<a class="crumb" href="catalogue.html">‹ Tous les smartphones</a>' +
      '<div class="fiche-top">' +
        '<figure class="fiche-art">' + K.visuel(m) + (m.photo ? '<figcaption>' + K.esc(K.creditPhoto(m)) + '</figcaption>' : '') + '</figure>' +
        '<div>' +
          '<span class="eyebrow">' + K.esc(m.marque) + ' · ' + etat + '</span>' +
          '<h1>' + K.esc(K.nomCourt(m)) + '</h1>' +
          '<p class="lead">' + K.esc(enBref()) + '</p>' +
          '<div class="offers fiche-offers">' + K.offresHtml(m) + '</div>' +
          '<div class="actions">' +
            '<a class="btn" href="contact.html#modeles=' + encodeURIComponent(m.id) + '">Demander un avis sur ce modèle</a>' +
            '<a class="arrow" href="catalogue.html#cmp=' + encodeURIComponent(m.id) + '">Le comparer à d’autres</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div></section>' +

    '<section class="section section-alt"><div class="container">' +
      '<div class="section-head"><span class="eyebrow">Pour qui</span><h2>À qui s’adresse-t-il ?</h2>' +
        '<p class="lead">Chaque profil vient d’une caractéristique relevée sur la fiche du téléphone, indiquée sous « Pourquoi ».</p></div>' +
      '<div class="for-grid">' + pour.map(function (p) {
        return '<article class="for"><h3>' + K.esc(p.titre) + '</h3><p><b>Pourquoi</b>' + K.esc(p.pourquoi) + '</p></article>';
      }).join('') + '</div>' +
      (moins.length ? '<h3 class="less-title">Il convient moins si…</h3><ul class="less">' +
        moins.map(function (t) { return '<li>' + K.esc(t) + '.</li>'; }).join('') + '</ul>' : '') +
    '</div></section>' +

    '<section class="section"><div class="container">' +
      '<div class="section-head"><span class="eyebrow">Nos jauges</span><h2>Ses notes, expliquées.</h2>' +
        '<p class="lead">Calculées à partir des caractéristiques, jamais attribuées à la main. <a href="guide.html#methode-title">La méthode</a>.</p></div>' +
      jauges() +
    '</div></section>' +

    '<section class="section section-alt"><div class="container">' +
      '<div class="section-head"><span class="eyebrow">Fiche technique</span><h2>Toutes ses caractéristiques.</h2></div>' +
      caracteristiques() +
      '<p class="legal" style="margin-top: 28px">Une caractéristique qui n’a pas pu être relevée n’est pas affichée. La charge est dite rapide à partir de 18 W. La batterie est indiquée neuve : sur un téléphone reconditionné, l’autonomie réelle dépend de son état. Le prix reconditionné est un prix « à partir de », toutes capacités et tous états confondus.</p>' +
    '</div></section>' +

    (autres ? '<section class="section"><div class="container">' +
      '<div class="section-head"><span class="eyebrow">À comparer</span><h2>Dans le même budget.</h2></div>' + autres +
    '</div></section>' : '');

  document.title = nom + ' · Fiche, prix et avis · 1Formaclic Mobile';
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', nom + ' : ' + enBref() + ' Toutes ses caractéristiques, à qui il s’adresse et pourquoi.');
})();
