# Research: Browser-Based 3D Action Adventure — Slice 1

**Feature**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Phase**: 0 (Outline & Research)

This document resolves every `NEEDS CLARIFICATION` from the plan's Technical Context and records best-practice research for each dependency and integration. Format per decision: **Decision / Rationale / Alternatives considered**. Scope excluded from this slice is recorded in the 2026-12-26 addendum to `.specify/assessments/3d-adv-game/decision.md` and is not restated here.

---

## R1. Rendering technology / engine

**Decision**: three.js (r18x line) with `WebGPURenderer` and TSL node materials. This document owns the line choice; the **current pinned version is authored in [README.md](../../../README.md) §3** (authoritative home for tooling versions; recorded in `package.json` + lock file at project setup). Platform support is gated by our own detection (see R6) *before* the renderer is created, so three.js's automatic WebGL2 fallback never silently activates on unsupported platforms.

**Rationale**:
- As of late 2026, `WebGPURenderer` is production-ready (since ~r171, refined through r186+); WebGPU is baseline across major browsers.
- Largest ecosystem, examples, and learning resources — material for a solo learning project whose primary success criterion is builder learning plus technical validation.
- MIT license — compatible with the project's Apache 2.0 redistribution requirement (FR-009).
- TSL node materials support stylized looks at low GPU cost, which matters for the reference hardware target (spec FR-005/SC-002); the full art direction arrives with the environment slice.
- Custom GLSL shaders are not supported in `WebGPURenderer` — avoided by design; all material work goes through TSL node materials.

**Alternatives considered**:
- **Babylon.js**: production WebGPU with strong render-bundle performance, but a heavier API surface; reported Intel integrated-graphics driver hangs and a ~20% native performance gap on iGPUs are direct risks to our target hardware (SC-002).
- **PlayCanvas**: engine is MIT and web-first, but WebGPU is opt-in and still maturing; the hosted editor is commercial, which cuts against the fully-open-source learning goal.
- **Raw WebGPU (no engine)**: maximum learning, but building engine + game simultaneously is a severe scope-blowout risk. Rejected for this slice; may be revisited for a future learning iteration.

## R2. Language

**Decision**: TypeScript (strict mode), compiled via the build tool (R3).

**Rationale**: Type safety pays for itself in state machines (player/enemy/game states), combat data structures, and input mapping tables — the exact areas where this slice's complexity lives. Catches errors at build time instead of in the browser during playtests.

**Alternatives considered**:
- **Plain JavaScript (ES modules)**: less setup, but no type safety as the codebase grows; rejected for a project expected to iterate over many sessions.

## R3. Build tooling

**Decision**: Vite (dev server + production build), with `vite.config.ts` and standard `tsconfig.json` (strict).

**Rationale**: De-facto standard for three.js/TypeScript web projects; fast HMR shortens the playtest iteration loop; TypeScript support is first-class; static production output suits free static hosting.

**Alternatives considered**:
- **No-build (import maps + CDN)**: zero tooling, but poor dev experience and dependency management for a project of this size; rejected.
- **webpack / Parcel**: slower or less standard in the three.js ecosystem; rejected.

## R4. Testing strategy

**Decision**: Two layers —
1. **Vitest** for unit tests of pure game logic: hit detection, damage, state-machine transitions, input mapping/deadzone functions, telemetry sampling math. No browser needed; runs in CI anywhere.
2. **Playwright** (Chromium channel) for end-to-end smoke tests: page load, unsupported-platform message (FR-006), reach interactive gameplay state. Launched with the GPU flags listed in [README.md](../../../README.md) §4 (this decision, R4, owns the flag choice; the README owns the current operational list; headless WebGPU on Linux may also need `xvfb`, see README §4).

**Rationale**: The combat math and state machines are pure logic and cheap to test thoroughly. Full frame-rate validation (SC-002) **cannot** be automated meaningfully in headless CI — it must be measured on the reference hardware defined in spec FR-005 (see quickstart.md); CI e2e proves launch/flow, hardware sessions prove performance.

**Alternatives considered**:
- **Jest**: slower and less native to a Vite project; rejected.
- **Manual testing only**: insufficient — combat math and state transitions regress silently without automated unit tests; rejected.

## R5. Controller input (Xbox controller)

**Decision**: W3C Gamepad API, `standard` mapping, polled every frame via `navigator.getGamepads()`; **radial deadzone** (default `0.15`, *(tunable)*) with range rescaling after deadzone; hot-plug handled via `gamepadconnected`/`gamepaddisconnected` events → connect/reconnect prompt (spec edge cases). The Xbox controller is the only input device in this slice (spec assumptions); keyboard/mouse fallback arrives with the combat-system slice.

**Rationale**: Radial (magnitude-based) deadzones avoid the "square deadzone" diagonal problem and are the console-quality standard; rescaling preserves full-deflection responsiveness. Per-frame polling minimizes input latency. The `standard` mapping gives consistent Xbox button/axis indices across Chromium.

**Alternatives considered**:
- **Per-axis deadzones**: cause diagonal dead spots and unnatural movement feel; rejected.
- **Gamepad API extensions (e.g., dual-rumble via `GamepadHapticActuator`)**: feature-detect and use if present for hit feedback, but never required; not a decision blocker — deferred to implementation.

## R6. Platform support detection (FR-001 / FR-006)

**Decision**: Explicit detection gate at bootstrap, before renderer creation:
1. **WebGPU**: `navigator.gpu` present (and `requestAdapter()` returns non-null).
2. **Chromium**: User-Agent Client Hints (`navigator.userAgentData.brands` contains a Chromium brand) with `navigator.userAgent` fallback.
3. **Linux**: `navigator.userAgentData.platform === 'Linux'` (UA fallback: `Linux` in UA string).

Any check fails → render a clear requirements message ("Chromium on Linux with WebGPU required") instead of the game (US1 scenario 2). No silent WebGL fallback.

**Rationale**: The spec defines Chromium-on-Linux+WebGPU as the *only* supported platform and requires a clear message otherwise; engine-level automatic fallbacks would violate this, so detection must be ours and must run first.

**Alternatives considered**:
- **Feature-detect only WebGPU, allow everything else**: rejected — spec explicitly scopes support to Chromium on Linux and requires messaging for non-Chromium/non-Linux.
- **Block on `requestAdapter()` failure only**: insufficient — a non-Chromium browser could pass adapter checks while remaining out of support scope.

## R7. Asset pipeline and licensing (FR-009)

**Decision**:
- **This slice**: placeholder geometry generated in code; any committed asset files must pass the licensing gate below.
- **Models** (future slices): glTF 2.0 binary (`.glb`), low-poly, handcrafted or AI-toolled from permissive sources.
- **Licensing gate**: every asset (including AI-toolled) must satisfy the constitution's Apache-2.0 Clean principle (see `LICENSE` at repo root). Sourcing specifics (authoritative for asset provenance): per the resolved assessment research (2026-12-26), prefer local open-source models (MIT/Apache-2.0, e.g. TRELLIS.2, Hunyuan3D); hosted tools evaluated individually (Adobe Firefly / OpenAI acceptable as of 2026; **avoid Midjourney free tier and Bing Image Creator**); human curation/modification of AI outputs recommended; disclose AI assistance in project docs.

**Rationale**: Placeholder geometry keeps slice 1 free of asset-license risk while proving the render path; the gate above is recorded now so every future asset enters through it.

**Alternatives considered**:
- **Asset-store PBR packs**: license ambiguity plus GPU cost incompatible with the reference hardware target (spec FR-005); rejected.

## R8. Storage / persistence

**Decision**: No game-state persistence. Optional `localStorage` for settings only (e.g., deadzone tuning, volume) — defer even this until requested (YAGNI).

**Rationale**: Nothing in the slice-1 spec requires saves.

**Alternatives considered**:
- **IndexedDB save system**: rejected — out of scope for a vertical slice.

## R9. Performance strategy for the reference hardware target (SC-002)

**Decision**:
- Fixed internal render resolution and antialiasing per spec FR-005 (authoritative home for these values); CSS-upscaled to the window; pixel ratio capped at 1.
- Low-poly placeholder geometry, merged/instanced where trivial; no real-time shadow maps.
- On-screen frame-time telemetry (see contracts/telemetry.md) to record evidence on the target hardware.
- Environment note: Chromium on Linux may default to conservative/software rendering; users may need the Vulkan flags listed in [README.md](../../../README.md) §5 for full acceleration on the reference hardware (spec FR-005). Document in quickstart; scope and failure handling per the spec's frame-rate edge case (spec.md Edge Cases).

**Rationale**: Every choice targets the fragment/draw-call budget of the reference hardware defined in spec FR-005; scope and failure handling for below-target results are owned by the spec's frame-rate edge case (spec.md Edge Cases).

**Alternatives considered**:
- **Dynamic resolution scaling**: adds complexity and undermines the fixed-resolution evidence target per spec FR-005; rejected for the slice.
- **WebGL2 instead of WebGPU**: rejected — FR-001 mandates WebGPU.

---

## Summary of resolved unknowns

| Technical Context field | Resolution |
|---|---|
| Language/Version | TypeScript (strict), via Vite (R2, R3) |
| Primary Dependencies | three.js `WebGPURenderer` + TSL (exact pin at setup, R1); Vite; Vitest; Playwright (R3, R4) |
| Storage | None (optional localStorage settings deferred) (R8) |
| Testing | Vitest (unit) + Playwright Chromium e2e with GPU flags (R4) |
| Target Platform | Chromium on Linux, WebGPU only, explicit detection gate (R6) |
| Project Type | Frontend-only web game (static site) |
| Performance Goals | Per spec FR-005/SC-002; strategy in R9 |
| Constraints | Constitution Apache-2.0 Clean principle; spec FR-007/FR-008; input per R5; sourcing per R7 |
| Scale/Scope | 1 minimal placeholder arena, 1 passive placeholder enemy, basic attack only (spec FR-002/FR-003) |

---

## Amendment log

- **2026-12-26** — What changed: R1's pointer to "README.md §3
  (authoritative home for tooling versions)" is superseded; that home was
  removed (constitution 2.0.0 deleted the tooling-versions clause, and the
  README section was deleted the same day). Why: constitution 2.0.0–2.2.0
  removed the file-specific version-home clause and added research
  documents to Principle II's point-in-time exception, so this entry
  records the version facts as they stood at writing time. *(Superseded
  rule: per constitution v2.5.0, research documents under `specs/` are
  living documents and MAY be edited directly.)* Snapshot: the
  three.js requirement was the **r18x line** (R1 decision above), with
  `WebGPURenderer` production-readiness data points of ~r171 through r186+
  (R1 rationale); no exact pin existed at writing time — the README row's
  "exact pin recorded in this row" claim was never true in any revision.
  Authoritative current source for the exact pin when chosen: `package.json`
  + lock file, recorded at project setup.
