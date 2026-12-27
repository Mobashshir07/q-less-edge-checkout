# Q-LESS 2.0 — Proposed System Architecture

> Status: design document. This describes the intended architecture, not completed implementation.

## 1. System boundary

Q-LESS supports shopping inside a physical retail store. A shopper scans the store's QR code, browses that store's catalogue, pays digitally, and presents an authenticated receipt at the exit. Home delivery is outside the current project scope.

## 2. Main components

### Store identity and tenant management
- Register each participating store and assign a stable store identifier.
- Generate a unique QR code that resolves to that store's storefront.
- Enforce tenant isolation for products, inventory, users, orders, payments and store configuration.
- Associate staff accounts and store-owner permissions with the correct store.

### Store-owner dashboard
- Create and update product records, categories, images, prices and stock.
- Record stock adjustments and inventory movements.
- Review orders and synchronization status.
- Provide manual inventory management as the first supported inventory source.

### POS integration adapter
- Connect to supported POS providers through their documented APIs, webhooks or export/import interfaces.
- Synchronize product identifiers, prices and stock quantities according to a per-store mapping.
- Track sync cursors, timestamps, failures and conflicts.
- Never assume every POS vendor exposes the same data model or real-time capabilities.

### Inventory service
- Expose a normalized inventory view to the storefront and checkout.
- Track store-specific stock separately from shared product descriptions.
- Support stock checks and temporary reservations during checkout.
- Record inventory movements for auditability.
- Define field-level source-of-truth rules when manual and POS sources coexist.
- Handle concurrent orders atomically to avoid overselling.

### Customer storefront (PWA)
- Resolve the store from the QR code.
- Display the store's catalogue, categories, prices and availability.
- Support product search, cart changes and checkout.
- Clearly distinguish unavailable, low-stock and stale/unconfirmed stock information where applicable.

### Order and payment services
- Create an order from a validated cart.
- Re-check stock before payment and reserve quantities using a bounded reservation window.
- Initiate payment with a supported payment provider.
- Confirm payment server-side through a verified provider response or webhook.
- Handle payment failure, timeout, duplicate webhook delivery, cancellation, refunds and reservation release.
- Finalize stock deduction according to the chosen order lifecycle.

### Cryptographic receipt service
- Issue an order-bound exit credential only after verified payment.
- Include or reference the store ID, order ID, unique credential identifier/nonce, issue time and expiry.
- Authenticate the credential with a managed key (for example HMAC-SHA256) or a suitable digital-signature scheme.
- Keep secrets server-side and isolate keys by store or an explicitly designed key hierarchy.
- Persist credential status and one-time-use state.

### Staff and exit verification
- Provide a guard-facing scanner/interface to submit the receipt for verification.
- Verify credential authenticity, expiry, store/order binding, payment state and prior use.
- Record the verification decision and staff/device identity.
- Mark the exit credential as consumed atomically so concurrent scans cannot both succeed.
- Retain staff-assisted physical comparison of products against the paid order.

### Raspberry Pi edge verifier (planned)
- A local verifier may validate credentials during connectivity interruptions, subject to a carefully defined offline protocol.
- Offline mode must address key provisioning and rotation, trusted time, durable replay state, revocation, synchronization after reconnection and fail-safe gate behavior.
- A locally valid signature alone cannot prove current payment/refund state if that state has changed since the verifier last synchronized. The offline risk policy must be explicit.

## 3. High-level flow

```mermaid
flowchart TD
    A[Store QR] --> B[Store-specific customer PWA]
    B --> C[Catalogue and cart]
    D[Owner dashboard] --> F[Inventory service]
    E[POS connector] --> F
    F --> B
    C --> G[Order service]
    G --> H[Payment provider]
    H --> I[Verified payment event]
    I --> J[Order finalization and receipt issuance]
    J --> K[Staff exit scanner]
    K --> L[Verification service]
    L --> M[Exit authorization]
    F --> N[Inventory movements and audit]
    G --> N
    L --> N
```

## 4. Suggested logical data model

- `stores`: store identity, configuration and status.
- `users`: customer, owner and staff identities.
- `store_memberships`: user-to-store roles and permissions.
- `products`: reusable product metadata where appropriate.
- `store_inventory`: store-specific SKU, price, quantity, availability and source-of-truth metadata.
- `inventory_movements`: stock receipts, sales, corrections, reservations and releases.
- `pos_integrations`: provider, connection metadata, field mappings and sync status (never plaintext credentials).
- `carts`, `cart_items`: customer cart state.
- `orders`, `order_items`: order and immutable purchase snapshot.
- `payments`: provider references, amount, currency and verified state.
- `stock_reservations`: reserved quantities and expiry.
- `exit_receipts`: credential ID, order binding, issue/expiry and consumed/revoked state.
- `exit_verifications`: scan attempts, decision, time and staff/device audit data.

Use database constraints and transactions to enforce store scoping, non-negative stock, unique credential identifiers and one-time consumption.

## 5. Inventory source-of-truth policy

Manual and POS-based inventory are both supported, but they must not independently overwrite the same field without a rule.

A store may configure, for example:
- stock quantity: POS authoritative;
- product name, description and images: dashboard authoritative;
- price: POS authoritative or dashboard authoritative, chosen per store;
- availability overrides: dashboard-managed with explicit audit history.

The inventory service should normalize incoming changes, validate them, record their source and timestamp, and expose a consistent store catalogue.

## 6. Security and operational requirements

- Enforce authorization and tenant scoping on every store-owned resource.
- Verify payment server-side; never trust browser state or screenshots.
- Make payment webhooks idempotent and authenticate provider notifications.
- Use database transactions/locking or equivalent concurrency controls for reservations and receipt consumption.
- Keep secrets out of source control; use environment configuration or a secrets manager.
- Apply rate limits and audit logging to receipt verification.
- Define cancellation/refund behavior for already-issued exit receipts.
- Fail safely when verification cannot establish required conditions.
- Treat physical item matching as a separate staff/control process.

## 7. Build order

Implement multi-store identity and manual inventory first. Then deliver a complete customer-to-payment-to-staff-verification flow. Add POS connectors and offline edge verification after the online flow is reliable and tested.
