# Quickstart & Validation Guide: Browser-Based 3D Action Adventure — Vertical Slice

**Feature**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Phase**: 1 (Design & Contracts)

This guide defines the runnable validation scenarios that prove the slice works end-to-end. It maps to the spec's acceptance scenarios (US1–US4) and success criteria (SC-001–SC-005). Details live in the referenced contracts and [data-model.md](./data-model.md) — this file is the run/validate procedure, not implementation documentation.

---

## 1. Prerequisites

- **Hardware**: Linux PC; for performance validation (SC-002), Intel Iris Xe-class integrated graphics (the reference target).
- **Browser**: a Chromium-based browser (Chromium, Chrome, Edge) with WebGPU available. On some Linux setups Chromium defaults to conservative rendering — if WebGPU is unavailable or slow, launch with Vulkan flags, e.g.:
  ```bash
  chromium --enable-vulkan --default-angle-vulkan --vulkan-from-angle
  ```
  Record any flags used in the performance evidence record (contracts/telemetry.md §3).
- **Controller**: Xbox controller (primary input). Keyboard/mouse works as fallback (contracts/input-mapping.md §4).
- **Tooling**: Node.js 20+ and npm.

## 2. Setup and run

```bash
npm install        # install dependencies (three.js, vite, vitest, playwright)
npm run dev        # start the Vite dev server; open the printed URL in Chromium
npm run build      # production static build (output: dist/)
npm run preview    # serve the production build locally
```

Expected on first launch (supported platform): loading indicator → interactive gameplay at the spawn point. On an unsupported platform: the requirements message from contracts/platform-support.md §3 — never a blank screen.

## 3. Automated tests

```bash
npm run test:unit  # Vitest: damage/hit detection, chain windows, state machines, deadzone/mapping (trait stacking math deferred with the trait system, 2026-12-26 rescope)
npm run test:e2e   # Playwright (Chromium, GPU flags): launch flow, unsupported-message, interactive smoke
```

Expected: all unit tests pass; e2e proves (a) requirements message appears when WebGPU is disabled, (b) the game reaches the `playing` state on a supported configuration. Note: e2e does **not** validate frame rate — that requires the real-hardware scenario in §5.

## 4. Validation scenarios (acceptance criteria)

Run each scenario manually in Chromium on Linux unless marked automated. **Rescope (2026-12-26)**: V4 is deferred with the trait system — the slice's combat validation is V3 (basic-attack combat) plus the loop scenarios; V4 returns when the trait system resumes.

| # | Scenario (spec reference) | Steps | Expected outcome |
|---|---|---|---|
| V1 | Instant launch, no install (US1 S1; SC-001) | Open the dev/prod URL in Chromium on Linux | Interactive gameplay within moments; nothing installed |
| V2 | Unsupported-platform message (US1 S2; FR-009) | Open the URL (a) in Firefox on Linux, (b) in Chromium on Windows, (c) in Chromium on Linux with WebGPU disabled | Clear requirements message (Chromium + Linux + WebGPU) in all three cases; no broken/blank render. Partially automated via e2e |
| V3 | Controller combat (US2 S1–S2; FR-003, FR-004) | With an Xbox controller: move near an enemy, attack, defeat it | Character responds to input; hits register; enemy defeat gives clear feedback |
| V4 | ⏸️ **DEFERRED (trait-system, 2026-12-26)** — Trait-stacking combo (US2 S3; FR-005) | Chain hits with different traits in one combo; compare against repeating a single trait | Not run for this slice — deferred with FR-005. Future design source: the suspended trait-system assessment (`.specify/assessments/trait-system/`; recorded recommendation: Option B — Primer & Compound States); the earlier `frost`/`ember`/`gale` examples remain INVALID (data-model.md §4). Re-attach from that assessment when the trait system resumes |
| V5 | World bounds (US3 S1; FR-002) | Walk from spawn to every edge of the environment | Bounds prevent leaving the designed space; space is navigable and visually coherent (FR-008 art direction) |
| V6 | Win state (US4 S1; FR-007) | Complete the objective | Win state presented |
| V7 | Lose state (US4 S2; FR-007) | Let player health reach zero | Lose state presented |
| V8 | Clean restart (US4 S3; FR-007) | From win or lose, choose play again | Adventure restarts cleanly from the beginning (all entities reset) |
| V9 | Controller disconnect (spec edge case) | Mid-combat, unplug the controller | Game pauses with reconnect prompt; reconnect + confirm resumes; keyboard fallback works throughout |
| V10 | Tab focus loss (spec assumption) | Mid-game, switch tabs or minimize | Game pauses; resumes on return |
| V11 | Full loop with controller only (SC-003) | Using only the Xbox controller: launch → play → win or lose → restart | Entire loop completable in one sitting without keyboard/mouse |

## 5. Performance validation (SC-002)

Target values are owned by spec FR-006/SC-002 (see [spec.md](./spec.md)); the procedure below validates them.

1. Run on the reference hardware (Iris Xe-class iGPU), Chromium on Linux; note any browser flags used.
2. Enter a combat encounter (basic-attack combat — trait VFX are deferred with the trait system and are not part of this slice's performance scope); toggle the telemetry overlay (F3, or LS+RS click) — see contracts/telemetry.md §2.
3. Sample at least 60 seconds of active combat; note avg fps and 1% low fps.
4. Record the evidence record exactly per contracts/telemetry.md §3 and commit it under `docs/performance/`.
5. Below-target results on lower-end hardware are recorded as evidence, not blockers (spec edge case); below-target on the reference hardware is a finding to drive optimization, reported honestly.

## 6. Release checklist (SC-005)

- [ ] Licensing per the constitution's Apache-2.0 Clean principle: `LICENSE` at repo root is Apache 2.0; every file in `assets/` verified per the sourcing rules in research.md R8 (incl. AI-assistance disclosure).
- [ ] No monetization present (FR-011).
- [ ] Single-player only; no multiplayer code paths (FR-010).
- [ ] Performance evidence record from §5 committed.
- [ ] V1–V3 and V5–V11 all pass on the reference setup (V4 is deferred with the trait system, 2026-12-26 rescope).
