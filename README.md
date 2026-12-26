# 1Formaclic Mobile

Site de **conseil smartphone** de 1Formaclic, à Rambouillet : guide d'achat, catalogue comparé, conseil avant achat, mise en route et transfert des données.

**Voir le site en ligne : https://bobolafrip.github.io/1formaclic-mobile/**

Projet indépendant du site informatique [1Formaclic](https://bobolafrip.github.io/1formaclic/) : dépôt, style et contenu séparés.

## Le projet

Un site de 5 pages (Accueil, Guide d'achat, Catalogue, Services, Contact) et une fiche détaillée par smartphone, blanc et beige, épuré, pensé pour le téléphone comme pour l'ordinateur.

## Guide d'achat

**[Essayer le guide](https://bobolafrip.github.io/1formaclic-mobile/guide.html)**

Le visiteur indique son budget, l'état accepté (neuf, reconditionné ou les deux), son système (iPhone ou Android), la taille voulue et jusqu'à deux priorités. La page classe les modèles du catalogue et en retient trois, avec leurs points forts, leurs limites et leur prix relevé. Quand les deux états sont acceptés, c'est l'offre la moins chère du modèle qui est comparée au budget.

- **Jauges calculées, jamais saisies à la main** (`js/site.js`) :
  - *Photo* : polyvalence de l'équipement (ultra grand-angle, téléobjectif, niveau de la puce). Ce n'est pas un test de qualité d'image.
  - *Autonomie* : les fiches affichent la capacité de la batterie (mAh). La jauge part de la durée du test de l'étiquette énergie européenne, identique pour toutes les marques ; quand elle manque, elle est estimée à partir de la capacité et de la durée moyenne par mAh des modèles du même système (un iPhone tient plus longtemps qu'un Android à capacité égale).
  - *Puissance* : niveau de la puce (entrée de gamme, milieu de gamme, haut de gamme récent).
  - *Longévité* : années de mises à jour de sécurité restantes, avec un bonus pour les meilleures classes de réparabilité. Quand le fabricant n'annonce pas de date, l'année affichée est un minimum (« au moins jusqu'en… », champ `majMin`).
- **Classement** (`js/guide.js`) : moyenne des jauges, un critère prioritaire comptant trois fois ; à notes proches, le moins cher passe devant.
- **Lien partageable** : les réponses sont enregistrées dans l'adresse de la page (`#b=600&e=occasion&os=android&p=photo,autonomie`).
- La sélection peut être envoyée au comparateur ou jointe à une demande de conseil (le message du formulaire est préparé).

## Catalogue et comparateur

**[Ouvrir le catalogue](https://bobolafrip.github.io/1formaclic-mobile/catalogue.html)**

- Recherche, filtres par marque, système, état (neuf, reconditionné) et budget, tri par prix, date de sortie ou jauge.
- **Neuf et reconditionné** : chaque fiche affiche le prix neuf relevé chez un revendeur et, quand il existe, le prix reconditionné « à partir de » affiché par Back Market. Les modèles qui ne se vendent plus neufs n'ont que le second.
- **Comparaison de 3 modèles au plus**, côte à côte, dans une fenêtre (`<dialog>`) : la meilleure valeur de chaque ligne est mise en évidence. La comparaison est aussi enregistrée dans l'adresse (`#cmp=…`).
- **Pas de photo de produit** : chaque téléphone est représenté par un schéma dessiné par le script (taille selon la diagonale, nombre d'objectifs selon la fiche).
- **Prix relevés à la main** chez les revendeurs, en euros TTC, téléphone seul. Le prix reconditionné est un prix plancher, toutes capacités et tous états confondus : il varie selon l'état choisi. Le site étant statique, ils ne se mettent pas à jour seuls : la date du relevé est affichée sur chaque page. Aucun lien n'est sponsorisé.

## Fiche d'un smartphone

Un clic sur un modèle (catalogue, guide ou comparateur) ouvre sa fiche, `fiche.html?id=identifiant`, écrite par `js/fiche.js` à partir du catalogue :

- **À qui s'adresse-t-il, et pourquoi** : chaque profil (« pour ceux qui photographient beaucoup », « pour les petits budgets »…) n'apparaît que si une caractéristique relevée le justifie, et cette caractéristique est citée sous « Pourquoi ». Une liste « Il convient moins si… » donne les limites.
- **Notes expliquées** : chaque jauge est accompagnée des données qui la fondent.
- **Toutes les caractéristiques**, par rubrique (système, écran, batterie et charge, puissance, photo, résistance, connexions). Une valeur inconnue n'est pas affichée.
- **Dans le même budget** : les trois modèles au prix le plus proche.

## Mettre à jour le catalogue

Tout est dans un seul fichier, `js/catalogue.js` :

- `releve` : la date du relevé des prix (`'2026-12-12'`), affichée sur le site ;
- `modeles` : un objet par téléphone (prix neuf, revendeur, lien, offre reconditionnée `occasion`, écran, poids, batterie, puce, photo, mises à jour, étiquette énergie européenne…). Un modèle qui ne se vend plus neuf a `prix: null`.

Une valeur inconnue se note `null` : elle est affichée « — » et la jauge correspondante n'est pas notée. Rien n'est inventé.

## Animations

Inspirées des pages produit d'Apple, écrites en CSS et JavaScript natifs (`js/animations.js`) :

- téléphone **épinglé** pendant le défilement, dont l'écran change à chaque étape (`position: sticky`) ;
- titre qui s'efface en reculant, phrase qui s'éclaire mot à mot, bandeau qui grandit ;
- apparition douce des blocs (`IntersectionObserver`), chiffres qui défilent.

Les calculs passent par `requestAnimationFrame`. Tout est désactivé si le visiteur a demandé à réduire les animations (`prefers-reduced-motion`), et le site reste complet sans JavaScript, sauf le guide et le catalogue, qui affichent alors un message.

## Photos

Seules des photos dont la licence permet l'usage sont affichées : Wikimedia Commons (Creative Commons) et la photothèque de Google. L'auteur, la source et la licence figurent sur chaque fiche. La plupart ont été redressées, détourées et retouchées (mains, décor, câbles d'exposition). Les modèles sans photo gardent leur dessin schématique.

## Technique

- **HTML, CSS et JavaScript natifs**, sans framework ni bibliothèque, sans police ni image externe.
- **Responsive** : mises en page adaptées sous 980 px et 720 px, vérifiées à 375 px, sans défilement horizontal.
- **Accessibilité** : lien d'évitement, navigation et formulaires étiquetés, jauges lisibles par les lecteurs d'écran, focus visible.
- **Formulaire de contact** : le site est statique, donc sans serveur. Le message est envoyé par le service FormSubmit ; en cas d'échec, le visiteur peut l'envoyer depuis sa messagerie.
- **Hébergement** : GitHub Pages, mis à jour à chaque envoi sur la branche `main`.

## Structure

```
index.html          Accueil
guide.html          Guide d'achat (trois questions, trois recommandations)
catalogue.html      Catalogue filtrable et comparateur
fiche.html          Fiche détaillée d'un smartphone (fiche.html?id=…)
services.html       Conseil avant achat, mise en route et transfert
contact.html        Coordonnées et formulaire
js/catalogue.js     Données : les modèles et la date du relevé
js/site.js          Fonctions communes : jauges, points forts, schémas, menu
js/guide.js         Classement du guide d'achat
js/comparateur.js   Filtres du catalogue et comparaison
js/fiche.js         Fiche d'un smartphone : pour qui, pourquoi, caractéristiques
js/animations.js    Animations au défilement
css/style.css       Styles (variables CSS, mises en page, animations)
assets/             Logo
assets/photos/      Photos des modèles (auteur et licence dans js/catalogue.js)
```

## Lancer le site en local

Aucune installation n'est nécessaire : ouvrez `index.html` dans un navigateur.
