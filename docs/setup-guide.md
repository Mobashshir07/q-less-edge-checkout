# Q-LESS 2.0 — Local Backend Setup Guide

This guide reproduces the verified local setup on macOS. It assumes the repository branch is `q-less-2.0`.

## Requirements

- macOS with Terminal
- Node.js and npm
- PostgreSQL 19 (or a compatible supported PostgreSQL version)
- Git

## 1. Clone the project

```bash
git clone -b q-less-2.0 https://github.com/Mobashshir07/q-less-edge-checkout.git
cd q-less-edge-checkout/src/api
```

If you already cloned the repository, use `cd q-less-edge-checkout/src/api` instead.

## 2. Install dependencies

```bash
npm install
```

## 3. Configure environment

```bash
cp .env.example .env
open -e .env
```

Set local values in `.env`:

```dotenv
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:YOUR_DATABASE_PASSWORD@localhost:5432/qless
ADMIN_API_KEY=YOUR_LONG_RANDOM_LOCAL_KEY
```

Generate a random key with `openssl rand -hex 32` and paste it into the local `.env` file. Never commit `.env` or share its contents.

## 4. Ensure psql is on PATH (PostgreSQL installer location)

If `psql --version` says command not found:

```bash
echo 'export PATH="/Library/PostgreSQL/19/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
psql --version
```

## 5. Create the database

```bash
psql -U postgres -h localhost
```

At the `postgres=#` prompt, run:

```sql
CREATE DATABASE qless;
\c qless
\q
```

## 6. Apply migrations

Back at the normal zsh prompt, from `src/api/`:

```bash
psql -U postgres -h localhost -d qless -f migrations/001_create_stores.sql
psql -U postgres -h localhost -d qless -f migrations/002_create_store_products.sql
```

The first migration creates the store table. The second creates store-specific products and the inventory movement ledger. Apply each migration only once to this database.

## 7. Run tests

```bash
npm test
```

## 8. Start the API

```bash
npm run dev
```

Keep this Terminal window open. The API listens on port 4000.

If authentication fails because an old exported environment variable is overriding the `.env` value, stop the server with Control + C and restart with:

```bash
env -u ADMIN_API_KEY npm run dev
```

## 9. Verify the public store endpoint

Open a second Terminal window and run:

```bash
cd q-less-edge-checkout/src/api
curl http://localhost:4000/api/stores/green-basket/public
```

The expected response includes the Green Basket name, slug, timezone, and currency.

## Create and inspect a product

With the API running, use the product creation and public catalogue examples in [the API README](../src/api/README.md). The product-creation request requires the temporary local admin key; reading the public catalogue does not.

## Terminal workflow

- Terminal 1: run and keep the backend server active.
- Terminal 2: run curl requests, database diagnostics, and other commands.
- Stop the server with Control + C in Terminal 1.
- Do not type shell commands at the `psql` prompt. Use `\q` to exit psql first.

## Security

The current admin API key is a temporary local-development bootstrap mechanism, not production authentication. Do not expose the API publicly until proper user authentication, authorization, tenant isolation, rate limiting, and operational security are implemented. Rotate any key that has been exposed.
