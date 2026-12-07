# Reported evaluation and benchmarks

> **Provenance:** every number in this document is transcribed from the supplied Q-LESS research manuscript. This repository does not yet contain the implementation, benchmark scripts, raw logs, or datasets needed to reproduce the values. Treat them as manuscript-reported results until the source code and evidence are published and independently rerun.

## Barcode decoder: JavaScript vs. WebAssembly

The manuscript reports 1,000 barcode scanning tests on Redmi 9A and Samsung Galaxy M12 phones.

| Metric | Pure JavaScript | WebAssembly | Reported difference |
|---|---:|---:|---:|
| Mean decode latency | 342.1 ms | 62.4 ms | 81.7% lower |
| 95th percentile delay | 610.8 ms | 84.2 ms | 86.2% lower |
| Memory allocation per frame | 4.20 MB | 0.08 MB | 98.1% lower |
| GC pauses per minute | 12 | 0 | 100% fewer |
| Average viewfinder rate | 8.4 FPS | 29.6 FPS | +252% |
| First-pass success rate | 78.4% | 98.7% | +20.3 percentage points (table labels this +20.3%) |

## Edge synchronization: REST vs. WebSockets

The manuscript reports a load test comparing HTTP REST polling with WebSockets, with 1,500 concurrent WebSocket connections.

| Load metric | HTTP REST | WebSockets |
|---|---:|---:|
| Traffic / connections | 750 requests/s | 1,500 connections |
| Server CPU utilization | 88.4% | 18.2% |
| Edge memory footprint | 1.42 GB | 310 MB |
| Mean cart-sync latency | 218.4 ms | 11.6 ms |
| Bandwidth consumption | 4.80 MB/s | 0.32 MB/s |
| Dropped packets | 3.8% | 0.0% |

The paper's prose says WebSockets reduced bandwidth by 93.3%.

## Offline gate and end-to-end trials

- Mean HMAC-SHA256 pass verification latency at the Raspberry Pi gate: **37.8 ms**.
- Full-system evaluation: **850 shopping runs** in a **250 m²** store.
- Total delay comparison: **262.0 seconds** for staffed checkout versus **14.2 seconds** for Q-LESS.
- Reported reduction: **94.6%**.
- Reported total hardware cost: **under US$600**.

The end-to-end breakdown in the manuscript is:

| Operational phase | Staffed checkout | Q-LESS pipeline |
|---|---:|---:|
| Queue wait | 184.2 s | 0.0 s |
| Unloading and scanning | 48.6 s | In-aisle concurrent scanning |
| Payment processing | 22.4 s | 12.4 s (UPI / in-app, as stated in table) |
| Physical egress check | 6.8 s | 1.8 s |
| Total customer delay | 262.0 s | 14.2 s |

## Hardware testbed

| Component | Manuscript configuration |
|---|---|
| Edge micro-server | Ubuntu 22.04; Intel Core i5-1135G7; 16 GB DDR4 RAM |
| Turnstile controller | Raspberry Pi 4 Model B (4 GB); Linux 6.1 kernel |
| Actuation | GPIO 18 relay; 12V DC solenoid bolt |
| Exit scanner | Pi Camera v2 (Sony IMX219, 8 MP) |
| Smartphones | Redmi 9A (2 GB RAM); Samsung Galaxy M12 (4 GB RAM) |
| Networking | Wi-Fi 5 (802.11ac), dual-band access point |

## Evidence to add when the implementation is available

- Exact commands, compiler/runtime versions, and hardware details for each run.
- Benchmark source code and test harness configuration.
- Raw CSV/JSON output, including failed runs and outliers.
- Number of repetitions and statistical summaries (median, percentiles, variance/confidence intervals).
- Baseline configuration for JavaScript and REST comparisons.
- A clear definition of each timing boundary (e.g., frame acquisition vs. decode-only latency).
- Screenshots or short videos of the setup, where permitted and with no personal/customer data.
