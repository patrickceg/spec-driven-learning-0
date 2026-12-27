# Implementation Plan: AI Game Design Studio

**Branch**: `003-ai-game-design-studio` | **Date**: 2026-12-27 (UTC) | **Spec**: [spec.md](./spec.md)

## Summary

Implement the AI game design studio (spec US1–US3, FR-001–FR-022, SC-001–SC-007) as a set of Vibe CLI agent profiles in the project-local `.vibe/agents/` directory: one selectable main-agent profile for the AI Director (`studio-director.toml`) and ten `agent_type = "subagent"` profiles for the specialist roles (Writer, Combat System Designer, Game Feel Specialist, UX Designer, Art Director, the Art Director's three sub-roles, Environmental Design Specialist, and Environmental Storytelling Specialist), spawned by the director only on explicit user request (FR-014). All profiles run on the Vibe session's Mistral model by omission of any model pin (FR-022). Read-only access to specs, source, and Spec Kit files is enforced behaviorally via profile instructions and, for subagents, mechanically via tool allowlists/denylists confining writes to the per-role folders under `docs/` and `images/` (FR-016–FR-018); the director's file writes are additionally gated to per-tool `permission = "ask"`. Spec Kit-realm additions are proposed to the user for `/speckit-specify` rather than written (FR-019). The studio consumes `docs/vision.md` (FR-009/FR-012/FR-020) and `docs/concepts/` research strictly as non-authoritative context (FR-004–FR-006). A root `AGENTS.md` file makes the studio discoverable to other agent platforms (Claude Code, Codex, and the like, which also read `AGENTS.md`): it points to the Vibe profiles and the studio contracts without restating them, and adds no cross-platform support — supporting the studio on other platforms is out of scope. Technical approach resolved in [research.md](./research.md) (decisions R1–R9). Requirement values are owned by the spec, project-wide rules by the constitution, and this plan references those homes rather than restating them, per the constitution's Single Source of Truth principle.

## Technical Context

**Language/Version**: TOML (Vibe CLI agent profile format) for the ten role profiles, UTF-8, with role instructions embedded in each profile's `instructions` field (subagent instructions limited to 65,536 characters per the Vibe agent format — see [research.md](./research.md) R3); Markdown for contract and validation artifacts.

**Primary Dependencies**: Vibe CLI (agent host: project-local `.vibe/agents/` discovery, main-agent selection via `/agent` or `--agent`, model-facing subagent spawning) on the Mistral provider (FR-022); no new npm dependencies.

**Storage**: None new. Game concepts and agent outputs are Markdown (and SVG for image roles) files created by the respective roles in their per-role folders under `docs/` and `images/` (pattern `[root]/[role]-agent/`, per spec clarifications); no persistence or evaluation-history layer (spec clarification: no audit requirement for this MVP).

**Testing**: This feature ships static TOML configuration profiles, not executable code. There is no automated test surface — the profiles are validated by starting a `studio-director` session (Vibe reports invalid profile files as config issues at startup, quickstart §2) and exercising the behavioral scenarios in [quickstart.md](./quickstart.md). This is a documented Test-First exception per constitution Principle III: the deliverable is declarative configuration whose correctness is verified by the host application loading it, not by unit tests.

**Target Platform**: Vibe CLI running in this repository as a trusted folder, on the project's usual development machine (Linux); profiles are project-local and loaded only when the folder is trusted.

**Project Type**: Agent configuration feature — Vibe CLI extension profiles for an interactive design studio; not a web component and no game code (the game itself is spec 001's scope).

**Performance Goals**: SC-001 — a complete six-parameter concept submitted to the director receives structured evaluation feedback in under 2 minutes (session-level target, verified manually per quickstart). No runtime performance constraints apply to the profiles themselves.

**Constraints**: Project-wide rules per the constitution (all studio agents bound by it at all times — FR-015; Apache-2.0 Clean applies to agent-generated outputs including concept art — Principle IV); feature-level requirements per spec FR-001–FR-022; write regions per spec clarifications (`[root]/[role]-agent/`); no persistence; MVP means the core evaluate-and-refine loop only (spec assumption).

**Scale/Scope**: Eleven roles total (director plus ten specialists including the Art Director's three sub-roles and two environmental roles); solo-owner usage; no multi-user, timeline, or adoption targets (spec assumptions).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Spec-Driven Development**: spec.md exists with passed requirements checklist and recorded clarification session; this plan is produced via `/speckit-plan`; research.md, data-model.md, contracts/, and quickstart.md are this command's outputs; tasks.md follows via `/speckit-tasks`. Compliant.
- **II. Single Source of Truth**: the role roster, requirements, and success criteria are owned by spec.md; the write-region pattern is owned by the spec's Clarifications section; the evaluation output format is owned by [contracts/director-evaluation.md](./contracts/director-evaluation.md); the invocation and consultation contract is owned by [contracts/agent-profiles.md](./contracts/agent-profiles.md); the vision is owned by `docs/vision.md`; the constitution is owned by `.specify/memory/constitution.md`. This plan and the profiles reference those homes rather than restating them. The root `AGENTS.md` is a pointer file: it references the studio's homes (`.vibe/agents/`, this feature directory) and restates no role content, roster, or rules. The prior multi-agent research in `docs/concepts/` is used strictly as non-authoritative context (spec FR-005; constitution Development Workflow) — no direction, decision, or conclusion is carried over as authoritative. Compliant.
- **III. Test-First (NON-NEGOTIABLE)**: This feature delivers static TOML configuration profiles, not executable code. There is no automated test surface — the profiles are validated by the Vibe CLI host loading them (invalid files are reported as config issues at startup) and by manual behavioral validation in real studio sessions per quickstart.md. Documented exception per Principle III: the deliverable is declarative configuration whose correctness is verified by the host application, not by unit tests. Compliant with a documented exception.
- **IV. Apache-2.0 Clean**: the profile files are original text authored in-repo; role instructions MUST require agents to produce only original content (applies to generated concept art, world notes, and story material — constitution Principle IV covers anything checked in). No third-party code or assets are committed by this feature. Compliant.
- **V. Simplicity (YAGNI)**: no external agent runtime, no new dependencies, no persistence layer, no reviewer agents beyond the spec's roster, no per-role user-invocable skills. The ten-profile roster is the spec's own MVP scope (FR-021), not added complexity. Compliant.
- **VI. Web Security Standard (ASVS L1)**: checkpoint below. Compliant.

**Result**: PASS.

*Post-Phase-1 re-check (2026-12-27 UTC): the generated design artifacts ([research.md](./research.md) R1–R9, [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)) introduce no violations — the roster is exactly FR-021's eleven roles, no new dependencies, no persistence layer, write-scope enforcement as specified above. Still PASS.*

### ASVS L1 Checkpoint (required by constitution Principle VI)

This feature ships Vibe CLI agent profiles, not a web component, so the ASVS L1 application requirements in [docs/security/asvs-l1.md](../../../docs/security/asvs-l1.md) §3.1 are mostly not applicable; the tailoring remains owned by that document. Items verified during implementation of this feature:

- **15.1.1 / 15.2.1 (dependency scanning and remediation)**: no new npm or system dependencies are added; existing coverage per asvs-l1.md §6 is unaffected.
- **Secrets handling analog**: role instructions MUST NOT direct agents to read or write credential files (`.env` and similar); profiles grant no tool beyond the session's own, which already guard sensitive file patterns.
- **Input validation analog**: the studio's only input is the owner's own prose in a trusted-folder session; no untrusted input is processed and no dynamic code or URL construction exists.

Deployment-time requirements (asvs-l1.md §3.2) and the full pre-release checklist (§7) are unaffected by this feature and run before any public release of the game.

## Project Structure

### Documentation (this feature)

```text
specs/003-ai-game-design-studio/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── agent-profiles.md
│   ├── director-evaluation.md
│   └── write-regions.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
AGENTS.md                                    # Cross-platform pointer: the Vibe studio exists (see below)
.vibe/
└── agents/                                  # Vibe CLI agent profiles (this feature's implementation)
    ├── studio-director.toml                # Main-agent profile: the AI Director (selectable via /agent)
    ├── studio-writer.toml                  # Subagent profiles: spawned by the director on explicit user request
    ├── studio-combat-system-designer.toml
    ├── studio-game-feel-specialist.toml
    ├── studio-ux-designer.toml
    ├── studio-art-director.toml
    ├── studio-character-design-artist.toml
    ├── studio-map-designer.toml
    ├── studio-concept-artist.toml
    ├── studio-environmental-designer.toml
    └── studio-environmental-storyteller.toml

docs/                                         # Role output roots; per-role folders created on first write
images/                                       #   pattern: [root]/[role]-agent/ (spec clarifications)
```

**Structure Decision**: Agent profiles live in project-local `.vibe/agents/` (loaded only in this trusted folder, checked into the repository), following the Vibe CLI agent format: `studio-director.toml` is a main-agent profile (the user selects it with `/agent studio-director` or `vibe --agent studio-director` and converses directly — FR-007's multi-turn loop runs in that session); the ten specialist profiles are `agent_type = "subagent"` definitions the director spawns via the model-facing agents tool only after the user explicitly requests a consultation (FR-014). Profile instructions reference — rather than copy — the contract files in this feature directory (Single Source of Truth). No code or test files are added — the deliverable is declarative configuration only. A root `AGENTS.md` (the cross-platform agent-instructions convention, also loaded by Vibe at startup) points other platforms at the studio: it states that the AI game design studio lives in `.vibe/agents/` under Vibe, points to this feature directory for its contracts, and notes that running the studio on other platforms is out of scope — pointer only, no role content restated. `AGENTS.md` is created by the implementation alongside the profiles (tasks.md T018), reviewed by the user, and read-only for studio agents (it is in the never-writable set, [contracts/write-regions.md](./contracts/write-regions.md) §2).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No unjustified violations — see the Constitution Check above.
