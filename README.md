# Le Cadran - Guide de démarrage

Boutique e-commerce luxe · Next.js 15 · Supabase · Prisma · Mobile Money CM

---

## Stack technique

| Technologie        | Usage                               |
|--------------------|-------------------------------------|
| Next.js 15         | Framework (App Router + SSR)        |
| Supabase           | Base de données PostgreSQL + Auth   |
| Prisma             | ORM (modèles, migrations)           |
| NextAuth v5        | Authentification sessions JWT       |
| Stripe             | Paiements carte internationale      |
| Orange Money CM    | Paiement mobile local               |
| MTN MoMo CM        | Paiement mobile local               |
| Tailwind CSS       | Styles (design system Le Cadran)    |
| Vercel             | Déploiement production              |

---

## Démarrage rapide

### 1. Prérequis

```bash
node --version   # >= 18.17
npm --version    # >= 9
```

### 2. Installer les dépendances

```bash
cd le-cadran
npm install
```

### 3. Configurer Supabase

1. Créez un compte sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Dans **Settings → Database**, copiez :
   - `Transaction pooler` URI → `DATABASE_URL`
   - `Session pooler` URI → `DIRECT_URL`
4. Dans **Settings → API**, copiez :
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 4. Créer le fichier `.env`

```bash
cp .env.example .env
```

Remplissez au minimum ces variables pour démarrer :

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="votre-secret-32-chars"   # openssl rand -base64 32
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> Les clés Stripe et Mobile Money peuvent être ajoutées plus tard.

### 5. Initialiser la base de données

```bash
# Pousser le schéma Prisma vers Supabase
npm run db:push

# Générer le client Prisma
npm run db:generate

# Remplir avec des données de démo
npm run db:seed
```

Après le seed, vous avez :
- **Admin** : `admin@lecadran.cm` (ou `SEED_ADMIN_EMAIL` si défini). Le mot de passe n'est plus fixé en dur — définissez `SEED_ADMIN_PASSWORD` dans votre `.env` avant de seeder, sinon un mot de passe aléatoire est généré et affiché **une seule fois** dans les logs du seed.
- 4 produits démo (2 montres Seiko, 1 Tissot, 1 chaîne or)
- 2 catégories + 5 marques

### 6. Lancer le serveur

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000)

---

## URLs importantes

| URL                              | Description                  |
|----------------------------------|------------------------------|
| `http://localhost:3000`          | Boutique cliente             |
| `http://localhost:3000/admin`    | Dashboard admin              |
| `http://localhost:3000/auth/login` | Page de connexion          |
| `http://localhost:3000/shop/products` | Catalogue               |

---

## Ajouter vos vrais produits

### Via l'interface admin

1. Connectez-vous sur `/admin` avec le compte admin
2. Allez dans **Produits → Ajouter un produit**
3. Renseignez : nom, prix, stock, catégorie, photos, caractéristiques

### Ajouter le logo

Placez votre logo dans :
```
public/images/logo.png
```

---

## Configurer les paiements

### Stripe (cartes bancaires)

1. Créez un compte sur [stripe.com](https://stripe.com)
2. Dans **Developers → API Keys**, copiez les clés
3. Ajoutez dans `.env` :
```env
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

### Orange Money Cameroun

1. Inscrivez votre application sur [api.orange.com](https://api.orange.com)
2. Créez une application Orange Money WebPay CM
3. Ajoutez dans `.env` :
```env
ORANGE_MONEY_CLIENT_ID="votre-client-id"
ORANGE_MONEY_CLIENT_SECRET="votre-secret"
```

### MTN Mobile Money

1. Inscrivez-vous sur [momodeveloper.mtn.com](https://momodeveloper.mtn.com)
2. Créez une sandbox API
3. Ajoutez dans `.env` :
```env
MTN_MOMO_API_KEY="..."
MTN_MOMO_USER_ID="..."
MTN_MOMO_SUBSCRIPTION_KEY="..."
```

---

## Déploiement sur Vercel

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Déployer en production
vercel --prod
```

Dans le **dashboard Vercel** :
1. Ajoutez toutes les variables d'environnement de `.env`
2. Changez `NEXTAUTH_URL` par votre vraie URL (`https://lecadran.cm`)
3. Changez `NEXT_PUBLIC_APP_URL` par votre vraie URL

---

## Structure du projet

```
le-cadran/
├── prisma/
│   ├── schema.prisma          ← Modèles de données complets
│   └── seed.ts                ← Données de démo
├── src/
│   ├── app/
│   │   ├── api/               ← Routes API REST
│   │   │   ├── auth/          ← NextAuth + register
│   │   │   ├── cart/          ← Panier
│   │   │   ├── orders/        ← Commandes + statuts
│   │   │   ├── products/      ← Catalogue CRUD
│   │   │   └── payment/       ← Mobile Money
│   │   ├── admin/             ← Interface d'administration
│   │   │   ├── dashboard/     ← Stats et métriques
│   │   │   ├── products/      ← Gestion catalogue
│   │   │   └── orders/        ← Gestion commandes
│   │   ├── auth/              ← Login / Register
│   │   └── shop/              ← Boutique cliente
│   │       ├── products/      ← Catalogue + fiches
│   │       ├── cart/          ← Panier
│   │       └── checkout/      ← Tunnel d'achat
│   ├── components/
│   │   ├── admin/             ← Composants back-office
│   │   ├── layout/            ← Navbar, Footer
│   │   ├── shop/              ← ProductCard, HeroSection…
│   │   └── ui/                ← Skeleton, Pagination…
│   ├── hooks/
│   │   └── useCart.ts         ← Hook panier réactif
│   ├── lib/
│   │   ├── auth.ts            ← Config NextAuth
│   │   ├── mobile-money.ts    ← Orange Money + MTN
│   │   ├── prisma.ts          ← Client DB
│   │   └── utils.ts           ← Helpers (prix, slugs…)
│   ├── middleware.ts           ← Protection routes
│   └── types/index.ts         ← Tous les types TypeScript
```

---

## Prochaines étapes (Phase 2)

- [ ] Upload photos produits (Uploadthing ou Supabase Storage)
- [ ] Emails transactionnels (Resend)
- [ ] Page profil client + adresses sauvegardées
- [ ] Notifications WhatsApp nouvelles commandes
- [ ] Analytics dashboard avec graphiques
- [ ] Recherche full-text avancée
- [ ] Programme fidélité / codes promo

---

## Aide

Pour toute question ou blocage technique, gardez ce projet et contactez votre développeur avec :
1. Le message d'erreur exact
2. La commande qui a échoué
3. Le contenu de votre `.env` (sans les mots de passe)
