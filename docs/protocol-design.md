# Exit-pass protocol notes

## What the manuscript specifies

The paper describes an exit token with the following logical fields:

```text
τ = { UUID, t_epoch, H_cart, σ }
σ = HMAC-SHA256(K_store, UUID || t_epoch || H_cart)
```

Where:

- `UUID` identifies the issued pass.
- `t_epoch` is the pass timestamp/epoch value.
- `H_cart` is the SHA-256 hash of the paid cart contents.
- `σ` is the HMAC-SHA256 signature generated with the shop's shared secret `K_store`.
- The manuscript describes a 60-second validity window.
- The Raspberry Pi gate keeps track of used UUIDs to reject replayed passes.
- The shop secret is described as stored only on the edge server and gate controller, not on the shopper's phone.

The phone displays the token as a QR code. The gate reads it and verifies it locally without contacting a remote service.

## Details that must be decided before coding

The manuscript gives the logical fields and cryptographic construction, but it does not define all wire-format details. Record and agree on these before implementing client/server/gate interoperability:

1. UUID format and byte representation.
2. Epoch units (seconds or milliseconds), integer width, and accepted clock skew.
3. Exact byte encoding and canonical order for `UUID || t_epoch || H_cart`.
4. Cart serialization rules before SHA-256 hashing (SKU ordering, quantities, currency/price inclusion, and character encoding).
5. QR payload schema/version and maximum payload size.
6. HMAC key generation, secure provisioning, storage permissions, rotation, revocation, and recovery.
7. Replay-cache persistence across Raspberry Pi restarts and behavior if the cache is unavailable.
8. Behavior when the edge server or payment provider is unreachable, or when payment status is ambiguous.
9. Gate behavior for expired, malformed, duplicate, or cryptographically invalid passes.
10. Logging and privacy rules so QR payloads, keys, and customer/cart data are not exposed.

## Security implementation requirements

- Do not place `K_store` in browser code, PWA assets, QR payloads, source control, or client-visible configuration.
- Use constant-time comparison for MAC verification in the gate implementation.
- Reject malformed and unsupported protocol versions before attempting actuation.
- Ensure replay checks are durable enough for the intended threat model; an in-memory-only list would be lost on restart.
- Fail closed on invalid signatures, expired timestamps, and duplicate UUIDs.
- Define clock synchronization and clock rollback handling for the offline gate.
- Never connect a real solenoid during early software tests; use a simulated GPIO adapter or LED/test output first.

These are implementation requirements/recommendations, not additional claims that the manuscript says were already implemented.
