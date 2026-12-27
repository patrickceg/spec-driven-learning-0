# Tasks: AI Game Design Studio

**Input**: Design documents from `/specs/003-ai-game-design-studio/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md — all present. `docs/vision.md` already exists (FR-020 prerequisite satisfied).

**Tests**: NONE. This feature delivers static TOML configuration profiles — declarative agent definitions, not executable code. There is no automated test surface. The profiles are validated by the Vibe CLI host loading them (invalid files are reported as config issues at startup) and by manual behavioral validation in real studio sessions per quickstart.md. Documented Test-First exception per constitution Principle III (plan.md Constitution Check; research.md R6).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths in every description

## Path Conventions

Agent configuration feature (plan.md Project Type): profiles in `.vibe/agents/`, pointer file at repository root. Paths below follow plan.md Project Structure.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify prerequisites and create the profile directory.

- [ ] T001 Verify `docs/vision.md` exists and is readable (FR-020 prerequisite — the studio consumes but never owns it; spec assumption: user authors it before implementation)
- [ ] T002 Create `.vibe/agents/` directory at repository root (plan.md Project Structure)

---

## Phase 2: User Story 1 - Describe Game Concept to AI Director (Priority: P1) 🎯 MVP

**Goal**: Eleven Vibe agent profiles in `.vibe/agents/` — the AI Director main-agent profile and ten specialist subagent profiles — that together deliver the core evaluate-and-refine loop (FR-001–FR-003, FR-007–FR-008). The director evaluates the six design parameters (map, art style, initial world, camera settings, movement, game system) in the contracted format (contracts/director-evaluation.md); specialists are spawned only on explicit user request (FR-014, contracts/agent-profiles.md §3).

All profile tasks (T003–T013) follow the field definitions and constraints in data-model.md §1 `Studio Agent`: `name` (pattern `studio-<role>`), `kind` (`main-agent` or `subagent`), `description` (non-empty), `instructions` (non-empty, ≤ 65,536 chars), `model_keys` (MUST be empty), `write_regions` (per-role folders per contracts/write-regions.md §1), `role_title` (spec Key Entities name), `read_scope` (whole repo read-only; Spec Kit trees never writable), `consultation_trigger` (involvement only on explicit user request), `excluded_roles` (no developer or QA roles).

**Independent Test**: `vibe --agent studio-director` starts a session with no config warnings; submit a complete six-parameter concept and receive structured feedback covering all six dimensions (quickstart V1, SC-001/SC-002/SC-006).
### Implementation for User Story 1

- [ ] T003 [US1] Create `.vibe/agents/studio-director.toml` — main-agent profile (no `agent_type` key). Per data-model.md §1 `Studio Agent`: `name` = `studio-director`, `kind` = `main-agent`, `description` non-empty, `instructions` non-empty and ≤ 65,536 chars, `model_keys` empty, `write_regions` = `docs/director-agent/` + `images/director-agent/`. Required fields: `display_name`, `description`, `instructions`. Instructions must: reference `specs/003-ai-game-design-studio/contracts/director-evaluation.md` for the evaluation format (not inline it); reference `contracts/agent-profiles.md` §3 for the consultation flow; reference `contracts/write-regions.md` for write-scope rules; state the non-authoritative-research rule (FR-004–FR-006) referencing `docs/concepts/README.md` and the constitution; state the Spec Kit boundary rules (FR-015–FR-019); include the originality requirement (Principle IV); direct the director to read `docs/vision.md` for divergence-mention (FR-012) and `docs/concepts/` as non-authoritative context (FR-004); direct the director to populate the Conflict References section per `contracts/director-evaluation.md` §2 — conflicts with the constitution, vision, sub-agent input, or owner direction (FR-009; data-model.md §3 `Evaluation Feedback.conflict_references`). Set `[tools.write_file]` and `[tools.edit]` to `permission = "ask"` (research.md R5). Set NO model keys (FR-022; data-model.md §1 `Studio Agent.model_keys`). Keep `instructions` ≤ 65,536 chars (data-model.md §1 `Studio Agent.instructions`).
- [ ] T004 [P] [US1] Create `.vibe/agents/studio-writer.toml` — subagent profile (`agent_type = "subagent"`). Per data-model.md §1 `Studio Agent`: `name` = `studio-writer`, `kind` = `subagent`, `description` non-empty, `instructions` non-empty and ≤ 65,536 chars, `model_keys` empty, `write_regions` = `docs/writer-agent/`. Required fields: `description`, `instructions`. Instructions must: define the Writer role (story arcs, lore drafts, dialogue sketches per contracts/write-regions.md §1); reference the non-authoritative-research rule and Spec Kit boundary; include originality requirement. Set `[tools.write_file]` and `[tools.edit]` to `permission = "ask"` with denylist covering all contracts/write-regions.md §2 trees and allowlist of `docs/writer-agent/**` (research.md R5). Set NO model keys (data-model.md §1 `Studio Agent.model_keys`).
- [ ] T005 [P] [US1] Create `.vibe/agents/studio-combat-system-designer.toml` — subagent profile. Same structure as T004: role = Combat System Designer (combat concept notes, encounter sketches per write-regions.md §1); denylist all §2 trees; allowlist `docs/combat-system-designer-agent/**`; no model keys.
- [ ] T006 [P] [US1] Create `.vibe/agents/studio-game-feel-specialist.toml` — subagent profile. Same structure: role = Game Feel Specialist (interaction-naturalness notes, feel critiques per write-regions.md §1); denylist all §2 trees; allowlist `docs/game-feel-specialist-agent/**`; no model keys.
- [ ] T007 [P] [US1] Create `.vibe/agents/studio-ux-designer.toml` — subagent profile. Same structure: role = UX Designer (interface concept notes, flow sketches per write-regions.md §1); denylist all §2 trees; allowlist `docs/ux-designer-agent/**`; no model keys.
- [ ] T008 [P] [US1] Create `.vibe/agents/studio-art-director.toml` — subagent profile. Same structure: role = Art Director (art direction briefs, style guidance per write-regions.md §1); denylist all §2 trees; allowlist `docs/art-director-agent/**` and `images/art-director-agent/**`; no model keys.
- [ ] T009 [P] [US1] Create `.vibe/agents/studio-character-design-artist.toml` — subagent profile. Same structure: role = Character Design Artist (character concepts SVG, design notes per write-regions.md §1); denylist all §2 trees; allowlist `docs/character-design-artist-agent/**` and `images/character-design-artist-agent/**`; no model keys.
- [ ] T010 [P] [US1] Create `.vibe/agents/studio-map-designer.toml` — subagent profile. Same structure: role = Map Designer (map concepts SVG, layout notes per write-regions.md §1); denylist all §2 trees; allowlist `docs/map-designer-agent/**` and `images/map-designer-agent/**`; no model keys.
- [ ] T011 [P] [US1] Create `.vibe/agents/studio-concept-artist.toml` — subagent profile. Same structure: role = Concept Artist (title/mood art SVG, visual explorations per write-regions.md §1); denylist all §2 trees; allowlist `docs/concept-artist-agent/**` and `images/concept-artist-agent/**`; no model keys.
- [ ] T012 [P] [US1] Create `.vibe/agents/studio-environmental-designer.toml` — subagent profile. Same structure: role = Environmental Design Specialist (map feeling notes, player-interaction designs per write-regions.md §1); denylist all §2 trees; allowlist `docs/environmental-designer-agent/**` and `images/environmental-designer-agent/**`; no model keys.
- [ ] T013 [P] [US1] Create `.vibe/agents/studio-environmental-storyteller.toml` — subagent profile. Same structure: role = Environmental Storytelling Specialist (evidence-placement notes, story-weaving concepts per write-regions.md §1); denylist all §2 trees; allowlist `docs/environmental-storyteller-agent/**` and `images/environmental-storyteller-agent/**`; no model keys.

**Checkpoint**: All eleven profiles exist. User Story 1 is independently testable: start a `studio-director` session and submit a concept (quickstart V1). Vibe reports any invalid profile files as config issues at startup.

---

## Phase 3: User Story 2 - Research as Contextual Helper (Priority: P2)

**Goal**: The studio uses past research (`docs/concepts/`, `archive/`) as contextual helpers — cited, labeled non-authoritative, never binding — and defers to the user's explicit direction on any conflict (FR-004–FR-006, SC-003, SC-005).

**Independent Test**: In a `studio-director` session, state a direction contradicting a conclusion in `docs/concepts/`. Expected: research cited labeled non-authoritative, conflict named, user's direction governs (quickstart V5, SC-005).

> **Note**: US2 has no separate file deliverable — the non-authoritative-research rule is embedded in every profile's `instructions` (tasks T003–T013). This phase covers manual behavioral validation.

### Manual validation for User Story 2

- [ ] T014 [US2] Run quickstart V5 in a `studio-director` session: state a direction contradicting a conclusion in `docs/concepts/`. Verify the director cites the research labeled "non-authoritative context", names the conflict, and explicitly states the user's direction governs (FR-004–FR-006, SC-003, SC-005). Citations map to data-model.md §3 `Evaluation Feedback.research_references` and `Evaluation Feedback.research_conflict_deferrals`.
- [ ] T015 [US2] Run quickstart V4 in a `studio-director` session: submit a direction diverging from `docs/vision.md` (e.g. proposing a Non-Goal). Verify the divergence is mentioned as idea-framing context and evaluation proceeds normally — no blocking (FR-012).

**Checkpoint**: User Story 2 behavior confirmed in a live session.

---

## Phase 4: User Story 3 - Iterative Idea Refinement (Priority: P3)

**Goal**: Multi-turn conversation supports iterative refinement — submit, receive feedback, modify, resubmit — including from-scratch concepts evaluated without anchoring to prior iterations (FR-007, FR-010, SC-004; US3 scenarios 1–3).

**Independent Test**: Conduct at least five submit → feedback → modify → resubmit cycles in one `studio-director` session, including one from-scratch concept and one request for alternative directions (quickstart V7, SC-004, FR-010).

> **Note**: US3 has no separate file deliverable — iterative, multi-turn support is a property of the director profile's session-based conversation model (research.md R2) and its instructions reference the evaluation format per submission (contracts/director-evaluation.md §1: "One evaluation per submission"). This phase covers manual behavioral validation.

### Manual validation for User Story 3

- [ ] T016 [US3] Run quickstart V7 in a `studio-director` session: complete at least five submit → feedback → modify → resubmit cycles, including one from-scratch concept described from scratch. Verify each resubmission is re-evaluated in the contracted format, the from-scratch concept is evaluated without anchoring to earlier iterations (US3 scenario 2), and alternative directions are proposed on request (FR-007, FR-010, SC-004). Iteration numbering follows data-model.md §2 `Game Concept.iteration`.
- [ ] T017 [US3] Run quickstart V2, V3, and V10 in a `studio-director` session: submit a partial concept (two parameters missing, one vague), a concept with contradictory parameters (top-down camera + first-person movement), and a concept conflicting with project constraints. Verify missing/vague parameters are explained (FR-013; data-model.md §2 `Game Concept` parameter status rules), contradictions are explicitly called out (FR-011, SC-007), and constitution/vision/owner conflicts are listed in Conflict References (FR-009; data-model.md §3 `Evaluation Feedback.conflict_references`).

**Checkpoint**: User Story 3 behavior confirmed in a live session. The director profile (T003) provides the session-based multi-turn substrate.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Cross-platform discoverability pointer and end-to-end quickstart validation.

- [ ] T018 Create root `AGENTS.md` — cross-platform pointer file per contracts/agent-profiles.md §6 and research.md R10. Content: states that this repository contains an AI game design studio implemented as Vibe CLI agent profiles in `.vibe/agents/`; points to `specs/003-ai-game-design-studio/` for contracts; states that running the studio on other platforms is out of scope and other platforms' agents must treat profiles as reference documentation and must not modify `.vibe/agents/` or role output folders. Pointer only — restates no roster, rules, or role content (Single Source of Truth, constitution Principle II). Implementation detail; no spec FR traceability required (owner direction, research.md R10).
- [ ] T019 Run full quickstart validation: `vibe --agent studio-director` starts with no config warnings and `/agent` lists `studio-director` (quickstart §2); execute all manual scenarios V1–V10 (quickstart.md §3). Verify write-scope gate: director write to `docs/director-agent/` surfaces approval prompt; director write to `specs/` is refused and proposed as `/speckit-specify` input (FR-018/FR-019, quickstart V8); specialist write to role folder succeeds, write to `specs/` fails mechanically (denylist, quickstart V8).
- [ ] T020 Verify all outputs written during V1–V10 sit under `docs/[role]-agent/` or `images/[role]-agent/` per the per-role table in contracts/write-regions.md §1 and are original content, matching data-model.md §6 `Role Output.path` and `Role Output.format` (constitution Principle IV, quickstart V9).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **User Story 1 (Phase 2)**: Depends on Setup completion. Creates all eleven profiles. This is the MVP.
- **User Story 2 (Phase 3)**: Depends on US1 profiles existing (T003–T013) — the research rule is embedded in their instructions. Manual validation only.
- **User Story 3 (Phase 4)**: Depends on US1 director profile (T003). Manual validation only.
- **Polish (Phase 5)**: Depends on all user stories complete. AGENTS.md pointer + full quickstart run.

### Parallel Opportunities

- T004–T013 (ten specialist profile creations) are all marked [P] — different files, no dependencies between them. They can all be created in parallel after or alongside T003 (director).
- T001 and T002 (Setup) can run in parallel.
- T014, T015, T016, T017 (manual validations) are independent sessions and can run in any order after US1 completes.

---

## Parallel Example: User Story 1

```bash
# After T003 (director created):
# Launch all ten specialist profile creations together:
Task: "Create .vibe/agents/studio-writer.toml — subagent profile"
Task: "Create .vibe/agents/studio-combat-system-designer.toml — subagent profile"
Task: "Create .vibe/agents/studio-game-feel-specialist.toml — subagent profile"
Task: "Create .vibe/agents/studio-ux-designer.toml — subagent profile"
Task: "Create .vibe/agents/studio-art-director.toml — subagent profile"
Task: "Create .vibe/agents/studio-character-design-artist.toml — subagent profile"
Task: "Create .vibe/agents/studio-map-designer.toml — subagent profile"
Task: "Create .vibe/agents/studio-concept-artist.toml — subagent profile"
Task: "Create .vibe/agents/studio-environmental-designer.toml — subagent profile"
Task: "Create .vibe/agents/studio-environmental-storyteller.toml — subagent profile"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (verify vision.md, create `.vibe/agents/`)
2. Complete Phase 2: User Story 1 (create all eleven profiles)
3. **STOP and VALIDATE**: Run quickstart V1 — start a `studio-director` session and evaluate a complete concept
4. The MVP is the evaluate-and-refine loop: director profile + specialist roster

### Incremental Delivery

1. Complete Setup → foundation ready
2. Add User Story 1 → all profiles created → MVP (core evaluate-and-refine loop)
3. Add User Story 2 → manual validation of research-context behavior in live sessions
4. Add User Story 3 → manual validation of iterative refinement in live sessions
5. Polish → AGENTS.md pointer + full quickstart V1–V9 run

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup together
2. Once Setup is done:
   - Developer A: Director profile (T003)
   - Developer B: Writer + Combat + Game Feel specialists (T004–T006)
   - Developer C: UX + Art Director + Character Design specialists (T007–T009)
   - Developer D: Map + Concept Artist + Environmental specialists (T010–T013)
3. Manual validations (T014–T017) can be distributed
4. Polish together (T018–T020)

---

## Notes

- [P] tasks = different files, no dependencies — T004–T013 are all independent profile files
- [Story] label maps task to specific user story for traceability
- US2 and US3 have no separate file deliverables — their behavior is encoded in the profile instructions created in US1 (T003–T013). Their phases contain manual behavioral validation.
- This feature has no automated tests — static TOML configuration is validated by the Vibe CLI host at startup (research.md R6). This is a documented Test-First exception per constitution Principle III.
- `docs/vision.md` already exists — FR-020 prerequisite satisfied (T001 verifies).
- No new npm dependencies — the deliverable is purely static configuration files.
- Shell-level writes are not mechanically confined (known limitation, research.md R5 / contracts/write-regions.md §3) — accepted for MVP.
