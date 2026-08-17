# Audit performance & scalabilité — Le Cadran

Date : 20 mars 2026

## Objectif

Ce document synthétise une analyse du site sur les axes suivants :

- rendering / stratégie de rendu
- fetch & cache
- appels API
- usage de Prisma / ORM
- comportement temps réel
- risques de performance
- capacité de montée en charge

L’analyse est basée sur la structure actuelle du code, sans modification applicative.

---

## Résumé exécutif

Le site est fonctionnellement riche et bien avancé pour un MVP premium e-commerce.  
En revanche, il reste aujourd’hui **plus orienté fraîcheur et confort de développement que performance à grande échelle**.

### Évaluation globale

- **Qualité fonctionnelle** : bonne
- **Performance actuelle** : correcte à moyenne
- **Scalabilité actuelle** : moyenne à faible selon le trafic
- **Lisibilité de l’architecture data** : moyenne
- **Préparation à une forte montée en charge** : insuffisante en l’état

### Diagnostic court

Les principaux freins ne viennent pas d’un seul point, mais d’un cumul :

- trop de pages storefront rendues dynamiquement
- mélange de plusieurs stratégies de fetching
- absence de hiérarchie nette entre données stables et données temps réel
- surcharge DB potentielle via Prisma sur certaines pages
- polling fréquent pour simuler le temps réel
- certains appels serveur-vers-serveur évitables

---

## Priorités

## Priorité 1 — Critique

Ces points ont aujourd’hui le plus gros impact sur les performances réelles et la capacité du site à tenir la charge.

### 1. Réduire le `force-dynamic` sur le storefront

Constat :

- `src/app/shop/layout.tsx`
- `src/app/page.tsx`

Une partie importante du storefront est forcée en rendu dynamique, y compris des pages qui pourraient être servies via cache ou ISR.

Impact :

- recalcul serveur trop fréquent
- coût inutile sur la homepage et les pages catalogue
- perte des gains natifs de Next.js

Effet à grande échelle :

- augmentation du temps de réponse
- pression accrue sur la base
- moins bonne tenue sous trafic simultané

### 2. Supprimer les appels HTTP internes serveur → serveur

Constat :

- `src/app/shop/products/page.tsx`

La page appelle son propre endpoint `/api/products` au lieu d’utiliser directement une couche serveur partagée.

Impact :

- sérialisation / désérialisation inutile
- coût réseau interne
- dépendance à une URL absolue d’environnement
- complexité inutile dans le rendu

Effet à grande échelle :

- plus de latence
- plus de points de rupture en production

### 3. Mettre en place une vraie séparation entre données stables et données fraîches

Constat :

Le site traite beaucoup de données comme si elles devaient toujours être fraîches :

- catalogue
- catégories
- marques
- recherches
- notifications
- support

Impact :

- cache sous-utilisé
- re-renders trop fréquents
- multiplication des requêtes DB

Effet à grande échelle :

- coût serveur élevé
- baisse de stabilité sous forte concurrence

---

## Priorité 2 — Élevée

Ces points sont très importants pour la robustesse du site dès que le volume augmente.

### 4. Alléger les requêtes Prisma sur les listes produits

Constat :

- `src/lib/products.ts`
- `src/app/api/products/route.ts`
- `src/app/shop/page.tsx`

Les requêtes produits chargent souvent plus de relations que nécessaire :

- images
- brand
- category
- variants
- tags
- specs

Impact :

- surcoût DB
- payloads plus lourds
- temps de rendu plus long

Effet à grande échelle :

- augmentation du temps de réponse moyen
- saturation plus rapide des connexions DB

### 5. Ajouter les indexes manquants sur les commandes

Constat :

Le modèle `Order` n’expose pas encore d’indexes explicites sur les champs les plus sollicités :

- `userId`
- `status`
- `paymentStatus`
- `createdAt`

Impact :

- listing admin plus coûteux
- filtres et recherches moins efficaces
- dégradation visible dès que le volume de commandes grandit

Effet à grande échelle :

- ralentissement du dashboard admin
- pagination de plus en plus chère

### 6. Réduire le polling sur notifications, support et suivi de commande

Constat :

- `src/hooks/useNotifications.ts`
- `src/components/support/SupportChatWidget.tsx`
- `src/components/orders/OrderLiveRefresh.tsx`
- `src/components/live/LivePageRefresh.tsx`

Le site utilise surtout :

- polling
- `router.refresh()`
- événements navigateur

Impact :

- très bon ressenti à faible trafic
- mais charge réseau et charge DB croissantes avec le nombre d’utilisateurs actifs

Effet à grande échelle :

- coût multiplié par le nombre d’onglets et d’utilisateurs connectés
- architecture peu efficace pour du vrai temps réel inter-appareils

---

## Priorité 3 — Structurante

Ces points améliorent la clarté, la maintenabilité et la montée en charge moyen terme.

### 7. Unifier la stratégie de lecture catalogue / recherche

Constat :

Le projet combine actuellement :

- Prisma direct
- API interne produits
- Typesense pour la recherche overlay
- fallback Prisma

Impact :

- duplication des règles de filtrage
- divergence possible entre résultats de recherche et résultats catalogue
- complexité de maintenance

### 8. Isoler davantage les composants clients globaux

Constat :

Le layout racine monte globalement :

- chat support
- consentement cookies
- push manager
- toaster

Impact :

- coût d’hydratation sur toutes les pages
- JS de base plus lourd que nécessaire

### 9. Préparer une couche asynchrone pour les side effects

Constat :

Certaines routes portent en même temps :

- logique métier
- écriture DB
- notifications
- push
- éventuellement email

Impact :

- requêtes plus lourdes
- risque d’augmenter la latence côté utilisateur

Effet à grande échelle :

- meilleure stabilité si ces actions sont découplées

---

## Priorité 4 — Optimisation long terme

Ces points deviennent importants pour une phase de croissance plus avancée.

### 10. Remplacer partiellement l’offset pagination

Constat :

Plusieurs listes utilisent `skip / take`.

Impact :

- acceptable à faible volume
- moins efficace à grande profondeur de pagination

### 11. Introduire un vrai temps réel serveur

Constat :

Le système actuel est du quasi temps réel, pas du temps réel distribué.

Approches futures possibles :

- SSE
- WebSocket
- provider temps réel

### 12. Mieux segmenter les parcours lourds

Exemples :

- analytics admin
- dashboards très agrégés
- historique volumineux
- recherche avancée multi-filtres

Ces zones devront progressivement sortir du mode “requête live brute à chaque affichage”.

---

## Analyse détaillée

## 1. Rendering

### Forces

- App Router bien structuré
- plusieurs pages serveur utilisent `Promise.all`
- certaines pages sont propres sur le plan SSR

### Faiblesses

- rendu dynamique trop large sur le storefront
- pages à forte valeur cache non stabilisées
- coût serveur supérieur à ce qu’il devrait être

### Conclusion rendering

Le site **sur-rend** aujourd’hui côté serveur.  
La première amélioration de performance passera par une meilleure classification :

- pages statiques / quasi statiques
- pages ISR
- pages vraiment dynamiques

---

## 2. Fetch & cache

### Forces

- Typesense introduit une logique de recherche dédiée
- quelques usages de cache existent déjà
- certaines pages parallélisent correctement leurs lectures

### Faiblesses

- stratégie globale non homogène
- beaucoup de `no-store`
- appels internes HTTP évitables
- faible exploitation des tags/revalidate/cache server

### Conclusion fetch/cache

Le projet a besoin d’une **politique de cache explicite** :

- catalogue et home : cache fort
- recherche : stratégie spécifique
- panier / support / notifications : fraîcheur forte

Aujourd’hui, trop d’éléments sont traités comme “temps réel”.

---

## 3. Prisma / ORM

### Forces

- singleton Prisma correct
- transactions présentes sur les flux critiques comme la création de commande
- schéma globalement lisible
- quelques indexes déjà bien posés

### Faiblesses

- sur-fetching de relations
- logique de lecture dispersée
- indexes encore incomplets sur certains domaines clés
- risque de multiplication des requêtes côté storefront et admin

### Conclusion Prisma

Prisma n’est pas le problème en soi.  
Le vrai problème est **la façon dont les requêtes sont utilisées** :

- trop fréquentes
- parfois trop larges
- parfois répétées sur des données peu changeantes

---

## 4. API

### Forces

- API métiers claires
- permissions généralement cohérentes
- architecture route par domaine bien lisible

### Faiblesses

- certaines routes mélangent lecture/écriture/notifications/side effects
- manque de découplage pour les actions secondaires
- quelques endpoints supportent des usages fréquents sans couche d’optimisation dédiée

### Conclusion API

L’API est fonctionnellement solide, mais encore très “synchrone”.  
À plus grande échelle, il faudra mieux séparer :

- réponse utilisateur rapide
- traitements secondaires en arrière-plan

---

## 5. Temps réel / interactions instantanées

### Forces

- expérience réactive perçue correcte
- événements locaux bien pensés
- support et notifications donnent une impression de vie

### Faiblesses

- beaucoup de polling
- `router.refresh()` utilisé comme mécanisme de resynchronisation
- pas de vrai canal temps réel serveur

### Conclusion temps réel

L’approche actuelle est adaptée à une phase intermédiaire, mais pas à une forte croissance.  
Elle devra évoluer vers un modèle plus fin et plus ciblé.

---

## 6. Scalabilité

## Niveau actuel estimé

Le projet peut tenir :

- un trafic faible
- un trafic modéré
- des pics raisonnables si l’infrastructure DB est saine

Le projet sera plus vite en difficulté sur :

- fort trafic simultané
- grand nombre d’utilisateurs connectés avec onglets actifs
- croissance du volume commandes / notifications / support
- back-office avec beaucoup de données historiques

## Goulots d’étranglement probables

1. PostgreSQL / Prisma
2. rendu dynamique excessif
3. polling client
4. requêtes trop larges sur produits et analytics
5. absence de découplage asynchrone sur certains flux

---

## Plan recommandé

## Phase 1 — Gains rapides

- réduire le `force-dynamic` là où il n’est pas justifié
- supprimer les fetch internes serveur-vers-serveur
- clarifier quelles données doivent être cacheables
- alléger les requêtes produits les plus fréquentes
- ajouter les indexes critiques sur `Order`

## Phase 2 — Stabilisation

- unifier la couche catalogue / recherche
- réduire le polling le plus coûteux
- isoler les composants clients globaux quand possible
- découpler certains side effects métier

## Phase 3 — Préparation à la croissance

- introduire un vrai temps réel serveur
- migrer certaines lectures fréquentes vers une architecture plus spécialisée
- optimiser plus fortement analytics, historique et listings volumineux

---

## Conclusion finale

Le Cadran repose sur une base sérieuse, mais il travaille encore trop “en direct” sur trop de fronts à la fois :

- rendu
- données
- actualisation
- notifications
- support

Le site n’a pas un problème unique à corriger, mais un **travail de hiérarchisation technique** à faire.

La bonne nouvelle est que les fondations sont déjà là :

- Next.js App Router
- Prisma proprement branché
- Typesense déjà amorcé
- structure API claire

La suite logique n’est pas une refonte complète, mais une **optimisation ciblée par priorités**.
