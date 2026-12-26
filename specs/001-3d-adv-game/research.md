# Research: Browser-Based 3D Action Adventure — Vertical Slice

**Feature**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Phase**: 0 (Outline & Research)

This document resolves every `NEEDS CLARIFICATION` from the plan's Technical Context and records best-practice research for each dependency and integration. Format per decision: **Decision / Rationale / Alternatives considered**.

---

## R1. Rendering technology / engine

**Decision**: three.js (pinned version, r18x line) with `WebGPURenderer` and TSL node materials. Platform support is gated by our own detection (see R7) *before* the renderer is created, so three.js's automatic WebGL2 fallback never silently activates on unsupported platforms.

**Rationale**:
- As of late 2026, `WebGPURenderer` is production-ready (since ~r171, refined through r186+); WebGPU is baseline across major browsers.
- Largest ecosystem, examples, and learning resources — material for a solo learning project whose primary success criterion is builder learning plus combat-feel validation.
- MIT license — compatible with the project's Apache 2.0 redistribution requirement (FR-012).
- TSL node materials support the stylized/toon look needed for the 3DS/JRPG art direction (FR-008) at low GPU cost, which matters for the Intel Iris target.
- Custom GLSL shaders are not supported in `WebGPURenderer` — avoided by design; all material work goes through TSL node materials.

**Alternatives considered**:
- **Babylon.js**: production WebGPU with strong render-bundle performance, but a heavier API surface; reported Intel integrated-graphics driver hangs and a ~20% native performance gap on iGPUs are direct risks to our target hardware (SC-002).
- **PlayCanvas**: engine is MIT and web-first, but WebGPU is opt-in and still maturing; the hosted editor is commercial, which cuts against the fully-open-source learning goal.
- **Raw WebGPU (no engine)**: maximum learning, but building engine + game simultaneously is a severe scope-blowout risk while combat feel (SC-004) is already the slice's core open risk. Rejected for this slice; may be revisited for a future learning iteration.

## R2. Language

**Decision**: TypeScript (strict mode), compiled via the build tool (R3).

**Rationale**: Type safety pays for itself in state machines (player/enemy/game states), the combat data structures, and input mapping tables — the exact areas where this slice's complexity lives. Catches errors at build time instead of in the browser during playtests.

**Alternatives considered**:
- **Plain JavaScript (ES modules)**: less setup, but no type safety as the codebase grows; rejected for a project expected to iterate over many sessions.

## R3. Build tooling

**Decision**: Vite (dev server + production build), with `vite.config.ts` and standard `tsconfig.json` (strict).

**Rationale**: De-facto standard for three.js/TypeScript web projects; fast HMR shortens the playtest iteration loop (critical for tuning combat feel); TypeScript support is first-class; static production output suits free static hosting.

**Alternatives considered**:
- **No-build (import maps + CDN)**: zero tooling, but poor dev experience and dependency management for a project of this size; rejected.
- **webpack / Parcel**: slower or less standard in the three.js ecosystem; rejected.

## R4. Testing strategy

**Decision**: Two layers —
1. **Vitest** for unit tests of pure game logic: damage calculation, hit detection, just-attack chain windows, state-machine transitions, input mapping/deadzone functions. (Trait stacking math — R6 below — is **deferred** with the trait system per the 2026-12-26 rescope.) No browser needed; runs in CI anywhere.
2. **Playwright** (Chromium channel) for end-to-end smoke tests: page load, unsupported-platform message (FR-009), reach interactive gameplay state. Launched with GPU flags: `--enable-gpu`, `--use-angle=vulkan`, `--enable-unsafe-webgpu`, `--ignore-gpu-blocklist` (headless WebGPU on Linux may also need `xvfb`).

**Rationale**: The combat math (damage, chain windows — and, when the trait system resumes, the combo stacking rules of FR-005) and state machines are pure logic and cheap to test thoroughly. Full frame-rate validation (SC-002) **cannot** be automated meaningfully in headless CI — it must be measured on the real Intel Iris target hardware (see quickstart.md); CI e2e proves launch/flow, hardware sessions prove performance.

**Alternatives considered**:
- **Jest**: slower and less native to a Vite project; rejected.
- **Manual testing only**: insufficient — combat math and state transitions regress silently without automated unit tests; rejected.

## R5. Controller input (Xbox controller)

**Decision**: W3C Gamepad API, `standard` mapping, polled every frame via `navigator.getGamepads()`; **radial deadzone** (~0.15, tunable) with range rescaling after deadzone; hot-plug handled via `gamepadconnected`/`gamepad disconnected` events → pause + reconnect prompt (spec edge case); keyboard/mouse fallback always available (spec assumption).

**Rationale**: Radial (magnitude-based) deadzones avoid the "square deadzone" diagonal problem and are the console-quality standard; rescaling preserves full-deflection responsiveness. Per-frame polling minimizes input latency — the core combat-feel risk (SC-004). The `standard` mapping gives consistent Xbox button/axis indices across Chromium.

**Alternatives considered**:
- **Per-axis deadzones**: cause diagonal dead spots and unnatural movement feel; rejected.
- **Gamepad API extensions (e.g., dual-rumble via `GamepadHapticActuator`)**: feature-detect and use if present for hit feedback, but never required; not a decision blocker — deferred to implementation.

## R6. Combo / effect-trait system design (resolves FR-005's deferred rules)

> ⏸️ **DEFERRED — trait-system (2026-12-26)**: FR-005 and US2 scenario 3 are **deferred, not deleted** — this slice's combat is completable with a basic attack only (spec Rescope note). The dedicated trait-system assessment (`.specify/assessments/trait-system/`) is **SUSPENDED** (suspension record in its `research.md`; addendum in its `decision.md`) and stands as the **future design source** — its recorded recommendation is **Option B: Primer & Compound States**. The former research task T019 is retired/deferred with the system (tasks.md Deferred work). The section below is retained as a provisional historical record; the proposed trait names `ember` / `frost` / `gale` remain **INVALID** (rejected 2026-12-26 as too derivative of Genshin Impact) — do not implement them. When the trait system resumes, re-attach from the suspended assessment's handoff and rewrite this section to match. **Not deferred**: the just-attack chain timing at the end of this section belongs to the parent combat system (FR-003) and remains in slice scope.

**Decision** (provisional historical record — deferred per the banner above): Data-driven trait definitions plus a combo tracker with an explicit stacking rule. Proposed default ruleset (initial values, tunable during implementation):

- **Trait set (3 distinct traits, per spec assumption)** — **NAMES INVALID (2026-12-26), set deferred with the trait system** (future design source: suspended trait-system assessment, Option B — Primer & Compound States):
  - ~~`ember`~~ — sourced from heavy attack type; effect: burn (damage over time).
  - ~~`frost`~~ — sourced from weapon; effect: slow (movement/attack speed reduction).
  - ~~`gale`~~ — sourced from air attack type; effect: launch/knock-up.
- **Combo tracker**: records the trait sequence of hits within a combo window (timer resets on each hit; combo ends when the window expires).
- **Stacking rule (proposed default)**:
  - Each **distinct** trait in the current combo amplifies all trait effects: potency multiplier = `1 + 0.25 × (distinctTraits − 1)`.
  - Repeating the **same** trait adds stacks at diminishing returns: stack *n* potency = base × `0.5^(n−1)` (second stack half, third quarter, …) — repeating one trait never matches chaining distinct traits (FR-005 requirement).
  - At 3 distinct traits, a bonus "resonance" burst effect triggers once per combo. **(PROVISIONAL — deferred with the trait system, 2026-12-26)**
- Just-attack timing (PSO2 inspiration): attack input buffered during the active/recovery frames of the current attack chains into the next combo step if pressed within the chain window.

**Rationale**: Keeps the design surface small (3 traits) while provably satisfying FR-005 ("stacked or amplified beyond repeating a single trait"); data-driven definitions let tuning happen without code changes; pure functions for the math make it unit-testable (R4).

**Alternatives considered**:
- **Genshin-style elemental reaction matrix** (trait A + trait B → specific named reaction): richer but multiplies design/test surface (3 traits → 3 pairwise reactions + rotations); rejected for the slice — the spec explicitly warns against growing the combat design surface.
- **Hard-coded combo logic**: rejected; data-driven definitions are cheap and keep tuning out of code.

## R7. Platform support detection (FR-001 / FR-009)

**Decision**: Explicit detection gate at bootstrap, before renderer creation:
1. **WebGPU**: `navigator.gpu` present (and `requestAdapter()` returns non-null).
2. **Chromium**: User-Agent Client Hints (`navigator.userAgentData.brands` contains a Chromium brand) with `navigator.userAgent` fallback.
3. **Linux**: `navigator.userAgentData.platform === 'Linux'` (UA fallback: `Linux` in UA string).

Any check fails → render a clear requirements message ("Chromium on Linux with WebGPU required") instead of the game (US1 scenario 2). No silent WebGL fallback.

**Rationale**: The spec defines Chromium-on-Linux+WebGPU as the *only* supported platform and requires a clear message otherwise; engine-level automatic fallbacks would violate this, so detection must be ours and must run first.

**Alternatives considered**:
- **Feature-detect only WebGPU, allow everything else**: rejected — spec explicitly scopes support to Chromium on Linux and requires messaging for non-Chromium/non-Linux.
- **Block on `requestAdapter()` failure only**: insufficient — a non-Chromium browser could pass adapter checks while remaining out of support scope.

## R8. Asset pipeline and art direction (FR-008 / FR-012)

**Decision**:
- **Models**: glTF 2.0 binary (`.glb`), low-poly, handcrafted or AI-toolled from permissive sources.
- **Materials**: TSL toon/node materials (stylized 3DS/JRPG look); small textures (PNG/JPEG, ≤512²) — no heavy PBR texture sets.
- **Audio**: WebAudio API; ogg/mp3 assets.
- **Licensing gate**: every asset (including AI-toolled) must satisfy the constitution's Apache-2.0 Clean principle (see `LICENSE` at repo root). Sourcing specifics (authoritative for asset provenance): per the resolved assessment research (2026-12-26), prefer local open-source models (MIT/Apache-2.0, e.g. TRELLIS.2, Hunyuan3D); hosted tools evaluated individually (Adobe Firefly / OpenAI acceptable as of 2026; **avoid Midjourney free tier and Bing Image Creator**); human curation/modification of AI outputs recommended; disclose AI assistance in project docs.

**Rationale**: Low-poly + toon shading + small textures is both the target art direction (FR-008) and the performance strategy for Intel Iris integrated graphics (SC-002): few draw calls, cheap fragment cost, no shadow-map expense (use blob shadows if needed).

**Alternatives considered**:
- **Fully procedural geometry**: zero asset license risk but caps the art-direction learning goal; rejected as the sole source (may supplement).
- **Asset-store PBR packs**: license ambiguity plus GPU cost incompatible with the Iris target; rejected.

## R9. Storage / persistence

**Decision**: No game-state persistence. Optional `localStorage` for settings only (e.g., deadzone tuning, volume) — defer even this until requested (YAGNI).

**Rationale**: The slice is a one-sitting loop with clean restart (FR-007); nothing in the spec requires saves. Restart = full in-memory reset.

**Alternatives considered**:
- **IndexedDB save system**: rejected — out of scope for a vertical slice.

## R10. Performance strategy for the reference hardware target (SC-002)

**Decision**:
- Fixed internal render resolution 1280×720, CSS-upscaled to the window; `antialias: false`; pixel ratio capped at 1.
- Low-poly assets, toon materials, merged/instanced geometry to minimize draw calls; no real-time shadow maps (blob shadows).
- On-screen frame-time telemetry (see contracts/telemetry.md) to record evidence on the target hardware.
- Environment note: Chromium on Linux may default to conservative/software rendering; users may need Vulkan flags (`--enable-vulkan`, ANGLE-Vulkan) for full acceleration on Iris Xe. Document in quickstart; record results as evidence, not blockers (spec edge case).

**Rationale**: Every choice targets the fragment/draw-call budget of an Iris Xe iGPU; the spec explicitly treats below-target results on lower-end hardware as evidence, not blockers.

**Alternatives considered**:
- **Dynamic resolution scaling**: adds complexity and undermines the fixed 720p evidence target; rejected for the slice.
- **WebGL2 instead of WebGPU**: rejected — FR-001 mandates WebGPU.

---

## Summary of resolved unknowns

| Technical Context field | Resolution |
|---|---|
| Language/Version | TypeScript (strict), via Vite (R2, R3) |
| Primary Dependencies | three.js `WebGPURenderer` + TSL; Vite; Vitest; Playwright (R1, R3, R4) |
| Storage | None (optional localStorage settings deferred) (R9) |
| Testing | Vitest (unit) + Playwright Chromium e2e with GPU flags (R4) |
| Target Platform | Chromium on Linux, WebGPU only, explicit detection gate (R7) |
| Project Type | Frontend-only web game (static site) |
| Performance Goals | 720p, 45 fps, AA off on Intel Iris Xe (R10) |
| Constraints | Constitution Apache-2.0 Clean principle; spec FR-010/FR-011; input primary per R5; sourcing per R8 |
| Scale/Scope | 1 compact environment, small enemy count, one-sitting loop, basic-attack-only combat (3-trait combo system ⏸️ deferred per R6, 2026-12-26 rescope) |
