# Implementation Plan: Browser-Based 3D Action Adventure — Vertical Slice

**Branch**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Build a small, self-contained, single-player browser 3D action-adventure vertical slice: one compact handcrafted environment, real-time controller-driven action combat with a trait-stacking combo system, and a complete start → win/lose → restart loop. Technical approach (resolved in [research.md](./research.md)): a frontend-only TypeScript web game built with Vite and three.js `WebGPURenderer` (TSL node materials, toon/stylized art direction), gated by an explicit Chromium-on-Linux + WebGPU detection step that shows a clear requirements message on unsupported platforms. Target: 720p, 45 fps, anti-aliasing off on Intel Iris-class integrated graphics; Xbox controller via the W3C Gamepad API (standard mapping, radial deadzone) with keyboard/mouse fallback. All code and assets redistributable under Apache 2.0.

## Technical Context

**Language/Version**: TypeScript (strict mode), ES2022 target; Node.js 20+ for tooling

**Primary Dependencies**: three.js (pinned r18x) with `WebGPURenderer` + TSL node materials; Vite (dev server/build); Vitest (unit tests); Playwright (Chromium e2e); W3C Gamepad API and WebAudio API (browser-native, no dependency)

**Storage**: N/A — no game-state persistence; one-sitting loop with in-memory restart. Optional `localStorage` settings (deadzone, volume) deferred until requested.

**Testing**: Vitest for pure logic (combo/trait stacking math, damage, state machines, input mapping/deadzone); Playwright Chromium e2e with GPU flags (`--enable-gpu`, `--use-angle=vulkan`, `--enable-unsafe-webgpu`, `--ignore-gpu-blocklist`) for launch/flow smoke tests. Frame-rate validation (SC-002) is manual on the real Intel Iris target — see [quickstart.md](./quickstart.md).

**Target Platform**: Chromium-based browser on Linux with WebGPU — the only supported platform; explicit detection gate at bootstrap shows a clear requirements message otherwise (FR-001, FR-009).

**Project Type**: Frontend-only web game (static site; no backend)

**Performance Goals**: 720p (1280×720 internal, CSS-upscaled), 45 fps sustained during combat, anti-aliasing off, pixel ratio capped at 1, on Intel Iris Xe-class integrated graphics (SC-002)

**Constraints**: Apache 2.0 redistribution for all code and assets incl. AI-toolled assets (FR-012; sourcing rules in research.md R8); single-player only, no multiplayer ever (FR-010); zero monetization/gacha (FR-011); no silent WebGL fallback — unsupported platforms get a message, not a degraded game; scope bounded to one environment, 3 effect traits, small enemy count.

**Scale/Scope**: One compact handcrafted environment with world bounds; 2–3 distinct effect traits; a small number of enemies; one objective; complete loop playable in a single sitting. Solo learning project — no timeline, no adoption targets.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Pre-Phase-0 evaluation (2026-12-26)**:

⚠️ **The project constitution is unratified** — `.specify/memory/constitution.md` still contains only template placeholders (`[PRINCIPLE_1_NAME]`, etc.). This was already acknowledged in the gate decision (`.specify/assessments/3d-adv-game/decision.md`, strategic-fit criterion). Consequently **no formal principle gates exist to evaluate**, and there are no violations to justify. Result: **PASS (vacuous) — no ratified gates in force.**

**Action required (non-blocking)**: Run `/speckit-constitution` to ratify project principles, then re-run this check before or during implementation. Candidate principles suggested by this plan, if the project wants them: test-first for pure game logic (combo math, state machines); Apache-2.0-clean asset gate for every contribution; performance budget as a gate (720p/45fps on the reference hardware); simplicity/YAGNI (vertical-slice scope bounds).

**Post-Phase-1 re-evaluation**: see bottom of this file — unchanged (constitution still unratified; no new gates introduced by the design).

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
│   ├── renderer.ts      # three.js WebGPURenderer setup: 720p internal, AA off, pixel ratio 1
│   └── materials.ts     # TSL toon/node materials (3DS/JRPG stylized look)
├── game/
│   ├── player.ts        # Player entity + movement/attack state machines
│   ├── enemy.ts         # Enemy entity + behavior state machine (idle/patrol/chase/attack/stagger/defeated)
│   ├── combat.ts        # Hit detection, damage, just-attack chain windows
│   ├── combo.ts         # Combo tracker + trait stacking rules (pure functions, unit-tested)
│   └── traits.ts        # Data-driven effect-trait definitions (ember/frost/gale)
├── world/
│   └── environment.ts   # Single handcrafted scene: bounds, spawn point, enemy placements, objective zone
├── ui/
│   ├── hud.ts           # Health, combo/trait display, objective status
│   ├── screens.ts       # Win/lose/restart, pause, reconnect prompt
│   └── telemetry.ts     # Frame-time sampling + overlay/log (contracts/telemetry.md)
tests/
├── unit/                # Vitest: combo math, damage, state machines, deadzone/mapping
└── e2e/                 # Playwright: launch, unsupported-platform message, interactive smoke
assets/                  # .glb models, textures, audio — every file Apache-2.0-clean (research.md R8)
```

**Structure Decision**: Single frontend project (template Option 1 variant, adapted to a game). No backend, no mobile, no monorepo — the entire slice is a static site. Pure game logic (combo, combat math, state machines) is kept in `src/game/` and `src/core/` as browser-independent modules so Vitest can test them without a GPU or DOM; rendering and input are thin adapters around three.js and browser APIs. This separation is what makes the combat-feel risk (SC-004) iterable: logic is unit-tested, feel is playtested.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations — the constitution is unratified (template only), so no gates are in force. Nothing to track. (See Constitution Check above for the recommended `/speckit-constitution` follow-up.)

---

## Post-Phase-1 Constitution Re-check (2026-12-26)

Design artifacts generated: [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/) (platform-support, input-mapping, telemetry), [quickstart.md](./quickstart.md).

Re-evaluation result: **unchanged — PASS (vacuous)**. The constitution remains unratified; the Phase 1 design introduces no structure that would violate the candidate principles listed above (pure-logic modules are unit-testable; asset gate and performance budget are encoded as contracts and quickstart validation steps). Re-run this check after `/speckit-constitution` is executed.
