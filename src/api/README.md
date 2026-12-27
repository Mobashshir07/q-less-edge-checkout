# Q-LESS 2.0 API — Phase 1 foundation

This folder contains the first backend implementation milestone: store registration, public store lookup and the PostgreSQL tenant root.

## Requirements

- Node.js 22 or newer
- PostgreSQL 13 or newer

## Local setup

From this directory:

```bash
npm install
cp .env.example .env
```

Edit `.env` and set a long random `ADMIN_API_KEY`. Create a PostgreSQL database named `qless` (or update `DATABASE_URL`).

Run the migration:

```bash
psql "postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/qless" -f migrations/001_create_stores.sql

Replace the username, password, host and database in that command with the values from your local PostgreSQL setup. The shell does not automatically load variables from the API `.env` file.
```

Start the API:

```bash
npm run dev
```

Check the service:

```bash
curl http://localhost:4000/health
```

## Create a store (admin operation)

```bash
curl -X POST http://localhost:4000/api/stores \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: YOUR_LOCAL_ADMIN_API_KEY" \
  -d '{
    "name": "Green Basket",
    "slug": "green-basket"
  }'
```

The response includes a `storefrontPath`, for example `/s/green-basket`. The future customer PWA will use that path as the destination encoded in the store's printed QR code.

## Resolve a store from its QR destination

```bash
curl http://localhost:4000/api/stores/green-basket/public
```

Only storefront-safe fields are returned. Internal IDs, administrative data and credentials are not exposed by this endpoint.

## Tests

```bash
npm test
```

The current tests validate store input rules and normalization. Database integration tests will be added with the test database setup.

## Important security boundary

The shared admin API key is a temporary bootstrap mechanism for local development, not production authentication. Before deployment, replace it with authenticated owner/admin accounts, role-based access control, rate limiting and audited tenant-scoped authorization. Do not expose this development endpoint publicly.
