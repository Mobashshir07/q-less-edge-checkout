# Q-LESS 2.0 — QR-Based Smart Retail Checkout

> **Project direction:** Q-LESS is being evolved from its earlier barcode-scanning checkout concept into a multi-store, QR-enabled, queue-free in-store shopping and checkout system.
>
> **Implementation status:** The Q-LESS 2.0 architecture and roadmap are currently being documented. Features described as planned below must not be interpreted as implemented or production-ready.

## Project vision

Q-LESS aims to let a customer enter a physical retail store, scan one store-specific QR code, browse that store's digital product catalogue, add products to a cart, pay digitally, and present a cryptographically authenticated receipt to the exit guard.

The goal is to reduce conventional billing queues while retaining an appropriate store-exit verification process.

Q-LESS is **not a home-delivery marketplace**. The customer shops inside the physical store and carries the purchased products out.

## Customer journey

1. **Scan the store QR:** A unique QR identifies the retail store and opens its digital storefront.
2. **Browse the catalogue:** The customer views product categories, descriptions, prices and stock availability.
3. **Build a cart:** The customer selects products and quantities.
4. **Confirm stock and pay:** The backend validates availability, manages stock reservation, and verifies payment through the configured payment provider.
5. **Receive an exit receipt:** After confirmed payment, the system issues a time-limited, tamper-evident exit credential linked to the order.
6. **Verify at the exit:** A staff member scans the credential. The verification service checks authenticity, order/payment state, expiry and whether the credential has already been used.

## Core capabilities planned

- **Multi-store storefronts:** Each participating retailer has a store-specific QR and catalogue.
- **Manual inventory management:** Store owners can manage products, prices and stock through a dashboard.
- **POS-based inventory synchronization:** Supported Point-of-Sale systems can synchronize catalogue, price and stock data.
- **Customer shopping PWA:** Store discovery through QR, product browsing, search, cart and checkout.
- **Order and payment workflow:** Server-side payment confirmation, order lifecycle management and stock updates.
- **Cryptographic exit receipts:** Order-bound credentials with expiry and replay protection.
- **Staff and edge verification:** A guard-facing verification interface, with Raspberry Pi edge verification as a planned component.

## Inventory management approach

Q-LESS is designed to support both manual and POS-based inventory management.

The initial implementation should use the store-owner dashboard. POS connectors can be added incrementally after the end-to-end customer checkout flow is working.

Each store's inventory must remain isolated. The system must also define which source is authoritative for each field (for example, POS-managed stock quantity versus dashboard-managed product descriptions) to prevent conflicting updates.

## Proposed technology direction

These are candidate technologies for the next implementation; the final choices may change as the system is built and tested.

| Layer | Proposed technology |
|---|---|
| Customer storefront and owner dashboard | React + Vite PWA |
| Backend APIs | Node.js + Express |
| Primary database | PostgreSQL |
| Real-time updates | WebSockets |
| Caching / short-lived state | Redis |
| Payment | UPI-capable payment gateway integration |
| Exit credential | HMAC-SHA256 or an appropriately managed digital-signature scheme |
| Edge verifier | Raspberry Pi running a local verification service |
| POS connectivity | Provider APIs, webhooks or supported connector interfaces |

## Architecture

See [Q-LESS 2.0 architecture](docs/q-less-2-architecture.md) for the proposed components, responsibilities, inventory sources and checkout flow.

## Development roadmap

See the [Q-LESS 2.0 development roadmap](docs/q-less-2-roadmap.md). Work is planned in phases, beginning with multi-store foundations and manual inventory management before adding POS integrations.

The first backend scaffold is now under [`src/api/`](src/api/README.md). It includes a PostgreSQL stores migration, a Node.js/Express API, an admin-protected store-creation endpoint, a public store lookup endpoint, and input-schema tests. Follow the API README for local setup. The database migration and tests still need to be run in a local development environment.

## Security and correctness principles

- Never trust a payment screenshot or client-side success message. Confirm payment on the server using the payment provider's verified response/webhook.
- Bind each exit credential to a specific store, order and payment state.
- Enforce expiry and one-time use with durable replay-prevention records.
- Keep store data and store-specific secrets isolated.
- Do not expose payment credentials, HMAC keys, signing keys, customer data or production receipts in the repository.
- A valid cryptographic receipt proves the authenticity and integrity of the credential; it does **not** prove that the physical products match the paid order. The initial workflow therefore retains staff-assisted physical verification.
- Offline verification must define key provisioning/rotation, clock tolerance, durable replay handling, revocation and fail-safe behavior before it is described as production-ready.

## Project history

The repository's earlier documentation describes the original Q-LESS barcode-scanning and offline exit-pass concept. That material is retained in the original `main` branch as historical project documentation. The Q-LESS 2.0 direction is being developed separately on the `q-less-2.0` branch.

The earlier accepted research manuscript should remain unchanged unless the conference/publisher formally approves a revised scope or a new submission.

## Current implementation status

At this stage, Q-LESS 2.0 is an architecture and development plan. Do not claim that the storefront, inventory synchronization, payment integration, cryptographic receipt service or edge gate is implemented until the corresponding code and tests exist.

As implementation progresses, this README should be updated with verified setup instructions, screenshots, test evidence and a clear list of completed features.

## License

No license is selected here. Confirm ownership and permission with all project contributors and the institution before adding an open-source license.
