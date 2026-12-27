# Implementation Plan: Town Outskirts Exploration Loop

**Branch**: `004-town-outskirts-loop` | **Date**: 2026-12-27 | **Spec**: [spec.md](./spec.md)

## Summary

Implement the town-outskirts exploration loop slice specified in [spec.md](./spec.md) (US1–US4; FR/SC sets per spec.md — FR-019, FR-028, and SC-005 removed from scope per the spec's Clarifications session 2026-12-27; FR-020 no longer restated because `docs/vision.md` owns single-player, FR-023 dropped because the spec's Out of scope list already excludes death/respawn, and FR-027 merged into the FR-026 standing rules) on top of the 001 foundation: the player spawns at the town edge seeing the waystation lift, traverses the ~125 m path (walk/run/jump, one stream crossing), turns the valve at the waystation, and rides the one-shot lift to the +7 m ledge vista. Technical approach resolved in [research.md](./research.md) (decisions R1–R10). Requirement values are owned by the spec; all movement/camera/interaction/feedback numbers by `docs/game-feel-specialist-agent/slice-feel-targets.md` §1/§3; dimensions and layout by `docs/map-designer-agent/slice-map-size-recommendation.md` (v2) (its §3.5 performance budget remains a design reference only); project-wide rules by the constitution; current tooling versions by [README.md](../../../README.md) with exact pins in `package.json` + lock file — per the constitution's Single Source of Truth principle, this plan references those homes rather than restating them.

## Technical Context

**Language/Version**: TypeScript (strict mode) and Node.js — inherited unchanged from 001 (plan.md Technical Context); current versions per [README.md](../../../README.md) §1–2, exact pins in `package.json` + lock file

**Primary Dependencies**: three.js with `WebGPURenderer` + TSL node materials, Vite, Vitest, Playwright (Chromium e2e) — all inherited unchanged from 001 (research.md R1–R4); current versions per [README.md](../../../README.md). W3C Gamepad API (browser-native, no dependency) — extended per research.md R7. **No physics engine** (research.md R2 — analytic terrain and colliders). **No animation or asset libraries** (research.md R5/R6 — all geometry and effects generated in code).

**Storage**: None — save/persistence systems are out of scope (spec FR-024); slice state is in-memory only (research.md R9). No `localStorage`, no backend.

**Testing**: Vitest for pure logic (movement/jump math, boundary margins, terrain height function, colliders, lift parenting, valve interaction, slice state machine, camera math, input mapping/deadzone — research.md R8); Playwright Chromium e2e with the GPU flags listed in [README.md](../../../README.md) §4, driving the loop via a synthetic gamepad stub (research.md R8). Documented exceptions to Test-First per constitution Principle III: (a) visual readability measurements (SC-001/SC-007/SC-008 pixel-size checks) are manual visual validation; (b) lift-velocity influence on jump is unit-test-only per the spec's clarification session; (c) art-direction and visual-grammar conformance (spec FR-022) is manual visual review against `docs/concept-artist-agent/loop-storyboard-notes.md` — the reference is authoritative and no automated proxy for style exists, so no task asserts it. Controller connection-lifecycle prompts, reload reset, and performance validation are out of scope entirely (spec.md Clarifications) — no tests are planned for them. Task ordering MUST encode Test-First (tests written before implementation).

**Target Platform**: Per 001 spec FR-001/FR-006 and [001 contracts/platform-support.md](../../001-3d-adv-game/contracts/platform-support.md) — Chromium on Linux with WebGPU; detection gate inherited unchanged.

**Project Type**: Frontend-only web game (static site; no backend) — inherited from 001 plan.md; authoritative home for this architecture constraint.

**Performance Goals**: Performance validation is exempt this slice (spec.md Clarifications — FR-019/SC-005 removed); the slice performance budget in `docs/map-designer-agent/slice-map-size-recommendation.md` §3.5 remains a design reference only (reference, do not restate); strategy in research.md R10.

**Constraints**: Project-wide rules per the constitution (esp. Principle II Single Source of Truth, IV Apache-2.0 Clean, V YAGNI); feature-level requirements per spec.md (FR-019 and FR-028 removed from scope; FR-020, FR-023, FR-027 no longer separate requirements); asset rules in research.md R5/R6 (all geometry and effects generated in code, original, Apache-2.0 clean); scope bounds per spec FR-024 and the spec's Out of scope section; art direction per `docs/concept-artist-agent/loop-storyboard-notes.md` (reference, do not restate).

**Scale/Scope**: One bounded playable bowl per spec FR-001; exactly one interactible (spec FR-010); single-player per [docs/vision.md](../../../docs/vision.md) (not restated as a feature requirement). Solo learning project — no timeline, no adoption targets.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Spec-Driven Development**: spec.md exists (Draft, clarifications session recorded); this plan, research.md, data-model.md, contracts/, quickstart.md produced by `/speckit-plan`; tasks.md to be generated by `/speckit-tasks`. Compliant.
- **II. Single Source of Truth**: this plan references authoritative homes (spec FRs; game-feel doc §1/§3 for all feel numbers; map-doc v2 for dimensions/layout — its §3.5 budget is a design reference only; 001 spec FR-004 for input mapping only; README for tooling versions) rather than restating their tables. Restatements in the spec itself carry the spec's own justification. Compliant.
- **III. Test-First (executable code)**: tooling named above; test-first task ordering to be encoded in tasks.md. Documented exceptions: (a) manual visual readability validation (SC-001/SC-007/SC-008); (b) lift jump-influence validated via unit test only (spec clarification). Controller connection-lifecycle prompts, reload reset, and performance validation are out of scope per spec.md Clarifications (no requirements, no tests). Compliant with documented exceptions.
- **IV. Apache-2.0 Clean**: all geometry, props, character, and effects are generated in code, original to this repository (research.md R5/R6); no external assets enter the repo. Compliant.
- **V. Simplicity (YAGNI)**: no physics engine (analytic terrain/colliders, research.md R2); no animation/asset libraries; exactly one interactible; no persistence; no audio. No complexity violations to justify. Compliant.
- **VI. Web Security Standard**: ASVS checkpoint below. Compliant.

**Result**: PASS (pre-Phase 0). **Post-Phase 1 re-check**: PASS — no design changes alter any gate outcome; the produced artifacts (research.md, data-model.md, contracts/, quickstart.md) introduce no new dependencies, no persistence, no external assets, and no scope beyond the spec.

**Plan notes — Principle II restatement justification**: the design artifacts reference authoritative homes for all values (spec FRs; game-feel DECIDED list; map-doc v2; 001 FR-004; README). A few artifacts mention individual values inline (e.g. data-model.md §4–§5, quickstart.md V3) solely as cross-reference aids, each tied to its FR pointer and verified against the authoritative source at writing time; no table or value list is duplicated. Justification recorded here per constitution Principle II.

### ASVS L1 Checkpoint (required by constitution Principle VI)

Applicable development-time requirements per [docs/security/asvs-l1.md](../../../docs/security/asvs-l1.md) §3.1, verified during implementation of this feature (same applicable set as 001 — no new conditional triggers: still no backend, no accounts, no cookies, no browser-stored settings per FR-024):

- 1.2.1 / 3.2.2 — safe DOM rendering (`textContent`, no HTML concatenation) for the only DOM text in the slice, the inherited platform-gate message; all other cues (interact glyph, prompts are inherited-only) are in-world sprites, not DOM
- 1.2.2 / 1.2.3 — no dynamic URL or code construction from untrusted input
- 1.3.2 — no `eval`/`new Function` in game code
- 2.1.1 / 2.2.1 — input contracts documented ([contracts/input-mapping.md](./contracts/input-mapping.md)); input validated against mapping tables
- 15.1.1 / 15.2.1 — dependency scanning and remediation per asvs-l1.md §6

Deployment-time requirements (asvs-l1.md §3.2) and the full pre-release checklist (§7) run before any public release, not per feature.

## Project Structure

### Documentation (this feature)

```text
specs/004-town-outskirts-loop/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── input-mapping.md # Extends 001's contract: orbit/jump/interact (FR-003, FR-011, FR-016)
│   └── slice-state.md   # Valve/lift/activation state machine contract (FR-013, FR-014)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
index.html               # Entry page (from 001; hosts prompt containers)
package.json / vite.config.ts / vitest.config.ts / playwright.config.ts / tsconfig.json
src/
├── main.ts              # REWIRED bootstrap: platform gate → renderer → slice (research.md R1)
├── core/
│   ├── loop.ts          # Game loop (from 001)
│   ├── state.ts         # loading → playing (from 001)
│   └── events.ts        # Event bus, extended: valveActivated, liftArrived (data-model.md §6)
├── platform/
│   └── detect.ts        # Unchanged from 001
├── input/
│   ├── gamepad.ts       # EXTENDED: right stick, jump/interact buttons (FR-003)
│   └── mapping.ts       # EXTENDED mapping tables (contracts/input-mapping.md)
├── render/
│   ├── renderer.ts      # From 001
│   └── camera.ts        # NEW: drone follow camera rig (FR-016, FR-017; data-model.md §2)
├── game/
│   ├── player.ts        # REWRITTEN: walk/run/jump/wade/ride movement (FR-004–FR-007, FR-014)
│   ├── character-visual.ts # NEW: caricatured avatar + speed-scaled limb swing (FR-018, FR-022;
│   │                    #   research.md R5/R6 — primitives only, no skeletal animation)
│   ├── lift.ts          # NEW: one-shot moving platform + player parenting (FR-014)
│   └── valve.ts         # NEW: interactible device + activation chain (FR-010–FR-013)
├── world/
│   ├── terrain.ts       # NEW: analytic height function + colliders — bowl, cliff, river,
│   │                    #   stream, ford, terrace, ledge (research.md R2; data-model.md §3)
│   ├── terrain-mesh.ts  # NEW: visible world surface sampled from terrainHeight — bowl floor,
│   │                    #   cliff strata (W/N), river trough + visible bank edge (E), town wall and
│   │                    #   rooftops (S) (spec FR-008 "visible natural terrain"; research.md R5)
│   ├── waystation.ts    # NEW: terrace, boiler/pipes/gauge/valve props, lift, ledge geometry
│   └── backdrop.ts      # NEW: vista backdrop ring + fog (FR-015; research.md R10)
├── slice/
│   └── state.ts         # NEW: in-memory slice state machine, no persistence (FR-024 out-of-scope)
└── ui/
    └── prompts.ts       # From 001 — inherited controller prompts only; not a requirement this slice
tests/
├── unit/                # Vitest: movement/jump math, margins, terrain + surface generation,
│                        #   colliders, character pose math, lift, valve, slice state machine,
│                        #   camera math, input mapping, backdrop bounds
└── e2e/                 # Playwright: launch, frame-1 composition smoke, full scripted loop
                         #   via synthetic gamepad stub (research.md R8)
```

**Structure Decision**: Single frontend project (static site; no backend), extended from the 001 layout. Pure game logic (movement math, terrain height function, colliders, lift kinematics, valve/slice state machines, camera math) lives in `src/game/`, `src/world/`, `src/slice/`, and `src/render/camera.ts` as browser-independent modules so Vitest can test them without a GPU or DOM; rendering and input are thin adapters around three.js and browser APIs. Per research.md R1, the 001 encounter-specific modules (`src/game/enemy.ts`, `src/game/combat.ts`, `src/world/arena.ts`) are **removed** in this slice — spec FR-024 excludes combat from this slice and YAGNI forbids retaining dead unwired code; the 001 encounter tests (`tests/unit/{enemy,combat,arena}.test.ts`, `tests/e2e/encounter.spec.ts`) are removed with them so the suite stays green. The 001 spec artifacts are edited in place to match (tasks.md T037): a reader going through the specs start to finish must not meet requirements or structure entries for code that no longer exists — git revisions are the history, not the documents. The 001 frame-time telemetry (`src/ui/telemetry.ts` + its unit/e2e tests) is also removed — performance validation is exempt this slice (spec.md Clarifications; research.md R10), so sampling code with no requirement behind it is dead weight (Principle V). All geometry is generated in code (research.md R5) — no art asset files.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No unjustified violations — see the Constitution Check above.
