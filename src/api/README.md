# Q-LESS 2.0 API — Store and inventory foundation

This API currently contains store registration/public lookup and the first store-scoped product catalogue and stock-management endpoints.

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

Apply migrations in numerical order:

```bash
psql -U postgres -h localhost -d qless -f migrations/001_create_stores.sql
psql -U postgres -h localhost -d qless -f migrations/002_create_store_products.sql
```

Start the API:

```bash
npm run dev
```

Check the service:

```bash
curl http://localhost:4000/health
```

## Store endpoints

Create a store (temporary local admin operation):

```bash
curl -X POST http://localhost:4000/api/stores \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: YOUR_LOCAL_ADMIN_API_KEY" \
  -d '{"name":"Green Basket","slug":"green-basket"}'
```

Resolve public store details:

```bash
curl http://localhost:4000/api/stores/green-basket/public
```

## Product and inventory endpoints

Create a product in a store (temporary local admin key required):

```bash
curl -X POST http://localhost:4000/api/stores/green-basket/products \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: YOUR_LOCAL_ADMIN_API_KEY" \
  -d '{"sku":"MILK-001","name":"Full Cream Milk","description":"1 litre pack","category":"Dairy","price":68,"stockQuantity":20}'
```

Read the store's public catalogue (no admin key):

```bash
curl http://localhost:4000/api/stores/green-basket/products
```

Adjust stock for a product (use the product UUID returned by product creation):

```bash
curl -X POST http://localhost:4000/api/stores/green-basket/products/PRODUCT_UUID/adjustments \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: YOUR_LOCAL_ADMIN_API_KEY" \
  -d '{"quantityChange":-2,"reason":"Damaged items removed"}'
```

Positive `quantityChange` adds stock; negative values remove stock. The API rejects an adjustment that would make stock negative. Each successful adjustment is recorded in `inventory_movements`.

## Tests

```bash
npm test
```

The tests currently cover store and product input validation. Database/API integration tests still need to be added.

## Important security boundary

The shared admin API key is a temporary bootstrap mechanism for local development, not production authentication. Before deployment, replace it with authenticated owner/admin accounts, role-based access control, per-store authorization, rate limiting and audit logging. Do not expose this development endpoint publicly.
