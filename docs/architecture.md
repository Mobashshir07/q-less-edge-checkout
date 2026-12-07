# Q-LESS system architecture

## Scope

This document summarizes the three-tier architecture described in the supplied Q-LESS research manuscript. It is design documentation, not proof that a matching implementation is present in this repository.

## System diagram

```mermaid
flowchart TD
    subgraph T1["Tier 1 — Shopper phone / browser"]
      QR[Scan store QR code]
      PWA[Progressive Web App]
      CAM[Camera frames]
      WASM[C++ barcode decoder compiled to WebAssembly + SIMD]
      DB[IndexedDB local cart cache]
      PASS[Display exit-pass QR]
      QR --> PWA
      PWA --> CAM --> WASM --> PWA
      PWA <--> DB
    end
    subgraph T2["Tier 2 — In-store edge server"]
      WS[Node.js WebSocket gateway]
      REDIS[Redis cart state]
      PAY[Payment webhook verification]
      MINT[HMAC-SHA256 pass minting]
      WS <--> REDIS
      REDIS --> PAY --> MINT
    end
    subgraph T3["Tier 3 — Offline exit gate"]
      SCAN[Pi camera / QR scanner]
      VERIFY[Local HMAC + epoch validation]
      REPLAY[UUID replay guard]
      GPIO[GPIO 18 relay]
      LOCK[12V solenoid lock]
      SCAN --> VERIFY --> REPLAY --> GPIO --> LOCK
    end
    PWA <-->|Cart events over WebSocket| WS
    MINT -->|Pass data returned to client| PASS
    PASS -->|QR shown at gate| SCAN
```

## Tier 1 — client browser / PWA

The manuscript describes a QR-launched Progressive Web App rather than a native app installation. The phone performs barcode scanning locally using a C++ barcode library compiled to WebAssembly with 128-bit SIMD enabled. The client caches cart changes in IndexedDB before sending cart events to the local server. It also displays a dynamic QR exit pass after payment.

## Tier 2 — local edge server

A Node.js service on an in-store PC maintains WebSocket connections and updates Redis cart records. The manuscript describes payment webhook verification and minting a time-limited HMAC-SHA256 exit pass after payment. It reports a test with 1,500 concurrent WebSocket connections.

## Tier 3 — offline exit gate

A Raspberry Pi 4 reads the customer's QR pass, recomputes/verifies the HMAC locally, checks a 60-second epoch window, rejects UUIDs already seen by the gate, and actuates a relay on GPIO 18 for a 12V solenoid bolt. The manuscript states that this tier does not require a WAN connection at the point of exit.

## Important integration boundaries

1. **Cart state:** the phone keeps a local IndexedDB copy and sends add/update events to the edge server. Conflict resolution, reconnect behavior, and authoritative cart rules need to be made explicit in the implementation.
2. **Payment state:** the manuscript names payment webhook verification but does not identify the payment provider or define the webhook payload/signature verification procedure.
3. **Pass issuance:** the edge server mints a signed pass bound to a UUID, timestamp, and paid-cart hash.
4. **Pass validation:** the gate verifies the pass locally using a shared shop secret and a time window, then checks replay state before unlocking.
5. **Actuation:** the gate controller drives GPIO 18 through a relay. Electrical isolation, emergency release, power-loss behavior, and safe failure modes must be specified before physical deployment.

## Testbed listed in the manuscript

| Component | Configuration in manuscript |
|---|---|
| Edge micro-server | Ubuntu 22.04, Intel Core i5-1135G7, 16 GB DDR4 RAM |
| Turnstile controller | Raspberry Pi 4 Model B, 4 GB; Linux 6.1 kernel |
| Barrier actuation | Relay via GPIO 18, 12V DC solenoid bolt |
| Exit pass scanner | Pi Camera v2, Sony IMX219, 8 MP |
| Client phones | Redmi 9A (2 GB RAM), Samsung Galaxy M12 (4 GB RAM) |
| Network | Single Wi-Fi 5 (802.11ac), dual-band access point |
