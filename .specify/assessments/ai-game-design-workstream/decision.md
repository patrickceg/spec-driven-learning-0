# Decision: Minimal AI Trait-System Judge

- **Slug**: ai-game-design-workstream
- **Decided**: 2026-12-26T23:30:47Z
- **Verdict**: go
- **Artifacts reviewed**: intake.md | research.md | problem.md | concept.md

> **Status (2026-12-27)**: The commissioned skill was specified and delivered as
> feature `003-trait-system-judge`, ran once, and returned an ABSTAIN verdict
> (`.specify/assessments/trait-system/judge-verdict.md`), which closed the
> trait-system assessment with a kill decision
> (`.specify/assessments/trait-system/decision.md`). The skill and its spec are
> archived at `archive/003-trait-system-judge/`; the handoff below is completed
> history, not a pending action.

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | strong | Non-technical design decisions rest solely on the author's distrusted judgment; the trait-system assessment was halted for exactly this reason, blocking 9 trait-dependent tasks plus T019 on `001-3d-adv-game`'s critical path. Concrete, cited, and currently blocking. |
| Evidence strength | adequate | Research documents that LLM-judge biases are real (sycophancy, self-preference, inconsistency — confidence: high) and that text-only assessment cannot measure feel. However, feasibility prior art exists for framework-grounded assessment (MAQV, MORTAR, Impact Feel), and the owner has explicitly framed this as a learning experiment where observing what happens is the goal, not guaranteeing reliability. Evidence supports running a small observation, not deploying a trustworthy gate. |
| Value vs. inaction | strong | Inaction leaves the trait-system suspension persisting indefinitely, the critical path blocked, and the author's unaided judgment as the sole quality gate. Solving strictly dominates doing nothing. |
| Feasibility / appetite | strong | Option A (Minimal Trait-System Judge) is a small (days) appetite: text-only, design-time metrics, no generation, no visual assets, no debug hooks, no licensing exposure. Credible and fits constitution Principle V (YAGNI). |
| Strategic fit | strong | Extends the existing speckit-assess pattern (intake → research → define → shape → decide) into a new domain; no visual generation means no Principle IV licensing conflict; smallest option chosen per Principle V; serves `001-3d-adv-game` only per owner ruling. |
| Risk posture | adequate | Key risks identified in research: LLM-judge biases, inability to measure feel, licensing conflicts, scope breadth. Option A mitigates licensing (no images) and scope (small appetite); feel-assessment is explicitly out of scope. Residual risks — biased verdicts, verdict may not resolve the feel question — are accepted by the owner as part of the experiment (intake clarifications 8, 20). |

## Verdict & Rationale

**Go.** The problem is real and blocking (strong validity, strong value vs. inaction), and Option A offers a credible small-appetite path that directly produces the trait-system keep/kill verdict — the current test of the workstream. Evidence strength is adequate, not strong: the research documents real risks to AI-as-judge reliability, but the owner has explicitly accepted these risks and framed the project as a learning experiment where the object is to observe whether the AI can make a judgment, not to guarantee game quality. Option A contains the experiment to its smallest viable form, respecting YAGNI and avoiding licensing exposure. A `go` here hands off to specification of a minimal assessment skill — not a full AI design studio.

## If go — Handoff to `/speckit-specify`

- **Problem**: Non-technical game design decisions for `001-3d-adv-game` rest solely on the author's distrusted judgment; the suspended trait system needs an independent keep/kill verdict to unblock the critical path. The author wants to observe whether an AI can make a design judgment at all (learning project; game quality is not the success criterion).
- **Chosen approach**: Concept Option A — Minimal Trait-System Judge: a single assessment skill that reads the trait-system design documents and renders a keep/kill verdict grounded in design-time objective metrics (combat math such as TTK/DPS bands; framework checklists such as Impact Feel 19-feature). Text-only. The verdict states which metrics were applied and abstains explicitly if none apply. No generation, no visual assets, no debug hooks, no headless mode, no multi-agent orchestration.
- **In scope / out of scope**: In — assessment of the suspended trait-system design against design-time metrics; a structured verdict with applied criteria or explicit abstention. Out — generation of any design content; visual/image generation and licensing workflows; debug hooks, headless mode, telemetry; adversarial critic, consistency testing, calibration tracking; speckit handoff artifact format; multi-agent orchestration; any design aspect beyond the trait system; future titles.
- **Success metrics**: Trait-system verdict produced (baseline: suspended, no verdict). Verdict states applied metrics or abstains honestly. Learning success = the workstream produces a clear, evaluation-supported artifact that can be taken into `/speckit-specify` to try in the game. Learning failure = indecision loop (NO GO → alternatives requested → all judged bad → repeat).
- **Carried-forward open questions**:
  - Whether the trait-system design documents contain enough structured detail for design-time metrics to be computable without play observation.
  - The concrete type of the metrics component (skill vs. agent vs. tool) — a solution-space decision for specify/plan.
  - The verdict format — solution-space decision for specify/plan.
  - If the verdict is NO GO: the author requests alternatives from the AI (no conflict-resolution procedure exists, per intake clarification 19); whether the skill can generate alternatives or whether that is out of scope for Option A.
