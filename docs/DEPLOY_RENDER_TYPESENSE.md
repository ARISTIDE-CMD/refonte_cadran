# Typesense on Render

This project can use Typesense as an external search engine while keeping PostgreSQL search as a fallback.

## What is included

- `render.yaml`: Render Blueprint for a Typesense service
- `deploy/typesense/Dockerfile`: Docker image used by Render
- `docker-compose.typesense.yml`: local parity setup with a persistent volume
- `POST /api/admin/search/reindex`: full product reindex for admins
- automatic Typesense sync on product create, update, and soft delete
- `GET /api/search/products`: Typesense first, PostgreSQL fallback

## Render deployment

1. Push the repository to GitLab or GitHub.
2. In Render, create a new Blueprint and point it to this repository.
3. Render will detect `render.yaml` and provision the `lecadran-typesense` service.
4. In Render, set the secret environment variable `TYPESENSE_API_KEY`.
5. After the service is live, note its URL.

Example public Render URL:

```env
TYPESENSE_URL="https://lecadran-typesense.onrender.com"
TYPESENSE_API_KEY="replace-me"
TYPESENSE_COLLECTION_PRODUCTS="products"
TYPESENSE_CONNECTION_TIMEOUT_SECONDS="15"
TYPESENSE_NUM_RETRIES="4"
```

If your Next.js app also runs on Render and you prefer private networking, you can switch the service type in `render.yaml` from `web` to `pserv` and then configure:

```env
TYPESENSE_PROTOCOL="http"
TYPESENSE_HOST="lecadran-typesense"
TYPESENSE_PORT="8108"
TYPESENSE_API_KEY="replace-me"
TYPESENSE_COLLECTION_PRODUCTS="products"
TYPESENSE_CONNECTION_TIMEOUT_SECONDS="15"
TYPESENSE_NUM_RETRIES="4"
```

## Reindexing

After deployment, build the index once:

```bash
npm run typesense:reindex
```

Or, if you are authenticated as admin:

```bash
curl -X POST https://your-app.example.com/api/admin/search/reindex
```

## Local Typesense

To run Typesense locally with a persistent Docker volume:

```bash
docker compose -f docker-compose.typesense.yml up -d
```

Then configure:

```env
TYPESENSE_PROTOCOL="http"
TYPESENSE_HOST="127.0.0.1"
TYPESENSE_PORT="8108"
TYPESENSE_API_KEY="change-me"
TYPESENSE_COLLECTION_PRODUCTS="products"
```

## Security notes

- Never expose `TYPESENSE_API_KEY` in browser code.
- Keep search requests going through `/api/search/products` unless you intentionally create a dedicated search-only key.
- Render persistent disks are required, otherwise the Typesense index will be lost on redeploy or restart.
