# Q-LESS — Edge-Powered Smart Retail Checkout

> **Repository status: documentation-first scaffold.** This repository currently documents the architecture and reported evaluation of the Q-LESS prototype. The original C++, Node.js, browser/PWA, and Raspberry Pi implementation source files have not yet been added. The folders under `src/` are placeholders, not working software.

Q-LESS is a low-cost, three-tier checkout prototype described in the research manuscript *Experimental Prototype and Latency Analysis of Q-LESS: An Edge-Powered Checkout System with Offline In-N-Out Pass Authentication*.

The design moves barcode decoding to a shopper's phone, synchronizes carts through a local edge server, and validates a signed exit pass at an offline Raspberry Pi gate.

## Architecture at a glance

```mermaid
flowchart LR
    A[Shopper phone<br/>PWA + IndexedDB] -->|WebSocket cart events| B[In-store edge server<br/>Node.js + Redis]
    A -->|Camera frames| C[C++ barcode decoder<br/>compiled to WebAssembly]
    C --> A
    B -->|Signed time-limited pass| A
    A -->|QR exit pass| D[Raspberry Pi 4 gate<br/>offline HMAC verification]
    D -->|GPIO 18 relay| E[12V solenoid lock]
```

See [`docs/architecture.md`](docs/architecture.md) for the tier responsibilities and data flow. See [`docs/protocol-design.md`](docs/protocol-design.md) for the pass fields and security details described by the paper, plus design decisions that still need to be specified before implementation.

## Three system tiers

| Tier | Responsibilities described in the paper | Technologies |
|---|---|---|
| Client | QR-launched Progressive Web App, camera-based barcode scanning, local cart cache, live cart updates, exit-pass QR display | PWA, JavaScript, IndexedDB, C++ compiled to WebAssembly with 128-bit SIMD |
| In-store edge | WebSocket gateway, Redis cart state, payment webhook verification, HMAC-SHA256 exit-pass minting | Node.js, WebSockets, Redis |
| Offline exit gate | QR pass reading, local HMAC verification, 60-second timestamp window, UUID replay guard, gate actuation | Raspberry Pi 4, Linux, camera, HMAC-SHA256, GPIO 18, 12V solenoid |

## Reported results in the supplied manuscript

The values below are **reported by the research manuscript**. They have not yet been independently reproduced from scripts, raw logs, or executable source code in this repository.

| Measurement | Reported result |
|---|---:|
| Mean barcode decode latency (WebAssembly) | 62.4 ms |
| Mean JavaScript comparison latency | 342.1 ms |
| WebAssembly viewfinder rate | 29.6 FPS |
| WebAssembly first-pass scan success | 98.7% |
| Mean cart-sync latency (WebSockets) | 11.6 ms |
| WebSocket test load | 1,500 concurrent connections |
| Offline gate HMAC verification latency | 37.8 ms |
| End-to-end checkout/exit delay in reported trials | 14.2 s vs. 262.0 s staffed checkout |
| Reported trial count and store area | 850 trials; 250 m² |
| Reported total hardware cost | Under US$600 |

Full tables and context are in [`docs/benchmarks.md`](docs/benchmarks.md).

## Repository layout

```text
q-less-edge-checkout/
├── README.md
├── docs/
│   ├── architecture.md
│   ├── benchmarks.md
│   ├── implementation-plan.md
│   └── protocol-design.md
├── src/
│   ├── client-wasm/
│   ├── edge-server/
│   └── gate-controller/
└── tests/
```

Each `src/` folder contains a README explaining what belongs there and what has not been implemented in this public scaffold yet.

## Current status and next milestones

- [x] Document the architecture from the supplied research manuscript.
- [x] Record the manuscript's reported benchmark values and testbed.
- [x] Identify security and interoperability details that need implementation decisions.
- [ ] Add the original C++ barcode-decoder source and its build instructions.
- [ ] Add the PWA client and WebAssembly integration.
- [ ] Add the Node.js WebSocket/Redis edge server.
- [ ] Add the Raspberry Pi gate controller and GPIO integration.
- [ ] Add automated tests, benchmark scripts, and raw result files where disclosure is permitted.
- [ ] Reproduce the manuscript's key measurements on documented hardware.

## Build and run

There is no runnable application in this repository yet. Build/run instructions will be added alongside each component after its actual source code is added and tested.

## Security notes

- Never commit real HMAC keys, `.env` files, payment credentials, production QR passes, customer information, or raw transaction data.
- Use a local development-only secret loaded from an environment variable or an ignored key file when implementation begins.
- Do not describe the offline gate as production-ready until replay protection, clock handling, key provisioning/rotation, tamper resistance, fail-safe gate behavior, and payment-state consistency have been tested and documented.

## Research source and attribution

This documentation is based on the research manuscript supplied for this project:

*Experimental Prototype and Latency Analysis of Q-LESS: An Edge-Powered Checkout System with Offline In-N-Out Pass Authentication.* The manuscript lists the authors as Mobasshir Shaikh, Asmit Sajwan, Sahil Khan, Prakhar Attri, and Vishvendra Chaudhary.

The manuscript supplied here does not show a DOI, final proceedings citation, or public publication URL. Add those details only after verifying the official publication record. Please also confirm the spelling of each author's name against the final accepted/published version before making a public release.

## License

No license has been added yet. Confirm ownership and permission with all project contributors and your institution before selecting an open-source license.
