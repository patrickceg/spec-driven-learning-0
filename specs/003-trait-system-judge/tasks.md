---

description: "Task list for Trait-System Judge skill implementation"
---

# Tasks: Trait-System Judge

**Input**: Design documents from `/specs/003-trait-system-judge/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/verdict-format.md, quickstart.md

**Tests**: No automated tests — the deliverable is a SKILL.md instruction document (constitution Principle III documented exception). Validation is manual via quickstart.md scenarios.

**Organization**: Tasks are grouped by user story. US1 (P1) builds the core verdict-producing skill. US2 (P2) adds the abstention path. Both are implemented in the same file (`.vibe/skills/speckit-assess-trait-system/SKILL.md`).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)
- Include exact file paths in descriptions

## Path Conventions

- **Skill file**: `.vibe/skills/speckit-assess-trait-system/SKILL.md`
- **Input docs**: `.specify/assessments/trait-system/*.md`
- **Metrics catalog**: `.specify/assessments/ai-game-design-workstream/research.md`
- **Verdict output**: `.specify/assessments/trait-system/judge-verdict.md`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the skill directory structure

- [X] T001 Create skill directory at `.vibe/skills/speckit-assess-trait-system/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Verify all input documents exist before writing the skill

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Verify all 5 trait-system design documents exist at `.specify/assessments/trait-system/` (intake.md, research.md, problem.md, concept.md, decision.md)
- [X] T003 Verify metrics catalog exists at `.specify/assessments/ai-game-design-workstream/research.md` (section: "Objective metrics catalog for a combat-design gate")

**Checkpoint**: All inputs verified — skill implementation can begin

---

## Phase 3: User Story 1 - Trait-System Keep/Kill Verdict (Priority: P1) 🎯 MVP

**Goal**: The skill reads the trait-system design documents and produces a structured keep/kill verdict grounded in design-time objective metrics, stating which metrics were applied and what each found.

**Independent Test**: Invoke the skill on the trait-system design documents and verify that a structured verdict is produced at `.specify/assessments/trait-system/judge-verdict.md`, conforming to `contracts/verdict-format.md`, stating which metrics were applied.

### Implementation for User Story 1

- [X] T004 [US1] Write SKILL.md YAML frontmatter at `.vibe/skills/speckit-assess-trait-system/SKILL.md` — fields: `name: speckit-assess-trait-system`, `description`, `compatibility`, `user-invocable: true`, `disable-model-invocation: false` (per data-model.md Entity: Skill Definition)
- [X] T005 [US1] Write skill instructions for reading all 5 design documents from `.specify/assessments/trait-system/` — the skill MUST read intake.md, research.md, problem.md, concept.md, and decision.md before rendering any verdict (FR-001; data-model.md Entity: Trait-System Design Documents)
- [X] T006 [US1] Write skill instructions for applying design-time metrics from the catalog — specifically categories A (combat math: TTK/DPS bands, kill-rate parity, structural/graph metrics), D (framework checklists: Impact Feel 19-feature, MAQV vectors), and E (frame budget constraint check vs. 30 FPS Intel Iris target) from `.specify/assessments/ai-game-design-workstream/research.md`; categories B (simulated-play) and C (telemetry) MUST be excluded per FR-007 (research.md R3; data-model.md Entity: Objective Metrics Catalog)
- [X] T007 [US1] Write skill instructions for producing a structured verdict conforming to `specs/003-trait-system-judge/contracts/verdict-format.md` — the verdict MUST state which metrics were applied and what each found (FR-003, FR-004; data-model.md Entity: Verdict, fields: `verdict`, `metrics_applied`, `metrics_skipped`, `design_docs_read`, `timestamp`)
- [X] T008 [US1] Write skill instructions for writing the verdict to `.specify/assessments/trait-system/judge-verdict.md` — co-located with the assessed design documents per the speckit-assess pattern (research.md R2)
- [X] T009 [US1] Write skill instructions enforcing scope constraints — the skill MUST NOT measure game feel, MUST NOT use multi-agent orchestration, MUST NOT produce a speckit handoff format, and MUST serve only the suspended trait system for `001-3d-adv-game` (FR-007, FR-008, FR-009, FR-010; spec.md Edge Cases)

**Checkpoint**: At this point, User Story 1 should be fully functional — the skill can produce a KEEP or KILL verdict with metrics stated

---

## Phase 4: User Story 2 - Honest Abstention When Metrics Don't Apply (Priority: P2)

**Goal**: When no listed metric applies to the design documents, the skill abstains explicitly rather than fabricating a verdict, explaining which metrics were considered and why none applied.

**Independent Test**: Invoke the skill on design documents that lack sufficient structured detail for any listed metric, and verify that an explicit ABSTAIN verdict is produced with per-metric skip reasons.

### Implementation for User Story 2

- [X] T010 [US2] Add abstention logic to `.vibe/skills/speckit-assess-trait-system/SKILL.md` — when no design-time metric from the catalog can be applied, the skill MUST produce an ABSTAIN verdict with `abstention_reason` explaining which metrics were considered and why none applied (FR-005; data-model.md Entity: Verdict, field: `abstention_reason`; contracts/verdict-format.md ABSTAIN example)
- [X] T011 [US2] Add metrics-skipped reporting to `.vibe/skills/speckit-assess-trait-system/SKILL.md` — when some metrics apply but others cannot be computed, the verdict MUST list skipped metrics with reasons in the `metrics_skipped` field (spec.md Edge Cases; data-model.md Entity: Verdict, field: `metrics_skipped`)
- [X] T012 [US2] Add missing-input handling to `.vibe/skills/speckit-assess-trait-system/SKILL.md` — when design documents are missing or incomplete, the skill MUST report the missing input and abstain rather than fabricating a verdict (spec.md Edge Cases)
- [X] T013 [US2] Add NO GO (KILL) handling to `.vibe/skills/speckit-assess-trait-system/SKILL.md` — the verdict simply states KILL; generating alternatives is OUT OF SCOPE (spec.md Edge Cases; owner ruling intake clarification 19)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work — the skill produces verdicts when metrics apply and abstains honestly when they don't

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validate the complete skill against all quickstart scenarios

- [X] T014 Run quickstart.md Scenario 1 — invoke skill, verify verdict produced at `.specify/assessments/trait-system/judge-verdict.md` conforming to `contracts/verdict-format.md`
- [X] T015 Run quickstart.md Scenario 2 — verify verdict states which metrics were applied and what each found, with citations to design doc sections
- [X] T016 Run quickstart.md Scenario 3 — verify honest abstention when metrics don't apply (expected outcome for current trait-system docs, which defer concrete numbers)
- [X] T017 Run quickstart.md Scenario 4 — temporarily rename a design doc, invoke skill, verify missing-input reporting and abstention, then restore
- [X] T018 Run quickstart.md Scenario 5 — verify no feel-based judgments appear anywhere in the verdict
- [X] T019 Verify SKILL.md frontmatter is valid — skill appears in `.vibe/skills/` listing and is user-invocable

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion
- **User Story 2 (Phase 4)**: Depends on US1 completion (extends the same SKILL.md file)
- **Polish (Phase 5)**: Depends on US1 and US2 completion

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after US1 (Phase 3) - Extends the same SKILL.md file with abstention logic; cannot be developed truly independently since both stories share the same file

### Within Each User Story

- US1: Frontmatter → document reading → metrics application → verdict format → output writing → scope constraints (T004→T009, sequential within the same file)
- US2: Abstention logic → metrics-skipped → missing-input → NO GO handling (T010→T013, sequential within the same file)

### Parallel Opportunities

- T002 and T003 can run in parallel (verifying different files)
- T014–T018 can run in parallel (independent validation scenarios)
- No other parallel opportunities — all implementation tasks edit the same SKILL.md file

---

## Parallel Example: Validation (Phase 5)

```bash
# Launch all validation scenarios together:
Task: "Run quickstart.md Scenario 1 — verdict production"
Task: "Run quickstart.md Scenario 2 — metrics transparency"
Task: "Run quickstart.md Scenario 3 — honest abstention"
Task: "Run quickstart.md Scenario 5 — no feel measurement"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002, T003)
3. Complete Phase 3: User Story 1 (T004–T009)
4. **STOP and VALIDATE**: Run quickstart Scenario 1 — invoke the skill and verify a verdict is produced
5. The skill can now produce KEEP/KILL verdicts — this is the MVP

### Incremental Delivery

1. Complete Setup + Foundational → Inputs verified
2. Add US1 (T004–T009) → Skill produces verdicts → Validate (MVP!)
3. Add US2 (T010–T013) → Skill abstains honestly → Validate
4. Run all validation scenarios (T014–T019) → Feature complete

### Notes on Single-File Delivery

Unlike typical software features, this deliverable is a single SKILL.md file. US1 and US2 are two code paths within the same instruction document. They are sequenced (US1 first, then US2) rather than parallel because both edit the same file. The "independent test" for each story is a separate quickstart scenario validating that story's specific behavior.

---

## Summary

| Phase | Tasks | Story | Description |
|---|---|---|---|
| 1 | T001 | — | Create skill directory |
| 2 | T002–T003 | — | Verify input documents exist |
| 3 | T004–T009 | US1 (P1) | Core skill: read docs, apply metrics, produce verdict |
| 4 | T010–T013 | US2 (P2) | Abstention logic, edge case handling |
| 5 | T014–T019 | — | Validation against quickstart scenarios |

**Total**: 19 tasks
**MVP scope**: Phase 1 + 2 + 3 (T001–T009) — skill produces keep/kill verdicts
**Full feature**: All phases (T001–T019) — skill produces verdicts AND abstains honestly
