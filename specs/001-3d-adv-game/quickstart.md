# Quickstart & Validation Guide: Browser-Based 3D Action Adventure — Slice 1

**Feature**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Phase**: 1 (Design & Contracts)

This guide defines the runnable validation scenarios that prove the slice works end-to-end. It maps to the spec's acceptance scenarios (US1–US2) and success criteria (SC-001–SC-004). Details live in the referenced contracts and [data-model.md](./data-model.md) — this file is the run/validate procedure, not implementation documentation.

---

## 1. Prerequisites

- **Hardware**: Linux PC; for performance validation (SC-002), the reference hardware defined in spec FR-005.
- **Browser**: a Chromium-based browser (Chromium, Chrome, Edge) with WebGPU available. On some Linux setups Chromium defaults to conservative rendering — if WebGPU is unavailable or slow, launch with the Vulkan flags listed in [README.md](../../../README.md) §5. Record any flags used in the performance evidence record (contracts/telemetry.md §3).
- **Controller**: Xbox controller (the only input device in this slice — contracts/input-mapping.md).
- **Tooling**: Node.js and npm — current versions per [README.md](../../../README.md) §1 (authoritative home for tooling versions).

## 2. Setup and run

```bash
npm install        # install dependencies (three.js, vite, vitest, playwright)
npm run dev        # start the Vite dev server; open the printed URL in Chromium
npm run build      # production static build (output: dist/)
npm run preview    # serve the production build locally
```

Expected on first launch (supported platform): loading indicator → interactive gameplay at the spawn point (a connect-controller prompt shows if no pad is present). On an unsupported platform: the requirements message from contracts/platform-support.md §3 — never a blank screen.

## 3. Automated tests

```bash
npm run test:unit  # Vitest: hit detection, damage, state machines, deadzone/mapping, telemetry math
npm run test:e2e   # Playwright (Chromium, GPU flags): launch flow, unsupported-message, interactive smoke
```

Expected: all unit tests pass; e2e proves (a) requirements message appears when WebGPU is disabled, (b) the game reaches the `playing` state on a supported configuration. Note: e2e does **not** validate frame rate — that requires the real-hardware scenario in §5.

## 4. Validation scenarios (acceptance criteria)

Run each scenario manually in Chromium on Linux unless marked automated.

| # | Scenario (spec reference) | Steps | Expected outcome |
|---|---|---|---|
| V1 | Instant launch, no install (US1 S1; SC-001) | Open the dev/prod URL in Chromium on Linux | Interactive gameplay within moments; nothing installed |
| V2 | Unsupported-platform message (US1 S2; FR-006) | Open the URL (a) in Firefox on Linux, (b) in Chromium on Windows, (c) in Chromium on Linux with WebGPU disabled | Clear requirements message (Chromium + Linux + WebGPU) in all three cases; no broken/blank render. Partially automated via e2e |
| V3 | Controller basic-attack encounter (US2 S1–S2; FR-003, FR-004; SC-003) | With an Xbox controller: move near the placeholder enemy, attack with the basic attack, defeat it | Character responds to input; hits register with the hit feedback defined in data-model.md §2; enemy defeat shows the defeat feedback defined there and the enemy stops acting |
| V4 | Controller disconnect (spec edge case; FR-004) | Mid-encounter, unplug the controller | Reconnect prompt shown; encounter cannot continue; input resumes on reconnect |
| V5 | No controller connected (spec edge case) | Open the URL with no controller connected | Connect-controller prompt shown; game still reaches the playing state (launch path testable without a pad) |

## 5. Performance validation (SC-002)

Target values are owned by spec FR-005/SC-002 (see [spec.md](./spec.md)); the procedure below validates them.

1. Run on the reference hardware defined in spec FR-005, Chromium on Linux; note any browser flags used.
2. Enter the encounter; toggle the telemetry overlay (F3, or LS+RS click together) — see contracts/telemetry.md §2.
3. Sample at least 60 seconds of active encounter play (moving and attacking); note avg fps and 1% low fps.
4. Record the evidence record exactly per contracts/telemetry.md §3 and commit it under `docs/performance/`.
5. Scope and failure handling for below-target results are owned by the spec's frame-rate edge case (spec.md Edge Cases; FR-005/SC-002) — follow it and record all results honestly in the evidence record.

## 6. Release checklist (SC-004)

- [ ] Licensing per the constitution's Apache-2.0 Clean principle: `LICENSE` at repo root is Apache 2.0; every file in `assets/` verified per the sourcing rules in research.md R7 (incl. AI-assistance disclosure).
- [ ] No monetization present (FR-008).
- [ ] Single-player only; no multiplayer code paths (FR-007).
- [ ] Performance evidence record from §5 committed.
- [ ] V1–V5 all pass on the reference setup.
