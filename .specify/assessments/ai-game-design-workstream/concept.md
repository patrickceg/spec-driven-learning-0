# Concept: AI-Driven Game Design Workstream

- **Slug**: ai-game-design-workstream
- **Created**: 2026-12-26T23:29:04Z
- **Recommended option**: Option A — Minimal Trait-System Judge

> **Status (2026-12-27)**: Option A was chosen (see `decision.md`), implemented
> as feature `003-trait-system-judge`, and archived at
> `archive/003-trait-system-judge/` (skill + spec) after its single run. The
> option sketches below are the historical shaping record.

## Options

### Option A — Minimal Trait-System Judge
- **Sketch**: A single assessment skill (not a multi-agent studio) that reads the suspended trait-system design documents and renders a keep/kill verdict grounded in the objective metrics catalog's design-time entries — combat math (TTK/DPS bands, kill-rate parity) and framework-checklist scores (Impact Feel 19-feature, MAQV-style vectors). Text-only input: design docs in, structured verdict out. No generation, no visual assets, no debug hooks, no headless mode. The verdict includes which metrics were applied and abstains explicitly if none apply. This is the smallest test of the core experiment: can the AI make a judgment at all?
- **Appetite**: small (days)
- **Trade-offs**: Wins — directly produces the trait-system keep/kill verdict that is the current test; minimal surface respects constitution Principle V (YAGNI); no licensing exposure (no generated images); no debug-hook or observation-channel complexity; fastest path to learning whether AI judgment is viable. Sacrifices — no generation capability; no adversarial critic agent; no consistency/permutation testing; no speckit handoff artifact; no simulated-play or telemetry metrics; cannot assess feel (evidence-contradicted for text-only).
- **Rabbit holes**: The metrics component's concrete type (skill vs. agent vs. tool) is a solution-space decision that could balloon; defining "sufficient criteria" for abstention could become philosophically deep; the verdict format could drift toward architecture if not bounded at concept level.

### Option B — Assessment Gate with Adversarial Review and Speckit Handoff
- **Sketch**: Option A plus the validation machinery the research proposes: a separate critic agent that argues against the gate's verdict (adversarial multi-agent review, candidate check v); consistency/reproducibility testing across runs and prompt permutations (check iv); calibration tracking against the author's past recorded decisions like `trait-system/decision.md` (check vi); and a handoff artifact format that `/speckit-specify` can ingest when the design transitions to technical implementation. Still text-only — no visual generation, no debug hooks, no headless play observation.
- **Appetite**: medium (weeks)
- **Trade-offs**: Wins — directly addresses the documented LLM-judge biases (sycophancy, self-preference) that research flags as the core risk to the gate's reliability; produces the speckit handoff artifact the problem definition requires; builds the calibration signal the success metrics call for. Sacrifices — larger surface than Option A; the critic-agent tie-breaking could become a conflict-resolution procedure, which the owner explicitly ruled does not exist (intake clarification 19: AI NO GO is authoritative, author stops and asks for alternatives); more moving parts to maintain.
- **Rabbit holes**: The adversarial critic could devolve into an indecision loop (the defined learning-failure mode); calibration tracking requires the author to record past decisions in a machine-readable way, which may not exist; the handoff artifact format could invite over-design.

### Option C — Full AI Design Studio
- **Sketch**: The podcast-inspired multi-agent studio: role-specialized agents for story/world-building, concept art generation, map design, and combat system design, plus a judge agent and the metrics component. Includes visual generation with per-toolchain licensing checks (encumbered outputs routed to `license-encumbered/` or the toolchain rejected), in-game debug hooks and a headless debug mode for simulated-play metrics (skill-ordering τ, kill-rate parity via rollouts), telemetry integration extending slice 1's existing F3 overlay, and full speckit handoff for every design phase. The complete vision from intake.
- **Appetite**: large (months)
- **Trade-offs**: Wins — full generation AND assessment capability as the owner originally described; can observe the running slice via debug hooks rather than text-only critique; visual outputs avoid graphics-to-text translation errors; comprehensive metrics coverage across all catalog categories. Sacrifices — massive surface area against constitution Principle V (YAGNI); direct licensing conflict risk with Principle IV (AI-generated images have unsettled copyrightability and platform ToS don't clearly permit Apache-2.0 relicensing); debug-hook and headless-mode infrastructure is significant new complexity; the evidence suggests text-based AI critique cannot measure feel anyway, so the most expensive components may not answer the actual open question; scope breadth was flagged in research as Evidence Against #6.
- **Rabbit holes**: Nearly every component is a scope-blowout risk: visual generation + licensing workflow, debug hooks + headless mode, telemetry integration, multi-agent orchestration, handoff artifact format. Each could independently consume months.

## Recommendation

**Option A — Minimal Trait-System Judge.**

Rationale tied to the problem's goals and metrics:

- The problem's primary goal is an independent, evidence-grounded assessment so author judgment is no longer the sole quality gate — and the current *test* of the workstream is the trait-system keep/kill verdict. Option A produces exactly that verdict with the smallest possible surface.
- The success metrics include "trait-system verdict produced" as the baseline signal. Option A is the only option that produces it quickly without first building generation, licensing workflows, debug hooks, or a multi-agent orchestration layer.
- Constitution Principle V (YAGNI) puts the burden of justification on new complexity. The evidence (research.md, Evidence Against) documents that LLM-judge biases are real and that text-only assessment cannot measure feel — both risks that grow with surface area. Option A contains the experiment to its smallest viable form, respecting the owner's risk acceptances while testing the core hypothesis: *can the AI make a judgment at all?*
- If Option A produces a consistent, criteria-grounded verdict (or an honest abstention), the learning success criterion is met at minimal cost. If it cannot decide on anything — the defined learning-failure mode — that is also a legitimate experimental outcome observed cheaply.
- Options B and C add capabilities (adversarial review, generation, play observation) that address risks the owner has already accepted, at complexity costs the constitution requires to be justified by proven necessity — which has not yet been demonstrated.

## Out of Scope (for the recommended option)

- Generation of any design content (story, world, concept art, maps, combat designs) — assessment only
- Visual/image generation and the associated per-toolchain licensing workflow
- Debug hooks, headless debug mode, telemetry integration, or any simulated-play observation channel
- Adversarial critic agent, consistency/permutation testing, calibration tracking
- Speckit handoff artifact format (deferred to a later stage if the verdict proves useful)
- Multi-agent orchestration or role-specialized agent teams
- Any design aspect beyond the suspended trait system
- Future titles or a general capability — serves `001-3d-adv-game` only

## Assumptions to Validate

- The trait-system design documents (in `.specify/assessments/trait-system/`) contain enough structured detail for design-time metrics (combat math, framework checklists) to be computable from them without play observation.
- The objective metrics catalog's design-time entries (category A and D) are sufficient to render a keep/kill verdict on the trait system, or the judge will honestly abstain — either outcome is a valid experimental result.
- A single assessment skill (not a separate agent or tool) is an acceptable concrete type for the metrics component, per owner ruling that the type is a solution-space decision.
- The author will accept an AI NO GO verdict without requesting a conflict-resolution procedure (per intake clarification 19, no conflict resolution exists).
- The verdict can be produced within a small appetite (days) without triggering constitution Principle V concerns about unjustified complexity.
