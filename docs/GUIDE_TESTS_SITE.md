# Guide De Recette Client

Ce document sert a tester le site de facon simple, complete et non technique.

L'objectif est de verifier que le parcours client, le parcours administrateur et les fonctions principales du site marchent correctement avant validation.

## 1. Avant De Commencer

Prevoir :

- l'URL du site
- un compte client de test
- un compte administrateur de test
- si possible un telephone et un ordinateur

Pendant les tests, verifier surtout :

- que les pages s'affichent bien
- que les boutons envoient au bon endroit
- que les informations sont justes
- qu'aucun blocage ou message d'erreur ne perturbe le parcours

## 2. Regle De Validation

Pour chaque test :

- si tout fonctionne, noter `OK`
- si quelque chose semble incorrect, noter `KO`
- si besoin, faire une capture d'ecran

Format conseille :

```txt
Page:
Action effectuee:
Resultat attendu:
Resultat observe:
Statut: OK / KO
Commentaire:
```

## 3. Test De La Page D Accueil

Verifier :

- la page d'accueil s'ouvre correctement
- les bannieres principales s'affichent bien
- les blocs produits sont visibles
- les cartes produit sont bien alignees
- les images produits s'affichent correctement
- le footer est propre et complet

Actions a faire :

1. ouvrir la page d'accueil
2. faire defiler la page jusqu'en bas
3. cliquer sur plusieurs boutons principaux
4. verifier que les liens renvoient bien vers les bonnes pages

## 4. Test Du Catalogue

Verifier :

- les produits s'affichent dans le catalogue
- les filtres fonctionnent
- la recherche fonctionne
- les categories donnent de bons resultats
- les cartes produit sont lisibles

Actions a faire :

1. ouvrir le catalogue
2. rechercher plusieurs mots differents
3. tester les filtres
4. changer de categorie
5. verifier que les produits affiches correspondent bien a la recherche

## 5. Test Des Cartes Produit

Verifier :

- l'image principale s'affiche
- si plusieurs images existent, les fleches permettent de changer d'image
- le prix est visible
- la marque est visible
- les badges s'affichent correctement si necessaire
- la carte reste propre sur ordinateur et sur mobile

Actions a faire :

1. survoler plusieurs cartes produit
2. tester le changement d'image
3. cliquer sur une carte
4. verifier que la fiche du bon produit s'ouvre

## 6. Test De La Fiche Produit

Verifier :

- la fiche produit correspond bien au produit choisi
- les images sont correctes
- le prix est correct
- la description est lisible
- le stock est coherent
- l'ajout au panier fonctionne

Actions a faire :

1. ouvrir plusieurs fiches produit
2. changer d'image si possible
3. ajouter un produit au panier
4. verifier que le panier est bien mis a jour

## 7. Test Du Panier

Verifier :

- le produit ajoute apparait bien
- la quantite peut etre modifiee
- le total se met a jour
- la suppression d'un produit fonctionne

Actions a faire :

1. ouvrir le panier
2. augmenter la quantite
3. diminuer la quantite
4. supprimer un article

## 8. Test Du Parcours Client

### Connexion / Inscription

Verifier :

- un client peut se connecter
- un client peut creer un compte si besoin
- les messages affiches sont compréhensibles

### Espace Client

Verifier :

- le profil s'ouvre correctement
- les informations client sont visibles
- les commandes sont visibles si le compte en contient
- les favoris sont accessibles

Actions a faire :

1. se connecter avec un compte client
2. ouvrir le profil
3. ouvrir les commandes
4. ouvrir les favoris

## 9. Test Du Checkout

Verifier :

- le passage au checkout fonctionne
- les informations demandees sont claires
- le recapitulatif commande est correct
- le client n'est pas bloque sans raison

Actions a faire :

1. ajouter un ou plusieurs produits au panier
2. aller au checkout
3. remplir les informations necessaires
4. verifier l'ensemble des etapes

## 10. Test Des Notifications

Verifier :

- la demande d'autorisation s'affiche bien si necessaire
- les notifications arrivent quand un evenement important se produit
- le contenu de la notification est correct
- le logo et le texte affiches sont coherents

Exemples a verifier :

- nouveau message support
- changement de statut de commande
- autre notification importante du compte

## 11. Test Du Support

Verifier :

- l'envoi d'un message support fonctionne
- le message apparait bien dans l'interface
- la reponse peut etre recue correctement

Actions a faire :

1. envoyer un message test
2. verifier qu'il apparait bien
3. verifier qu'une reponse peut etre recue

## 12. Test De L Administration

Ce bloc est a realiser avec un compte administrateur.

Verifier :

- l'administration s'ouvre correctement
- les produits sont visibles
- les commandes sont visibles
- les clients sont visibles
- le support est accessible

### Produits

Verifier :

- creation produit
- modification produit
- affichage des images
- affichage correct sur le site apres sauvegarde

### Commandes

Verifier :

- ouverture d'une commande
- changement de statut
- bon affichage cote client apres modification

### Support

Verifier :

- lecture des conversations
- reponse a un message

## 13. Test Mobile

Verifier sur telephone :

- la page d'accueil reste lisible
- le menu fonctionne
- le catalogue fonctionne
- les cartes produit restent propres
- le panier reste utilisable
- le checkout reste lisible

## 14. Probleme A Signaler

Il faut signaler en priorite :

- page blanche
- bouton qui ne marche pas
- mauvais prix
- mauvais produit affiche
- image manquante
- notification absente
- message d'erreur visible
- blocage du panier ou du paiement
- probleme d'affichage sur mobile

## 15. Compte Rendu Final

A la fin de la recette, faire un resume simple :

```txt
Page d'accueil: OK / KO
Catalogue: OK / KO
Fiches produit: OK / KO
Panier: OK / KO
Checkout: OK / KO
Compte client: OK / KO
Notifications: OK / KO
Support: OK / KO
Administration: OK / KO
Mobile: OK / KO

Commentaires generaux:
```

## 16. Decision Finale

Le site peut etre valide si :

- aucun blocage majeur n'est constate
- les parcours principaux fonctionnent
- les informations importantes sont justes
- l'affichage est propre sur ordinateur et mobile

