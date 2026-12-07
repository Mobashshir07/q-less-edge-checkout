# Raspberry Pi offline gate controller

**Status: source code not yet added.** The research manuscript describes a Raspberry Pi 4 controller that reads a QR exit pass, verifies HMAC-SHA256 locally, checks a 60-second epoch window, rejects reused UUIDs, and controls a GPIO 18 relay for a 12V solenoid lock.

Planned contents:
- QR reader and pass parser.
- HMAC verification and epoch validation.
- Durable UUID replay cache.
- GPIO abstraction with a simulated implementation for tests.
- Raspberry Pi-specific hardware adapter, added only after electrical safety review.

Initial development must use simulated actuation. Do not connect a real lock until fail-safe behavior and electrical isolation are reviewed.
