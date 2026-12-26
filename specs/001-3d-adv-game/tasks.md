# Tasks: Browser-Based 3D Action Adventure — Vertical Slice

**Input**: Design documents from `/specs/001-3d-adv-game/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included. The constitution's Test-First principle (III, NON-NEGOTIABLE) and plan.md's Constitution Check open action require test-first ordering: every implementation task is preceded by its failing-test task. Frame-rate validation (SC-002) is manual-only on reference hardware per plan.md (documented exception).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Single project** (per plan.md Project Structure): `src/`, `tests/` at repository root; static-site frontend, no backend.

---

## ⏸️ Rescope (2026-12-26) — trait-system blocker removed; critical path banner VOID

**Decision (2026-12-26)**: The previous "Critical Path — very next task T019" banner is **VOID**. The dedicated trait-system assessment (`.specify/assessments/trait-system/`) is **SUSPENDED** (suspension record in its `research.md`; addendum in its `decision.md`): the owner accepted that the confirmed MVP (US1, Phases 1–3) does not depend on the trait system, and the parent feature is rescoped so the first slice's combat is **completable with a basic attack only** — the player can defeat enemies without any effect-trait/combo system. Consequences:

- **T019 is retired as an active task and deferred** with the trait system (see *Deferred work* at the end of this file). It no longer blocks anything.
- Trait-dependent tasks are **unblocked/redefined around basic-attack combat**: T024, T029–T032 proceed without traits; T021, T027, T028 are **deferred** (purely trait-scoped) — see *Deferred work*.
- **Performance validation (T044) is no longer gated on trait VFX** — SC-002 is measured on basic-attack combat (spec SC-002 rescope note).
- **Enemy encounter tuning (HP/damage) assumes basic-attack-only output** so the slice is actually winnable (T032 initial tuning; T049 full-loop tuning).
- Traceability for the future re-attachment: the suspended assessment stands as the design source; its recorded recommendation is **Option B — Primer & Compound States** (`.specify/assessments/trait-system/decision.md`). Deferred items must be re-attached from that assessment, not redesigned from scratch, when the suspension is lifted.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure per plan.md Project Structure and research.md R1–R4.

- [ ] T001 Create project structure per plan.md: `src/{core,platform,input,render,game,world,ui}/`, `tests/{unit,e2e}/`, `assets/`, `docs/performance/` (defer `src/game/traits.ts` and `src/game/combo.ts` — see Deferred work)
- [ ] T002 Initialize the TypeScript project: `package.json`, `tsconfig.json`, `vite.config.ts` with three.js, Vitest, and Playwright per plan.md Technical Context and research.md R1–R4
- [ ] T003 [P] Configure Vitest unit-test runner and `test:unit` npm script in `vitest.config.ts` / `package.json` (research.md R4)
- [ ] T004 [P] Configure Playwright Chromium e2e with the GPU flags per research.md R4 and the `test:e2e` script in `playwright.config.ts`
- [ ] T005 [P] Create `index.html` entry page loading `src/main.ts`, hosting the unsupported-platform message container (plan.md Project Structure)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T006 Write failing unit tests for the event bus and game loop in `tests/unit/core/` per plan.md Project Structure — confirm they FAIL
- [ ] T007 Implement `src/core/events.ts` internal event bus per plan.md Project Structure
- [ ] T008 Implement `src/core/loop.ts` game loop per plan.md Project Structure, with the frame-time sampling hook for telemetry per contracts/telemetry.md §1
- [ ] T009 Write failing unit tests for the GameState transition table in `tests/unit/core/state.test.ts` per data-model.md §6 `GameState.state` — confirm they FAIL
- [ ] T010 Implement `src/core/state.ts` game state machine per data-model.md §6 `GameState.state` transitions

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Launch and play instantly in a browser on Linux (Priority: P1) 🎯 MVP

**Goal**: A player on a Linux PC opens the game URL in a Chromium-based browser with WebGPU and reaches interactive gameplay with no install; unsupported browsers/platforms see a clear requirements message (spec US1, FR-001, FR-009).

**Independent Test**: quickstart.md scenarios V1–V2 — open the URL in Chromium on Linux → interactive gameplay; open in Firefox on Linux / Chromium on Windows / Chromium with WebGPU disabled → clear requirements message, never a blank screen.

### Tests for User Story 1 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T011 [P] [US1] Unit tests for the platform detection checks in `tests/unit/platform/detect.test.ts` per contracts/platform-support.md §1 and §4
- [ ] T012 [P] [US1] E2E test: launch with WebGPU disabled → requirements message visible in `tests/e2e/unsupported.spec.ts` (contracts/platform-support.md §4)
- [ ] T013 [P] [US1] E2E test: supported configuration → game canvas appears and `GameState` reaches `playing` in `tests/e2e/launch.spec.ts` (contracts/platform-support.md §4)

### Implementation for User Story 1

- [ ] T014 [US1] Implement `src/platform/detect.ts` — the three detection checks with their pass conditions and fallbacks per contracts/platform-support.md §1, failure logging per §3; no silent WebGL fallback (research.md R7)
- [ ] T015 [US1] Implement the unsupported-platform requirements message in `index.html` + `src/platform/detect.ts` per contracts/platform-support.md §3 (message content and contract points), with safe DOM rendering per plan.md ASVS checkpoint 1.2.1
- [ ] T016 [US1] Implement `src/render/renderer.ts` — three.js `WebGPURenderer` setup per research.md R10 (resolution, upscaling, antialias, and pixel-ratio parameters as specified there)
- [ ] T017 [US1] Implement `src/main.ts` bootstrap per contracts/platform-support.md §1–2 (detection gate, then the supported path)
- [ ] T018 [US1] Add a minimal placeholder scene (ground plane + spawn marker) so the player reaches interactive gameplay at the spawn point — satisfies US1's independent test; replaced by the US3 handcrafted environment

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently (V1–V2 pass)

---

## Phase 4: User Story 2 - Fight enemies with controller-driven action combat (Priority: P1)

**Goal**: A player uses an Xbox controller to move, attack, dodge, and defeat enemies with **basic-attack combat** — just-attack chain timing, positioning, and dodge/flight movement (spec US2, FR-003, FR-004). **Rescope (2026-12-26)**: the effect-trait/combo system (FR-005, US2 scenario 3) is deferred — this slice's combat is completable with a basic attack only; enemy HP/damage is tuned for basic-attack-only output so encounters are winnable.

**Independent Test**: quickstart.md scenario V3 — with an Xbox controller, move near an enemy, attack with the basic attack, defeat it. (Scenario V4, trait-stacking combo, is **deferred** with the trait system — see Deferred work.)

### ⏸️ Deferred — trait-system research (formerly critical-path T019)

> **Rescope (2026-12-26)**: the dedicated game-design research task T019 is **retired as an active task and deferred** with the trait system — it no longer blocks any task in this phase (see the Rescope banner at the top of this file and *Deferred work* at the end). The previously proposed trait names `ember` / `frost` / `gale` remain **INVALID** (rejected 2026-12-26 as too derivative of Genshin Impact) and must not be implemented. When the trait system resumes, re-attach from the suspended trait-system assessment (`.specify/assessments/trait-system/`; recorded recommendation: **Option B — Primer & Compound States**) — do not redesign from scratch.

### Tests for User Story 2 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T020 [P] [US2] Unit tests for radial deadzone math and mapping-table integrity in `tests/unit/input/` per contracts/input-mapping.md §2, §5–6 — confirm they FAIL
- [ ] T021 [P] [US2] ⏸️ **DEFERRED (trait-system)** — unit tests for combo/trait stacking math in `tests/unit/game/combo.test.ts` per data-model.md §5; returns with the trait system (see Deferred work). Basic-attack combat testing needs are covered by T022 and T023
- [ ] T022 [P] [US2] Unit tests for damage/hit detection, the just-attack chain window, and basic hit-react (stagger) application in `tests/unit/game/combat.test.ts` (research.md R6; data-model.md §1–2) — confirm they FAIL
- [ ] T023 [P] [US2] Unit tests for PlayerCharacter and Enemy state-machine transitions in `tests/unit/game/` per data-model.md §1–2 (basic-attack scope: no `combo`/`traitStatuses` fields — deferred per data-model.md rescope note) — confirm they FAIL

### Implementation for User Story 2

- [ ] T024 [US2] Implement `src/input/mapping.ts` — action ↔ button/axis mapping tables as data per contracts/input-mapping.md §3–5; button↔action bindings are stable (A = attack/chain step, X = heavy attack, A-while-airborne = air attack, B = dodge) and are **basic damage attacks only** — no trait application (deferred with the trait system); the invalid names `ember`/`frost`/`gale` must not appear
- [ ] T025 [US2] Implement `src/input/gamepad.ts` — gamepad acquisition and lifecycle per contracts/input-mapping.md §1, and stick input processing (radial deadzone) per §2
- [ ] T026 [US2] Implement `src/input/keyboard.ts` — keyboard/mouse fallback bindings per contracts/input-mapping.md §4
- [ ] T027 [US2] ⏸️ **DEFERRED (trait-system)** — implement `src/game/traits.ts` data-driven effect-trait definitions per data-model.md §4; returns with the trait system (see Deferred work)
- [ ] T028 [US2] ⏸️ **DEFERRED (trait-system)** — implement `src/game/combo.ts` combo tracker and stacking pure functions per data-model.md §5; returns with the trait system (see Deferred work). The just-attack chain window itself lives in `src/game/combat.ts` (T031) and is NOT deferred
- [ ] T029 [US2] Implement `src/game/player.ts` — PlayerCharacter per data-model.md §1, covering `PlayerCharacter.position` (bounds clamping vs `Environment.bounds` per §3), `PlayerCharacter.health`, `PlayerCharacter.movementState`, `PlayerCharacter.attackState`, and `PlayerCharacter.invulnerable`; all constraints, enum values, and state transitions per data-model.md §1 (the `combo` field is deferred per the data-model.md rescope note)
- [ ] T030 [US2] Implement `src/game/enemy.ts` — Enemy per data-model.md §2, covering `Enemy.behaviorState` (transitions driven by `Enemy.aggroRange`/`Enemy.attackRange`), `Enemy.health` (defeat feedback via the event bus), and basic hit-react (`stagger` on hit, *tunable* threshold); all enum values, bounds, and transition rules per data-model.md §2 (the `traitStatuses` field is deferred per the data-model.md rescope note)
- [ ] T031 [US2] Implement `src/game/combat.ts` — hit detection, damage application, just-attack chain windows, basic hit-react (stagger) application; emits hit-landed / enemy-defeated events on `src/core/events.ts`
- [ ] T032 [US2] Add a minimal combat arena (temporary ground + one enemy placement) so US2 is independently testable per quickstart.md V3 — replaced by the US3 handcrafted environment. **Enemy HP/damage must be tuned for basic-attack-only output** (no trait amplification available): the placeholder enemy must be defeatable with repeated basic attacks — initial default ≈ 5–8 basic-attack hits to defeat *(tunable)*

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently (V1–V3 pass; V4 deferred)

---

## Phase 5: User Story 3 - Explore one compact handcrafted 3D environment (Priority: P2)

**Goal**: A player explores a single compact, handcrafted 3D environment with clear world bounds, presented in a 3DS/JRPG-style art direction (spec US3, FR-002, FR-008).

**Independent Test**: quickstart.md scenario V5 — walk from spawn to every edge of the environment; bounds prevent leaving the designed space; the space is navigable and visually coherent with consistent 3DS/JRPG art direction.

### Tests for User Story 3 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T033 [P] [US3] Unit tests for environment validation in `tests/unit/world/environment.test.ts`: `Environment.spawnPoint` and every `Environment.enemyPlacements` position inside `Environment.bounds` per data-model.md §3 — confirm they FAIL

### Implementation for User Story 3

- [ ] T034 [US3] Implement `src/world/environment.ts` — the single handcrafted scene per data-model.md §3, covering `Environment.bounds`, `Environment.spawnPoint`, `Environment.enemyPlacements`, and `Environment.objectiveZone` with all types and validation rules per data-model.md §3; replaces the US2 placeholder arena; enforces bounds clamping for player and enemies every frame
- [ ] T035 [US3] Implement `src/render/materials.ts` — TSL toon/node materials for the 3DS/JRPG stylized look (FR-008) per research.md R8 and R10 (geometry, texture, and shadow approach as specified there)
- [ ] T036 [US3] Source and add `assets/` files (`.glb` models, textures, audio), each passing the Apache-2.0 Clean asset-sourcing gate with license provenance recorded per research.md R8 and constitution Principle IV (including AI-assistance disclosure)

**Checkpoint**: At this point, User Stories 1–3 should all work independently (V1–V5 pass, excluding deferred V4)

---

## Phase 6: User Story 4 - Complete a short, complete adventure loop (Priority: P2)

**Goal**: A player can finish the slice in one sitting: start, pursue a simple objective, reach a win or lose state, and restart cleanly for another run (spec US4, FR-007).

**Independent Test**: quickstart.md scenarios V6–V8, V10 — complete the objective → win state; player health reaches zero → lose state; choose play again → clean restart from the beginning; tab focus loss mid-game → pause.

### Tests for User Story 4 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T037 [P] [US4] Unit tests for win/lose/restart transitions and full in-memory reset in `tests/unit/core/state.test.ts` per data-model.md §6 `GameState` — covers `GameState.state` transitions driven by `GameState.objective.isComplete` and `PlayerCharacter.health`, and the §6 restart reset (PlayerCharacter, all Enemies, Environment placements, `GameState.runStats`; the Combo reset is deferred with the trait system per the data-model.md rescope note) — confirm they FAIL

### Implementation for User Story 4

- [ ] T038 [US4] Implement the objective per the 2026-12-26 decision recorded in data-model.md §6: **defeat all placed enemies** — wire `GameState.objective.isComplete` from enemy-defeated events in `src/core/state.ts` (enemy placements from `src/world/environment.ts`); `Environment.objectiveZone` remains optional/unused unless the design changes. Enemy placements must be tuned so the objective is completable with basic attacks only (see T049)
- [ ] T039 [US4] Implement `src/ui/screens.ts` — win/lose/restart, pause, and reconnect-prompt screens per data-model.md §6; safe DOM rendering per plan.md ASVS checkpoint 1.2.1
- [ ] T040 [US4] Implement `src/ui/hud.ts` — health and objective status (combo/trait display deferred with the trait system per plan.md Project Structure)
- [ ] T041 [US4] Implement restart as a full in-memory reset per data-model.md §6 (no persistence, research.md R9); surface `GameState.runStats` (`elapsedTime`, `enemiesDefeated`; `maxCombo` deferred with the trait system) on the win/lose screens
- [ ] T042 [US4] Implement pause on tab hidden / lost focus in `src/core/loop.ts` or `src/main.ts` (spec assumption; mechanism per contracts/input-mapping.md §5)

**Checkpoint**: All user stories should now be independently functional (V1–V8, V10 pass, excluding deferred V4)

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements and validations that affect multiple user stories.

- [ ] T043 [P] Implement `src/ui/telemetry.ts` — frame-time sampling and toggleable debug overlay per contracts/telemetry.md §1–2
- [ ] T044 [P] Create the `docs/performance/` evidence-record template per contracts/telemetry.md §3 and run the SC-002 validation session on Intel Iris-class hardware per quickstart.md §5, committing the completed record. **Rescope (2026-12-26)**: validation is measured on **basic-attack combat** — it is no longer gated on trait apply/trigger/react VFX (deferred with the trait system; their VFX budget is allocated when the trait system resumes)
- [ ] T045 Verify the plan.md ASVS L1 checkpoint across the implementation (all items in plan.md's ASVS L1 Checkpoint section), including dependency scanning per `docs/security/asvs-l1.md`
- [ ] T046 Run the full quickstart.md validation scenarios on the reference setup per quickstart.md §1 and §4 — V1–V3, V5–V11 (V4 is deferred with the trait system), including V9 and V11
- [ ] T047 Run the quickstart.md §6 release checklist (SC-005)
- [ ] T048 Final quality gate per the constitution's Development Workflow quality gates, using the tools defined in plan.md Technical Context
- [ ] T049 [US2/US4] Tune enemy encounter HP/damage across the handcrafted environment so the full adventure loop is **winnable with basic attacks only** (no trait/combo amplification — deferred per the 2026-12-26 rescope): playtest the complete loop, adjust `Enemy.health.max`, player damage numbers, and enemy damage *(tunable)* per data-model.md §1–2, and record the final tunables

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2): US1 → US2 → US3 → US4
- **Polish (Phase 7)**: Depends on all desired user stories being complete
- **⏸️ Deferred (trait-system)**: T019, T021, T027, T028 and quickstart scenario V4 are deferred with the trait system — they block nothing in this slice (see Deferred work below)

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Uses a minimal placeholder arena (T032) so it is independently testable; integrates with US1's bootstrap/loop but does not depend on US3. **Rescope (2026-12-26)**: no dependency on the deferred trait system — basic-attack combat only
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - Replaces the US1/US2 placeholder scenes (T018, T032); independently testable via V5
- **User Story 4 (P2)**: Can start after Foundational (Phase 2) - Wires objective/win/lose/restart into the US1–US3 components; independently testable via V6–V8

### Within Each User Story

- Tests MUST be written and confirmed FAILING before implementation (constitution Principle III)
- Models before services
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- Setup tasks T003, T004, T005 can run in parallel
- US1 test tasks T011, T012, T013 can run in parallel
- US2 test tasks T020, T022, T023 can run in parallel (T021 deferred)
- US3 test task T033 and US4 test task T037 are independent of each other
- Polish tasks T043 and T044 can run in parallel
- Different user stories can be worked on in parallel by different team members once Foundational completes

---

## Parallel Example: User Story 2

```bash
# Launch all tests for User Story 2 together (test-first, confirm all FAIL):
Task: "Unit tests for radial deadzone math and mapping-table integrity in tests/unit/input/"
Task: "Unit tests for damage/hit detection, just-attack chain window, and basic hit-react in tests/unit/game/combat.test.ts"
Task: "Unit tests for PlayerCharacter and Enemy state-machine transitions in tests/unit/game/"

# Then implement input layer (different files, parallelizable):
Task: "Implement src/input/mapping.ts"
Task: "Implement src/input/gamepad.ts"
Task: "Implement src/input/keyboard.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only) — scope confirmed 2026-12-26

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently (quickstart.md V1–V2)
5. Deploy/demo if ready — the "open a tab and play" value is proven

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently (V1–V2) → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently (V3; V4 deferred) → Deploy/Demo (combat risk SC-004 resolved with basic-attack combat)
4. Add User Story 3 → Test independently (V5) → Deploy/Demo
5. Add User Story 4 → Test independently (V6–V8) → Deploy/Demo (complete slice)
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Deferred work — trait system (⏸️ SUSPENDED assessment, 2026-12-26)

The effect-trait/combo system (FR-005, US2 scenario 3) is **deferred, not deleted**. The dedicated trait-system assessment (`.specify/assessments/trait-system/`) is **SUSPENDED** — its `research.md` suspension record and `decision.md` addendum are the authoritative record and must not be modified while the suspension is active. When the trait system is revisited: lift the suspension (per the assessment's own instructions, in one commit), then re-attach the deferred work below **from the assessment's recorded recommendation — Option B: Primer & Compound States** (`.specify/assessments/trait-system/decision.md` handoff) — re-validating assumptions against the then-current codebase. Do not redesign from scratch; do not use the invalid `ember`/`frost`/`gale` names.

- [ ] **T019** (deferred) [US2] dedicated game-design research task: design the effect-trait system — trait identities/names, count, sources, effects, and combo stacking rules incl. whether a resonance-style bonus exists. **Rescope (2026-12-26)**: retired from the critical path; the suspended assessment (Option B — Primer & Compound States) is the recorded design source, so on resumption this task becomes *fold-in/validation* of that design against the then-current codebase rather than greenfield research. On completion: record the outcome in `specs/001-3d-adv-game/research.md` and update data-model.md §4–5, contracts/input-mapping.md §3, quickstart.md V4, and this file to match
- [ ] **T021** (deferred) [US2] unit tests for combo/trait stacking math in `tests/unit/game/combo.test.ts` per data-model.md §5 as revised on resumption
- [ ] **T027** (deferred) [US2] implement `src/game/traits.ts` — data-driven effect-trait definitions per data-model.md §4 as revised on resumption; unit-test referential integrity of every `traitId`
- [ ] **T028** (deferred) [US2] implement `src/game/combo.ts` — combo tracker and stacking pure functions per data-model.md §5 as revised on resumption
- [ ] **V4** (deferred) quickstart.md validation scenario: trait-stacking combo (US2 scenario 3; FR-005)
- [ ] Trait VFX budget allocation for the SC-002 performance target (deferred with T044's rescope note; Option A is the assessment's recorded fallback if the VFX legibility assumption fails)
- [ ] Deferred model fields return: `PlayerCharacter.combo`, `Enemy.traitStatuses`, `GameState.runStats.maxCombo`, combo/trait HUD display, and the Combo restart reset (data-model.md §1, §2, §5, §6)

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
- US2 and US3 both touch the environment: US2 uses a minimal placeholder arena (T032) and US3 replaces it with the handcrafted scene (T034) — this keeps each story independently testable
- **Decision log (2026-12-26)**: (1) adventure objective = defeat all placed enemies (recorded in data-model.md §6, implemented in T038); (2) MVP scope = US1 only; (3) the trait names `ember`/`frost`/`gale` are INVALID (too derivative of Genshin Impact); (4) **rescope: the trait-system blocker is removed** — the trait-system assessment is SUSPENDED (`.specify/assessments/trait-system/`), the previous "T019 is the critical-path very-next task" decision is **VOID**, T019/T021/T027/T028 and scenario V4 are deferred (see Deferred work above), combat is completable with a basic attack only, performance validation (T044) is no longer gated on trait VFX, and enemy HP/damage tuning assumes basic-attack-only output (T032, T049) so the slice is winnable; the suspended assessment (Option B — Primer & Compound States) is the future design source for re-attachment
