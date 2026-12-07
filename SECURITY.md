# Security policy

This repository is a documentation-first scaffold and is not currently a production system. No production deployment or security support commitment is implied.

Please do not publish vulnerabilities together with real secrets, payment credentials, customer information, or live QR exit passes. Report issues privately to the repository maintainer once a public contact channel has been configured.

Security-sensitive areas include HMAC key handling, pass expiry and replay protection, payment confirmation, cart integrity, Raspberry Pi filesystem permissions, clock handling, GPIO actuation, and fail-safe behavior.
