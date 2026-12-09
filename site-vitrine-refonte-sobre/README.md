# Site du Gué des Moines : version sobre (travail en cours, non publiée)

Le site public (leguedesmoines.com) est une boutique Shopify : son code n'est pas dans ce
dépôt, qui contient l'application interne de commandes. Ce dossier garde une copie de ce qui
a été modifié ou préparé, pour relecture et historique.

## Où en est-on

| Élément | État |
|---|---|
| Thème Shopify « **LGDM V2 - version sobre (travail, non publiée)** » | Créé par copie du thème en ligne, modifié, **non publié** |
| Thème en ligne « LGDM V2 - nouvelles sections GDM » | **Inchangé** |
| Pages Brewpub, Brasserie, Location de tireuse | Brouillons dans `pages/` : **non appliqués** (données Shopify publiées dès qu'on les modifie) |
| Description de la collection, fiches bières | Brouillons dans `textes-boutique.md` : **non appliqués**, même raison |

Aperçu de la copie de travail : ouvrir
`https://leguedesmoines.com/?preview_theme_id=213227176278`
(ou Shopify > Boutique en ligne > Thèmes > « LGDM V2 - version sobre » > Aperçu).

## Diagnostic (constaté sur le site en ligne le 1er décembre 2026)

- **Avis clients non sourcés** : la section « Ils parlent du Gué des Moines » affichait 5 avis
  (Camille, Julien, Sophie, Mathieu, Nicolas) dont 4 sans source, et une note « 5,0 · Avis 5
  étoiles Google & sur place » reprise dans le haut de page. Rien ne permet de les vérifier.
  De vrais avis Untappd (Poulpycole, Jbouille Ollivier, Romano) existaient dans une section
  désactivée.
- **Titres bicolores partout** : chaque titre avait sa deuxième moitié en orange (« Nos
  *bières* », « Venez trinquer *à la source* », « Rejoignez-*nous !* »…), y compris sur les
  pages Brewpub, Brasserie et Tireuse.
- **Effets décoratifs** : halos orangés derrière les sections, grain, dégradés, carte
  « lettre d'information » lumineuse avec un pictogramme de houblon, apparitions de chaque
  bloc au défilement, boutons qui se soulèvent au survol.
- **Pictogrammes emoji** à la place d'icônes : 20 sur la page Brewpub (🍺 🍽️ 📺 🎸 ☀️ 🎁, un
  emoji par bière), 17 sur la page Tireuse, 10 sur la page Brasserie, sur les étiquettes
  « Mariage / Anniversaire… » de l'accueil et dans toutes les fiches bières.
- **Grilles de cartes systématiques** : 6 cartes « Plus qu'un bar, un lieu de vie », 6 cartes
  « Ce qui nous distingue », 6 cartes « La tireuse s'adapte à tous vos événements ».
- **Badges et numérotation** : « NEW » sur E-shop, « Le plus populaire » sur le fût de 30 L,
  questions de FAQ numérotées 01 à 08, bandeau « Paiements sécurisés · Crypté SSL / Service
  client 6/7j » générique (et « 6/7j » ne correspond pas aux horaires).
- **Formules creuses** : « Plus qu'un bar, un lieu de vie », « Née d'une passion », « ambiance
  festive garantie », « Unique dans le nord toulousain », « sans compromis sur la qualité »,
  « un atout différenciant pour marquer les esprits », et, dans la collection, « où tradition
  et innovation se rencontrent […] une aventure sensorielle à chaque gorgée ».
- **Incohérences** : « +10 bières pression » (accueil) / « 10 becs » (blog) / « 10 bières
  permanentes » (brasserie) ; « ouvert dès 16h » (brasserie) / 16h30 (horaires) ; « Simple
  comme 3 étapes » au-dessus de 4 étapes ; « On récupère la tireuse » / « À retourner après
  votre événement » ; « Fût livré » (page Brewpub) / « retrait à la brasserie » (page Tireuse).
- **Page contact** : bandeau dégradé orange, titres orange avec lueur (CSS ajouté dans la
  section), deuxième carte Google intégrée avec un identifiant de lieu factice.
- **Marque incohérente sur les pages** : les pages Brewpub/Brasserie/Tireuse chargent leurs
  propres polices (Barlow Condensed, DM Sans) et un orange #FF9900, différents de la charte
  du site (Anton, Inter, #F0921E).
- **Mobile** : la page Brasserie débordait de 5 px en largeur (coins décoratifs).

## Choix graphiques

On garde ce qui fait l'identité : fond noir/charbon, ambre #F0921E réservé aux boutons, liens
et prix, titres Anton en capitales, texte Inter, boutons pilule, photos du lieu, bouteilles
et étiquettes. On retire ce qui pourrait appartenir à n'importe quelle marque.

- Un seul endroit garde un mot en ambre : le titre d'accueil « Bières artisanales **de
  Bruguières** », qui situe la brasserie.
- Titres ramenés à 28–42 px (80 px au maximum pour l'accueil) au lieu de 56–132 px.
- Cartes conservées seulement quand elles regroupent une information utile (horaires, avis,
  fiches bières) ; rayon 12 px au lieu de 20–32 px. FAQ et listes de services en filets.
- Plus d'animation au défilement : le contenu s'affiche tout de suite (et rien ne bouge si le
  téléphone demande de réduire les animations).

## Modifications appliquées dans la copie de travail

Fichiers dans `theme/` (identiques à ceux envoyés) :

- `assets/gdm-sobre.css` (nouveau) : neutralise halos, grain, dégradés, effets de verre,
  ombres, apparitions au défilement, mots colorés des titres, numéros de FAQ, badge NEW ;
  aplatit la lettre d'information, le cadre Instagram, la FAQ et le pied de page ; jour en
  cours des horaires sans fond ni repère orange. Retire aussi, dans les pages Brewpub,
  Brasserie et Tireuse telles qu'elles sont aujourd'hui : pastilles « Ouvert / Fermé » et
  « Le plus populaire », filets orange en haut des cartes, pictogrammes emoji, surtitres,
  coins et étiquettes sur les photos, mots colorés des titres, soulignement du fil
  d'Ariane et des boutons. Bandeau de bouteilles (« Nos bières », « Nos autres bières ») :
  sans flèches ; sur ordinateur, toute la gamme tient sur la largeur de l'écran, bouteilles
  réduites sur les écrans étroits ; sur téléphone, défilement au doigt.
- `layout/theme.liquid` : une ligne pour charger `gdm-sobre.css`.
- `templates/index.json` (accueil) :
  - haut de page sans la note « 5,0 » ni la pastille « +10 » ; bouton « Horaires du brewpub » ;
  - section d'avis non sourcés retirée, remplacée par les **avis Untappd réels** (note moyenne
    3,66 affichée telle quelle) ;
  - bandeau « Paiements sécurisés / Service client 6/7j » et vignettes façon « stories »
    retirés de l'accueil ;
  - textes réécrits : « Le brewpub », « Location de tireuse à bière à Toulouse » (prêt de
    tireuse sous caution, retrait à Bruguières, « 60 à 70 verres de 25 cl »), « Questions
    fréquentes », « Les nouvelles bières par e-mail » ; étiquettes d'occasions sans emoji ;
    un seul bouton par section ;
  - FAQ : réponses resserrées, « maltage » retiré des étapes de visite (le malt n'est pas
    produit à la brasserie), « lieu unique » retiré.
  - Les sections désactivées (Noël avec compte à rebours, histoire, univers, articles…) ne
    sont pas reprises dans cette copie ; elles restent intactes dans le thème en ligne.
- `templates/page.contact.json` : titre « Nous trouver », formulaire « Écrire à la
  brasserie », sans bandeau dégradé ni CSS de titres orange, sans la carte en double
  (la carte qui se charge à la demande reste).

## Brouillons non appliqués

- `pages/*.nouveau.html` : nouveau contenu des pages Brewpub, Brasserie, Location de
  tireuse (`*.actuel.html` = contenu actuel, pour comparer). Formulaire de devis et données
  structurées (BarOrPub, FAQPage, BreadcrumbList…) conservés à l'identique ; plus d'emoji
  ni de surtitres ; polices et ambre de la charte ; textes concrets ; « Le plus
  populaire » et « Meilleur rapport quantité/prix » retirés. Les emojis sont remplacés par
  des pictogrammes au trait, en ambre, dans le style des icônes du thème : sur les cartes
  de services et d'occasions, et devant chaque bière de la liste, avec les symboles
  d'origine liés aux étiquettes (soleil, citron, feuille, goutte, pique, cœur, lune,
  manette, parchemin, éclair). Liens corrigés dans la liste
  des bières : « Super Power » pointait vers la fiche Game Over, « Game Over » vers une
  adresse redirigée. Générés par `build_drafts.py`.
- `textes-boutique.md` : description de la collection et des 10 fiches bières.

Pour les appliquer : Shopify > Boutique en ligne > Pages > (page) > bouton « <> » de
l'éditeur > coller le contenu du fichier `.nouveau.html`. À faire au moment de publier le
thème, car ces textes sont visibles tout de suite.

## Vérifications faites (aperçu de la copie de travail)

- Accueil, contact, collection, fiche produit, Brewpub, ordinateur (1440 px) et téléphone
  (390 px) : aucune largeur qui déborde ; brouillons des 3 pages affichés dans le thème
  de travail, page Brasserie à 390 px (débordement corrigé).
- Données structurées présentes : Brewery + FAQPage (accueil), Product (fiche),
  BarOrPub + FAQPage + BreadcrumbList (Brewpub).
- Images du contenu : toutes ont un attribut alt.
- 41 liens internes testés : tous répondent, dont 3 par une redirection (déjà le cas
  avant) : `/blogs/infos/guide-degustation-bieres-artisanales-gue-des-moines`,
  `/products/labelle-session-ipa`, `/products/game-over-1`.
- Contrastes : texte secondaire sur fond 7,7:1, ambre sur fond 8,2:1, texte des boutons
  ambre 8,2:1 (minimum requis 4,5:1).
- Formulaires : lettre d'information et contact inchangés ; formulaire de devis de la page
  Tireuse identique (même action, 12 champs).

## Points à trancher / informations manquantes

- **Combien de bières à la pression ?** « +10 », « 10 becs » ou « 10 bières » : les textes
  réécrits évitent le chiffre ; à préciser.
- **Avis Google** : aucune source vérifiable fournie. La section d'avis est vide et désactivée ;
  à remplir avec de vrais avis (nom tel qu'affiché sur Google, date) si vous le souhaitez.
- **Location de tireuse** : retrait et retour à la brasserie, ou livraison ? Délai de réponse
  « sous 24h » à confirmer. Le nombre de verres diffère selon les pages (40 verres de 50 cl
  pour 20 L sur la page Tireuse, 60–70 verres de 25 cl ailleurs) : choisir une seule base.
- **Styles et IBU** : Dame de Cœur (double IPA ou triple ?), IBU de 10 pour Dame de Cœur,
  Roi de Cœur et Super Power à vérifier.
- **Horaires** : « dès 16h » ou 16h30 ? (les brouillons utilisent 16h30, comme partout ailleurs).
- **Visites guidées** : gratuites ou non (« gratuites » apparaît dans une section désactivée,
  pas dans la FAQ).
- **Photos manquantes** : pas de photo de la salle du brewpub avec du public, ni de la
  terrasse/guinguette, ni d'un service au comptoir ; la page Tireuse utilise une photo de
  tirage générique (main et verre). Aucune photo n'a été fabriquée.
- **Titre de la collection** : « NOS BIERES » sans accent (proposé : « Nos bières »).
- **Deux titres H1 sur l'accueil** (un titre caché dans l'en-tête du thème + le titre
  visible) : déjà présent avant, non modifié.
- **Pages non retravaillées** : pages locales (Saint-Jory, Castelginest, Blagnac…), articles
  de blog, mentions légales (vérifiées présentes dans le pied de page).

## Limites rencontrées

L'outil d'édition directe des thèmes Shopify n'a pas les droits nécessaires sur ce compte
(« le connecteur demande des permissions supplémentaires »). Les fichiers ont été envoyés
par l'API Shopify, uniquement vers la copie non publiée.

## Journal de publication

**8 décembre 2026**
- Fait : collection renommée « Nos bières », avec sa nouvelle description ; 10 fiches bières
  réécrites (textes de `textes-boutique.md`). Avant d'écrire, j'ai vérifié que les descriptions
  n'avaient pas changé depuis la sauvegarde (`sauvegarde-avant-publication/`).
- Fait : thème « LGDM V2 - version sobre (décembre 2026) » prêt. Il contient la mise en forme
  des pages Brewpub, Brasserie et Tireuse (`theme/assets/gdm-page-*.css`), les pictogrammes
  et les règles photos (`gdm-pictos.css`), et les données structurées alignées sur les FAQ
  visibles (`theme/snippets/gdm-pages-donnees.liquid`).
- Page Brasserie, rubrique « Ce qu'on fait ici » : une vraie photo de la boutique par rubrique
  (malt dans la cuve, bouteilles Blonde d'Occitanie, verre à la tireuse, terrasse), avec un
  léger zoom au survol. Pictogrammes avec un petit mouvement au survol sur les autres pages.
- En attente : publication du thème. Le connecteur Shopify n'a pas le droit de publier un
  thème : à faire dans Shopify, Boutique en ligne > Thèmes > « LGDM V2 - version sobre
  (décembre 2026) » > Publier.
- Ensuite : remplacer le contenu des 3 pages par `pages/*.publication.html` (contenu seul,
  la mise en forme est dans le thème). Pas avant la publication du thème, sinon les pages
  s'affichent sans mise en forme.

**9 décembre 2026**
- Fil d'Ariane (« Accueil › … ») retiré des pages Brewpub, Brasserie et Tireuse, dans le
  nouveau contenu et, en attendant son remplacement, masqué par `gdm-sobre.css`. La donnée
  structurée correspondante (BreadcrumbList) est retirée aussi.
- Boutons de ces pages : le thème leur retirait le bas de leur marge intérieure (texte collé
  au bord inférieur, défaut déjà présent sur le site). Corrigé dans `gdm-sobre.css`.
- Toujours en attente : publication du thème par vous dans Shopify, puis remplacement des
  3 pages.
- 09:35 : thème « LGDM V2 - version sobre (décembre 2026) » publié par vous. L'ancien thème
  « LGDM V2 - nouvelles sections GDM » reste disponible (non publié) pour revenir en arrière.
- 09:58 à 10:47 : contenu des pages Brewpub, Brasserie et Tireuse remplacé par
  `pages/*.publication.html`. Ancien contenu sauvegardé dans `sauvegarde-avant-publication/`.
  Vérifié en ligne : le contenu servi correspond aux fichiers, les icônes s'affichent, un seul
  jeu de données structurées par page (celui du thème), pas de fil d'Ariane, pas de
  défilement horizontal sur mobile, formulaire de devis inchangé (mêmes champs, même envoi).
  Captures : `captures/*-en-ligne*.jpg`.
- Page Tireuse : les menus déroulants du formulaire avaient une hauteur fixe de 40 px qui
  coupait le texte (défaut déjà présent). Corrigé par une courte règle en tête du contenu de
  la page, le thème publié n'étant plus modifiable par le connecteur. À déplacer dans
  `gdm-page-tireuse.css` lors d'une prochaine modification du thème.
- Les pages doivent garder ce contenu « allégé » : la mise en forme, les icônes et les
  données structurées viennent du thème. Remettre l'ancien contenu (avec ses styles et
  données intégrés) dupliquerait les données structurées.
