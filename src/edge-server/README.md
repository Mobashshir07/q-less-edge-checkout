# Node.js edge server

**Status: source code not yet added.** The research manuscript describes a local Node.js WebSocket gateway, Redis-backed cart state, payment webhook verification, and HMAC-SHA256 exit-pass minting.

Planned contents:
- Node.js service and dependency lockfile.
- WebSocket message schema and validation.
- Redis cart-state module.
- Payment webhook adapter (provider to be confirmed).
- Exit-token minting module after canonical serialization is specified.
- Unit and integration tests plus load-test scripts.

Never commit production payment credentials, HMAC secrets, real customer/cart records, or `.env` files.
