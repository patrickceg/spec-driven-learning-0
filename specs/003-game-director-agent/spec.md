# Feature Specification: Game Director Agent — Phase 1 Design-Studio Orchestrator

**Feature Branch**: `003-game-director-agent`

**Created**: 2026-12-27

**Status**: Draft

**Input**: User description: "A 'Game Director' agent based on the research docs/concepts/ai-game-design-studio-multi-agent.md"

Grounded in [ai-game-design-studio-multi-agent.md](../../../docs/concepts/ai-game-design-studio-multi-agent.md) (a non-authoritative concept starter per the constitution; the requirements below are the authoritative feature-level statement). Per that research and the owner's interview decisions, the studio starts **Director-only**: the Game Director is the orchestrator that owns the design pillars, routes work between specialist roles through structured artifacts, performs all artifact review in Phase 1, resolves or escalates cross-artifact conflicts, and runs the converge loop. The Director works **alongside** the existing Spec Kit stages rather than replacing them: the owner continues to drive `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`, and the Director is invoked as a task or verification step within that workflow (for example, a tasks.md task or a review gate).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Request a design iteration and receive a reviewable spec (Priority: P1)

The owner describes a feature for the exploration-first adventure game in plain language (for example, "a traversal route from a town into a biome, with one character conversation"). The Game Director produces a complete specification artifact set: player-facing user stories with acceptance scenarios, declared evaluation gates, and a dependency-ordered task list — ready for owner approval before any implementation starts.

**Why this priority**: This is the Director's core value — turning design intent into spec-driven artifacts that conform to the project constitution. Without it the agent delivers nothing.

**Independent Test**: Give the Director a one-paragraph feature request and verify the produced spec contains player-facing stories with acceptance scenarios and declared evaluation gates, with no implementation started.

**Acceptance Scenarios**:

1. **Given** a plain-language feature request consistent with the design pillars, **When** the Director runs a design iteration, **Then** it produces a spec artifact set containing player-facing stories, acceptance scenarios, and declared evaluation gates.
2. **Given** a feature request that conflicts with the design pillars, **When** the Director runs a design iteration, **Then** it flags the conflict to the owner before producing artifacts.
3. **Given** a completed spec artifact set that the owner has not yet approved, **When** the Director finishes the design iteration, **Then** implementation does not start until the owner explicitly approves the feature specification (spec.md).

---

### User Story 2 - Review gate before implementation (Priority: P1)

Every artifact the Director produces or receives passes a review against the design pillars and its own declared evaluation gates before implementation may start. Failures are returned with structured findings.

**Why this priority**: The research's central finding from prior multi-agent game systems is that hallucination and redundancy — not just hallucination — are the practical failure modes, mitigated by review loops. In Phase 1 all review is consolidated in the Director, so this gate is the primary quality defense.

**Independent Test**: Seed defects into an artifact (missing acceptance scenarios, an undeclared gate, an orphan evidence placement, a quest-graph cycle) and verify the Director's review catches them and blocks progression.

**Acceptance Scenarios**:

1. **Given** an artifact that satisfies its declared gates, **When** the Director reviews it, **Then** it is approved and released to the next Spec Kit stage.
2. **Given** an artifact that fails a declared gate, **When** the Director reviews it, **Then** implementation does not start and the Director escalates to the owner with structured findings after this one failed review.
3. **Given** duplication across artifacts found during review, **When** the Director reports it, **Then** the owner specifies the resolution per constitution Principle II — the Director does not resolve it unilaterally.

---

### User Story 3 - Converge loop after implementation (Priority: P2)

After a feature is implemented and evaluated (scripted bot runs and evaluation scripts), the Director compares results against the spec and appends any remaining unbuilt work as new tasks so implementation can continue to completion.

**Why this priority**: This closes the loop between design intent and verified behavior; per the research this converge responsibility belongs to the Director. It is P2 because it only delivers value once User Stories 1–2 exist and a feature has been implemented.

**Independent Test**: Implement a feature that deliberately omits one acceptance scenario, run evaluation, and verify the converge loop appends a task traceable to that gap.

**Acceptance Scenarios**:

1. **Given** evaluation results that meet the spec, **When** the Director converges, **Then** no new tasks are appended and the feature is marked complete.
2. **Given** evaluation results that fall short of the spec, **When** the Director converges, **Then** new tasks are appended, each traceable to a specific finding.
3. **Given** a region scoring below the Uniqueness floor, **When** the Director converges, **Then** release is blocked and the shortfall is reported to the owner.

---

### User Story 4 - Evidence for the Phase 2 reviewer decision (Priority: P3)

The Director logs revision counts and redundancy findings for every reviewed artifact, so the owner can see measured evidence when deciding whether to add dedicated reviewer agents (Phase 2).

**Why this priority**: The interview decision is that Phase 2 reviewers are added at the Director's judgment call, informed by logged metrics rather than a fixed threshold. The logs are what make that call evidence-based, but they only matter once review volume exists.

**Independent Test**: After several design iterations, verify a metric log exists covering every reviewed artifact with revision counts and redundancy findings.

**Acceptance Scenarios**:

1. **Given** a reviewed artifact, **When** the review completes, **Then** a log entry records its revision count and any redundancy findings.
2. **Given** accumulated logs, **When** the owner requests the Phase 2 evidence summary, **Then** the Director produces a summary of revision and redundancy trends.

---

### Edge Cases

- What happens when an artifact fails review? The Director escalates to the owner after one failed review, with structured findings; the owner decides whether the Director may revise and re-review.
- How does the Director handle a specialist handoff artifact when the specialist role is unstaffed (Phase 1 Director-only)? The Director produces the artifact itself or marks it blocked, and records which occurred.
- What happens when the budget cap is approached mid-iteration? The Director stops paid model calls, completes the iteration with in-process checks only, and reports the shortfall.
- How are conflicts between two artifacts handled (for example, a world-bible fact with no physical evidence)? The Director flags the conflict; resolution follows constitution Principle II (the owner specifies).
- What happens when no human play signal is available (owner absent)? Bot blind spots are logged as an accepted limitation and thresholds stay at their current starting values.
- How is context kept manageable as the world bible grows? Involved roles read region-scoped slices of the bible, never the whole document.
- What happens when the design pillars change after artifacts have been approved or mid-iteration? The Director re-evaluates affected artifacts and in-flight work against the revised pillars and reports to the owner anything that must be discarded, reworked, or re-specified, including subordinate agent contracts that need re-specification or replacement.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Director MUST treat the design pillars document as the single authoritative source for adventure direction (exploration-first pillars, the MAQV regional profile with its Uniqueness floor, the bidirectional evidence coverage rule, impact-feel gates, difficulty criteria, and balance bands) and reference it rather than restate it.
- **FR-002**: The Director MUST produce a feature specification for each design iteration, written as player-facing stories with acceptance scenarios, following the project's spec template and Spec Kit workflow.
- **FR-003**: Every artifact the Director produces or approves MUST declare the evaluation gates it must pass before implementation proceeds.
- **FR-004**: The Director MUST perform all artifact review in Phase 1 as the single reviewer, checking each artifact against the design pillars and its declared gates.
- **FR-005**: The Director MUST route work between specialist roles through structured artifacts with defined contracts (world bible, region briefs, character bibles, evidence maps, quest graphs, balance tables, playtest reports), even while those roles are unstaffed.
- **FR-006**: The Director MUST report cross-artifact conflicts and duplication found in review; the owner specifies the resolution per constitution Principle II.
- **FR-007**: The Director MUST run the converge loop after implementation and evaluation: compare results against the spec and append remaining work as new tasks, each traceable to a specific finding.
- **FR-008**: The Director MUST keep each design iteration within the owner-set budget cap (under $5 per iteration), keeping simulation in-process and reserving paid model calls for design synthesis and review. A design iteration starts when the Director is invoked and ends when it evaluates the results — whether its own decisions, collated results from subordinate agents, or its own evaluation of raw test data.
- **FR-009**: The Director MUST log revision counts and redundancy findings for every reviewed artifact to inform the Phase 2 dedicated-reviewer decision.
- **FR-010**: The Director MUST treat a region scoring below the Uniqueness floor defined in the design pillars as a release blocker.
- **FR-011**: The Director MUST apply pipeline-level disclosure for agent-authored content.
- **FR-012**: The Director MUST adapt to changes in the design pillars: when the pillars change, the Director MUST re-evaluate affected artifacts and in-flight work against the revised pillars and inform the owner of anything that must be discarded, reworked, or re-specified — including subordinate agent contracts that need re-specification or replacement.
- **FR-013**: The Director MUST NOT release a spec artifact set to implementation without explicit owner approval of the feature specification (spec.md: user stories, acceptance scenarios, and declared evaluation gates).

### Key Entities *(include if feature involves data)*

- **Design Pillars document**: the authoritative statement of adventure direction and acceptance values (exploration pillars, MAQV regional profile and Uniqueness floor, evidence coverage rule, impact-feel gates, difficulty criteria, balance bands). Owned by the Director; referenced by all feature specs.
- **Spec artifact set**: the per-feature specification, plan, and task list produced through the Spec Kit stages.
- **Evaluation gate declaration**: the set of checks an artifact declares it must pass before implementation (for example MAQV profile, evidence coverage, quest graph integrity, persona regression).
- **Structured handoff artifact**: a typed artifact exchanged between roles (world bible, region brief, character bible, evidence map, quest graph, balance table, playtest report).
- **Review record**: the outcome of a Director review — approval or structured findings, with revision count and redundancy notes.
- **Converge task**: a new task appended after evaluation, traceable to a specific playtest finding or evaluation result.
- **Metric log**: the running record of revision counts and redundancy findings per reviewed artifact.
- **Design iteration**: one invocation of the Director, from invocation to its evaluation of results (its own decisions, collated subordinate results, or its evaluation of raw test data); the unit the budget cap applies to.

### Initial Threshold Values

The values below seed the design pillars document (this feature's first deliverable). Each value is tagged by basis: **(paper)** = taken from the project's reference studies (the MAQV mission-design study and the impact-feel study; local copies under `license-encumbered/`, kept out of the checked-in repository per constitution Principle IV); **(adapted)** = derived by adapting those studies' findings to the adventure direction; **(project)** = owner-set placeholder with no literature basis. All values MAY be changed at the owner's request as the project evolves and are expected to be tuned during the owner's play sessions. The owner approved the (adapted) values, the (project) placeholders, and the 60 fps frame-to-ms conversion assumption on 2026-12-27 as the initial values. Once the design pillars document exists, it becomes the single authoritative home for these values (FR-001); this table is the seeding record and MUST then be reduced to a reference to the pillars document rather than restating current values.

| Threshold | Initial value | Basis |
| --- | --- | --- |
| MAQV scoring scale | Continuous 0–1 per dimension, scored per region from logged action-block sequences; anchors: 0 = absent or generic, 0.5 = moderate context-supported presence, 1 = salient defining presence | (paper) |
| Uniqueness floor | 0.5 per region (the "moderate presence" anchor); below the floor is a release blocker (FR-010) | (adapted) |
| Exploration target | 0.75 per region, rising across the campaign (POI-type exploration emphasis) | (adapted) |
| Narrative target | 0.75 per region, rising across the campaign (Main-quest narrative backbone) | (adapted) |
| Combat ceiling | 0.5 per region and below Exploration and Narrative (present, not dominant) | (adapted) |
| Problem-Solving target | 0.5 per region (side-quest trait); Emotion logged per region with no floor in v1 | (adapted) |
| Hit stop | Weight-scaled in frames at 60 fps: light attack about 7 frames (≈117 ms), heavy attack about 10 frames (≈167 ms) | (paper) |
| Sound coherence | Present per attack: weapon and character sound effects coherent with hit registration | (paper) |
| Camera control | Present per attack: camera effect and control on hits and defeats | (paper) |
| Impact-feel completeness | All 19 features configured per attack; hit stop, sound coherence, and camera control are the critical trio — absence of any one fails the gate | (paper) |
| Traversal band | Direct-route bot completes each route within the target time set in its region brief; wanderer detour rate at most 30% | (project) |
| Encounter difficulty | Scripted bot swarm win rate 40–60% per encounter | (project) |

### Out of Scope

- Specialist agent implementations (World Designer, Environmental Storyteller, Character Designer, Narrative Writer/Quest Designer, Systems and Balance Designer, Combat Systems Designer, UX/HUD Designer, Playtest Swarm) — separate future specs; this feature defines only the contracts the Director uses to route work to them.
- Dedicated reviewer agents (Phase 2) — added later at the Director's judgment call, informed by the metric log.
- Runtime NPC dialogue or live LLM endpoints — static, design-time dialogue banks only, per the interview decision.
- External playtesting — none planned; the owner is the only human tester.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The owner can go from a one-paragraph feature request to a complete spec artifact set (stories with acceptance scenarios plus declared evaluation gates) within a single design iteration and within the budget cap.
- **SC-002**: 100% of artifacts produced or approved by the Director declare their evaluation gates before implementation starts.
- **SC-003**: In seeded-defect trials, Director review catches at least 70% of injected defects (missing acceptance scenarios, undeclared gates, orphan evidence placements, quest-graph cycles).
- **SC-004**: 100% of converge-appended tasks trace to a specific playtest finding or evaluation result; no orphan tasks.
- **SC-005**: Revision and redundancy metrics exist for 100% of reviewed artifacts.
- **SC-006**: No design iteration exceeds the owner-set budget cap.

## Assumptions

- Phase 1 is Director-only per the interview decision recorded in the research doc; specialist roles are unstaffed, and their handoff artifacts are produced by the Director itself or marked blocked.
- The design pillars document does not yet exist; creating its initial content is the first deliverable of this feature.
- The owner is the only human stakeholder and tester; no external playtests are planned.
- The existing repository and its test harness are the evaluation substrate; no new prototype is built.
- The orchestration runtime and model choices (for example durable workflow platform, frontier versus small models) are implementation decisions deferred to the plan phase.
- The initial threshold values in this spec mix values taken from the reference studies, adaptations of their findings, and owner-set placeholders (see Initial Threshold Values); all may be changed at the owner's request as the project evolves and are tuned during the owner's play sessions.
