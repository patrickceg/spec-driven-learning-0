# Research — Town Outskirts Exploration Loop

**Feature**: `004-town-outskirts-loop` | **Phase**: 0 (`/speckit-plan`) | **Date**: 2026-12-27

This document resolves the technical unknowns left open by the spec and plan Technical Context. All requirement values remain owned by their authoritative homes (spec FRs; `docs/game-feel-specialist-agent/slice-feel-targets.md` §1/§3 for feel numbers; `docs/map-designer-agent/slice-map-size-recommendation.md` v2 for dimensions/layout — its §3.5 budget is a design reference only; 001 spec FR-004 for input mapping only) — this document records *implementation approach* decisions only, per constitution Principle II.

---

## R1. Relationship to the 001 codebase — replace the encounter wiring

**Decision**: This slice rewires `src/main.ts` to boot the town-outskirts loop instead of the 001 arena encounter. The 001 encounter-specific modules — `src/game/enemy.ts`, `src/game/combat.ts`, `src/world/arena.ts` — are **removed** from the build in this slice's tasks. Inherited and extended: `src/core/` (loop, state, events), `src/platform/detect.ts`, `src/input/` (extended), `src/render/renderer.ts`, `index.html`, all build/test config. `src/ui/telemetry.ts` is removed with its unit/e2e tests (performance validation is exempt this slice — R10); `src/ui/prompts.ts` is retained as inherited wiring but is not a requirement (spec.md Clarifications).

**Rationale**: Spec FR-024 states this slice MUST NOT include combat encounters and enemy AI — leaving the 001 encounter wired would violate it. Keeping the modules present but unwired would retain dead code, which Principle V (YAGNI) and repo hygiene forbid. The 001 spec artifacts (`specs/001-3d-adv-game/`) are edited in place to match (tasks.md T037) — deleted requirements, structure entries, tasks and the telemetry contract — because git revisions already hold the history and stale documents only mislead the next reader. The removed code itself is recoverable from git. The platform gate, game loop, state machine, event bus, input lifecycle, renderer setup, and prompt wiring carry forward unchanged or extended; connection-lifecycle prompt behavior rides along in the inherited code but is **not a requirement or validation target** this slice (spec.md Clarifications).

**Alternatives considered**:
- *Keep 001 content selectable via a scene/menu selector* — rejected: no menu requirement exists (YAGNI), FR-024 excludes combat from this slice, and a selector adds UI scope nowhere requested.
- *Keep the modules unwired "for later"* — rejected: dead code; any future combat slice re-derives from its own spec (Spec-Driven Development, Principle I).

---

## R2. Terrain and collision approach — analytic height function + analytic colliders, no physics engine

**Decision**: Ground height is an analytic function `terrainHeight(x, z)` (piecewise: bowl floor, stream channel, river channel, terrace, cliff, ledge) evaluated by the movement code each frame; solid obstacles (boiler, ford stones, lift platform, town wall, boundary banks) are a small list of analytic colliders (AABBs / cylinders / oriented boxes) with simple push-out resolution. **No physics engine** (no cannon-es/rapier/ammo).

**Rationale**:
- The spec's movement model is fully kinematic and exactly decidable (air speed locked at takeoff, fixed jump impulse, wade speed) — a general physics engine adds nondeterminism and tuning surface that would fight the spec's exact margin arithmetic (map-doc v2 §3.2: every margin is "verifiable arithmetic, not estimation").
- Test-First (Principle III): an analytic height function and collider list are pure TypeScript, unit-testable in Vitest without a GPU or DOM — a physics engine would push logic into a binary dependency.
- Performance budget (map-doc v2 §3.5, Intel Iris Xe): no physics middleware cost; collision is a handful of analytic tests per frame.
- YAGNI: the slice needs exactly ground-following, wall push-out, one moving platform, and wade-depth detection — all trivial analytically.

**Alternatives considered**:
- *three.js raycasting against merged terrain meshes* — rejected: raycasts against merged chunk meshes are slower, less exact at edges (ford stone gaps ≤ 0.7 m need forgiving, deterministic collision), and harder to unit-test.
- *cannon-es / rapier* — rejected: adds a dependency, nondeterministic contact resolution, and wasm/binary size against the Iris Xe budget; the spec's movement model doesn't need rigid-body dynamics.

**Consequences**: the terrain module must expose `terrainHeight(x, z)`, a wade-depth query (for the 1.0 m/s wade rule), and the collider list; the ledge (+7 m) and cliff top (+12 m) are height-function regions, so "unreachability" is enforced by the jump math itself (margins per map-doc v2 §3.2), not by invisible walls — consistent with FR-008.

---

## R3. Lift as a kinematic moving platform with manual parenting

**Decision**: The lift is a kinematic platform: its position is a pure function of elapsed time since activation (1.0 m/s with 0.5 s ease-in/ease-out per the DECIDED numbers). While the player is grounded on the platform, the player's position is parented by adding the platform's per-frame delta to the player position; the player keeps full input control and can step off anytime. Jumping while riding adds the platform's current vertical velocity to the jump velocity (spec clarification; unit-tested only). One-shot behavior: the lift rises once and stays at the top (spec clarification; FR-014).

**Rationale**: manual kinematic parenting is ~30 lines, exactly matches the DECIDED feel numbers, keeps the player controller authoritative (no physics-engine platform riding quirks), and is fully unit-testable (R2 consequence). The one-shot state machine lives in the slice state (R9).

**Alternatives considered**:
- *Physics-engine kinematic platform* — rejected with R2.
- *Cutscene-style scripted ride* — rejected by director ruling #3 (player keeps control; spec FR-014).

---

## R4. Camera — custom drone follow rig, no camera middleware

**Decision**: A small custom camera rig module (`src/render/camera.ts`) implements the DECIDED camera exactly: fixed offset behind/above the player, fixed pitch, yaw-only orbit from the right stick (max rate + input ramp), critically-damped position spring (~0.2 s time constant), speed-scaled look-ahead (≤ 1.5 m), vFOV 50°. **No camera collision/occlusion handling** (FR-017 — accepted limitation, documented in spec edge cases).

**Rationale**: the DECIDED parameter set is small and fully pinned; a custom rig is pure math (unit-testable: spring response, orbit rate ramp, look-ahead scaling) and adds no dependency. Camera middleware (e.g. three.js addons with collision) would implement features this slice explicitly excludes (FR-017, FR-024).

**Alternatives considered**:
- *three.js addon cameras / postprocessing camera rigs* — rejected: they target collision/occlusion features excluded this slice; YAGNI.

---

## R5. Character, props, and world geometry — all generated in code, caricatured proportions

**Decision**: Every visual is generated in code from three.js primitives (boxes, cylinders, spheres, cones, lathes) with flat-color TSL node materials: the player character (1.7 m capsule logic + caricatured visual with oversized head ~1/3 height and high-contrast kit per the storyboard's visual grammar), the waystation device (oversized boiler, pipes, gauge, valve wheel with cyan signature ring), ford stones, lift platform, terrain meshes (built from the R2 height function), boundary terrain (cliff, river banks, town wall/rooftops), and the visible world surface in `src/world/terrain-mesh.ts` (bowl floor, cliff strata, river trough and bank edge, town band), and the vista backdrop ring. **No external model/texture assets**; no glTF pipeline.

**Rationale**: consistent with 001 research.md R7 (placeholder geometry generated in code, Apache-2.0 clean); guarantees Principle IV compliance by construction (nothing license-encumbered can enter); keeps the repo asset-free; the storyboard's style (flat fills, vibrant colors, caricatured proportions) is explicitly a readability grammar achievable with primitives. Art direction authority remains `docs/concept-artist-agent/loop-storyboard-notes.md` (referenced, not restated).

**Alternatives considered**:
- *Authored glTF/OBJ assets* — rejected: adds an asset pipeline, licensing surface (Principle IV), and load complexity; YAGNI for a prove-the-loop slice.
- *Procedural textures* — rejected for now: flat colors per the storyboard's YAGNI note; can be added later behind the same material interface.

---

## R6. Effects — code-generated sprite/quad particles, restrained chain

**Decision**: All feedback effects are code-generated: landing dust puff (2–4 particles), activation chain (gauge needle sweep implemented as a rotating mesh; 6–8 steam puffs as billboard sprites; one 0.4 s cyan pressure-burst ring as an expanding ring quad; lift cyan emissive edge strip as a material emissive swap), the valve's cyan signature ring (pulsing ring mesh + one button-glyph sprite), and walk/run procedural animation in `src/game/character-visual.ts` (limb swing driven by actual speed — no foot-sliding, FR-018). No particle-system library.

**Rationale**: the DECIDED chain is ~10 particles + one ring quad + one emissive swap (map-doc v2 §3.6 — negligible against the Iris Xe budget); a particle library is YAGNI. Procedural limb animation satisfies FR-018 (playback scales with actual speed) without skeletal animation assets (R5). The in-range cue is a glyph sprite in-world, not DOM text (keeps the ASVS safe-DOM surface minimal and matches "no text" FR-012).

**Alternatives considered**:
- *three.js points/sprite particle addons* — rejected: sufficient alone, but a library wrapper adds no value over ~50 lines of quad billboarding.
- *Skeletal animation (glTF + AnimationMixer)* — rejected with R5.

---

## R7. Input extensions — right stick orbit, jump, interact; 001 lifecycle inherited

**Decision**: Extend `src/input/gamepad.ts` and `src/input/mapping.ts` (data tables, unit-tested as in 001): left stick → camera-relative movement (radial deadzone 0.15, linear mapping per DECIDED); right stick X → camera yaw orbit; one button → jump; one button → interact. The 001 gamepad lifecycle is inherited for input handling per spec FR-003: poll every frame, first `standard`-mapping pad, input resumes on reconnect. Connection-lifecycle **prompts** (connect when absent, reconnect on mid-session disconnect) are not requirements this slice (spec.md Clarifications, session 2026-12-27) — the inherited prompt code may remain but is not validated. Camera-relative movement means the movement vector is rotated by camera yaw before being applied (R4 rig exposes yaw).

**Rationale**: the 001 input module already implements polling, deadzone, hot-plug, and prompts — extending it preserves the inherited FR-004 input behavior; prompt behavior is no longer a requirement (spec.md Clarifications). Mapping tables stay data in `mapping.ts` so the unit-test integrity checks (every action bound, no orphan indices) carry forward.

**Alternatives considered**:
- *Keyboard/mouse fallback* — rejected: out of scope (001 contract §1 notes it arrives with a later slice; spec FR-003 inherits Xbox-controller-only).
- *Gamepad API helper library* — rejected: browser-native API suffices (001 precedent).

**Button assignments** (recorded here as the proposal; final table lives in [contracts/input-mapping.md](./contracts/input-mapping.md)): jump = A (button 0), interact = X (button 2), camera orbit = right stick X (axis 2). A was the 001 attack button; with combat removed (R1) it is free.

---

## R8. Testing strategy — unit-first, synthetic-gamepad e2e, documented manual exceptions

**Decision**:
- **Unit (Vitest, browser-independent modules)**: movement math (walk/run speeds, accel/decel, camera-relative rotation), jump arc (height/airtime/distances at walk and run, air-speed lock, coyote time, jump buffer), boundary margin arithmetic (SC-006), terrain height function and wade depth, collider push-out (incl. ford stone gaps), lift kinematics and player parenting (incl. jump-velocity influence — unit-test-only per spec clarification), valve interact range/trigger/no-control-lock, activation chain timing, slice state machine transitions, camera math (spring, orbit ramp, look-ahead), input mapping/deadzone, world-surface generation (`buildTerrainSurface` samples `Terrain.terrainHeight`), character pose rate math (rate = speed / strideLength, no foot-sliding), backdrop builder bounds.
- **E2E (Playwright Chromium, GPU flags per README §4)**: (a) launch smoke — platform gate, canvas renders, `playing` state (001 pattern, `window.__gameState` hook; the no-pad connect prompt assertion is dropped — out of scope per spec.md Clarifications); (b) frame-1 composition smoke — `window.__slice` test hook exposes the waystation lift/boiler screen-projected visibility so e2e can assert the POI renders on frame 1 without input (SC-001); (c) **full scripted loop** — a synthetic gamepad stub installed via Playwright `addInitScript` (overriding `navigator.getGamepads`) drives the player from spawn along the path, across the stream, to the valve, triggers interact, and rides the lift, asserting slice-state transitions via `window.__slice`.
- **Manual exceptions (documented per Principle III)**: visual readability pixel measurements (SC-001/SC-007/SC-008: ~78 px tower, ~31 px boiler, ~69 px character at 720p) — manual visual validation with screenshots; feel validation (walk pacing, jump-arc readability, activation strength, ford-stone tolerance) per the spec's pre-playtest-targets assumption.
- **Out of scope entirely (spec.md Clarifications, session 2026-12-27)**: controller connection-lifecycle prompt validations (no-pad connect prompt, disconnect/reconnect), reload-reset validation (former FR-028), and performance validation (former FR-019/SC-005) — no automated or manual tests are planned for these.

**Rationale**: the synthetic gamepad stub gives true end-to-end coverage of the loop (the spec's four user stories) in CI without physical hardware, going beyond 001's smoke-only e2e; all game logic remains unit-tested per Test-First. The stub overrides only `navigator.getGamepads` in the test browser — production code is untouched (the hook surface is the same `window.__gameState`/`window.__slice` pattern 001 established).

**Alternatives considered**:
- *001-style smoke-only e2e + manual everything* — rejected: the loop's value is the end-to-end chain; a scripted e2e catches wiring regressions (input → movement → valve → lift) that unit tests cannot.
- *Playwright's real gamepad support* — none exists; the stub is the standard technique.

---

## R9. Slice state — in-memory state machine, no persistence

**Decision**: A `src/slice/state.ts` module holds the slice state machine: valve (`unturned → turning (~1.0 s auto-spin) → turned`), activation chain (timed sequence per the DECIDED chain), lift (`bottom → rising → top`, one-shot). All state is in-memory; **nothing is written to `localStorage`, cookies, or any store** (save/persistence systems are out of scope per FR-024) — a page reload naturally resets everything by construction, though this reset is not a validated requirement (spec.md Clarifications). State transitions publish events on the 001 event bus (`valveActivated`, `liftArrived`) for the render/effects layers.

**Rationale**: persistence is out of scope (FR-024); the simplest implementation is the absence of any persistence code (YAGNI), which also keeps the ASVS surface unchanged (no browser-stored settings trigger). The state machine is pure TypeScript — unit-testable transition-by-transition.

**Alternatives considered**:
- *`localStorage` with a "reset on load" flag* — rejected: pointless complexity; absence of persistence satisfies the out-of-scope bound exactly.
- *URL-hash state* — rejected: same, plus ASVS surface.

---

## R10. Performance strategy — static merging, fog, blob shadows, budget references

**Decision**: Follow the map-doc v2 §3.5 budget as a **design guardrail only** (referenced, not restated; performance validation is exempt this slice per spec.md Clarifications — former FR-019/SC-005): static geometry merged into a small number of chunked meshes at build/boot time; fog cutoff per the map doc; blob shadows only (no shadow maps); backdrop as a low-poly ring; effects per R6 (negligible particle count). Frame-time telemetry is **removed** (T002) — with performance validation exempt there is no requirement behind the sampling code, and untested code is dead weight (Principle V). If a build exceeds budget, the first lever is backdrop LOD / fog distance, not slice size (director ruling #6).

**Rationale**: the budget's authoritative home is the map doc (Principle II); the implementation levers (static merging, fog, blob shadows) are the standard three.js techniques that 001's research R9 already established for the reference hardware, extended to the larger scene.

**Alternatives considered**:
- *Dynamic streaming/chunking* — rejected: explicitly out of scope (spec FR-024: "streaming/chunking beyond static mesh merging").
- *Shadow maps* — rejected: budget says blob shadows only.

---

## Resolved unknowns summary

| Unknown (from Technical Context) | Resolution |
|---|---|
| Relation to 001 code | R1 — rewire main; remove enemy/combat/arena modules |
| Physics / collision | R2 — analytic height function + colliders, no engine |
| Moving platform | R3 — kinematic lift, manual parenting |
| Camera implementation | R4 — custom rig, no middleware, no collision (FR-017) |
| Assets / character / props | R5 — all code-generated primitives, caricatured |
| Effects / animation | R6 — code-generated sprites/quads, procedural limbs |
| Input extensions | R7 — extend 001 gamepad module; A=jump, X=interact, right stick=orbit |
| Testing | R8 — Vitest unit + synthetic-gamepad Playwright e2e + documented manual exceptions |
| Storage | R9 — none (FR-024 out-of-scope); in-memory state machine |
| Performance | R10 — map-doc §3.5 budget as design guardrail only (validation exempt); merging/fog/blob shadows |

No NEEDS CLARIFICATION items remain.
