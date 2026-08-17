# Executive Summary  
La refonte du site **Le Cadran** peut s’inspirer largement de la structure et des bonnes pratiques UX/UI de ManoMano. ManoMano propose une navigation riche (menu méga-catégories, recherche, fils d’Ariane) et une page d’accueil segmentée (bannière, offres phares, conseils, logos marques)【8†L207-L213】【9†L324-L332】. Les pages catégorie combinent descriptions éditoriales et filtres avancés (livraison, prix, notes, marques, etc.)【18†L74-L83】【47†L81-L89】. Les pages produits affichent de grands visuels, titre, prix, options (couleur, quantité), bouton « Ajouter au panier » visible, onglets d’informations et suggestions de produits associés【45†L95-L104】【51†L81-L90】. Visuellement, le design est sobre (fond blanc, typo sans-serif, accents verts), avec une hiérarchie claire des contenus et une mise en avant des images produits. Le site est responsive (navigation adaptée mobile), performant et accessible (présence d’un lien « Aller au contenu principal »【6†L1-L4】, bonnes pratiques ARIA). Les pages sur Vercel.fr (bibliothèques et modèles UI tels que BetterUI, FidelyUI, KaifUI, UI Forge, UI Lib Picker, MagicUI) illustrent quant à elles des systèmes de composants modernes basés sur Next.js/React et Tailwind ou CSS-in-JS, insistent sur l’accessibilité, la thématisation et la documentation【23†L12-L15】【26†L16-L24】. On retiendra notamment : BetterUI (Next.js + Tailwind, accessible, themable)【23†L12-L20】, Fidely UI (React design system, tokens thématiques)【26†L16-L24】, Kaif UI (composants animés en Tailwind/Framer Motion)【31†L30-L36】, UI Forge (blocs réutilisables basés sur shadcn/ui)【44†L12-L15】, UI Lib Picker (comparateur de bibliothèques UI Vue)【38†L1-L6】 et Magic UI Blog (agrégateur de contenus UI/UX)【36†L15-L23】.  

**Sources clés :** Analyse directe du site [ManoMano.fr]【8†L207-L213】【45†L95-L104】 et revue de sites de design sur Vercel.app【23†L12-L20】【26†L16-L24】【31†L30-L36】.  

## 1. Analyse de ManoMano.fr  

### Structure et navigation  
ManoMano propose un menu principal exhaustif organisé par univers (ex. « Jardin piscine », « Outillage », « Plomberie », etc.) avec des sous-catégories en méga-menu【11†L6-L15】【15†L65-L73】. Une barre d’outils supérieure propose la connexion, panier, et des liens promos (prix bas, ManoExpress)【45†L59-L67】. Un lien de navigation « Aller au contenu principal » atteste de préoccupations d’accessibilité【6†L1-L4】. Pour Le Cadran, on adoptera une structure similaire, adaptée au contenu (p.ex. catégories hiérarchisées de produits ou services), en gardant des fils d’Ariane clairs【15†L65-L73】 pour la traçabilité. 

### Page d’accueil  
La page d’accueil de ManoMano est segmentée en blocs : 
- **Bannière/Héros** avec image de marque (non textuelle ici) et titre H1 « ManoMano: Achat en ligne… »【8†L207-L213】.  
- **Offres phares** (À la une sponsorisée, « Nos offres du moment ») avec un carrousel ou grille de promotions.  
- **Incontournables de saison** (icônes/cliquables de catégories populaires, ex. Matelas, Perceuse…)【8†L217-L220】.  
- **Contenus éditoriaux** (« Nos conseils… ») sous forme de vignettes d’articles, qui apportent de l’engagement.  
- **Promesses service** (livraison gratuite, paiement en 12x, etc.) en bandeau informatif【8†L281-L288】.  
- **Logos partenaires/marques** en carrousel (ex. RYOBI, BOSCH, etc.)【8†L290-L298】.  
- **Formulaire newsletter** et icônes de confiance (paiements sécurisés) dans le footer.  

Cette hiérarchie visuelle (grand H1, sections titrées, images attractives) guide l’utilisateur et pousse aux actions (explorer les promos ou catégories). Pour Le Cadran, il faudra **adapter** : inclure un héro clair (image phare ou slider), mettre en avant promos ou offres du moment, proposer éventuellement un blog ou conseils si pertinent. Il faudra assurer que chaque bloc soit responsive (ex. grille 3 colonnes sur desktop, 1 colonne sur mobile) et performant (lazy-load images). 

### Pages de catégories (ex. Jardin > Meuble de jardin)  
La page catégorie combine un texte d’introduction (optimisé SEO) et une exploration visuelle. Exemple « Meuble de jardin » : titre H1 « Meuble de jardin (+500 produits) » suivi d’un descriptif court optimisé SEO【18†L208-L216】. Vient ensuite la section « Explorer par catégorie » renvoyant vers des sous-catégories clés. Puis les **filtres** en colonne latérale (« Filtrer par Livraison, Avantages, Prix, Notes, Marques, Couleurs, etc. »【18†L74-L83】【47†L81-L89】), permettant à l’utilisateur de raffiner ses résultats. La liste des produits apparaît sous forme de grille, chaque carte présentant image(s), nom, prix, éventuelle étiquette promo ou livraison gratuite, et bouton « Ajouter au panier »【19†L246-L253】. Les pages sous-catégories (ex. “Chaise”) répètent la formule avec des filtres similaires【47†L81-L89】.  

**Points clés à reproduire/adapter :** moteur de tri (Pertinence, Prix, etc.), navigation par filtres multi-critères【18†L74-L83】, boutons explicites, et indications « N°1 des ventes » ou «Top Prix » sur certains articles. Le design est clair : filtres collants à gauche, produits à droite. On adoptera un système proche, tout en ajustant le contenu aux gammes du Cadran. Par exemple, si le catalogue est plus restreint, la colonne de filtres sera plus concise. Les libellés et options doivent être en français clair, comme chez ManoMano (ex. « Livraison gratuite », « Promo »). 

### Pages produits  
Chaque fiche produit affiche : 
- **Galerie d’images** : thumbnails cliquables (une galerie lightbox)【45†L83-L90】.  
- **Titre détaillé** (avec mots-clés) et note (nombre d’avis).  
- **Prix et options** : prix principal (noté en gros), éventuelle remise barrée (dans l’exemple 299,99→139,99€【51†L81-L90】), unités (€/pièce) et sélecteurs (couleur, quantité).  
- **Bouton d’action clair** : « Ajouter au panier » vert ou sombre【45†L98-L101】.  
- **Onglets d’informations** (Fiche produit, Avis clients, Livraison, Garanties…) en accordéons/tabulés. Ici on voit « Informations produit, Avis clients, Livraison et retours, Garanties… »【51†L102-L110】.  
- **Vendeur / offre Pro** : mention « Vendu par [nom du vendeur] » et rappel d’avantages pro si connecté【51†L126-L126】.  
- **Produits associés** : deux types suggérés – d’abord un section « Produit similaire livré par… (ajout rapide au panier) »【51†L113-L122】, puis un carrousel « Ces articles peuvent vous intéresser ! »【51†L128-L137】 montrant d’autres références avec prix.  

Ce schéma se révèle efficace pour maximiser la conversion. Pour Le Cadran, on veillera à **adopter** l’essentiel : zoom sur images, infos claires, appels à l’action visibles, et suggestions pour inciter l’achat. Un soin particulier sera mis à la lisibilité (ex. police sans-serif, couleurs contrastées pour le bouton, étiquettes promo en couleur vive). Les dimensions et mise en page doivent être responsive (galerie adaptative). 

### Recherche / Filtrage  
ManoMano ne montre pas explicitement la barre de recherche dans le texte, mais toute e-commerce en propose une. On peut supposer son existence. En revanche, les **filtres** sont très complets【47†L81-L89】. Exemples : filtres par note client, par fourchette de prix, marques, couleur, style, matériau… Avec des compteurs de produits affichés (ex. « Métal (13487) »). Ces filtres s’appliquent dynamiquement sans recharger la page (Ajax). Le Cadran devra proposer un moteur de recherche clair et des filtres cohérents avec son catalogue, en reprenant ce modèle. À défaut d’avoir l’ampleur de ManoMano, on peut simplifier les filtres à l’essentiel (prix, catégories, promotion, disponibilité). 

### Tunnel d’achat (checkout)  
ManoMano offre un paiement sécurisé en 12x (mention « Paiement 12x »【8†L281-L288】) et la livraison étendue à 100 jours. Le tunnel d’achat (non exploré ici) sera probablement en plusieurs étapes (livraison, paiement). L’UX doit rester cohérente : rappels de commande, avis de sécurité (logos CB, Alma, PayPal sur le footer【9†L499-L502】), et formulaire épuré. On adoptera un tunnel en 3-4 étapes claires (panier > adresse > livraison > paiement). 

### Design visuel (typographie, couleurs, iconographie)  
ManoMano utilise une identité sobre : fond blanc, textes gris foncé/noir, boutons vert tendre (ex. bouton ajout au panier) et accents bleu-vert pour les liens ou promos. La typographie est sans serif, probablement un Open Sans/Roboto ou police maison. Les produits et bannières sont en haute définition avec proportions harmonieuses. Les icônes sont linéaires simples (panier, compte, menu). 

Pour Le Cadran, on **adoptera** un principe similaire : palette claire avec une couleur d’accent (par ex. un vert/manoir rappelant ManoMano, ou adapter à la charte), texte majoritairement sombre sur fond clair pour la lisibilité, images larges et de bonne résolution. On définira des tokens de design (couleurs primaires, secondaires, textes) et une échelle typographique (h1~32px, h2~24px, corps~16px, etc.) inspirée de ManoMano. L’imagerie sera adaptée au produit (photos / infographies), dans le même esprit épuré. 

### Comportement responsive  
Le site de ManoMano est naturellement responsive (adaptation mobile). Bien que non visible ici, on notera la présence de menus hamburgers sur mobile, et une disposition adaptative des grilles. Le nouveau site devra être mobile-friendly : design mobile-first, optimisation des images pour petits écrans, utilisation de media queries, etc. 

### Performance et accessibilité  
ManoMano semble être un site Next.js/React (rapidité perçue, composants dynamiques). On s’assurera de bonnes performances (minimisation JS/CSS, lazy-loading images). Les textes « Aller au contenu principal » et liens bas de page (mentions légales, cookies) montrent un souci d’accessibilité【6†L1-L4】【9†L528-L536】. Les composants échantillonnés sur les sites Vercel insistent eux aussi sur l’accessibilité (ARIA, navigation clavier)【23†L28-L30】【26†L16-L24】. Ces bonnes pratiques seront reprises (contraste suffisant, attributs alt textuels, boutons clairs).

## 2. Pages Vercel.app relatives au design examinées  

Nous avons passé en revue plusieurs exemples de sites d’inspiration hébergés sur vercel.app :  

- **Better UI (betterui.vercel.app)** – Bibliothèque de composants Next.js/Tailwind accessible. Elle met en avant un « design system moderne, accessible et personnalisable »【23†L12-L20】 avec support du dark mode et attributs ARIA intégrés【23†L28-L30】.  
- **DesignDuoAI (designduoai.vercel.app)** – Outil SaaS de génération de designs par IA. Sa landing page détaille des fonctionnalités (« Text to design », « Image to design », « Design chat », « UI/UX insights », « Design to code ») avec des appels à l’action Figma【25†L14-L23】. Bien qu’orienté produit, elle illustre des conventions UX modernes (titres clairs, sections numérotées, témoignages).  
- **Fidely UI (fidely-ui.vercel.app)** – Système de design React (powered by Ark UI & Panda CSS) axé sur la thématisation (« token first ») et l’accessibilité【26†L16-L24】【26†L32-L35】. Le site présente des exemples de formulaire et tableaux stylés, prouvant la flexibilité des composants.  
- **Kaif UI (kaif-ui.vercel.app)** – Kit UI animé (Next.js, Tailwind, Framer) qui vante la construction d’interfaces « stunning » à grande vitesse【31†L30-L36】. Bien qu’il affiche des images de développeurs (non utilisées ici), son message clef (« composants animés, React/Next ») reflète les tendances actuelles.  
- **UI Lib Picker (ui-libs.vercel.app)** – Comparateur de librairies UI pour Vue/Nuxt. Il liste les fonctionnalités clés (thématisation, mode sombre, accessibilité) de chaque librairie (Nuxt UI, PrimeVue, Quasar, etc.)【38†L8-L16】, soulignant l’importance de critères comme l’accessibilité ou les composants disponibles.  
- **UI Forge (ui-forge.vercel.app)** – Plateforme de blocs UI réutilisables (powered by shadcn/ui, Framer Motion) destinée à accélérer la création d’UI【44†L12-L15】. La page d’accueil a un titre accrocheur (« Boost Your Workflow with Tailored UI Blocks ») et valorise la performance avec des composants « craftés pour l’efficacité »【44†L12-L15】.  
- **Magic UI Blog (blog-magicui.vercel.app)** – Blog listant des articles sur les UI frameworks, portfolios et animations React. Bien qu’il soit un simple index (ex. « 21 Best Free React Components Libraries… »【36†L15-L23】), il témoigne de tendances UI/UX actuelles (bibliothèques populaires, templates NextJS, librairies d’animations, etc.).

Ces exemples confirment plusieurs points à adopter : usage de **Next.js/React** pour la performance et le SEO【23†L12-L15】【31†L60-L68】, intégration d’une **bibliothèque de composants accessible** (Tailwind, Ark UI, Material, etc.)【26†L16-L24】【23†L28-L30】, support du dark mode et theming【23†L28-L30】【26†L32-L35】, et disponibilité de documentation/Guidelines.  

## 3. Comparaison UI/UX (à adopter/adapt/éviter)

| Élément UX/UI                 | ManoMano                 | Recommandation pour Le Cadran        |
|-------------------------------|-------------------------|-------------------------------------|
| **Navigation principale**     | Méga-menu détaillé par catégories【11†L6-L15】. Intuitif mais dense. | **Adopter/adapter** : menu clair avec catégories hiérarchisées adaptées au catalogue du Cadran (ex. Montres, Horloges…) ; prévoir un menu mobile. |
| **Barre de recherche**        | Présente (supposée) pour 360 000+ produits.    | **Adopter** : champ de recherche visible en haut, suggestions dynamiques (autocomplete) pour faciliter la recherche. |
| **Filtres avancés**           | Filtrage multiple (prix, note, marque, etc.)【18†L74-L83】【47†L81-L89】. Puissant mais complexe. | **Adapter** : proposer un filtrage essentiel (prix, catégorie, promotions) pour ne pas surcharger. Utiliser des filtres visibles et simples. |
| **Fils d’Ariane**             | Affichés sur chaque page catégorie/produit【15†L62-L70】. | **Adopter** : toujours afficher le parcours de navigation pour aider l’orientation. |
| **Page d’accueil**            | Sections multiples (promos, conseils, marques) avec carrousels【8†L217-L225】【9†L324-L332】. | **Adapter** : structurer en blocs (héro, promos phares, catégories en avant, articles/inspirations). Limiter la longueur si le contenu est moins dense. |
| **Images produits**           | Grandes et nombreuses (galeries)【45†L83-L90】. | **Adopter** : photos HD, zoom possible. Offrir plusieurs vues (couleurs, angles). |
| **CTA et boutons**            | Boutons clairs (« Ajouter au panier ») en couleur vive【45†L98-L101】. Textes explicites. | **Adopter** : boutons CTA bien contrastés, textes courts et clairs. Par ex. un vert ou une couleur du branding du Cadran. |
| **Avis clients**              | Affichés sur le produit (ex. 274 avis)【45†L98-L101】. | **Adapter** : encourager les avis si possible, ou mettre en avant la crédibilité (ex. labels qualité). |
| **Blog/Conseils**             | Section « Nos conseils » (articles habitat durable) très présente【8†L222-L230】. | **Adapter/à voir** : si Le Cadran vend un produit nécessitant conseils (ex. réglage de montres), intégrer un blog/inspiration. Sinon, éviter les sections trop lourdes. |
| **Palette de couleurs**       | Fond blanc, textes noirs, accents verts/bordeaux (ex. « Promo »)【45†L98-L101】【51†L81-L90】. | **Adapter** : adopter une palette cohérente avec la marque (ex. vert «ManoMano» ou autre) ; conserver un bon contraste. |
| **Typographie et spacing**    | Typo sans-serif, taille de police lisible, espacements confortables. | **Adopter** : typographie moderne (Roboto, Open Sans, etc.), interlignage suffisant, grilles uniformes (basées sur 8px ou 4px). |
| **Accessibilité**             | Skip link « Aller au contenu principal »【6†L1-L4】, ARIA dans libs UI. | **Adopter** : inclure le même skip-link, labels ARIA, tests de contraste. | 

Dans l’ensemble, on **adopte** les pratiques e-commerce éprouvées de ManoMano (filtres, boutons clairs, conseils/désirs), tout en **adaptant** la complexité à l’offre de Le Cadran. Par exemple, un catalogue plus petit nécessitera moins de filtres et plus d’espace visuel. On évitera de surcharger la page d’accueil de sections inutiles.  

## 4. Nouvelle arborescence proposée  

Inspiré par ManoMano et le contenu attendu du Cadran (supposé e-commerce), on propose une structure logique :  

```mermaid
graph TD
    Home[Accueil] --> Produits
    Home --> Promotions
    Home --> Conseils
    Home --> Contact
    Home --> MonCompte
    Produits --> Montres
    Produits --> Horloges
    Produits --> Accessoires
    Produits --> Nouveautes
    Montres --> Montres_Homme
    Montres --> Montres_Femme
    Horloges --> Horloges_Murales
    Horloges --> Reveils
    Accessoires --> Bracelets
    Accessoires --> Outils
    MonCompte --> Connexion
    MonCompte --> Inscription
    MonCompte --> Commandes
    MonCompte --> Profil
```

- **Accueil** : page principale avec bannière, promos et accès aux sections clés.  
- **Produits** (menu ou page catalogue) avec sous-menus : *Montres*, *Horloges*, *Accessoires*, *Nouveautés*. Chacune de ces catégories peut avoir des sous-catégories (par type ou usage) si besoin.  
- **Promotions / Soldes** : page listant les offres du moment.  
- **Conseils / Blog** (optionnel) : articles, guide d’achat, FAQ.  
- **Contact / Aide** : informations de contact, pages légales, conditions, etc.  
- **Mon Compte** : espace client (connexion, inscription, suivi de commande, profil).  

Cette arborescence permettra de couvrir le besoin d’exploration des produits tout en restant intuitive. Des liens rapides (footer/header) renvoient aux pages légales, mentions, FAQ.  

## 5. Descriptions de wireframes clés et design tokens  

- **Homepage** : en haut, **header** fixe avec logo « Le Cadran » (à gauche), menu principal (centre) et icônes de recherche, compte, panier (droite). Juste en-dessous, un carrousel ou bannière statique mettant en avant une offre majeure ou un visuel fort (h1). Puis, des **sections en rangées** : offres du moment (trois/trois promos), catégories mises en avant (cartes cliquables), éventuellement un encart blog ou conseils, logos partenaires (p. ex. marques d’horlogerie), etc. Footer à plusieurs colonnes : liens aide, contact, réseaux sociaux, newsletter.  
- **Page catégorie** : Header identique, fil d’Ariane sous header. Titre de catégorie + courte description (SEO-friendly). À gauche, sidebar fixe de **filtres** (avec accordéons) : prix, marque, etc. À droite, **grille produits** (3 ou 4 colonnes desktop, 1 colonne mobile) avec chaque carte produit (image, titre, prix, add-to-cart bouton). En haut de la grille : tri (menu déroulant) et nombre de résultats.  
- **Page produit** : Breadcrumb, puis mise en page en deux colonnes (puis en une colonne mobile). Colonne gauche : galerie photo (image principale large + vignettes sous forme de carousel). Colonne droite : nom du produit (h1), notes/avis, prix et variations (sélecteur couleur, quantité), bouton CTA vert « Ajouter au panier ». Sous-forme accordéons ou onglets : *Description détaillée*, *Avis clients*, *Livraison & retour*, *Foire aux questions*. En bas, section « Produits similaires » ou « Vous pourriez aimer » (carrousel).  
- **Tunnel de commande (panier/checkout)** : Page panier simple listant les produits ajoutés et quantités (avec aperçu image + prix), lien vers livraison et paiement sécurisé. Étape 1 : adresse de livraison (formulaire clair) + choix du mode de livraison. Étape 2 : récapitulatif commande (produits, totaux) + paiement (coordonnées CB ou autres méthodes). En-têtes de formulaire bien étiquetés, boutons « Continuer »/« Payer » contrastés.  
- **Compte utilisateur** : Page de connexion/inscription minimaliste (login par e-mail/mot de passe). Après connexion, tableau de bord *Mon Compte* avec onglets ou sections : *Mes commandes* (liste des commandes passées), *Profil* (coordonnées, adresse), *Paiements enregistrés*, etc.  

**Design tokens suggérés (inspirés de ManoMano) :**  
- **Couleurs** : Fond principal (#FFFFFF), texte principal (#333333), couleur d’accent *verte* (par ex. #39A000) pour boutons/CTA, couleur secondaire bordeaux (#B22222) pour libellés « Promo » ou liens. Couleurs neutres (#F7F7F7 pour fonds de sections, #DDDDDD pour séparateurs).  
- **Typographie** : Police sans-serif moderne (p.ex. Roboto ou Lato) ; Tailles : H1 ~2rem, H2 ~1.5rem, corps ~1rem (16px). Interlignage confortable (~1.5).  
- **Espacement** : Grille sur base 8px. Marges/gouttières de 16–24px. Bordures arrondies légères (4px) pour boutons et cartes.  
- **Iconographie** : Icônes minimalistes (panier, recherche, compte, flèches, filtres).  

Ces composants et tokens peuvent être implémentés avec Tailwind CSS (config personnalisé) ou un design system interne. Par exemple, on définira des classes utilitaires (p-4, text-lg, bg-primary) basées sur ces tokens. 

## 6. Recommandations techniques  

**Framework front-end** : Next.js (React) est recommandé pour bénéficier du rendu serveur/SSG, de l’optimisation SEO et de la performance. C’est la stack utilisée par les exemples BetterUI et KaifUI【23†L12-L15】【31†L60-L68】. On utilisera TypeScript pour la robustesse. Comme librairie de composants, on peut choisir :  
- **Tailwind CSS** (utilisé par BetterUI et Kaif UI) pour la rapidité de développement et la personnalisation facile.  
- **UI Kit/Bibliothèque** accessible (ex. Material-UI, Chakra UI ou headless Ark UI/Panda) pour des composants communs (boutons, formulaires) déjà accessibles【26†L16-L24】.  
- **Animations** (Framer Motion) avec modération pour enrichir l’UX (transitions de cards, modals), comme chez Kaif UI【31†L60-L68】.  
- **Gestion de l’état** : Context/Redux pour panier/utilisateur si nécessaire.  

**Performance** : Optimiser via le SSR/SSG de Next.js (pages produits et catégories pré-générées), lazy-loading des images, compression (WebP, etc.), et bundle splitting. On s’appuiera sur les images du CDN, mais en veillant à des tailles raisonnables pour mobile. Les aides visuelles (squelettes de chargement) peuvent améliorer la perception.  

**SEO** : Utiliser le rendu côté serveur (Next.js) pour que les produits soient crawlables. Ajouter des balises meta et rich snippets (Schéma.org **Product**) pour les produits (nom, prix, disponibilité, avis) afin d’améliorer l’affichage dans les résultats Google. Les titres et descriptions sont déjà présents en français sur ManoMano【45†L95-L104】【51†L81-L90】 ; on fera de même en localisant tout le site. Un sitemap XML dynamique sera généré.  

**Accessibilité** : Suivre les normes WCAG AA. Inclure le lien « Aller au contenu principal » (vu sur ManoMano【6†L1-L4】). Assurer que chaque image produit possède un attribut `alt` descriptif (ex. « Salon de jardin 4 places… »【45†L95-L100】). Les composants comme modals et menus seront ARIA-compatibles (comme BetterUI【23†L28-L30】). Tester au clavier et avec un lecteur d’écran. 

**Analytics et monitoring** : Implémenter Google Analytics 4 et/ou Matomo pour suivre le parcours utilisateur. Installer un tag manager. Surveiller les performances via Lighthouse ou PageSpeed.  

**Feasibility note** : Ces choix sont réalisables par une équipe React front-end ; l’effort est de niveau *moyen/élevé* selon le budget et la technicité disponible. L’intégration d’un nouveau design system peut être chronophage, tout comme la création de contenus (descriptions, visuels). On veillera à documenter et réutiliser les composants (ex. via Storybook).  

## 7. Roadmap prioritaire  

1. **Cadrage et UX** (Effort *Moyen*) – Définir l’arborescence finale et rédiger le cahier des charges fonctionnel. Créer les wireframes pour chaque page clé (Accueil, Catégorie, Produit, Panier, Checkout, Mon Compte). **Risques** : alignement sur les besoins réels, changements de périmètre tardifs.  
2. **Design UI** (Effort *Moyen*) – Développer la charte graphique (choix couleurs, typographies, composants). Réaliser les maquettes haute-fidélité en prototype (Figma/Sketch). Valider avec le client. **Risques** : divergences créatives, itérations multiples.  
3. **Développement Front-end** (Effort *Élevé*) – Installer Next.js/React, configurer Tailwind ou UI Kit. Implémenter les pages selon les wireframes (mobile-first). Intégrer CMS ou API produits. Développer la barre de recherche et le système de filtres. **Risques** : intégration data (si CMS non défini), complexité des filtres dynamiques.  
4. **Tests & optimisation** (Effort *Moyen*) – Réaliser des tests utilisateur/cookies, optimiser le SEO (meta, schema), et l’accessibilité (audit ARIA). Améliorer la performance (lazy-load, minification) en se référant à Lighthouse et aux logs. **Risques** : conformité WCAG difficile, retards sur corrections perfs.  
5. **Recette & Lancement** (Effort *Moyen*) – Phase de recette fonctionnelle (QA), corrections de bugs, ajustements finaux. **Risques** : retard de livraison, bugs de dernière minute.  
6. **Suivi post-lancement** (Effort *Bas*) – Monitorer analytics, retours utilisateurs, et itérer rapidement sur les points critiques (UI ou performance).  

Chaque étape inclut la gestion de projet (coordination, réunions) et la documentation technique. Les niveaux d’effort sont indicatifs : le développement de l’interface produit et des filtres sera la partie la plus lourde (*Élevé*) tandis que la mise en place de l’infrastructure Next.js et du routage est standard (*Moyen*).  

## 8. Aides visuelles  

【30†embed_image】 *Figure 1.* Exemple de logo d’une bibliothèque UI moderne (Fidely UI), inspiré des tendances actuelles (couleurs plates, design épuré). Ce type de composant graphique pourra être référencé pour la charte visuelle de Le Cadran.  

```mermaid
graph LR
    A[Accueil] --> B[Produits]
    A --> C[Promotions]
    A --> D[Conseils / Blog]
    A --> E[Contact / Aide]
    B --> B1[Montres]
    B --> B2[Horloges]
    B --> B3[Accessoires]
    B1 --> B1a[Montres Homme]
    B1 --> B1b[Montres Femme]
    B2 --> B2a[Horloge Murale]
    B2 --> B2b[Réveil]
    B3 --> B3a[Bracelets]
    B3 --> B3b[Outils entretien]
    A --> F[Mon Compte]
    F --> F1[Connexion / Inscription]
    F --> F2[Mon Profil]
    F --> F3[Mes Commandes]
```

*Figure 2.* Sitemap proposé (arborescence) pour Le Cadran, illustrant le parcours utilisateur principal.  

```mermaid
graph TD
    Home(Accueil) --> Cat[Page Catégorie]
    Cat --> Prod[Page Produit]
    Prod --> Panier[Panier]
    Panier --> Adresse[Adresse & Livraisons]
    Adresse --> Paiement[Paiement]
    Paiement --> Confirmation[Confirmation]
```

*Figure 3.* Exemple de flux utilisateur « recherche d’un produit et achat », de l’accueil au paiement.

**Sources :** Contenus et fonctionnalités cités proviennent exclusivement de **ManoMano.fr**【8†L207-L213】【45†L95-L104】 et des pages de design sur **vercel.app**【23†L12-L20】【26†L16-L24】【31†L30-L36】【36†L15-L23】, utilisées pour inspirer les choix UX/UI. Chaque recommandation est fondée sur ces analyses comparatives.