# Tasks: Browser-Based 3D Action Adventure — Slice 1: Launch & Basic-Attack Encounter

**Input**: Design documents from `/specs/001-3d-adv-game/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included. The constitution's Test-First principle (III, NON-NEGOTIABLE) and plan.md's Constitution Check open action require test-first ordering: every implementation task is preceded by its failing-test task. Frame-rate validation (SC-002) is manual-only on reference hardware per plan.md (documented exception).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Path Conventions

- **Single project** (per plan.md Project Structure): `src/`, `tests/` at repository root; static-site frontend, no backend.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure per plan.md Project Structure and research.md R1–R4.

- [ ] T001 Create project structure per plan.md: `src/{core,platform,input,render,game,world,ui}/`, `tests/{unit,e2e}/`, `assets/`, `docs/performance/`
- [ ] T002 Initialize the TypeScript project: `package.json`, `tsconfig.json`, `vite.config.ts` with three.js, Vitest, and Playwright per plan.md Technical Context and research.md R1–R4; record the exact pinned three.js version in `package.json` (research.md R1 owns the line choice, this task owns the pin)
- [ ] T003 [P] Configure Vitest unit-test runner and `test:unit` npm script in `vitest.config.ts` / `package.json` (research.md R4)
- [ ] T004 [P] Configure Playwright Chromium e2e with the GPU flags per research.md R4 and the `test:e2e` script in `playwright.config.ts`
- [ ] T005 [P] Create `index.html` entry page loading `src/main.ts`, hosting the unsupported-platform message container (plan.md Project Structure)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T006 Write failing unit tests for the event bus and game loop in `tests/unit/core/` per plan.md Project Structure — confirm they FAIL
- [ ] T007 Implement `src/core/events.ts` internal event bus (hit-landed, enemy-defeated events) per plan.md Project Structure
- [ ] T008 Implement `src/core/loop.ts` game loop per plan.md Project Structure
- [ ] T009 Write failing unit tests for the `GameState.state` transition (`loading → playing`) in `tests/unit/core/state.test.ts` per data-model.md §4 — confirm they FAIL
- [ ] T010 Implement `src/core/state.ts` minimal game state per data-model.md §4, covering `GameState.state`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Launch and play instantly in a browser on Linux (Priority: P1) 🎯 MVP

**Goal**: A player on a Linux PC opens the game URL in a Chromium-based browser with WebGPU and reaches interactive gameplay with no install; unsupported browsers/platforms see a clear requirements message (spec US1, FR-001, FR-006).

**Independent Test**: quickstart.md scenarios V1–V2 — open the URL in Chromium on Linux → interactive gameplay; open in Firefox on Linux / Chromium on Windows / Chromium with WebGPU disabled → clear requirements message, never a blank screen.

### Tests for User Story 1 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T011 [P] [US1] Unit tests for the platform detection checks in `tests/unit/platform/detect.test.ts` per contracts/platform-support.md §1 and §4
- [ ] T012 [P] [US1] E2E test: launch with WebGPU disabled → requirements message visible in `tests/e2e/unsupported.spec.ts` (contracts/platform-support.md §4)
- [ ] T013 [P] [US1] E2E test: supported configuration → game canvas appears and `GameState.state` reaches `playing` in `tests/e2e/launch.spec.ts` (contracts/platform-support.md §4; data-model.md §4)
- [ ] T022 [P] [US1] Unit tests for arena validation in `tests/unit/world/arena.test.ts`: `Arena.spawnPoint` inside `Arena.bounds` per data-model.md §3 — confirm they FAIL (`Arena.enemyPlacement` assertions are included here and stay failing until T028 implements them in US2)

### Implementation for User Story 1

- [ ] T014 [US1] Implement `src/platform/detect.ts` — the three detection checks with their pass conditions and fallbacks per contracts/platform-support.md §1, failure logging per §3; no silent WebGL fallback (research.md R6)
- [ ] T015 [US1] Implement the unsupported-platform requirements message in `index.html` + `src/platform/detect.ts` per contracts/platform-support.md §3 (message content and contract points), with safe DOM rendering per plan.md ASVS checkpoint 1.2.1
- [ ] T016 [US1] Implement `src/render/renderer.ts` — three.js `WebGPURenderer` setup per research.md R9 (upscaling and pixel-ratio parameters; resolution and antialias values per spec FR-005)
- [ ] T017 [US1] Implement `src/main.ts` bootstrap per contracts/platform-support.md §1–2 (detection gate, then the supported path)
- [ ] T018 [US1] Add a minimal placeholder scene in `src/world/arena.ts` (ground plane + spawn marker at `Arena.spawnPoint` per data-model.md §3) so the player reaches interactive gameplay at the spawn point — satisfies US1's independent test; extended with bounds and enemy placement in US2 (T028)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently (V1–V2 pass; T022's `Arena.enemyPlacement` assertions remain failing until T028 in US2 — expected under test-first)

---

## Phase 4: User Story 2 - Defeat a placeholder enemy with the basic attack (Priority: P1)

**Goal**: A player uses an Xbox controller to move in the minimal placeholder arena, attack one passive placeholder enemy with the basic attack, and defeat it with the feedback defined in data-model.md §2 (spec US2, FR-002, FR-003, FR-004).

**Independent Test**: quickstart.md scenario V3 — with an Xbox controller, move near the placeholder enemy, attack with the basic attack, defeat it.

### Tests for User Story 2 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T019 [P] [US2] Unit tests for radial deadzone math and mapping-table integrity in `tests/unit/input/` per contracts/input-mapping.md §2, §4–5 — confirm they FAIL
- [ ] T020 [P] [US2] Unit tests for hit detection and damage application in `tests/unit/game/combat.test.ts` per data-model.md §1–2 — confirm they FAIL
- [ ] T021 [P] [US2] Unit tests for PlayerCharacter and Enemy state-machine transitions in `tests/unit/game/` per data-model.md §1–2 — confirm they FAIL
- [ ] T029 [P] [US2] Unit tests for prompt visibility logic (connect/reconnect prompt state) in `tests/unit/ui/prompts.test.ts` per contracts/input-mapping.md §1 — confirm they FAIL
- [ ] T039 [P] [US2] Unit tests for gamepad acquisition and lifecycle (per-frame polling, `gamepadconnected`/`gamepaddisconnected` events) in `tests/unit/input/gamepad.test.ts` per contracts/input-mapping.md §1 — confirm they FAIL
- [ ] T040 [P] [US2] Integration tests for encounter wiring (input → player → combat → enemy → events) in `tests/unit/game/encounter.test.ts` — confirm they FAIL

### Implementation for User Story 2

- [ ] T023 [US2] Implement `src/input/mapping.ts` — action ↔ button/axis mapping tables as data per contracts/input-mapping.md §3–4 (Move: left stick; Attack: A button)
- [ ] T024 [US2] Implement `src/input/gamepad.ts` — gamepad acquisition and lifecycle per contracts/input-mapping.md §1 (per-frame polling, connect/reconnect prompt wiring), and stick input processing (radial deadzone) per §2
- [ ] T025 [US2] Implement `src/game/player.ts` — PlayerCharacter per data-model.md §1, covering `PlayerCharacter.id`, `PlayerCharacter.position` (bounds clamping vs `Arena.bounds` per §3), `PlayerCharacter.facing`, `PlayerCharacter.movementState`, and `PlayerCharacter.attackState`; all enum values and state transitions per data-model.md §1
- [ ] T026 [US2] Implement `src/game/enemy.ts` — Enemy per data-model.md §2, covering `Enemy.id`, `Enemy.position` (bounds clamping vs `Arena.bounds` per §3), `Enemy.health` (defeat at 0 via the event bus), and `Enemy.behaviorState` (`idle`/`defeated`; passive — no chase/attack per FR-003); all enum values, bounds, and transition rules per data-model.md §2; record the chosen `Enemy.health.max` and defeat-display-duration defaults in data-model.md §2
- [ ] T027 [US2] Implement `src/game/combat.ts` — hit detection and damage application per data-model.md §1–2; emits hit-landed / enemy-defeated events on `src/core/events.ts`; record the chosen damage-per-hit default in data-model.md §1
- [ ] T028 [US2] Extend `src/world/arena.ts` per data-model.md §3, covering `Arena.bounds`, `Arena.spawnPoint`, and `Arena.enemyPlacement` with all types and validation rules per §3; enforces bounds clamping for player and enemy every frame; record the chosen `Arena.bounds` dimensions in data-model.md §3
- [ ] T030 [US2] Implement `src/ui/prompts.ts` — connect-controller and reconnect prompts per contracts/input-mapping.md §1; safe DOM rendering per plan.md ASVS checkpoint 1.2.1
- [ ] T031 [US2] Wire the encounter in `src/main.ts` / `src/core/loop.ts`: input → player → combat → enemy → events, so US2 is independently testable per quickstart.md V3

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently (V1–V5 pass)

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Improvements and validations that affect multiple user stories.

- [ ] T032 [P] Write failing unit tests for telemetry sampling math (rolling window, fps and 1%-low computation) in `tests/unit/ui/telemetry.test.ts` per contracts/telemetry.md §1–2 — confirm they FAIL
- [ ] T033 Implement `src/ui/telemetry.ts` — frame-time sampling and toggleable debug overlay per contracts/telemetry.md §1–2; wire the frame-time sampling hook into the game loop (`src/core/loop.ts`) per contracts/telemetry.md §1
- [ ] T034 [P] Create the `docs/performance/` evidence-record template per contracts/telemetry.md §3 and run the SC-002 validation session on the reference hardware per spec FR-005, per quickstart.md §5, committing the completed record
- [ ] T035 Verify the plan.md ASVS L1 checkpoint across the implementation (all items in plan.md's ASVS L1 Checkpoint section), including dependency scanning per `docs/security/asvs-l1.md`
- [ ] T036 Run the full quickstart.md validation scenarios on the reference setup per quickstart.md §1 and §4 — V1–V5
- [ ] T037 Run the quickstart.md §6 release checklist (SC-004)
- [ ] T038 Final quality gate per the constitution's Development Workflow quality gates, using the tools defined in plan.md Technical Context

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P1): US1 → US2
- **Polish (Phase 5)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Extends US1's placeholder scene (T018) with bounds and the enemy (T028); integrates with US1's bootstrap/loop but is independently testable via V3

### Within Each User Story

- Tests MUST be written and confirmed FAILING before implementation (constitution Principle III)
- Models before services
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- Setup tasks T003, T004, T005 can run in parallel
- US1 test tasks T011, T012, T013, T022 can run in parallel
- US2 test tasks T019, T020, T021, T029, T039, T040 can run in parallel
- Polish tasks T032 and T034 can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently (quickstart.md V1–V2)
5. Deploy/demo if ready — the "open a tab and play" value is proven

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently (V1–V2) → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently (V3–V5) → Deploy/Demo (basic combat path proven)
4. Each story adds value without breaking previous stories

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (constitution Principle III, Test-First)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- Task prose references each value's authoritative home (spec.md, plan.md, research.md, data-model.md `Entity.field`, contracts/, quickstart.md, the constitution) instead of restating it; do not restate constraints here beyond what a task adds or narrows
- Scope excluded from this slice is recorded once in the 2026-12-26 addendum to `.specify/assessments/3d-adv-game/decision.md` and tracked in `specs/roadmap.md`; do not reintroduce it here
