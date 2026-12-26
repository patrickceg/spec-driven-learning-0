# Research: Trait-System Judge — Plan-Stage Decisions

**Feature**: `003-trait-system-judge` | **Date**: 2026-12-26

This document resolves the solution-space decisions the spec explicitly deferred to the plan stage (spec.md Assumptions; decision record Carried-forward open questions).

---

## R1: Concrete type of the assessment component

**Decision**: A Vibe skill — `.vibe/skills/speckit-assess-trait-system/SKILL.md`.

**Rationale**:
- The project already uses Vibe skills for all speckit commands (`.vibe/skills/speckit-*/SKILL.md`). A skill is the established pattern for invokable capabilities in this repo.
- FR-001 permits "a skill, agent, or persona" — a skill is the simplest option that satisfies the requirement (Principle V, YAGNI).
- FR-010 prohibits multi-agent orchestration — a single skill file is inherently single-agent.
- The skill is user-invocable (the author runs it on demand), matching the spec's usage model: "invoking the assessment skill on the trait-system design documents."

**Alternatives considered**:
- *Agent/config*: Heavier setup, no advantage over a skill for a single-invocation assessment. Rejected per YAGNI.
- *Persona prompt*: Less discoverable, not user-invocable as a named command. Rejected.
- *Code tool (CLI script)*: Over-engineering for a text-assessment task; the "logic" is judgment, not computation. Rejected per YAGNI.

## R2: Verdict format

**Decision**: A structured markdown document written to `.specify/assessments/trait-system/judge-verdict.md`, following the same directory pattern as the speckit-assess workflow (decision.md lives next to its input artifacts). The format contract is defined in `contracts/verdict-format.md`.

**Rationale**:
- Markdown matches every other artifact in the repo (assessments, specs, plans).
- Co-locating with the assessed design documents follows the existing `.specify/assessments/<slug>/` convention.
- A structured format (sections for metrics applied, findings per metric, verdict, abstention reasoning) satisfies FR-003/FR-004/FR-005 without inventing a new format paradigm.
- FR-008 prohibits a "speckit handoff artifact format" — this is a standalone verdict document, not a handoff artifact. Compliant.

**Alternatives considered**:
- *JSON/YAML structured output*: Machine-parseable but human-unfriendly; the sole consumer is the author reading the verdict. Rejected.
- *Appended section in decision.md*: Would mix the AI's independent verdict with the owner's prior decision record, undermining the independence the feature exists to provide. Rejected.
- *Separate file in specs/003-trait-system-judge/*: The verdict assesses the trait-system design docs, so it belongs with them, not with this feature's own spec artifacts. Rejected.

## R3: Which metrics from the catalog apply

**Decision**: Only **design-time-computable** metrics from the objective metrics catalog (`.specify/assessments/ai-game-design-workstream/research.md`, "Objective metrics catalog" section). Specifically:

| Catalog category | Included? | Reason |
|---|---|---|
| **A. Combat math** (TTK/DPS bands, kill-rate parity, structural/graph metrics) | ✅ Yes | Design-time; computable from data files without play (FR-002) |
| **B. Simulated-play metrics** (skill-based ordering, balance prediction, RL simulation) | ❌ No | Require headless debug mode — prohibited by FR-007 |
| **C. Telemetry metrics** (death rate, retry rate, time-to-clear, usage rates) | ❌ No | Require debug hooks/telemetry — prohibited by FR-007 |
| **D. Framework-checklist scores** (Impact Feel 19-feature, MAQV vectors) | ✅ Yes | Design-time; scored checklists applicable to design documents (FR-002) |
| **E. Technical/performance metrics** (frame time vs 30 FPS target) | ⚠️ Partial | The 30 FPS Intel Iris budget is a *constraint check* (does the design's VFX demands fit the budget?), not a runtime measurement. Included as a design-time constraint check only. |

**Rationale**:
- FR-002 mandates design-time objective metrics including combat math and framework checklists — categories A and D directly.
- FR-007 prohibits debug hooks, headless mode, telemetry, and simulated-play observation — categories B and C are excluded by this requirement.
- Category E's frame-budget check is design-time (comparing the design's stated VFX demands against the known 30 FPS Intel Iris constraint from the parent spec), not a runtime measurement, so it doesn't violate FR-007.

**Alternatives considered**:
- *Include simulated-play metrics via manual play*: Contradicts FR-007's spirit (no simulated-play observation channel) and the spec's edge case ruling that feel cannot be measured from static documents. Rejected.
- *All catalog categories*: Directly violates FR-007. Rejected.

## R4: Skill invocation model

**Decision**: The skill is user-invocable (the author types `/speckit-assess-trait-system` or equivalent). It reads the five trait-system design documents, applies applicable metrics, and writes the verdict. It does not run automatically or on a schedule.

**Rationale**:
- The spec's acceptance scenarios describe manual invocation: "When the assessment skill is invoked."
- No automation trigger is needed — this is a one-time assessment of a suspended design (FR-009 scopes it to only this trait system).
- `disable-model-invocation: false` allows the agent to suggest the skill but the author controls when it runs.

**Alternatives considered**:
- *Automatic execution on file change*: No file-watcher infrastructure exists; over-engineering. Rejected per YAGNI.
- *Scheduled/cron execution*: The assessment is a one-time event, not recurring. Rejected.

## R5: Handling of the suspension status

**Decision**: The skill assesses the design documents **as they exist** — it does not attempt to lift or respect the suspension. The suspension is a scoping decision by the owner (trait-system/research.md Status line), not a property of the design documents themselves. The judge's job is to render a keep/kill verdict on the design's merits; what the owner does with that verdict (including whether to lift the suspension) is outside the skill's scope.

**Rationale**:
- FR-009 scopes the skill to "the suspended trait system" — the suspension is context, not a barrier to assessment.
- The decision record (ai-game-design-workstream/decision.md) explicitly wants a verdict on the suspended design: "An assessment capability that reads the suspended trait-system design documents and renders a keep/kill verdict."
- The skill's output is informational; the owner retains full decision authority (intake clarification 19: no conflict-resolution procedure, the author stops and asks for alternatives on NO GO).

**Alternatives considered**:
- *Skill refuses to run while suspension is active*: Would make the skill useless for its entire intended purpose. Rejected.
- *Skill attempts to lift the suspension*: Outside scope (FR-008, FR-009); the skill assesses, it does not decide project direction. Rejected.

---

## Summary of resolved unknowns

| # | Unknown (from spec/decision) | Resolution |
|---|---|---|
| R1 | Component type (skill vs agent vs persona) | Vibe skill (SKILL.md) |
| R2 | Verdict format | Structured markdown at `.specify/assessments/trait-system/judge-verdict.md` |
| R3 | Which metrics apply | Design-time only: catalog categories A + D + E(constraint-check) |
| R4 | Invocation model | User-invocable, manual, single-run |
| R5 | Suspension handling | Assess as-is; suspension is context, not a barrier |
