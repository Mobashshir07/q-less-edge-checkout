# Q-LESS 2.0 — Development Roadmap

> Status: planned work. A checkbox should be marked complete only after the feature is implemented and tested.

## Phase 0 — Preserve and prepare
- [ ] Keep the original accepted-paper documentation on the `main` branch.
- [x] Create a separate `q-less-2.0` development branch.
- [x] Document the updated project direction.
- [ ] Agree on MVP scope, acceptance criteria and test strategy.

## Phase 1 — Multi-store foundation
- [ ] Set up backend project and database migrations.
- [ ] Implement store registration and stable store IDs.
- [ ] Implement owner/staff authentication and role-based authorization.
- [ ] Add tenant isolation tests for every store-owned resource.
- [ ] Generate and resolve unique store QR codes.

**Exit criteria:** two test stores can be created and neither can access the other's catalogue or orders.

## Phase 2 — Manual inventory dashboard

**Progress note (2026-12-27):** The first backend API scaffold for store-scoped products, public catalogue reads, and transactional stock adjustments has been committed. It remains unverified until the developer applies migration `002_create_store_products.sql`, runs the test suite, and exercises the endpoints locally. Dashboard UI and category management are not implemented yet.
- [ ] Add product and category management.
- [ ] Add store-specific SKU, price, stock quantity and availability.
- [ ] Add stock adjustment workflows and inventory movement history.
- [ ] Validate product images and input data.
- [ ] Add owner dashboard views for catalogue and stock.

**Exit criteria:** a store owner can maintain a test catalogue and changes appear in the correct store only.

## Phase 3 — Inventory service
- [ ] Define inventory APIs and normalized data model.
- [ ] Implement stock checks.
- [ ] Implement temporary stock reservations with expiry.
- [ ] Implement atomic reservation and release behavior.
- [ ] Add concurrent checkout tests to prevent overselling.
- [ ] Define field-level source-of-truth configuration for manual and POS data.

**Exit criteria:** concurrent orders cannot reserve more stock than is available.

## Phase 4 — Customer storefront PWA
- [ ] Resolve store from QR URL.
- [ ] Display store-specific product catalogue and categories.
- [ ] Add search and product details.
- [ ] Add cart and quantity controls.
- [ ] Display availability and handle stale inventory responses.
- [ ] Add responsive mobile experience.

**Exit criteria:** a shopper can scan a test store QR, browse its catalogue and build a cart.

## Phase 5 — Orders and payments
- [ ] Create server-side orders from validated carts.
- [ ] Snapshot product names, prices and quantities into order items.
- [ ] Integrate a supported payment provider in sandbox mode.
- [ ] Verify payment notifications server-side.
- [ ] Make webhook processing idempotent.
- [ ] Handle payment failure, timeout, cancellation and refund cases.
- [ ] Finalize or release stock reservations according to order state.

**Exit criteria:** successful sandbox payment creates one paid order; failed or duplicate payment events do not create duplicate paid orders.

## Phase 6 — Cryptographic exit receipts
- [ ] Define credential payload and versioning.
- [ ] Bind credential to store, order, payment state, unique ID and expiry.
- [ ] Implement signing/authentication and key management.
- [ ] Implement server-side verification.
- [ ] Persist one-time-use state and prevent concurrent replay.
- [ ] Test expired, modified, wrong-store, unpaid and already-used credentials.

**Exit criteria:** only valid, paid, unexpired and unused credentials are accepted.

## Phase 7 — Staff verification workflow
- [ ] Build staff-facing order/receipt scanner interface.
- [ ] Show the order's paid item list to authorized staff.
- [ ] Record physical item-check outcome.
- [ ] Record verification decision and audit trail.
- [ ] Define manual exception and escalation flow.

**Exit criteria:** staff can verify a paid order and record the physical check before exit authorization.

## Phase 8 — POS integrations
- [ ] Select one POS provider with accessible integration documentation.
- [ ] Implement provider-specific connector behind a normalized adapter.
- [ ] Securely store provider credentials.
- [ ] Synchronize products, prices and stock.
- [ ] Add retry, deduplication, conflict handling and sync monitoring.
- [ ] Test manual/POS field ownership rules.
- [ ] Add a second connector only after the first is stable.

**Exit criteria:** a supported POS can synchronize a test store without corrupting manually managed fields.

## Phase 9 — Raspberry Pi and offline verification
- [ ] Define the offline threat model and allowed offline duration.
- [ ] Design key provisioning, rotation and revocation.
- [ ] Implement trusted-time and clock-drift handling.
- [ ] Persist replay state across restarts.
- [ ] Synchronize verification records after reconnection.
- [ ] Define safe behavior for stale payment/refund status and connectivity loss.
- [ ] Integrate scanner and gate hardware in a controlled test setup.

**Exit criteria:** documented offline tests pass, including replay attempts, power loss, clock drift and reconnection.

## Phase 10 — Evaluation and deployment
- [ ] Add unit, integration, security and end-to-end tests.
- [ ] Test multiple stores and concurrent shoppers.
- [ ] Measure catalogue response, payment flow and exit verification latency.
- [ ] Compare checkout time against a clearly defined conventional process.
- [ ] Record test hardware, dataset, scripts and raw results.
- [ ] Document limitations and failure cases.
- [ ] Prepare deployment and monitoring instructions.

**Exit criteria:** performance and security claims are reproducible from published test procedures and evidence.

## MVP priority

The first demonstrable end-to-end milestone should include:
1. One store with a unique QR.
2. Owner dashboard with manually maintained products and stock.
3. Customer PWA with catalogue and cart.
4. Sandbox payment with server-side confirmation.
5. Order-bound exit receipt.
6. Staff scanner and online verification.

Do not wait for POS integration or Raspberry Pi hardware before completing this first vertical slice. Those are later milestones.

## Implementation discipline

- Mark features as complete only when code and tests exist.
- Keep credentials, secrets and customer/payment data out of Git.
- Avoid claiming live inventory synchronization until the selected POS connector has been tested.
- Avoid claiming offline security until replay state, trusted time, key lifecycle and revocation behavior are demonstrated.
- Keep the accepted earlier research manuscript distinct from this expanded project iteration.
