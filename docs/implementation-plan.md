# Implementation plan

This plan converts the paper's architecture into reviewable repository work. Check items off only after the corresponding code exists, tests pass, and documentation matches the implementation.

## Phase 0 — repository and interface decisions

- [ ] Confirm the public project name, contributor list, institutional permissions, and publication citation.
- [ ] Agree the exit-token JSON/binary schema and canonical byte serialization.
- [ ] Define cart event schema and reconnect/idempotency behavior.
- [ ] Define payment webhook provider, signature verification, and payment-state transitions.
- [ ] Define local development secrets and key provisioning for edge/gate.

## Phase 1 — edge server (Node.js)

- [ ] Create a Node.js project with pinned dependencies and scripts.
- [ ] Implement WebSocket connection lifecycle and message validation.
- [ ] Implement Redis cart records and idempotent cart operations.
- [ ] Add tests for duplicate/out-of-order cart events and reconnect behavior.
- [ ] Implement a payment-provider adapter or a clearly marked local mock for development.
- [ ] Implement pass minting only after token serialization is agreed.
- [ ] Add integration tests for valid/invalid/expired token cases.

## Phase 2 — exit gate (Raspberry Pi)

- [ ] Implement QR payload parsing without enabling physical actuation.
- [ ] Implement HMAC-SHA256 verification and constant-time MAC comparison.
- [ ] Implement epoch validation and clock rollback handling.
- [ ] Implement durable UUID replay protection.
- [ ] Add a simulated GPIO adapter and tests for fail-closed behavior.
- [ ] Add hardware-specific GPIO/relay support only after bench testing and electrical safety review.

## Phase 3 — client and C++/WebAssembly decoder

- [ ] Recover and identify the original C++ barcode library/source and its license.
- [ ] Add a reproducible WebAssembly build using the selected compiler/toolchain.
- [ ] Add the PWA shell, QR entry point, and camera permission/error handling.
- [ ] Integrate WebAssembly memory and frame transfer safely.
- [ ] Persist cart changes locally in IndexedDB and reconcile with the edge server.
- [ ] Render a QR pass only from a confirmed payment/pass response.

## Phase 4 — validation and release

- [ ] Add end-to-end tests for the full purchase-to-exit flow.
- [ ] Add reproducible benchmark scripts for decoder, synchronization, and gate verification.
- [ ] Publish hardware/software versions and benchmark raw results.
- [ ] Review secrets handling, threat model, privacy, and fail-safe physical behavior.
- [ ] Add final build/run instructions and choose a license with contributor approval.

## Suggested first coding milestone

Start with the Node.js edge service's message contract and tests, using a local mock payment provider and a simulated gate. This allows the cart/pass protocol to be developed and tested before physical Raspberry Pi actuation is introduced.
