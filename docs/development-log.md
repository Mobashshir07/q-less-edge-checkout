# Q-LESS 2.0 Development Log

This journal records the work completed during the Q-LESS 2.0 implementation. It is a companion to the source code, architecture document, and roadmap.

> Status discipline: a step is marked **verified** only when its successful result was observed during development. Planned features are not described as implemented.

## Project direction

Q-LESS 2.0 is an in-store digital shopping and checkout system. A customer scans a store-specific QR code, browses that physical store's digital catalogue, adds products to a cart, pays digitally, and presents an order-bound exit credential for staff verification. It is not currently a home-delivery marketplace.

The earlier accepted Q-LESS paper and its original scope remain separate. Q-LESS 2.0 is a subsequent project iteration.

## Development environment

- Computer: macOS
- Shell: zsh
- Node.js: v26.15.1 (observed)
- npm: v11.21.3 (observed)
- PostgreSQL client/server installation: PostgreSQL 19.0 (psql version observed)
- Backend location: `src/api/`
- Local API port: `4000`
- Local database: `qless`
- Git branch: `q-less-2.0`

Do not commit local credentials. The real `.env` file is ignored by Git; only `.env.example` belongs in the repository.

## Phase 1 — Backend and store registration

### 1. Get the project branch

From Terminal:

```bash
git clone -b q-less-2.0 https://github.com/Mobashshir07/q-less-edge-checkout.git
cd q-less-edge-checkout/src/api
```

If the repository has already been cloned, enter the existing folder instead of cloning it again:

```bash
cd q-less-edge-checkout/src/api
```

### 2. Install backend dependencies

Run this from `src/api/`:

```bash
npm install
```

This installs the packages declared in `package.json`. During the first install, npm reported 102 packages added and one high-severity audit finding. The audit finding was not fixed during this session. Do not blindly run `npm audit fix --force`; inspect `npm audit` and review any proposed breaking upgrades first.

### 3. Create the local environment file

```bash
cp .env.example .env
open -e .env
```

The local file should contain values in this shape:

```dotenv
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:YOUR_DATABASE_PASSWORD@localhost:5432/qless
ADMIN_API_KEY=YOUR_LONG_RANDOM_LOCAL_KEY
```

Generate a random local admin key with:

```bash
openssl rand -hex 32
```

Copy the generated value into the `ADMIN_API_KEY` line in `.env`. Never paste the real key into GitHub, documentation, screenshots, or chat. If a key has been exposed, generate a replacement and restart the server.

### 4. Make PostgreSQL command-line tools available

PostgreSQL 19 was installed under `/Library/PostgreSQL/19/`. The `psql` command initially returned “command not found”. The following commands made it available in zsh:

```bash
echo 'export PATH="/Library/PostgreSQL/19/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
psql --version
```

Observed version output: `psql (PostgreSQL) 19.0`.

### 5. Connect to PostgreSQL and create the database

Start a PostgreSQL session from the normal zsh prompt:

```bash
psql -U postgres -h localhost
```

Enter the PostgreSQL password when prompted. Once the prompt changes to `postgres=#`, you are inside the PostgreSQL interactive shell. SQL and psql meta-commands are entered here; shell commands such as `psql -U ...` are not.

Create the database:

```sql
CREATE DATABASE qless;
\l
\c qless
\q
```

- `CREATE DATABASE qless;` creates the database.
- `\l` lists databases.
- `\c qless` connects to it.
- `\q` exits psql and returns to zsh.

The database creation and connection were observed successfully.

### 6. Apply the first database migration

From the `src/api/` directory in the normal Terminal shell:

```bash
psql -U postgres -h localhost -d qless -f migrations/001_create_stores.sql
```

Observed output included:

```text
CREATE EXTENSION
CREATE TABLE
CREATE INDEX
```

This confirms the initial stores migration ran successfully.

### 7. Run the backend validation tests

```bash
npm test
```

Observed result:

- 4 tests
- 4 passed
- 0 failed

The tests covered store schema validation: valid input/defaults, slug/currency normalization, invalid slug rejection, and rejection of unexpected fields. These were schema tests, not full database/API integration tests.

### 8. Start the API server

In Terminal window 1, from `src/api/`:

```bash
npm run dev
```

Expected startup message:

```text
Q-LESS API listening on port 4000
```

Leave this Terminal running while making requests from Terminal window 2.

To stop the server, click the server Terminal and press **Control + C** (not Command + C). Restart it with `npm run dev`.

### 9. Verify database connectivity

A direct Node.js database query was successfully run from `src/api/`:

```bash
node --input-type=module -e "import pool from './src/db/pool.js'; const r = await pool.query('SELECT current_database() AS database, NOW() AS server_time'); console.log(r.rows[0]); await pool.end();"
```

Observed output confirmed database `qless` and returned a PostgreSQL server timestamp.

Implementation note: `src/db/pool.js` uses CommonJS exports in the current scaffold. The successful diagnostic used a default import and then accessed the pool object. A named import such as `import { pool } ...` failed and should not be copied.

### 10. Register the first store

Keep the API running in Terminal window 1. In Terminal window 2, enter `src/api/` and run:

```bash
curl -X POST http://localhost:4000/api/stores \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: $(grep '^ADMIN_API_KEY=' .env | cut -d '=' -f2-)" \
  -d '{"name":"Green Basket","slug":"green-basket","currency":"INR","timezone":"Asia/Kolkata"}'
```

The command reads the local key from `.env` without printing it. Do not share the resulting key or expose it in screenshots.

The first attempts returned `UNAUTHORIZED`. The successful attempt was made after restarting the server with a clean environment:

1. Stop the server with Control + C.
2. Run `env -u ADMIN_API_KEY npm run dev` from `src/api/`.
3. This prevents a pre-existing exported shell variable from taking precedence over the value loaded by dotenv.
4. Retry the registration request from the second Terminal.

Observed successful response contained:
- Store name: Green Basket
- Slug: `green-basket`
- Currency: INR
- Timezone: Asia/Kolkata
- Status: active
- Storefront path: `/s/green-basket`
- A generated store UUID

The storefront path is a stored path value; the actual customer-facing React storefront and QR generation have not yet been implemented.

### 11. Verify public store lookup

With the API still running, from Terminal window 2:

```bash
curl http://localhost:4000/api/stores/green-basket/public
```

Observed successful response:

```json
{
  "data": {
    "name": "Green Basket",
    "slug": "green-basket",
    "timezone": "Asia/Kolkata",
    "currency": "INR"
  }
}
```

This verified that the public store lookup endpoint returned the intended public fields without an admin key.

## Phase 2 — Product catalogue and inventory API scaffold (committed; local verification pending)

The following Phase 2 foundation has been added to the `q-less-2.0` branch. It is **not yet marked verified** because the migration, tests, and HTTP requests still need to be run on the local Mac.

- `migrations/002_create_store_products.sql`: store-scoped products plus an inventory movement ledger.
- `src/schemas/product.js`: Zod validation and normalization for product creation and stock adjustments.
- `src/routes/products.js`: public store catalogue, admin-key-protected product creation, and transactional stock adjustments.
- `src/app.js`: mounts the product routes under `/api/stores/:slug/products`.
- `tests/product-schema.test.js`: six product and stock-adjustment schema tests.

### Product API contract

Create a product (temporary local admin key required):

```bash
curl -X POST http://localhost:4000/api/stores/green-basket/products \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: YOUR_LOCAL_ADMIN_API_KEY" \
  -d '{"sku":"MILK-001","name":"Full Cream Milk","description":"1 litre pack","category":"Dairy","price":68,"stockQuantity":20}'
```

Read the public catalogue (no admin key):

```bash
curl http://localhost:4000/api/stores/green-basket/products
```

Adjust stock (temporary local admin key required; a negative change removes stock):

```bash
curl -X POST http://localhost:4000/api/stores/green-basket/products/PRODUCT_UUID/adjustments \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: YOUR_LOCAL_ADMIN_API_KEY" \
  -d '{"quantityChange":-2,"reason":"Damaged items removed"}'
```

The product UUID must be copied from the product-creation response. Never put the real admin key into documentation or GitHub.

### Apply and verify Phase 2 locally

From `src/api/`, apply the new migration:

```bash
psql -U postgres -h localhost -d qless -f migrations/002_create_store_products.sql
```

Then run:

```bash
npm test
```

Expected schema test total is 10 tests (4 store tests + 6 product/adjustment tests). This expectation is not a claim that the tests have already passed on the local machine. Restart the API after the new code is pulled/available, then exercise the three HTTP requests above and record the observed responses.

### Design notes

- Product SKU uniqueness is scoped to a store, not globally.
- The database stores store-specific prices and quantities in `store_products`.
- `inventory_movements` records opening stock and subsequent adjustments.
- Stock adjustments use a transaction and `SELECT ... FOR UPDATE` so simultaneous adjustments to the same product do not silently overwrite one another.
- The public catalogue returns only products belonging to the requested active store and does not expose inventory movement history.
- The shared admin key is still only a temporary development guard. It is not store-owner authentication; production owner accounts and per-store role authorization remain future work.

## Troubleshooting notes

| Symptom | Cause / resolution |
|---|---|
| `node: command not found` or `npm: command not found` | Install Node.js, open a fresh Terminal, then check `node -v` and `npm -v`. |
| `psql: command not found` | Add `/Library/PostgreSQL/19/bin` to PATH as shown above, then source `~/.zshrc`. |
| SQL syntax error near `psql` | A shell command was entered inside the psql prompt. Use `\q` to return to zsh before running shell commands. |
| `Named export 'pool' not found` | Current `pool.js` is CommonJS. Use the default import diagnostic shown above, not a named import. |
| `module.exports: command not found` | JavaScript source was entered at the zsh prompt. Source code belongs inside the file, not as a shell command. |
| `UNAUTHORIZED` | Confirm the request key comes from the same `.env` used by the server. Stop and restart with `env -u ADMIN_API_KEY npm run dev` if an old exported variable may be overriding dotenv. |
| Control + C appears to do nothing | Click the Terminal running the server and press Control + C, not Command + C. |

## Current verified status

- [x] Node.js and npm available
- [x] Backend dependencies installed
- [x] PostgreSQL 19 psql client available
- [x] `qless` database created
- [x] Initial stores migration applied
- [x] Four schema tests passed
- [x] API started on port 4000
- [x] Database connectivity query succeeded
- [x] Green Basket store registered
- [x] Public store lookup succeeded

## Known limitations and follow-up security work

- The temporary `x-admin-api-key` mechanism is for local bootstrap/development only. It is not production authentication.
- Replace it with authenticated users, role-based access control, audited tenant-scoped authorization, and rate limiting before any public deployment.
- Rotate the local admin key if it has appeared in a screenshot or other shared material.
- The current health endpoint is process health, not a full database-readiness check.
- The current test suite does not yet exercise routes against a real PostgreSQL database.
- npm reported one high-severity audit finding during installation; inspect it before deployment.
- No real payment processing, customer storefront, QR generation, inventory module, or exit receipt flow has been implemented yet.

## Next planned phase

**Phase 2 — Product catalogue and inventory management**

Planned work includes store-scoped products, inventory quantities and movements, owner-side product management, public catalogue retrieval, validation, database constraints, and tests. Stock updates must be atomic and every store-owned query must be tenant-scoped.

---
Last updated: 2026-12-27


## Phase 3 — Frontend Storefront and Cart Persistence

### 1. Customer storefront
- Implemented the React + Vite customer storefront.
- Connected the storefront to the Node.js backend API.
- Loaded store information and product catalogue from the backend.
- Added product search, category filtering, stock availability, and cart controls.
- Implemented cart quantity updates and subtotal calculation.

### 2. Cart persistence
- Added browser `localStorage` persistence for the shopping cart.
- Initialized React cart state from previously saved browser data.
- Added a React `useEffect` hook to save cart changes automatically.
- Used `JSON.stringify()` and `JSON.parse()` to serialize and restore cart data.
- Added error handling for invalid saved cart data.

### 3. Verification
- **Verified:** Products can be added to the cart.
- **Verified:** Cart quantities can be increased and decreased.
- **Verified:** Cart subtotal updates with cart changes.
- **Verified:** Cart contents remain available after refreshing the storefront.

### 4. Current limitations
- Cart data is stored locally in the current browser.
- Cart synchronization across devices is not implemented.
- Server-side cart storage and order creation are pending.
- Payment integration and exit credential generation are pending.

### 5. Current status
- Frontend storefront: Implemented and locally tested.
- Cart persistence: Implemented and refresh-tested.
- Checkout: Not yet implemented.
