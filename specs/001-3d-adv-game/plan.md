# Implementation Plan: Browser-Based 3D Action Adventure — Slice 1: Launch & Basic-Attack Encounter

**Branch**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

> **Current status (2026-12-26)**: Implementation complete — all 44 tasks done; see [spec.md](./spec.md) Status and [tasks.md](./tasks.md). The constitution-check evaluations below are dated historical records (run against constitution v2.2.0); per constitution v2.5.0 these artifacts are living documents, and forward-looking statements inside them (e.g. "Open action for `/speckit-tasks`") are superseded.

## Summary

Implement slice 1 as specified in [spec.md](./spec.md) (US1–US2, FR-001–FR-009, SC-001–SC-004): launch in Chromium on Linux with WebGPU plus one basic-attack encounter against a passive placeholder enemy, driven by an Xbox controller. Technical approach resolved in [research.md](./research.md) (decisions R1–R9). Requirement values are owned by the spec, project-wide rules by the constitution, architecture constraints by this plan's Technical Context, and current tooling versions by [README.md](../../../README.md) with exact pins in `package.json` + lock file — per the constitution's Single Source of Truth principle, this plan references those homes rather than restating them. Scope excluded from this slice is recorded once in the 2026-12-26 addendum to `.specify/assessments/3d-adv-game/decision.md`; this plan does not restate it.

## Technical Context

**Language/Version**: TypeScript (strict mode) and Node.js — tool choices recorded here; current versions per [README.md](../../../README.md) §1–2, exact pins in `package.json` + lock file

**Primary Dependencies**: three.js with `WebGPURenderer` + TSL node materials (line choice per research.md R1; current pinned version per [README.md](../../../README.md) §3); Vite (dev server/build); Vitest (unit tests); Playwright (Chromium e2e) — current versions of all npm tools per [README.md](../../../README.md); W3C Gamepad API and WebAudio API (browser-native, no dependency)

**Storage**: Per research.md R8 — no game-state persistence; optional `localStorage` settings deferred until requested.

**Testing**: Vitest for pure logic (hit detection, damage, state machines, input mapping/deadzone, telemetry sampling math); Playwright Chromium e2e with the GPU flags listed in [README.md](../../../README.md) §4 (flag choice decided in research.md R4) for launch/flow smoke tests. Frame-rate validation (SC-002) is manual on the reference hardware defined in spec FR-005 — see [quickstart.md](./quickstart.md) — a documented exception to Test-First per constitution Principle III. A second documented exception (recorded 2026-12-26 after the `/speckit-analyze` finding C1): the telemetry overlay-toggle e2e test (`tests/e2e/telemetry.spec.ts`, task T038) was written after the overlay implementation (`src/ui/telemetry.ts`, task T037); only the sampling-math unit tests (task T036) were written test-first for that module. Task ordering MUST encode the constitution's Test-First principle (tests written before implementation).

**Target Platform**: Per spec FR-001/FR-006; detection approach in research.md R6 and [contracts/platform-support.md](./contracts/platform-support.md).

**Project Type**: Frontend-only web game (static site; no backend) — authoritative home for this architecture constraint.

**Performance Goals**: Per spec FR-005/SC-002; strategy and parameters in research.md R9.

**Constraints**: Project-wide rules per the constitution (Apache-2.0 Clean principle, see `LICENSE` at repo root); feature-level requirements per spec FR-007–FR-009; asset sourcing rules in research.md R7; scope bounds per spec FR-002 and the spec's Out of scope section.

**Scale/Scope**: Per spec FR-002 and spec assumptions; combat tunables in [data-model.md](./data-model.md). Solo learning project — no timeline, no adoption targets (spec assumptions).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Re-evaluation (2026-12-26, against constitution v2.2.0, post-rescope)** — supersedes all earlier passes. *(Version citation corrected 2026-12-26 per `/speckit-analyze` finding I1: it was originally recorded as v1.0.0, but the re-evaluation's reasoning — including the Principle II point-in-time exception and SHOULD relaxation — tracks constitution v2.2.0; the conclusions are unchanged and hold under v2.2.0.)*:

- **I. Spec-Driven Development**: spec, plan, research, data-model, contracts, quickstart exist for the rescoped slice; tasks.md regenerated for slice 1. Compliant.
- **II. Single Source of Truth**: the 2026-12-26 rescope is recorded exactly once (point-in-time addendum in `.specify/assessments/3d-adv-game/decision.md`, the constitution's justified exception) and referenced — not restated — from spec.md and this plan. This plan references authoritative homes rather than restating values. Compliant.
- **III. Test-First**: tooling named here; test-first task ordering MUST be encoded in tasks.md (every implementation task preceded by its failing-test task). The single documented exception is manual frame-rate validation (SC-002) on reference hardware. Open action for `/speckit-tasks`.
- **IV. Apache-2.0 Clean**: asset-sourcing gate in research.md R7; release verification in quickstart.md §6. Compliant.
- **V. Simplicity (YAGNI)**: the rescope itself is a YAGNI application — slice 1 carries only launch + basic encounter; no complexity violations to justify. Compliant.
- **VI. Web Security Standard**: ASVS checkpoint below. Compliant.

**Result**: PASS. Open action: tasks.md must encode test-first ordering (Principle III).

### ASVS L1 Checkpoint (required by constitution Principle VI)

Applicable development-time requirements per [docs/security/asvs-l1.md](../../../docs/security/asvs-l1.md) §3.1, verified during implementation of this feature:

- 1.2.1 / 3.2.2 — safe DOM rendering (`textContent`, no HTML concatenation) for UI/overlay text (requirements message, controller prompts)
- 1.2.2 / 1.2.3 — no dynamic URL or code construction from untrusted input
- 1.3.2 — no `eval`/`new Function` in game code
- 2.1.1 / 2.2.1 — input contracts documented (contracts/input-mapping.md); input validated against mapping tables
- 15.1.1 / 15.2.1 — dependency scanning and remediation per asvs-l1.md §6

Deployment-time requirements (asvs-l1.md §3.2) and the full pre-release checklist (§7) run before any public release, not per feature.

## Project Structure

### Documentation (this feature)

```text
specs/001-3d-adv-game/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── platform-support.md
│   ├── input-mapping.md
│   └── telemetry.md
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
index.html               # Entry page; loads src/main.ts; hosts the unsupported-platform message container
package.json / vite.config.ts / vitest.config.ts / playwright.config.ts / tsconfig.json
docs/performance/        # SC-002 evidence records (contracts/telemetry.md §3)
src/
├── main.ts              # Bootstrap: platform detection gate → renderer → game loop
├── core/
│   ├── loop.ts          # Game loop (per-frame update/render)
│   ├── state.ts         # Minimal game state: loading → playing (data-model.md §4)
│   └── events.ts        # Internal event bus (hit landed, enemy defeated)
├── platform/
│   └── detect.ts        # WebGPU / Chromium / Linux detection + requirements message (contracts/platform-support.md)
├── input/
│   ├── gamepad.ts       # Gamepad API polling, radial deadzone, hot-plug → reconnect prompt (contracts/input-mapping.md)
│   └── mapping.ts       # Action ↔ button/axis mapping tables (contracts/input-mapping.md)
├── render/
│   └── renderer.ts      # three.js WebGPURenderer setup per research.md R9
├── game/
│   ├── player.ts        # Player entity + movement/attack state machines (data-model.md §1)
│   ├── enemy.ts         # Placeholder enemy + defeated state (data-model.md §2)
│   └── combat.ts        # Hit detection, damage application (data-model.md §1–2)
├── world/
│   └── arena.ts         # Minimal placeholder arena: bounds, spawn point, enemy placement (data-model.md §3)
└── ui/
    ├── prompts.ts       # Connect-controller / reconnect prompts (safe DOM rendering)
    └── telemetry.ts     # Frame-time sampling + overlay/log (contracts/telemetry.md)
tests/
├── unit/                # Vitest: hit detection, damage, state machines, deadzone/mapping, telemetry math
└── e2e/                 # Playwright: launch, unsupported-platform message, interactive smoke
assets/                  # Placeholder geometry only — every file Apache-2.0-clean (research.md R7)
```

**Structure Decision**: Single frontend project (static site; no backend). Pure game logic (combat math, state machines) is kept in `src/game/`, `src/core/`, and `src/world/` as browser-independent modules so Vitest can test them without a GPU or DOM; rendering and input are thin adapters around three.js and browser APIs. Placeholder geometry is generated in code (no art assets required for this slice beyond optional Apache-2.0-clean files).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No unjustified violations — see the Constitution Check re-evaluation above (2026-12-26).
