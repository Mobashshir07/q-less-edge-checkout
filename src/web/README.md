# Q-LESS Customer Storefront

React + Vite customer-facing storefront for Q-LESS 2.0.

## Run locally

Keep the API running in its own Terminal window. In a second Terminal:

```bash
cd ~/q-less-edge-checkout/src/web
npm install
npm run dev
```

Open http://localhost:5173.

The Vite development server proxies `/api` requests to the local API at
`http://localhost:4000`.

By default, the storefront loads the `green-basket` store. To use another
store slug, create a `.env` file in this directory:

```env
VITE_STORE_SLUG=your-store-slug
```

Restart the Vite server after changing the environment file.

## Current scope

- Loads public store details and the store's public product catalogue.
- Supports product search and category filtering.
- Supports a browser-memory cart with stock-aware quantity controls.
- Calculates a local cart subtotal.

The cart is currently client-side only. Checkout, payment, server-side cart
validation, stock reservation, order creation, QR generation, and exit receipts
are not implemented yet. Do not treat the displayed cart as a paid order.

Product illustrations are decorative placeholders; product image upload/storage
is a later feature.