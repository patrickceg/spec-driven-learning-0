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

## ⚠️ Critical Path — Very Next Task: T019 (trait-system game-design research)

**Decision (2026-12-26)**: T019 (located in Phase 4 below) is the **very next thing to do** — schedule it immediately, before or in parallel with Phase 1–3 work; do NOT wait for Phase 4 to begin. Rationale: the project is effectively blocked without the trait design — even performance validation is gated, because trait apply/trigger/react VFX may impact the FPS target (SC-002), so meaningful performance measurement requires trait test graphics. T019 blocks all trait-dependent US2 tasks (T021, T024, T027–T032) and trait-related performance validation (T044). The confirmed MVP (US1, Phases 1–3) does not depend on T019 and may proceed in parallel. Standing rule: any `/speckit-analyze` run MUST surface T019 as the immediate next action (mandated in the speckit-analyze skill, step 7).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure per plan.md Project Structure and research.md R1–R4.

- [ ] T001 Create project structure per plan.md: `src/{core,platform,input,render,game,world,ui}/`, `tests/{unit,e2e}/`, `assets/`, `docs/performance/`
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

**Goal**: A player uses an Xbox controller to move, attack, dodge, and defeat enemies, with a combo system that rewards stacking different effect traits within a single combo (spec US2, FR-003, FR-004, FR-005).

**Independent Test**: quickstart.md scenarios V3–V4 — with an Xbox controller, move near an enemy, attack, defeat it; chain hits with different traits in one combo and compare against repeating a single trait (distinct-trait chain must be measurably stronger per data-model.md §5).

### ⚠️ NEXT TASK — Critical-Path Research T019 (BLOCKING — see Critical Path banner at top of this file)

> **⚠️ The previously proposed trait names `ember` / `frost` / `gale` are INVALID** (rejected 2026-12-26 as too derivative of Genshin Impact). They are marked invalid in data-model.md §4, research.md R6, contracts/input-mapping.md §3, quickstart.md V4, and plan.md. Do NOT implement those names. The trait identities, count, sources, effects, and stacking rules (including the resonance bonus) are to be designed from a game-design perspective by the task below; all trait-dependent tasks in this phase are provisional until it completes.

- [ ] T019 [US2] dedicated game-design research task: design the effect-trait system from a game-design perspective — trait identities/names, count (spec allows 2–3), sources (character/weapon/attack type), effects, and combo stacking rules incl. whether a resonance-style bonus exists; record the outcome as a new section in `specs/001-3d-adv-game/research.md` (or a dedicated design note under `specs/001-3d-adv-game/`) and update data-model.md §4–5, contracts/input-mapping.md §3, and quickstart.md V4 to match; **critical path (2026-12-26): schedule immediately, before or in parallel with Phase 1–3** — blocks T021, T024, T027, T028, T032, the trait-dependent parts of T029–T031, and trait-related performance validation (T044: trait apply/trigger/react VFX may impact the FPS target, so performance measurement needs trait test graphics)

### Tests for User Story 2 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T020 [P] [US2] Unit tests for radial deadzone math and mapping-table integrity in `tests/unit/input/` per contracts/input-mapping.md §2, §5–6 — confirm they FAIL
- [ ] T021 [P] [US2] Unit tests for combo/trait stacking math in `tests/unit/game/combo.test.ts` per data-model.md §5 — covers `Combo.traitSequence`, `Combo.distinctTraits`, `Combo.windowRemaining`, `Combo.hitCount`, `Combo.amplification`, and the §5 stacking rules (amplification, diminishing returns, resonance, combo reset); **concrete rules PROVISIONAL pending T019 research** — confirm they FAIL
- [ ] T022 [P] [US2] Unit tests for damage/hit detection and the just-attack chain window in `tests/unit/game/combat.test.ts` (research.md R6) — confirm they FAIL
- [ ] T023 [P] [US2] Unit tests for PlayerCharacter and Enemy state-machine transitions in `tests/unit/game/` per data-model.md §1–2 — confirm they FAIL

### Implementation for User Story 2

- [ ] T024 [US2] Implement `src/input/mapping.ts` — action ↔ button/axis mapping tables as data per contracts/input-mapping.md §3–5; button↔action bindings are stable, but the trait-sourced attack labels (heavy/air/finisher) follow the T019 research outcome — the invalid names `ember`/`frost`/`gale` must not appear
- [ ] T025 [US2] Implement `src/input/gamepad.ts` — gamepad acquisition and lifecycle per contracts/input-mapping.md §1, and stick input processing (radial deadzone) per §2
- [ ] T026 [US2] Implement `src/input/keyboard.ts` — keyboard/mouse fallback bindings per contracts/input-mapping.md §4
- [ ] T027 [US2] Implement `src/game/traits.ts` — data-driven effect-trait definitions per data-model.md §4 as revised by the T019 research: `EffectTrait.id` (trait set defined by T019 — the previously proposed `ember | frost | gale` names are INVALID, do not use), `EffectTrait.sourceType`, and `EffectTrait.baseEffect` (value sets per data-model.md §4 as revised by T019); unit-test referential integrity of every `traitId` referenced by attacks or combo records
- [ ] T028 [US2] Implement `src/game/combo.ts` — combo tracker and stacking pure functions per data-model.md §5 as revised by the T019 research: `Combo.traitSequence` (each entry must reference a valid `EffectTrait.id`), `Combo.windowRemaining`, `Combo.hitCount`, `Combo.amplification`; stacking rules (amplification formula, diminishing returns, resonance) follow the T019 outcome
- [ ] T029 [US2] Implement `src/game/player.ts` — PlayerCharacter per data-model.md §1, covering `PlayerCharacter.position` (bounds clamping vs `Environment.bounds` per §3), `PlayerCharacter.health`, `PlayerCharacter.movementState`, `PlayerCharacter.attackState`, and `PlayerCharacter.invulnerable`; all constraints, enum values, and state transitions per data-model.md §1
- [ ] T030 [US2] Implement `src/game/enemy.ts` — Enemy per data-model.md §2, covering `Enemy.behaviorState` (transitions driven by `Enemy.aggroRange`/`Enemy.attackRange`), `Enemy.health` (defeat feedback via the event bus), and `Enemy.traitStatuses` (`TraitStatus` per data-model.md §4); all enum values, bounds, and transition rules per data-model.md §2 and §4
- [ ] T031 [US2] Implement `src/game/combat.ts` — hit detection, damage application, just-attack chain windows; emits hit-landed / enemy-defeated events on `src/core/events.ts`
- [ ] T032 [US2] Add a minimal combat arena (temporary ground + one enemy placement) so US2 is independently testable per quickstart.md V3–V4 — replaced by the US3 handcrafted environment

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently (V1–V4 pass)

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

**Checkpoint**: At this point, User Stories 1–3 should all work independently (V1–V5 pass)

---

## Phase 6: User Story 4 - Complete a short, complete adventure loop (Priority: P2)

**Goal**: A player can finish the slice in one sitting: start, pursue a simple objective, reach a win or lose state, and restart cleanly for another run (spec US4, FR-007).

**Independent Test**: quickstart.md scenarios V6–V8, V10 — complete the objective → win state; player health reaches zero → lose state; choose play again → clean restart from the beginning; tab focus loss mid-game → pause.

### Tests for User Story 4 ⚠️ Test-First

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T037 [P] [US4] Unit tests for win/lose/restart transitions and full in-memory reset in `tests/unit/core/state.test.ts` per data-model.md §6 `GameState` — covers `GameState.state` transitions driven by `GameState.objective.isComplete` and `PlayerCharacter.health`, and the §6 restart reset (PlayerCharacter, all Enemies, Combo, Environment placements, `GameState.runStats`) — confirm they FAIL

### Implementation for User Story 4

- [ ] T038 [US4] Implement the objective per the 2026-12-26 decision recorded in data-model.md §6: **defeat all placed enemies** — wire `GameState.objective.isComplete` from enemy-defeated events in `src/core/state.ts` (enemy placements from `src/world/environment.ts`); `Environment.objectiveZone` remains optional/unused unless the design changes
- [ ] T039 [US4] Implement `src/ui/screens.ts` — win/lose/restart, pause, and reconnect-prompt screens per data-model.md §6; safe DOM rendering per plan.md ASVS checkpoint 1.2.1
- [ ] T040 [US4] Implement `src/ui/hud.ts` — health, combo/trait display, objective status
- [ ] T041 [US4] Implement restart as a full in-memory reset per data-model.md §6 (no persistence, research.md R9); surface `GameState.runStats` (`elapsedTime`, `enemiesDefeated`, `maxCombo`) on the win/lose screens
- [ ] T042 [US4] Implement pause on tab hidden / lost focus in `src/core/loop.ts` or `src/main.ts` (spec assumption; mechanism per contracts/input-mapping.md §5)

**Checkpoint**: All user stories should now be independently functional (V1–V8, V10 pass)

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements and validations that affect multiple user stories.

- [ ] T043 [P] Implement `src/ui/telemetry.ts` — frame-time sampling and toggleable debug overlay per contracts/telemetry.md §1–2
- [ ] T044 [P] Create the `docs/performance/` evidence-record template per contracts/telemetry.md §3 and run the SC-002 validation session on Intel Iris-class hardware per quickstart.md §5, committing the completed record
- [ ] T045 Verify the plan.md ASVS L1 checkpoint across the implementation (all items in plan.md's ASVS L1 Checkpoint section), including dependency scanning per `docs/security/asvs-l1.md`
- [ ] T046 Run the full quickstart.md validation scenarios V1–V11 on the reference setup per quickstart.md §1 and §4, including V9 and V11
- [ ] T047 Run the quickstart.md §6 release checklist (SC-005)
- [ ] T048 Final quality gate per the constitution's Development Workflow quality gates, using the tools defined in plan.md Technical Context

---

## Dependencies & Execution Order

### Phase Dependencies

- **⚠️ Critical path (2026-12-26)**: T019 (trait-system research) is the very next task — schedule immediately, before or in parallel with Phase 1–3; it blocks all trait-dependent US2 work (T021, T024, T027–T032) and trait-related performance validation (T044). See the Critical Path banner at the top of this file.
- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2): US1 → US2 → US3 → US4
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Uses a minimal placeholder arena (T032) so it is independently testable; integrates with US1's bootstrap/loop but does not depend on US3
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
- US2 test tasks T020, T021, T022, T023 can run in parallel
- US3 test task T033 and US4 test task T037 are independent of each other
- Polish tasks T043 and T044 can run in parallel
- Different user stories can be worked on in parallel by different team members once Foundational completes

---

## Parallel Example: User Story 2

```bash
# Launch all tests for User Story 2 together (test-first, confirm all FAIL):
Task: "Unit tests for radial deadzone math and mapping-table integrity in tests/unit/input/"
Task: "Unit tests for combo/trait stacking math in tests/unit/game/combo.test.ts"
Task: "Unit tests for damage/hit detection and just-attack chain window in tests/unit/game/combat.test.ts"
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
3. Add User Story 2 → Test independently (V3–V4) → Deploy/Demo (combat risk SC-004 resolved)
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
- **Decision log (2026-12-26)**: (1) adventure objective = defeat all placed enemies (recorded in data-model.md §6, implemented in T038); (2) MVP scope = US1 only; (3) the trait names `ember`/`frost`/`gale` are INVALID (too derivative of Genshin Impact) — marked invalid in data-model.md §4, research.md R6, contracts/input-mapping.md §3, quickstart.md V4, and plan.md; the trait system (identities, count, effects, stacking rules incl. resonance) is redesigned by the dedicated game-design research task T019; (4) **T019 is the critical-path very-next task** — the project is effectively blocked without the trait design because even performance validation is gated (trait apply/trigger/react VFX may impact the FPS target SC-002, so performance measurement needs trait test graphics); any `/speckit-analyze` run must surface T019 as the immediate next action
