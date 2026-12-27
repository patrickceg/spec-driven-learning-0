# Tasks: Town Outskirts Exploration Loop

**Input**: Design documents from `/specs/004-town-outskirts-loop/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/ — all present.

**Tests**: REQUIRED for executable code — test-first ordering per plan.md **Testing** (authoritative; includes the documented exceptions and the out-of-scope list — not restated here). Every implementation task below is preceded by its failing-test task.

**Organization**: Grouped by user story (US1–US4, all P1 per spec.md). Goals and acceptance criteria live in spec.md — each phase links instead of restating.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel — **different files only** (tasks writing the same file never carry `[P]`)
- **[Story]**: US1, US2, US3, US4
- Exact file paths in every description; data-model citations use `Entity.field` form

## Path Conventions

Single frontend project (static site, no backend — plan.md Project Structure): `src/`, `tests/` at repository root.

---

## Phase 1: Setup

**Purpose**: Remove the 001 code this slice replaces (research.md R1).

- [X] T001 Remove the 001 encounter modules `src/game/enemy.ts`, `src/game/combat.ts`, `src/world/arena.ts` **and the tests that import them** — `tests/unit/enemy.test.ts`, `tests/unit/combat.test.ts`, `tests/unit/arena.test.ts`, `tests/e2e/encounter.spec.ts` — per research.md R1 and spec FR-024 (leaving the tests behind breaks the suite that T042 requires green; code is recoverable from git history)
- [X] T002 Remove the 001 frame-time telemetry `src/ui/telemetry.ts` **and** `tests/unit/telemetry.test.ts`, `tests/e2e/telemetry.spec.ts` — performance validation is exempt this slice (spec.md Clarifications; research.md R10), so untested sampling code is dead weight (constitution Principle V)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Browser-independent pure-logic modules every story depends on (plan.md Structure Decision), plus the pre-work their test-first ordering requires.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Tests for Foundational ⚠️ (write FIRST, confirm FAIL before implementation)

- [X] T003 [P] Failing unit tests for the extended event bus in `tests/unit/events.test.ts` (data-model.md §7: events `valveActivated`, `liftArrived`, `landed` with payload `{ position: Vec3 }`; the 001 events `hitLanded`/`enemyDefeated` are gone)
- [X] T004 [P] Failing unit tests for the slice state machine in `tests/unit/slice-state.test.ts` (data-model.md §6 `SliceState.valve`, `SliceState.lift`, `SliceState.activationElapsed`; contracts/slice-state.md §2–3 legal transitions only, illegal transitions rejected)
- [X] T005 [P] Failing unit tests for the analytic terrain in `tests/unit/terrain.test.ts` (data-model.md §3: `Terrain.terrainHeight` regions — bowl floor, stream channel, river channel, terrace, cliff top, lift ledge; `Terrain.wadeDepth`; `Terrain.colliders` push-out; `Terrain.spawnPoint` inside the bowl; `Terrain` path length ≥ 125 m along the walkable path; spec FR-001, FR-009, FR-025)

### Implementation for Foundational

- [X] T006 [US1-US4] Extend the event bus in `src/core/events.ts` per data-model.md §7 (add `valveActivated`, `liftArrived`, `landed`; remove `hitLanded`/`enemyDefeated`) (depends on T003)
- [X] T007 [US1-US4] Implement the slice state machine in `src/slice/state.ts` per data-model.md §6 and contracts/slice-state.md §2–3 (`SliceState.valve`, `SliceState.lift`, `SliceState.activationElapsed`; in-memory only, no persistence per FR-024) (depends on T004)
- [X] T008 [US1-US4] Implement the analytic terrain module in `src/world/terrain.ts` per data-model.md §3 and research.md R2 (`Terrain.terrainHeight`, `Terrain.wadeDepth`, `Terrain.colliders`, `Terrain.spawnPoint` per map-doc v2; FR-001, FR-007, FR-009) (depends on T005)

**Checkpoint**: Foundation ready — user stories can begin.

---

## Phase 3: User Story 1 — Spawn and See the Point of Interest (Priority: P1) 🎯 MVP

**Goal**: spec.md US1 (FR-002, FR-008, FR-010; SC-001, SC-007, SC-008).

**Independent Test**: quickstart.md V1 (frame-1 composition, e2e + manual pixel measurement).

### Tests for User Story 1 ⚠️ (write FIRST, confirm FAIL before implementation)

- [X] T009 [P] [US1] Failing unit tests for the camera rig math in `tests/unit/camera.test.ts` (data-model.md §2: `CameraRig.yaw`, `CameraRig.position` spring-smoothed follow, `CameraRig.lookAheadOffset` ≤ cap scaled by speed, `CameraRig.pitch` constant; initial yaw places the camera behind the player facing the waystation; FR-016)
- [ ] T010 [P] [US1] Failing unit tests for the world surface generator in `tests/unit/terrain-mesh.test.ts` (research.md R5; data-model.md §3): `buildTerrainSurface()` returns positions/indices/vertex colors; sampled vertex height equals `Terrain.terrainHeight(x,z)` within ε; bounds cover 150 × 160 m; boundary geometry reaches cliff +12 m (W/N) and river bed −2 m (E); town band present along S; indices in range, no NaN
- [ ] T011 [P] [US1] Failing e2e test for the frame-1 composition in `tests/e2e/launch.spec.ts` (extend existing: `window.__slice.waystationVisibleOnFrame1 === true`; `window.__gameState.state === "playing"`; SC-001, SC-007)

### Implementation for User Story 1

- [X] T012 [US1] Implement the drone follow camera rig in `src/render/camera.ts` per data-model.md §2 and research.md R4 (`CameraRig.yaw`, spring-smoothed `CameraRig.position`, `CameraRig.lookAheadOffset`, fixed `CameraRig.pitch`; no collision/occlusion per FR-017; exposes `yaw` for camera-relative movement; FR-016) (depends on T009)
- [ ] T013 [US1] Implement `src/world/terrain-mesh.ts` per research.md R5 and spec FR-008 — the **visible** world surface sampled from `Terrain.terrainHeight` (~2 m cells): bowl floor, cliff strata W/N to +12 m, river trough + visible ≥ 0.3 m bank lip E (−2 m), town wall ribbon + blocky rooftops S, flat per-region vertex colors; leave a sky gap behind the lift tower along the spawn sightline so the POI reads on the skyline (SC-001) (depends on T010, T008)
- [ ] T014 [US1] Rewire the bootstrap in `src/main.ts` per research.md R1: platform gate → renderer → slice; spawn the player at `Terrain.spawnPoint`; create `CameraRig`; render `buildTerrainSurface()`; install the `window.__slice` test hook (data-model.md §8: `{ playerPosition, valveState, liftState, waystationVisibleOnFrame1 }`) — this task is the **sole owner** of that hook (depends on T012, T013, T008, T011)

**Checkpoint**: US1 functional and independently testable (quickstart.md V1).

---

## Phase 4: User Story 2 — Traverse the Path to the Waystation (Priority: P1)

**Goal**: spec.md US2 (FR-003–FR-008, FR-018, FR-025, FR-026; SC-002, SC-006).

**Independent Test**: quickstart.md V2, V3, V4.

### Tests for User Story 2 ⚠️ (write FIRST, confirm FAIL before implementation)

- [X] T015 [P] [US2] Failing unit tests for player movement and the jump arc in `tests/unit/player.test.ts` (rewrite existing; data-model.md §1: `PlayerCharacter.position`, `PlayerCharacter.velocity`, `PlayerCharacter.facing`, `PlayerCharacter.movementState` (`grounded | airborne | wading | riding`), `PlayerCharacter.coyoteTimer`, `PlayerCharacter.jumpBufferTimer`, `PlayerCharacter.airSpeedMagnitude`; walk/run speeds, accel/decel, camera-relative rotation, wade clamp, fixed full-height impulse, airtime, walk/run jump distances, air-speed lock, coyote 0.12 s, buffer 0.15 s; FR-004, FR-005, FR-006)
- [ ] T016 [US2] Failing unit tests for boundary margin arithmetic in `tests/unit/terrain.test.ts` (extends T005's file; SC-006: cliff 10.0× jump height, ledge 5.8×, river 3.0× max jump distance against the DECIDED jump numbers; spec FR-008, FR-026)
- [X] T017 [P] [US2] Failing unit tests for extended input mapping in `tests/unit/input-mapping.test.ts` (contracts/input-mapping.md §2: Move ← left stick axes 0/1, camera-relative; Camera orbit ← right stick axis 2; Jump ← button 0; Interact ← button 2; every action bound, no orphan indices)
- [X] T018 [P] [US2] Failing unit tests for gamepad polling extensions in `tests/unit/input-deadzone.test.ts` (contracts/input-mapping.md §2, §4: right-stick orbit axis, jump/interact edge detection; 001 deadzone tests carry forward)
- [X] T019 [P] [US2] Failing unit tests for the character pose function in `tests/unit/character-visual.test.ts` (spec FR-018; research.md R5/R6): swing phase rate linear in speed (`rate = speed / strideLength`), invariant rate/speed ratio between walk 2.0 and run 5.0, rate → 0 at rest, continuous through the walk→run accel ramp (FR-005), contact-phase foot velocity matches ground velocity (no foot-sliding), angles bounded, NaN-free

### Implementation for User Story 2

- [X] T020 [US2] Rewrite the player entity in `src/game/player.ts` per data-model.md §1 (walk/run/jump/wade/ride movement, camera-relative input, acceleration/deceleration, jump with coyote time and input buffer, air-speed lock, wade clamp, `PlayerCharacter.movementState` machine, landing dust puff via the `landed` event; FR-004–FR-007) (depends on T015, T008, T012)
- [X] T021 [US2] Extend the mapping tables in `src/input/mapping.ts` per contracts/input-mapping.md §2 (add `jump`, `interact`, `cameraOrbit`; reassign A from removed Attack to Jump; right stick X for orbit) (depends on T017)
- [X] T022 [US2] Extend gamepad polling in `src/input/gamepad.ts` per contracts/input-mapping.md §2 and research.md R7 (right stick X orbit, jump/interact edge detection; deadzone and hot-plug carry forward) (depends on T018, T021)
- [ ] T023 [US2] Implement terrain traversal and collider resolution in `src/world/terrain.ts` (stream wading via `Terrain.wadeDepth`, ford stone walkability, boundary push-out on `Terrain.colliders` — no invisible walls per FR-008; FR-007) (depends on T008, T016, T020)
- [X] T024 [US2] Implement `src/game/character-visual.ts` per spec FR-018/FR-022 and research.md R5/R6: 1.7 m caricatured figure from primitives, oversized head ~1/3 height, 3-color high-contrast kit, four limb pivots driven by `speed / strideLength` — no skeletal animation, no assets. Documented deferrals: faces, gear detail, jump/tuck pose, landing squash (depends on T019)

**Checkpoint**: US2 functional and independently testable (quickstart.md V2, V3, V4).

---

## Phase 5: User Story 3 — Interact with the Valve (Priority: P1)

**Goal**: spec.md US3 (FR-010–FR-012, FR-022; SC-003, SC-008).

**Independent Test**: quickstart.md V3.

### Tests for User Story 3 ⚠️ (write FIRST, confirm FAIL before implementation)

- [ ] T025 [P] [US3] Failing unit tests for the valve interaction in `tests/unit/valve.test.ts` (data-model.md §4 `WaystationDevice.valvePosition`, `WaystationDevice.valveState`, `WaystationDevice.interactRange`, `WaystationDevice.inRange`; single press triggers auto-spin with no control lock; presses out of range are no-ops; contracts/slice-state.md §2; FR-011)
- [ ] T026 [US3] Failing unit tests for the activation chain in `tests/unit/slice-state.test.ts` (extends T004's file; data-model.md §4 `WaystationDevice.activationChain`, §6 `SliceState.activationElapsed`; contracts/slice-state.md §4: needle sweep → steam puffs → pressure-burst ring → lift start, correct order and completion; spec FR-013)

### Implementation for User Story 3

- [ ] T027 [US3] Implement the waystation device in `src/game/valve.ts` per data-model.md §4 and contracts/slice-state.md §2 (`WaystationDevice.valvePosition`, `WaystationDevice.valveState`, `WaystationDevice.interactRange`, `WaystationDevice.inRange`, auto-spin without control lock, publishes `valveActivated`; FR-010, FR-011) (depends on T025, T006, T007)
- [ ] T028 [US3] Implement the waystation geometry in `src/world/waystation.ts` per data-model.md §4 and research.md R5 (terrace, oversized boiler/pipes/gauge props meeting the SC-008 floors, valve wheel with cyan signature ring, lift platform, ledge; code-generated primitives; FR-010, FR-015) (depends on T008)
- [ ] T029 [US3] Implement the in-range cue in `src/game/valve.ts` per data-model.md §4 and FR-012 (signature ring pulse + one button-glyph sprite, no text; in-world sprite, not DOM — research.md R6; FR-012) (depends on T027)

**Checkpoint**: US3 functional and independently testable (quickstart.md V3).

---

## Phase 6: User Story 4 — Receive the Reward and Open Progression (Priority: P1)

**Goal**: spec.md US4 (FR-013–FR-015; SC-004).

**Independent Test**: quickstart.md V2, V3.

### Tests for User Story 4 ⚠️ (write FIRST, confirm FAIL before implementation)

- [ ] T030 [P] [US4] Failing unit tests for the lift in `tests/unit/lift.test.ts` (data-model.md §5 `Lift.liftState`, `Lift.platformPosition` as a pure function of elapsed time, `Lift.verticalVelocity`, `Lift.riderParented`: per-frame platform delta on the player, control retained, step-off anytime, jump while riding adds lift vertical velocity — unit-test-only per spec clarification; one-shot behaviour, ease in/out; contracts/slice-state.md §3; FR-014)
- [ ] T031 [P] [US4] Failing unit tests for the vista backdrop builder in `tests/unit/backdrop.test.ts` (research.md R10; spec FR-015: backdrop ring clear of the playable bowl, contains valley/fields/river/airship/switchback-road geometry, fog cutoff distance, merged static geometry, bounds sane, no NaN)

### Implementation for User Story 4

- [ ] T032 [US4] Implement the lift in `src/game/lift.ts` per data-model.md §5 and research.md R3 (`Lift.platformPosition` from `SliceState.activationElapsed`, `Lift.verticalVelocity` derived, `Lift.riderParented` manual parenting, one-shot `bottom → rising → top`, publishes `liftArrived`; FR-014) (depends on T030, T007, T006)
- [ ] T033 [US4] Implement the vista backdrop in `src/world/backdrop.ts` per research.md R10 and FR-015 (valley, fields, river, airship, switchback road; fog cutoff; blob shadows only; merged static geometry) (depends on T031, T008)
- [ ] T034 [US4] Implement the activation chain effects in `src/game/valve.ts` and `src/world/waystation.ts` per research.md R6 and contracts/slice-state.md §4 (gauge needle sweep as a rotating mesh, 6–8 steam puffs as billboard sprites, one 0.4 s cyan pressure-burst ring as an expanding quad, lift cyan emissive edge strip) (depends on T026, T027, T028)
- [ ] T035 [US4] Wire the activation → lift → ledge chain into `src/main.ts` (`valveActivated` → start chain → lift rises; `liftArrived`; player parenting during the ride) (depends on T032, T034, T014)

**Checkpoint**: US4 functional and independently testable (quickstart.md V2, V3).

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: End-to-end validation, manual scenarios, documentation sync, security and licence checks. Test-first still applies; the plan.md Testing exceptions are the only ones.

### Tests for Polish ⚠️

- [ ] T036 [P] Failing e2e test for the full scripted loop in `tests/e2e/loop.spec.ts` (research.md R8: synthetic gamepad stub via `addInitScript` overriding `navigator.getGamepads`; drives spawn → path → stream → valve → interact → lift → ledge; asserts transitions via `window.__slice`; **asserts the traversal duration matches SC-002 within tolerance**; quickstart.md V2)

### Implementation and Validation

- [ ] T037 [US1-US4] Edit the documents that describe the removed code (T001/T002) so a reader going through the specs start to finish meets no mention of code that no longer exists. **Delete, do not annotate** — no "superseded by 004" notes, no retained dead sections; git revisions hold the history.
  - `specs/001-3d-adv-game/spec.md`: delete US2 (defeat a placeholder enemy), FR-002 (arena), FR-003 (combat), SC-003, the Enemy/Arena Key Entities, and the enemy/arena assumption and out-of-scope lines. **Edit, do not delete,** FR-004 (drop "and the basic attack" — 004 cites it for input mapping) and SC-002 (drop "the encounter"). Add one line noting FR/US/SC IDs are not renumbered so 004's `001 FR-004` / `FR-005` references stay valid.
  - `specs/001-3d-adv-game/plan.md`: delete the `enemy.ts`, `combat.ts`, `arena.ts`, `src/ui/telemetry.ts` and `contracts/telemetry.md` entries; edit the Testing, Technical Context, Scale/Scope (cites FR-002) and Structure Decision sentences that name them or the evidence pipeline.
  - `specs/001-3d-adv-game/tasks.md`: delete T023, T024, T025, T027, T030, T032, T033 (arena/enemy/combat tests, impls and the encounter e2e) and T036, T037, T038 (telemetry sampling, overlay, toggle e2e); rewrite T035 wiring to drop combat/enemy and keep input → player → events. **Keep** T026, T028, T029, T031, T034 (prompts, input mapping, polling, player entity survive) and T041, whose wording changes from the overlay to a screenshot/measurement method. Same non-renumbering note.
  - `specs/001-3d-adv-game/quickstart.md`: delete the V3 encounter scenario and the F3 overlay / evidence-record steps; drop hit-detection and telemetry from the `test:unit` comment.
  - `specs/001-3d-adv-game/data-model.md`: delete §2 Enemy and §3 Arena with their fields and validation rules, the attack transitions in §1 `PlayerCharacter` (`movementState` attack phases, hit evaluation), the Arena/Enemy lines in the relationship summary and §4 `GameState`, and the combat-system deferral bullets in Out of scope.
  - `specs/001-3d-adv-game/contracts/telemetry.md`: **delete the file.**
  - `specs/001-3d-adv-game/contracts/input-mapping.md`: delete the Attack action row and the SC-003 manual "move, attack, defeat" line; movement and lifecycle guarantees stay.
  - `specs/001-3d-adv-game/research.md`: no decision exists only for the removed modules — edit the passing mentions instead: R2's rationale ("combat data"), R4's testing list (hit detection, damage, combat math) and R9's on-screen-telemetry bullet.
  - `README.md`: the run/test descriptions naming combat/telemetry, the F3 overlay instruction, and the telemetry row in the tooling table.
  - `docs/security/asvs-l1.md` §3 and the conditional-trigger table: repoint the telemetry note so it cites no deleted contract; keep the forward-looking "telemetry or data transmission added → V14 review" trigger.
  - `docs/performance/2026-12-26-sc002-iris-xe.md`: keep the measured numbers (completed 001 validation), drop the references to the removed overlay and `contracts/telemetry.md`.
  - Out of scope: `specs/003-ai-game-design-studio/` and `.vibe/agents/` mention "Combat System Designer" as a studio *role*, not this codebase's combat feature — leave them alone.
- [ ] T038 Run manual validation V1–V4 per quickstart.md §3 on Chromium on Linux with an Xbox controller (V3 needs the physical controller). Pixel measurements use the SC-008 floors and the SC-001 sizes (lossless 720p screenshots, documented Test-First exception); also review FR-022 conformance against `docs/concept-artist-agent/loop-storyboard-notes.md` (plan.md Testing exception (c)); record results
- [ ] T039 Verify the ASVS L1 development-time requirements per plan.md ASVS checkpoint and `docs/security/asvs-l1.md` §3.1 (safe DOM rendering 1.2.1/3.2.2 — the platform-gate message is the only DOM text; no dynamic URL/code construction 1.2.2/1.2.3; no `eval`/`new Function` 1.3.2; input validated against mapping tables 2.1.1/2.2.1; dependency scanning 15.1.1/15.2.1)
- [ ] T040 Verify licence cleanliness per spec FR-021 / constitution Principle IV: no external asset files in the tree (all geometry, props, character, effects generated in code per research.md R5/R6); confirm nothing derived from a named title entered the repository
- [ ] T041 [P] Update `README.md` and project docs with run/validate instructions per quickstart.md §2 (dev server, build, preview, test commands)
- [ ] T042 Run `npm run typecheck`, `npm run test:unit`, `npm run test:e2e`, `npm run build` — all must pass (quickstart.md §4)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies — start immediately
- **Foundational (Phase 2)**: after Setup — BLOCKS all user stories
- **User Stories (Phase 3–6)**: after Foundational. All four are P1; US2 needs `CameraRig.yaw` (T012), US4 needs the valve chain (T027, T034)
- **Polish (Phase 7)**: after all user stories

### User Story Dependencies

- **US1 (Phase 3)**: no dependency on other stories
- **US2 (Phase 4)**: needs `CameraRig.yaw` (T012) and `Terrain` (T008); independently unit-testable
- **US3 (Phase 5)**: needs `Terrain` (T008), events (T006), slice state (T007)
- **US4 (Phase 6)**: needs the valve activation (T027) and slice state (T007); lift mechanics independently unit-testable

### Within Each User Story

- Tests MUST be written and confirmed FAILING before the implementation they verify (constitution Principle III)
- Core implementation before integration; all stories are P1 — no priority ordering among them

### Parallel Opportunities

Same-file tasks never carry `[P]`: T005/T016 share `terrain.test.ts`, T004/T026 share `slice-state.test.ts`, and T027/T029 share `src/game/valve.ts`.

- Phase 1: T001 and T002 touch different modules — sequential is simplest, combining is fine
- Phase 2: T003, T004, T005 (three distinct test files) in parallel
- Phase 3: T009, T010, T011 (three distinct test files) in parallel
- Phase 4: T015, T017, T018, T019 (distinct files) in parallel; T016 extends `terrain.test.ts` from T005, so it is not marked `[P]`; T021 and T022 are ordered (T022 depends on T021)
- Phase 5: T025 in parallel; T026 extends `slice-state.test.ts` from T004 and is not marked `[P]`
- Phase 6: T030, T031 (distinct files) in parallel; T032 and T033 independent of each other
- Phase 7: T036 and T041 in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (T001–T002)
2. Phase 2 (T003–T008 — blocks everything)
3. Phase 3 (T009–T011 fail, then T012–T014)
4. **STOP and VALIDATE** quickstart.md V1 — the "spawn and see the goal" hook is proven

### Incremental Delivery

US1 → validate/demo · US2 → validate/demo (traversal) · US3 → validate/demo (interaction) · US4 → validate/demo (full loop) · Phase 7 (e2e loop, docs sync, manual validation, ASVS, licence, gates).

Solo learning project — the parallel notes are context, not a plan; sequential US1 → US2 → US3 → US4 is the expected path.

---

## Notes

- [P] = different files only; same-file tasks are never marked parallel
- Every implementation task follows its failing-test task (constitution Principle III); exceptions are documented in plan.md Testing
- Data-model citations use `data-model.md §N` + `Entity.field`
- Controller connection-lifecycle prompts, reload reset, and performance validation are out of scope with no tests (spec.md Clarifications)
- No persistence, audio, combat, camera collision, death/respawn (spec FR-024)
- Commit after each task or logical group; stop at any checkpoint to validate a story independently
