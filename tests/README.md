# Tests and reproducibility

No test suite has been added yet because the original implementation source code is not present in this repository.

Planned test groups:
- Client barcode decoding correctness and performance.
- WebSocket event validation, reconnect behavior, and cart consistency.
- Pass schema serialization and HMAC test vectors.
- Expiry, malformed token, duplicate UUID, and replay-cache persistence tests.
- End-to-end checkout-to-exit flow using a simulated gate.
- Load/benchmark tests with published commands and raw outputs.

Never place customer data, real payment data, production QR passes, or secrets in fixtures.
