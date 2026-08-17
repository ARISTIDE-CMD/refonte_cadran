# Deploiement GitLab

Ce projet est maintenant prepare pour un deploiement GitLab base sur Docker.

## Ce qui a ete ajoute

- `Dockerfile` multi-stage pour builder et lancer l'application Next.js en mode production
- `.dockerignore` pour garder des images propres
- `.gitlab-ci.yml` avec:
  - validation Prisma
  - typecheck TypeScript
  - lint
  - build Next.js
  - build Docker
  - push de l'image dans le registre GitLab sur la branche par defaut
- `.env.example` nettoye, sans secrets reels
- `docker-compose.yml` simplifie pour lancer l'app en local ou sur un serveur

## Variables GitLab a definir

Dans `Settings > CI/CD > Variables`, ajoutez au minimum:

- `DATABASE_URL`
- `DIRECT_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `AUTH_SECRET`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_SERVER_ACTIONS_ALLOWED_ORIGINS`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Selon vos modules actifs, ajoutez aussi:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NOTCHPAY_PUBLIC_KEY`
- `NOTCHPAY_PRIVATE_KEY`
- `NOTCHPAY_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`
- `NEXT_PUBLIC_GTM_ID`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_VAPID_KEY`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `NEXT_PUBLIC_SUPABASE_IMAGES_BUCKET`
- `NEXT_PUBLIC_SUPABASE_VIDEOS_BUCKET`
- `NEXT_PUBLIC_SUPABASE_MODELS_BUCKET`
- `TYPESENSE_REINDEX_ENDPOINT`
- `TYPESENSE_REINDEX_TOKEN`
- `RUN_TYPESENSE_REINDEX` (optionnel, mettez `true` pour l'executer automatiquement sur la branche par defaut)
- `TYPESENSE_REINDEX_DELAY_SECONDS` (optionnel, utile si Vercel a besoin d'un delai avant de servir la nouvelle version)

## Fonctionnement de la pipeline

- chaque branche: validation + build + test du build Docker
- branche principale: build et push de l'image vers `CI_REGISTRY_IMAGE`
- migration Prisma: job manuel si `RUN_DB_MIGRATIONS=true`
- reindexation Typesense distante:
  - manuelle par defaut si `TYPESENSE_REINDEX_ENDPOINT` et `TYPESENSE_REINDEX_TOKEN` sont definis
  - automatique si `RUN_TYPESENSE_REINDEX=true` sur la branche par defaut

## Reindexation distante Typesense

La route `POST /api/admin/search/reindex` accepte maintenant soit:

- une session admin classique
- un token CI via `Authorization: Bearer <token>`

En production Vercel, vous pouvez par exemple definir:

```env
TYPESENSE_REINDEX_TOKEN="un-token-long-et-aleatoire"
```

Puis, dans GitLab CI/CD:

```env
TYPESENSE_REINDEX_ENDPOINT="https://votre-app.vercel.app/api/admin/search/reindex"
TYPESENSE_REINDEX_TOKEN="le-meme-token"
```

Ainsi, la pipeline peut lancer une reindexation sans dependre d'une session navigateur admin.

## Deploiement sur un serveur

Une fois l'image poussee dans le registre GitLab:

1. connectez le serveur au registre GitLab
2. creez un `.env` de production a partir de `.env.example`
3. lancez l'image ou `docker compose up -d`

Exemple:

```bash
docker login registry.gitlab.com
docker pull registry.gitlab.com/<namespace>/<project>:latest
docker run -d --name le-cadran \
  --env-file .env \
  -p 3000:3000 \
  registry.gitlab.com/<namespace>/<project>:latest
```

## Point important

L'ancien contenu de `.env.example` contenait de vrais secrets. Ils doivent etre consideres comme compromis et remplaces cote fournisseurs si ce n'est pas deja fait.
