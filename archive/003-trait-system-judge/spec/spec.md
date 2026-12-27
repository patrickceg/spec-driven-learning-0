# Feature Specification: Trait-System Judge

**Feature Branch**: `003-trait-system-judge`

**Created**: 2026-12-26

**Status**: Implemented 2026-12-26 — skill complete, all 19 tasks done; produced the trait-system ABSTAIN judge verdict (assessment closed with a kill decision)

**Input**: User description: "/speckit-specify from .specify/assessments/ai-game-design-workstream/decision.md" — Decision: Minimal AI Trait-System Judge (go verdict, Option A). An assessment capability that reads the suspended trait-system design documents and renders a keep/kill verdict grounded in design-time objective metrics. See `.specify/assessments/ai-game-design-workstream/decision.md` for the full decision record.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Trait-System Keep/Kill Verdict (Priority: P1)

The repository author wants an independent AI assessment of the suspended trait-system design (`.specify/assessments/trait-system/`) to produce a keep/kill verdict. The author does not trust their own judgment as the sole quality gate and wants to observe whether an AI can make a design judgment at all (learning project). The AI reads the trait-system design documents and renders a verdict grounded in design-time objective metrics.

**Why this priority**: This was the entire value of the feature at specification time. The trait-system suspension then blocked 9 trait-dependent tasks plus T019 on `001-3d-adv-game`'s critical path, and a verdict — either keep or kill — was the current test of the workstream. **Outcome (2026-12-26)**: the judge returned ABSTAIN on every metric category and the trait-system assessment was closed with a kill decision (`.specify/assessments/trait-system/decision.md`); feature 001 was rescoped and completed without traits, so no trait-dependent tasks remain.

**Independent Test**: Can be fully tested by invoking the assessment skill on the trait-system design documents and verifying that a structured keep/kill verdict is produced, stating which metrics were applied.

**Acceptance Scenarios**:

1. **Given** the trait-system design documents exist in `.specify/assessments/trait-system/`, **When** the assessment skill is invoked, **Then** a keep/kill verdict is produced.
2. **Given** the assessment skill runs, **When** it applies design-time metrics (combat math such as TTK/DPS bands, framework checklists such as the Impact Feel 19-feature), **Then** the verdict states which metrics were applied and what each found.
3. **Given** the assessment skill runs, **When** no listed metric applies to the design documents, **Then** the skill abstains explicitly, stating it lacks sufficient criteria to make an assessment rather than rendering an unsupported verdict.

---

### User Story 2 - Honest Abstention When Metrics Don't Apply (Priority: P2)

The trait-system design documents may not contain enough structured detail for design-time metrics to be computable without play observation. The assessment skill must recognize this and abstain honestly rather than fabricate a verdict.

**Why this priority**: An honest abstention is a valid experimental outcome (per the decision record: "either outcome is a valid experimental result"). Fabricating a verdict would undermine the learning goal. This is a secondary story because the primary flow (P1) produces a verdict when metrics do apply.

**Independent Test**: Can be tested by invoking the assessment skill on design documents that lack sufficient structured detail for any listed metric, and verifying that an explicit abstention is produced.

**Acceptance Scenarios**:

1. **Given** design documents that do not contain enough structured detail for any design-time metric, **When** the assessment skill runs, **Then** it abstains explicitly stating it lacks sufficient criteria.
2. **Given** an abstention, **When** the author reads the verdict, **Then** the abstention explains which metrics were considered and why none applied.

---

### Edge Cases

- What happens when the trait-system design documents are missing or incomplete? The assessment skill MUST report that it cannot read the required input and abstain.
- What happens when the verdict is NO GO (kill)? Per owner ruling (intake clarification 19), there is no conflict-resolution procedure — the author stops and requests alternatives from the AI. Generating alternatives is OUT OF SCOPE for this feature (Option A is assessment-only); the verdict simply states NO GO.
- What happens when some metrics apply but others cannot be computed from the available documents? The verdict states which were applied and which were skipped and why.
- What happens when the design documents contain details that suggest feel-based judgment is needed (e.g. "chaining distinct traits feels rewarding")? The assessment skill MUST NOT attempt to measure feel — assessment of static design documents cannot measure emotional response (research.md, Evidence Against #2). It assesses only what design-time metrics can determine.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide an assessment capability (a skill, agent, or persona) that reads the trait-system design documents from `.specify/assessments/trait-system/`.
- **FR-002**: The assessment MUST apply design-time objective metrics from a maintained metrics catalog, including combat math (e.g. TTK/DPS bands, kill-rate parity) and framework checklists (e.g. Impact Feel 19-feature, MAQV-style vectors).
- **FR-003**: The assessment MUST produce a structured keep/kill verdict on the suspended trait-system design.
- **FR-004**: The verdict MUST state which metrics were applied and what each metric found.
- **FR-005**: If no listed metric applies to the design documents, the assessment MUST abstain explicitly, stating it lacks sufficient criteria to make an assessment rather than rendering an unsupported verdict.
- **FR-006**: The assessment MAY generate images, diagrams, or other visual artifacts to support its assessment. Any generated material MUST comply with constitution Principle IV (Apache-2.0 Clean) — license-encumbered outputs MUST NOT be checked in.
- **FR-007**: The assessment MUST NOT include debug hooks, headless mode, telemetry integration, or any simulated-play observation channel.
- **FR-008**: The assessment MUST NOT produce a speckit handoff artifact format; that is deferred to a later stage.
- **FR-009**: The assessment MUST serve only the suspended trait system for `001-3d-adv-game`. It MUST NOT assess any other design aspect or future titles.
- **FR-010**: The assessment MUST NOT use multi-agent orchestration or role-specialized agent teams; a single assessment capability suffices.

### Key Entities

- **Trait-System Design Documents**: The assessment input — files in `.specify/assessments/trait-system/` (intake.md, research.md, problem.md, concept.md, decision.md) describing the suspended effect-trait combo system design.
- **Objective Metrics Catalog**: A maintained list of design-time metrics the assessment may choose to apply (combat math such as TTK/DPS bands; framework checklists such as Impact Feel 19-feature). Candidate source: the objective metrics catalog in `.specify/assessments/ai-game-design-workstream/research.md`.
- **Verdict**: The assessment output — a structured keep/kill assessment stating which metrics were applied and what each found, or an explicit abstention.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** (met 2026-12-26): A keep/kill verdict on the suspended trait system is produced (baseline: suspended, no verdict exists). Outcome: the judge produced an explicit ABSTAIN verdict (`.specify/assessments/trait-system/judge-verdict.md`) and the assessment was closed with a kill decision; the 9 trait-dependent tasks plus T019 referenced at specification time no longer exist — feature 001 shipped without traits and all its tasks are complete.
- **SC-002**: The verdict states which metrics were applied and what each found, or abstains explicitly if no listed metric applies (baseline: no assessment mechanism exists).
- **SC-003**: The verdict is grounded in cited design-time metrics from the objective metrics catalog — not open-ended opinion (baseline: author judgment is the sole quality gate).
- **SC-004**: The assessment produces its verdict within a small appetite (days of effort), respecting constitution Principle V (YAGNI) (baseline: n/a — process constraint).

## Assumptions

- The trait-system design documents in `.specify/assessments/trait-system/` contain enough structured detail for design-time metrics (combat math, framework checklists) to be computable without play observation. If they do not, the judge abstains — either outcome is a valid experimental result per the decision record.
- The metrics component may be implemented as a skill, agent, or persona. The concrete type is a solution-space decision deferred to the plan stage per the decision record.
- The verdict format is a solution-space decision deferred to the plan stage per the decision record.
- Generation of alternatives on a NO GO verdict is OUT OF SCOPE for this feature (Option A is assessment-only per concept.md). The author requests alternatives separately if needed.
- The author accepts an AI NO GO verdict without a conflict-resolution procedure (owner ruling, intake clarification 19: no conflict resolution exists; the author stops and asks for alternatives).
- This is a learning project: the object is observing whether the AI can make a judgment, not guaranteeing game quality (owner risk acceptance, intake clarification 8).
- The assessment does not attempt to measure game feel — AI assessment of static design documents cannot measure emotional response (research.md, Evidence Against #2; owner risk accepted).
- No external consumer segment exists; the repository author is the sole user and consumer (owner ruling, intake clarification 17).
