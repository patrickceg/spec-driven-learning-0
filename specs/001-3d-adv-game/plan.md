# Implementation Plan: Browser-Based 3D Action Adventure — Vertical Slice

**Branch**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Implement the vertical slice specified in [spec.md](./spec.md) (US1–US4, FR-001–FR-012, SC-001–SC-005). Technical approach resolved in [research.md](./research.md) (decisions R1–R10). Requirement values are owned by the spec, project-wide rules by the constitution, and architecture constraints by this plan's Technical Context — per the constitution's Single Source of Truth principle, this plan references those homes rather than restating them.

> **Rescope (2026-12-26) — trait system deferred**: FR-005, US2 scenario 3, and the effect-trait/combo system are **deferred, not deleted** (spec Rescope note); this slice's combat is completable with a **basic attack only**. The dedicated trait-system assessment (`.specify/assessments/trait-system/`) is **SUSPENDED** and stands as the future design source (recorded recommendation: Option B — Primer & Compound States). Consequences for this plan: `src/game/traits.ts` and `src/game/combo.ts` are **deferred modules** (not built in this slice); unit testing covers damage/hit detection, state machines, and input mapping only; performance validation (SC-002, T044) is **no longer gated on trait VFX** — it is measured on basic-attack combat; enemy HP/damage tuning assumes basic-attack-only output so the slice is winnable. The former "critical path: T019 trait research" banner in tasks.md is **void**.

## Technical Context

**Language/Version**: TypeScript (strict mode), ES2022 target; Node.js 20+ for tooling

**Primary Dependencies**: three.js (pinned r18x) with `WebGPURenderer` + TSL node materials; Vite (dev server/build); Vitest (unit tests); Playwright (Chromium e2e); W3C Gamepad API and WebAudio API (browser-native, no dependency)

**Storage**: Per research.md R9 — no game-state persistence; optional `localStorage` settings deferred until requested.

**Testing**: Vitest for pure logic (damage/hit detection, just-attack chain windows, state machines, input mapping/deadzone; the deferred trait stacking math — research.md R6, data-model.md §5 — returns with the trait system); Playwright Chromium e2e with GPU flags (`--enable-gpu`, `--use-angle=vulkan`, `--enable-unsafe-webgpu`, `--ignore-gpu-blocklist`) for launch/flow smoke tests. Frame-rate validation (SC-002) is manual on the real Intel Iris target — see [quickstart.md](./quickstart.md) — and is measured on basic-attack combat (no trait VFX gate, per the 2026-12-26 rescope). Task ordering MUST encode the constitution's Test-First principle (tests written before implementation).

**Target Platform**: Per spec FR-001/FR-009; detection approach in research.md R7 and [contracts/platform-support.md](./contracts/platform-support.md).

**Project Type**: Frontend-only web game (static site; no backend) — authoritative home for this architecture constraint.

**Performance Goals**: Per spec FR-006/SC-002; strategy and parameters in research.md R10.

**Constraints**: Project-wide rules per the constitution (Apache-2.0 Clean principle, see `LICENSE` at repo root); feature-level requirements per spec FR-010–FR-012; asset sourcing rules in research.md R8; scope bounds per spec FR-002 and spec assumptions (FR-005 trait/combo scope **[DEFERRED — trait-system]** per the 2026-12-26 rescope).

**Scale/Scope**: Per spec FR-002 and spec assumptions; combat tunables in research.md R6/R10 and [data-model.md](./data-model.md) — basic-attack-only output (enemy HP/damage tuned so the slice is winnable without the deferred trait system). Solo learning project — no timeline, no adoption targets (spec assumptions).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Re-evaluation (2026-12-25, against constitution v1.0.0)** — supersedes the earlier vacuous pass recorded when the constitution was still a template:

- **I. Spec-Driven Development**: spec, plan, research, data-model, contracts, quickstart exist; tasks.md pending Phase 2. Compliant so far.
- **II. Single Source of Truth**: this plan previously restated spec values in Summary/Technical Context; reference-ized in this revision. Assessment documents under `.specify/assessments/` are the principle's justified point-in-time exception. Compliant after this revision.
- **III. Test-First**: tooling named here, but test-first task ordering MUST be encoded in tasks.md. Open action for `/speckit-tasks`.
- **IV. Apache-2.0 Clean**: asset-sourcing gate in research.md R8; release verification in quickstart.md §6. Compliant.
- **V. Simplicity (YAGNI)**: scope bounded per spec; no complexity violations to justify. Compliant.
- **VI. Web Security Standard**: ASVS checkpoint was missing — added below. Fixed in this revision.

**Result**: PASS after the fixes in this revision. Open action: tasks.md must encode test-first ordering (Principle III).

### ASVS L1 Checkpoint (required by constitution Principle VI)

Applicable development-time requirements per [docs/security/asvs-l1.md](../../../docs/security/asvs-l1.md) §3.1, verified during implementation of this feature:

- 1.2.1 / 3.2.2 — safe DOM rendering (`textContent`, no HTML concatenation) for UI/overlay text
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
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
index.html               # Entry page; loads src/main.ts; hosts the unsupported-platform message container
package.json / vite.config.ts / tsconfig.json
src/
├── main.ts              # Bootstrap: platform detection gate → renderer → game loop
├── core/
│   ├── loop.ts          # Game loop (per-frame update/render)
│   ├── state.ts         # Game state machine: loading → playing ↔ paused → win/lose → restart
│   └── events.ts        # Internal event bus (hit landed, enemy defeated, objective complete, …)
├── platform/
│   └── detect.ts        # WebGPU / Chromium / Linux detection + requirements message (contracts/platform-support.md)
├── input/
│   ├── gamepad.ts       # Gamepad API polling, radial deadzone, hot-plug → pause (contracts/input-mapping.md)
│   ├── keyboard.ts      # Keyboard/mouse fallback
│   └── mapping.ts       # Action ↔ button/axis mapping tables (contracts/input-mapping.md)
├── render/
│   ├── renderer.ts      # three.js WebGPURenderer setup per research.md R10
│   └── materials.ts     # TSL toon/node materials (3DS/JRPG stylized look)
├── game/
│   ├── player.ts        # Player entity + movement/attack state machines
│   ├── enemy.ts         # Enemy entity + behavior state machine (idle/patrol/chase/attack/stagger/defeated)
│   ├── combat.ts        # Hit detection, damage, just-attack chain windows
│   ├── combo.ts         # ⏸️ DEFERRED (trait-system, 2026-12-26) — combo tracker + trait stacking rules; returns with the trait system (design source: suspended trait-system assessment, Option B)
│   └── traits.ts        # ⏸️ DEFERRED (trait-system, 2026-12-26) — data-driven effect-trait definitions; returns with the trait system (earlier ember/frost/gale names INVALID 2026-12-26)
├── world/
│   └── environment.ts   # Single handcrafted scene: bounds, spawn point, enemy placements, objective zone
├── ui/
│   ├── hud.ts           # Health, objective status (combo/trait display ⏸️ DEFERRED with the trait system)
│   ├── screens.ts       # Win/lose/restart, pause, reconnect prompt
│   └── telemetry.ts     # Frame-time sampling + overlay/log (contracts/telemetry.md)
tests/
├── unit/                # Vitest: damage/hit detection, chain windows, state machines, deadzone/mapping (trait stacking math ⏸️ deferred)
└── e2e/                 # Playwright: launch, unsupported-platform message, interactive smoke
assets/                  # .glb models, textures, audio — every file Apache-2.0-clean (research.md R8)
```

**Structure Decision**: Single frontend project (template Option 1 variant, adapted to a game). No backend, no mobile, no monorepo — the entire slice is a static site. Pure game logic (combat math, state machines; combo/trait logic ⏸️ deferred with the trait system) is kept in `src/game/` and `src/core/` as browser-independent modules so Vitest can test them without a GPU or DOM; rendering and input are thin adapters around three.js and browser APIs. This separation is what makes the combat-feel risk (SC-004) iterable: logic is unit-tested, feel is playtested.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No unjustified violations — see the Constitution Check re-evaluation above (2026-12-25). The one gap found (missing ASVS checkpoint, Principle VI) was fixed by adding the checkpoint section rather than justified.

---

## Post-Phase-1 Constitution Re-check (2026-12-26)

Design artifacts generated: [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/) (platform-support, input-mapping, telemetry), [quickstart.md](./quickstart.md).

Historical note: this re-check originally passed vacuously because the constitution was still a template. The authoritative re-evaluation against constitution v1.0.0 is the Constitution Check section above (2026-12-25 revision), which supersedes this note.
