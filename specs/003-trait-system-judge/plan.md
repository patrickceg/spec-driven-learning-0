# Implementation Plan: Trait-System Judge

**Branch**: `003-trait-system-judge` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

> **Current status (2026-12-26)**: Implementation complete — the skill (`.vibe/skills/speckit-assess-trait-system/SKILL.md`) was delivered and used; it returned an ABSTAIN verdict and the trait-system assessment was closed with a kill decision (`.specify/assessments/trait-system/decision.md`). See [spec.md](./spec.md) Status and [tasks.md](./tasks.md). The constitution-check evaluations below are dated historical records (run against constitution v2.4.0); per constitution v2.5.0 these artifacts are living documents, and forward-looking statements inside them (e.g. "Tasks will follow via `/speckit-tasks`", "spec.md exists (Draft…)") are superseded. Note: the trait-system design is now killed, not merely suspended — the skill remains as a delivered artifact but its assessment target is closed.

## Summary

Create a single Vibe skill (`.vibe/skills/speckit-assess-trait-system/SKILL.md`) that reads the suspended trait-system design documents (`.specify/assessments/trait-system/`) and renders a structured keep/kill verdict grounded in design-time objective metrics. The skill applies only design-time-computable metrics from the objective metrics catalog (combat math + framework checklists); it abstains explicitly when no listed metric applies. Text-only: no code, no debug hooks, no headless mode, no telemetry, no multi-agent orchestration, no visual generation (FR-006 permits but does not require visuals; this plan chooses text-only per YAGNI). The verdict is written as a markdown document to `.specify/assessments/trait-system/judge-verdict.md`.

## Technical Context

**Language/Version**: N/A — this feature produces a markdown skill file (SKILL.md), not executable code. The skill is interpreted by the Vibe agent runtime.

**Primary Dependencies**: Vibe skill format (SKILL.md with YAML frontmatter: `name`, `description`, `compatibility`, `metadata`, `user-invocable`, `disable-model-invocation`). Pattern follows existing skills in `.vibe/skills/speckit-*/SKILL.md`.

**Storage**: File-based. Input: `.specify/assessments/trait-system/*.md` (5 files). Output: `.specify/assessments/trait-system/judge-verdict.md`. Metrics catalog source: `.specify/assessments/ai-game-design-workstream/research.md` (Objective metrics catalog section).

**Testing**: Manual validation via quickstart.md scenarios — invoke the skill and verify the verdict structure. No automated tests (the "implementation" is a prompt/instruction document, not code; constitution Principle III exception documented below).

**Target Platform**: Vibe CLI / Vibe Desktop / ACP editors — anywhere Vibe skills are loaded from `.vibe/skills/`.

**Project Type**: Single skill file (documentation/instruction artifact, not a software project).

**Performance Goals**: N/A — no runtime performance constraints. The skill should produce its verdict within a single agent session (small appetite, SC-004).

**Constraints**:
- Text-only assessment (FR-007: no debug hooks, headless mode, telemetry, or simulated-play observation)
- No multi-agent orchestration (FR-010)
- No speckit handoff artifact format (FR-008)
- Serves only the suspended trait system for `001-3d-adv-game` (FR-009)
- Any generated visual material MUST comply with Principle IV (FR-006) — this plan chooses text-only, so no visual generation occurs
- Must not attempt to measure game feel (spec Edge Cases; research.md Evidence Against #2)

**Scale/Scope**: One skill file, one verdict document. Sole user: repository author (spec assumptions).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Evaluated against constitution v2.4.0 (2026-12-26):

- **I. Spec-Driven Development**: spec.md exists (Draft, checklist passed). This plan is the next step. Tasks will follow via `/speckit-tasks`. Compliant.
- **II. Single Source of Truth**: The skill references the metrics catalog at its authoritative home (`.specify/assessments/ai-game-design-workstream/research.md`) rather than copying it. The verdict references the trait-system design documents at their authoritative home (`.specify/assessments/trait-system/`). Compliant.
- **III. Test-First**: **Documented exception.** The deliverable is a SKILL.md instruction document, not executable code — there is no unit-test surface. Validation is manual: invoke the skill and inspect the verdict (quickstart.md). This is analogous to the constitution's own example exception ("manual-only validation"). Justification recorded here per Principle III.
- **IV. Apache-2.0 Clean**: The skill produces only original markdown text (verdict document). No third-party material is copied. The metrics catalog is referenced, not restated. No license-encumbered material enters the repository. Compliant.
- **V. Simplicity (YAGNI)**: Smallest viable form — one skill file, text-only, no generation, no orchestration. Option A (Minimal Judge) was chosen over larger options in the decision record specifically for YAGNI compliance. Compliant.
- **VI. Web Security Standard (ASVS L1)**: **Not applicable.** No web component, no backend, no user input handling, no deployment. The skill is a local instruction document. ASVS checkpoint: N/A (no web surface).

**Result**: PASS. One documented exception (Principle III — manual validation for a non-code artifact).

### Post-Phase-1 Re-evaluation (2026-12-26)

Re-checked after generating research.md, data-model.md, contracts/verdict-format.md, and quickstart.md:

- **I. Spec-Driven Development**: All plan-phase artifacts exist. Ready for `/speckit-tasks`. Compliant.
- **II. Single Source of Truth**: research.md references the metrics catalog at its authoritative home rather than copying it. data-model.md references source documents by path. contracts/verdict-format.md defines only the verdict structure (new information, not restated from elsewhere). Compliant.
- **III. Test-First**: Exception stands — manual validation via quickstart.md scenarios. The quickstart defines 5 validation scenarios covering all spec acceptance criteria and edge cases. Compliant (documented exception).
- **IV. Apache-2.0 Clean**: All generated artifacts are original markdown text. No third-party material copied. Compliant.
- **V. Simplicity (YAGNI)**: Design remains minimal — one skill file, one verdict document, text-only. No scope growth during planning. Compliant.
- **VI. Web Security Standard**: Still N/A — no web surface introduced during design. Compliant.

**Result**: PASS. No new violations introduced during Phase 0/1 design.

## Project Structure

### Documentation (this feature)

```text
specs/003-trait-system-judge/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── verdict-format.md  # The structured verdict contract
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
.vibe/skills/
└── speckit-assess-trait-system/
    └── SKILL.md           # The assessment skill — the sole deliverable
```

**Structure Decision**: Single skill file under `.vibe/skills/speckit-assess-trait-system/`. No `src/`, no `tests/` — this is an instruction document interpreted by the Vibe runtime, not a software module. The verdict output lands at `.specify/assessments/trait-system/judge-verdict.md` (alongside the design documents it assesses, per the speckit-assess pattern where decision.md lives next to its inputs).

## Complexity Tracking

No constitution violations to justify. The single Principle III exception (manual validation) is documented in the Constitution Check above.
