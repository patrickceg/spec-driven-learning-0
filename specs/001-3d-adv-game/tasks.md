# Tasks: Browser-Based 3D Action Adventure — Slice 1: Launch & Basic-Attack Encounter

**Input**: Design documents from `/specs/001-3d-adv-game/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/ — all present.

**Tests**: REQUIRED. Constitution Principle III (Test-First, NON-NEGOTIABLE) and the plan's Constitution Check open action mandate that every implementation task is preceded by its failing-test task (Red-Green-Refactor). The single documented exception is manual frame-rate validation (SC-002) on the reference hardware defined in spec FR-005 — see plan.md Testing and Phase 5 below.

**Organization**: Tasks are grouped by user story (US1, US2 — both P1 per spec.md) to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2)
- Exact file paths in every description

## Path Conventions

Single frontend project (static site, no backend — plan.md Project Structure): `src/`, `tests/` at repository root.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure. The repository currently has no `src/` or `package.json` — this phase creates them.

- [X] T001 Create project structure per plan.md Project Structure: `src/{core,platform,input,render,game,world,ui}/`, `tests/{unit,e2e}/`, `assets/`, `docs/performance/`
- [X] T002 Initialize `package.json` with TypeScript (strict mode), three.js (`WebGPURenderer` line per research.md R1), Vite, Vitest, Playwright; record the exact pins in `package.json` + lock file (authoritative home per research.md amendment log)
- [X] T003 [P] Configure `tsconfig.json` (strict), `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts` (Chromium channel with GPU flags per research.md R4 and plan.md Testing)
- [X] T004 [P] Create `index.html` entry page loading `src/main.ts`, hosting the unsupported-platform message container (plan.md Project Structure)
- [X] T005 Verify every dependency is license-compatible with the Apache-2.0 Clean principle (constitution Principle IV; sourcing gate per research.md R7) and record provenance

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Pure-logic core modules that BOTH user stories depend on, kept browser-independent (no DOM/GPU) so Vitest can test them (plan.md Structure Decision). Test-first ordering per constitution Principle III.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 [P] Write failing unit tests for GameState transitions in `tests/unit/state.test.ts` (data-model.md §4, `GameState.state`: enum `loading | playing`; only transition `loading → playing`)
- [X] T007 Implement the GameState module in `src/core/state.ts` per data-model.md §4 (`GameState.state`)
- [X] T008 [P] Write failing unit tests for the internal event bus in `tests/unit/events.test.ts` (events: hit landed, enemy defeated)
- [X] T009 Implement the internal event bus in `src/core/events.ts` (hit landed, enemy defeated)
- [X] T010 [P] Write failing unit tests for game-loop stepping in `tests/unit/loop.test.ts` (update before render; input sampled once per frame before the update step per contracts/input-mapping.md §4)
- [X] T011 Implement the game loop in `src/core/loop.ts` with injectable update/render functions so it is unit-testable without a GPU or DOM (plan.md Structure Decision)

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 — Launch and play instantly in a browser on Linux (Priority: P1) 🎯 MVP

**Goal**: A player on a Linux PC opens the game URL in a Chromium-based browser with WebGPU and reaches interactive gameplay with no install; on any unsupported browser/platform the player sees a clear requirements message instead of a broken screen (spec.md US1, FR-001, FR-006; contracts/platform-support.md).

**Independent Test**: Open the game URL in Chromium on Linux → interactive gameplay (quickstart.md V1); open in Firefox on Linux / Chromium on Windows / Chromium with WebGPU disabled → clear requirements message (quickstart.md V2). Automated: e2e launch + unsupported-message tests.

### Tests for User Story 1 ⚠️ (write FIRST, confirm FAIL before implementation)

- [X] T012 [P] [US1] Write failing unit tests for the platform detection checks in `tests/unit/platform-detect.test.ts` (mocked `navigator`; each check — WebGPU, Chromium, Linux — passing and failing independently per contracts/platform-support.md §1 and §4)
- [X] T013 [P] [US1] Write failing unit tests for requirements-message rendering in `tests/unit/prompts.test.ts` (safe DOM rendering: `textContent`, no HTML concatenation — plan.md ASVS checkpoint 1.2.1/3.2.2)
- [X] T014 [P] [US1] Write failing e2e test for the unsupported platform in `tests/e2e/unsupported-platform.spec.ts` (launch with WebGPU disabled → requirements message visible; contracts/platform-support.md §4)
- [X] T015 [P] [US1] Write failing e2e test for the supported launch in `tests/e2e/launch.spec.ts` (game canvas appears and `GameState` reaches `playing`; contracts/platform-support.md §2, §4)

### Implementation for User Story 1

- [X] T016 [US1] Implement the detection gate in `src/platform/detect.ts` per contracts/platform-support.md §1 (checks in order: WebGPU `navigator.gpu` + `requestAdapter()` non-null → Chromium via `userAgentData.brands` with UA fallback → Linux via `userAgentData.platform` with UA fallback; no silent WebGL fallback — renderer only created after the gate passes) (depends on T012)
- [X] T017 [US1] Implement the requirements message and loading indicator in `src/ui/prompts.ts` with the exact message content per contracts/platform-support.md §3 (states all three requirements regardless of which check failed; visible without input; safe DOM rendering per plan.md ASVS checkpoint) (depends on T013)
- [X] T018 [US1] Implement the three.js `WebGPURenderer` setup in `src/render/renderer.ts` (WebGPURenderer + TSL node materials per research.md R1; fixed internal render resolution with anti-aliasing off and pixel ratio capped at 1 per spec FR-005 and research.md R9; CSS-upscaled to window) (depends on T015 failing first)
- [X] T019 [US1] Implement the bootstrap in `src/main.ts`: platform detection gate → renderer creation → game loop start → `GameState` transition `loading → playing` (data-model.md §4 `GameState.state`; contracts/platform-support.md §2; detection failures logged to console per contracts/platform-support.md §3) (depends on T016, T017, T018)

**Checkpoint**: At this point, User Story 1 is fully functional and testable independently — the game launches in Chromium on Linux and shows the requirements message elsewhere (quickstart.md V1, V2; SC-001).

---

## Phase 4: User Story 2 — Defeat a placeholder enemy with the basic attack (Priority: P1)

**Goal**: A player uses an Xbox controller to move a character in a minimal placeholder arena, attack one passive placeholder enemy with a single basic attack, and defeat it, with the hit/defeat feedback defined in data-model.md §2 (spec.md US2, FR-002, FR-003, FR-004; contracts/input-mapping.md).

**Independent Test**: With an Xbox controller — move near the placeholder enemy, attack with the basic attack, defeat it (quickstart.md V3); disconnect/reconnect mid-encounter (V4); launch with no controller (V5). Automated: unit tests for deadzone, mapping, state machines, combat; e2e encounter smoke.

### Tests for User Story 2 ⚠️ (write FIRST, confirm FAIL before implementation)

- [X] T020 [P] [US2] Write failing unit tests for radial deadzone math in `tests/unit/input-deadzone.test.ts` (below/at/above threshold; rescale `(magnitude − deadzone) / (1 − deadzone)` so full deflection reaches maximum; contracts/input-mapping.md §2)
- [X] T021 [P] [US2] Write failing unit tests for mapping-table integrity in `tests/unit/input-mapping.test.ts` (every action has a gamepad binding; no orphan indices; contracts/input-mapping.md §4)
- [X] T022 [P] [US2] Write failing unit tests for player state machines in `tests/unit/player.test.ts` (data-model.md §1: `PlayerCharacter.movementState` enum `idle | moving` driven by input past deadzone; `PlayerCharacter.attackState` transition `none → windup → active → recovery → none`; `PlayerCharacter.position` clamped inside `Arena.bounds` every frame)
- [X] T023 [P] [US2] Write failing unit tests for arena validation in `tests/unit/arena.test.ts` (data-model.md §3: `Arena.spawnPoint` and `Arena.enemyPlacement.position` inside `Arena.bounds`; exactly one enemy placement per spec FR-002)
- [X] T024 [P] [US2] Write failing unit tests for enemy behavior in `tests/unit/enemy.test.ts` (data-model.md §2: `Enemy.health` with `0 ≤ current ≤ max`; `current = 0` → `defeated`; `Enemy.behaviorState` enum `idle | defeated`; passive — never chases or attacks, per spec FR-003)
- [X] T025 [P] [US2] Write failing unit tests for hit detection and damage in `tests/unit/combat.test.ts` (data-model.md §1–2: a hit is evaluated during `PlayerCharacter.attackState: active`; a landed hit reduces `Enemy.health.current` by the damage-per-hit default)
- [X] T026 [P] [US2] Write failing unit tests for connect/reconnect prompt behavior in `tests/unit/prompts.test.ts` (contracts/input-mapping.md §1: `gamepadconnected` hides the connect prompt; `gamepaddisconnected` mid-encounter shows the reconnect prompt; safe DOM rendering per plan.md ASVS checkpoint)
- [X] T027 [P] [US2] Write failing e2e smoke test for the encounter scene in `tests/e2e/encounter.spec.ts` (arena and placeholder enemy render; game in `playing` state)

### Implementation for User Story 2

- [X] T028 [US2] Implement the action ↔ button/axis mapping tables in `src/input/mapping.ts` as data per contracts/input-mapping.md §3 (Move: left stick axes 0/1; Attack (basic): A, button 0; W3C `standard` mapping) (depends on T021)
- [X] T029 [US2] Implement gamepad polling in `src/input/gamepad.ts` (poll `navigator.getGamepads()` every frame, first pad with `mapping === "standard"`; radial deadzone default `0.15` *(tunable)* with range rescaling per contracts/input-mapping.md §2 and research.md R5; hot-plug via `gamepadconnected`/`gamepaddisconnected` per contracts/input-mapping.md §1) (depends on T020, T028)
- [X] T030 [US2] Implement the arena in `src/world/arena.ts` per data-model.md §3 (`Arena.bounds`, `Arena.spawnPoint`, `Arena.enemyPlacement` — exactly one placement, all inside bounds; placeholder geometry generated in code per research.md R7); record the initial bounds-dimensions default in data-model.md §3 (depends on T023)
- [X] T031 [US2] Implement the player entity in `src/game/player.ts` per data-model.md §1 (`PlayerCharacter.position` clamped inside `Arena.bounds`; `PlayerCharacter.facing` driven by movement direction; `PlayerCharacter.movementState` and `PlayerCharacter.attackState` state machines; no chain window in this slice); record the damage-per-hit initial default in data-model.md §1 (depends on T022, T030)
- [X] T032 [US2] Implement the placeholder enemy in `src/game/enemy.ts` per data-model.md §2 (`Enemy.position` inside `Arena.bounds`; `Enemy.health` with `0 ≤ current ≤ max`, `current = 0` → `defeated`; `Enemy.behaviorState` `idle | defeated`; passive per spec FR-003; on defeat, stops acting and is removed from the arena after a brief defeat display); record the max-health and defeat-display-duration initial defaults in data-model.md §2 (depends on T024)
- [X] T033 [US2] Implement combat (hit detection, damage application) in `src/game/combat.ts` per data-model.md §1–2 (hit evaluated during `PlayerCharacter.attackState: active`; landed hit reduces `Enemy.health.current`; defeat produces the `defeated` transition — the complete hit/defeat feedback for this slice per data-model.md §2) (depends on T025, T031, T032)
- [X] T034 [US2] Extend `src/ui/prompts.ts` with the connect-controller and reconnect prompts per contracts/input-mapping.md §1 (game still reaches `playing` with no pad — spec edge case; encounter cannot continue without a controller; safe DOM rendering per plan.md ASVS checkpoint) (depends on T026)
- [X] T035 [US2] Wire input → player → combat → enemy → events into the loop and bootstrap (`src/main.ts`, `src/core/loop.ts`; hit landed / enemy defeated published via `src/core/events.ts`; gamepad state sampled once per frame before the update step per contracts/input-mapping.md §4) so the unit tests and the e2e encounter smoke test pass (depends on T027, T029, T031, T032, T033, T034)

**Checkpoint**: At this point, User Stories 1 AND 2 both work independently — controller-driven basic combat works end-to-end in the browser (quickstart.md V3–V5; SC-003).

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Telemetry (SC-002 evidence), manual validation, security and release verification. Test-first ordering still applies (constitution Principle III); the only exception is manual frame-rate validation (T041), as documented in plan.md Testing.

- [X] T036 [P] Write failing unit tests for telemetry sampling math in `tests/unit/telemetry.test.ts` (contracts/telemetry.md §1: rolling window of the last 300 frames; current fps = `1000 / avg frame ms`; 1% low fps at the 99th-percentile frame time)
- [X] T037 Implement frame-time sampling and the debug overlay in `src/ui/telemetry.ts` (contracts/telemetry.md §1–2: fixed-size ring buffer, no per-frame allocation; sampling only in `GameState: playing`; toggle F3 or LS+RS click together; overlay shows current fps, 1% low fps, avg frame ms, resolution/AA per spec FR-005, renderer backend, draw calls/triangles; observational only — must not alter game behavior) (depends on T036)
- [X] T038 [P] Write failing e2e test for the overlay toggle in `tests/e2e/telemetry.spec.ts` (overlay toggles on/off without errors; no per-frame console spam; contracts/telemetry.md §4) (depends on T037)
- [X] T039 Verify every *(tunable)* initial default is recorded in its data-model.md home section during implementation (damage-per-hit §1; enemy max health and defeat-display duration §2; arena bounds dimensions §3; deadzone per contracts/input-mapping.md §2)
- [X] T040 Run manual validation scenarios V1–V5 per quickstart.md §4 on Chromium on Linux with an Xbox controller (V3–V5 require the physical controller; record results)
- [X] T041 Run manual SC-002 performance validation on the reference hardware defined in spec FR-005 per quickstart.md §5 (documented Test-First exception per plan.md Testing); commit the evidence record with exactly the fields of contracts/telemetry.md §3 under `docs/performance/`; scope and failure handling for below-target results per spec.md Edge Cases
- [X] T042 Verify the ASVS L1 development-time requirements per plan.md ASVS checkpoint and `docs/security/asvs-l1.md` §3.1 (safe DOM rendering — 1.2.1/3.2.2; no dynamic URL/code construction — 1.2.2/1.2.3; no `eval`/`new Function` — 1.3.2; input validated against the mapping tables in `src/input/mapping.ts` — 2.1.1/2.2.1; dependency scanning and remediation per asvs-l1.md §6 — 15.1.1/15.2.1)
- [X] T043 Verify the release checklist per quickstart.md §6 (SC-004: `LICENSE` at repo root is Apache 2.0 and every file in `assets/` passes the sourcing gate per research.md R7 incl. AI-assistance disclosure; FR-007 single-player only; FR-008 no monetization; performance evidence record committed)
- [X] T044 [P] Update `README.md` and project docs with run/validate instructions per quickstart.md §2 (dev server, build, preview, test commands)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - US1 (Phase 3) and US2 (Phase 4) can then proceed in parallel (if staffed), or sequentially in order US1 → US2 (recommended: US2's e2e encounter smoke builds on the US1 bootstrap)
- **Polish (Phase 5)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — no dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) — integrates with US1's bootstrap/loop (T035 extends `src/main.ts` and `src/core/loop.ts`) but is independently testable via its unit tests

### Within Each User Story

- Tests MUST be written and confirmed FAILING before the implementation they verify (constitution Principle III)
- Models before services; core implementation before integration
- Story complete before moving to the next priority

### Parallel Opportunities

- Phase 1: T003, T004 can run in parallel (different files)
- Phase 2: T006/T008/T010 (test files) can run in parallel; T007/T009/T011 follow their tests
- Phase 3: all four US1 test tasks (T012–T015) can run in parallel (different files)
- Phase 4: all eight US2 test tasks (T020–T027) can run in parallel (different files); T030 and T032 are independent of each other
- Phase 5: T036 and T038's test writing can overlap with documentation work (T044)

---

## Parallel Example: User Story 2

```bash
# Launch all US2 test tasks together (different files, all fail initially):
Task: "Write failing unit tests for radial deadzone math in tests/unit/input-deadzone.test.ts"
Task: "Write failing unit tests for mapping-table integrity in tests/unit/input-mapping.test.ts"
Task: "Write failing unit tests for player state machines in tests/unit/player.test.ts"
Task: "Write failing unit tests for arena validation in tests/unit/arena.test.ts"
Task: "Write failing unit tests for enemy behavior in tests/unit/enemy.test.ts"
Task: "Write failing unit tests for hit detection and damage in tests/unit/combat.test.ts"
Task: "Write failing unit tests for connect/reconnect prompt behavior in tests/unit/prompts.test.ts"
Task: "Write failing e2e smoke test for the encounter scene in tests/e2e/encounter.spec.ts"

# Then, in parallel (independent modules):
Task: "Implement the arena in src/world/arena.ts"           # T030
Task: "Implement the placeholder enemy in src/game/enemy.ts" # T032
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (test-first: T012–T015 fail, then T016–T019 make them pass)
4. **STOP and VALIDATE**: Test User Story 1 independently (quickstart.md V1, V2; e2e launch + unsupported-message tests)
5. Deploy/demo if ready — the "open a tab and play" value is proven

### Incremental Delivery

1. Setup + Foundational → foundation ready
2. Add US1 → test independently → demo (MVP!)
3. Add US2 → test independently → demo (controller combat proven end-to-end)
4. Add Phase 5 polish → telemetry evidence, manual validation, release checklist
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

Solo learning project (spec.md assumptions) — parallel opportunities are listed above for context, but sequential execution in priority order (US1 → US2) is the expected path.

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Every implementation task is preceded by its failing-test task (constitution Principle III); the only exception is T041 (manual frame-rate validation), documented in plan.md Testing
- Data-model citations use the canonical `data-model.md §N` + `Entity.field` form; tunable initial defaults are recorded in data-model.md during implementation, not duplicated here
- Commit after each task or logical group
- Stop at any checkpoint to validate the story independently
- Avoid: vague tasks, same-file conflicts, cross-story dependencies that break independence

---

## Amendment Log

> History note: this list was maintained as a point-in-time record under constitution v2.2.0–v2.4.0. Since constitution v2.5.0 (2026-12-26), task lists are living documents per Spec Kit and MAY be edited directly; the entries below are retained as change history. Each entry states what changed, when, why, and points to the authoritative current source.

- **2026-12-26 — remediation of `/speckit-analyze` findings C1, E1, E2** (from the 2026-12-26 cross-artifact analysis of this slice):
  - **C1 (Test-First ordering)**: T038 (`tests/e2e/telemetry.spec.ts`, overlay-toggle e2e) was written after, and depends on, T037 (`src/ui/telemetry.ts`) — only T036 (sampling-math unit tests) was written test-first for that module. What changed: this ordering gap is now a documented Test-First exception per constitution Principle III. Why: exceptions require a documented justification in the feature's plan. Authoritative home for the exception record: [plan.md](./plan.md) → Testing section (updated 2026-12-26).
  - **E1 (constrained-field citation)**: T031's `data-model.md §1` citation omitted `PlayerCharacter.id` (constant `"player"`, FR-007 tie). What changed: record here that T031 implements `PlayerCharacter.id` per [data-model.md](./data-model.md) §1. Why: the analyze coverage pass requires an explicit `Entity.field` citation for every constrained field. Canonical definition unchanged: [data-model.md](./data-model.md) §1; implemented in `src/game/player.ts` (`id = "player"`).
  - **E2 (constrained-field citation)**: T032's `data-model.md §2` citation omitted `Enemy.id` (unique per placement). What changed: record here that T032 implements `Enemy.id` per [data-model.md](./data-model.md) §2. Why: same as E1. Canonical definition unchanged: [data-model.md](./data-model.md) §2; implemented in `src/game/enemy.ts`.
