# Problem Definition: AI-Driven Game Design Workstream

- **Slug**: ai-game-design-workstream
- **Created**: 2026-12-26T23:11:18Z
- **Inputs used**: intake.md + research.md

## Problem Statement

Non-technical game design decisions for `001-3d-adv-game` (story/world building, concept art, map design, combat system design) currently rest solely on the author's own judgment, which the author — a back-end engineer with very little game design experience — does not trust. With no second player or playtester available, no independent quality gate exists for these aspects; this has already halted the trait-system assessment and blocks `001-3d-adv-game`'s critical path.

## Affected Users & Stakeholders

- **Users**: repository author (solo developer) — sole user and sole consumer of the workstream's outputs; every non-technical design decision for `001-3d-adv-game` depends on their unaided judgment [source: research.md, Users & Demand — confidence high, cited]. No external consumer segment is targeted: this is a learning project and no one besides the author needs to consume the workstream [owner ruling 2026-12-26, intake clarification 17].
- **Stakeholders**: repository author — decision-maker and funder; owner of all risk acceptances recorded in intake.md. Downstream consumer: the Spec Kit pipeline (`/speckit-specify`, `/speckit-assess-intake`) — receives the workstream's handoff artifacts when a design phase transitions to technical implementation. Future consumers of the repository — may be unable to see visual handoff artifacts held in the local gitignored `license-encumbered/` folder (owner risk accepted, intake clarification 14).

## Goals

- Provide an independent, evidence-grounded assessment of non-technical game design aspects so that author judgment is no longer the sole quality gate [intake.md, Restated].
- Produce a keep/kill verdict on the suspended trait system — the current test of whether the AI can make a judgment [intake.md clarifications 5, 7].
- Treat AI verdicts as authoritative: on a NO GO the author stops and asks the AI design studio for alternatives rather than overriding or negotiating the verdict — there is no conflict-resolution procedure [owner ruling 2026-12-26, intake clarification 19].
- Generate non-technical design content (story/world, concept art, map design, combat design) as well as assess it [intake.md clarification 7].
- Make design outputs passable into `/speckit-specify` or `/speckit-assess-intake` when a design phase transitions to technical implementation; the workstream itself is responsible for producing an artifact the spec kit can ingest — the concrete artifact format is delegated to the workstream and is a solution-space decision for the shape/plan stages, not an open problem-definition question [intake.md clarification 4; owner ruling 2026-12-26, clarification 16].
- Operate within constitution Principle IV: Apache-2.0-clean check-ins; license-encumbered outputs routed to the gitignored `license-encumbered/` folder or the toolchain rejected [intake.md clarifications 2, 11, 13, 15; research.md, Data & Constraints].
- Serve future additions to `001-3d-adv-game`, not future titles or a general capability [intake.md clarification 3].
- Ground assessments in objective metrics: the workflow includes a component that maintains a list of objective metrics it can choose to apply (candidate source: the research.md objective metrics catalog); when no listed metric applies to a design, the AI judge must state it lacks sufficient criteria to make an assessment rather than rendering an unsupported verdict. The component's concrete type (skill, agent, tool, etc.) is a solution-space decision for the shape/plan stages [owner ruling 2026-12-26, intake clarification 18].

## Non-Goals

- Guaranteeing game quality or fun — this is a learning project; the object of the experiment is whether the AI can make a judgment, and game performance quality is not the success criterion [intake.md clarification 8].
- Replacing human playtesters or measuring game feel — evidence indicates AI playtesting cannot measure emotional responses, and the solo-validation condition persists regardless of tooling (owner risk accepted) [research.md, Data & Constraints and Evidence Against #2; intake.md clarification 8].
- Targeting bad actors/spammers — accepted as persisting regardless of any gate [intake.md clarification 10].
- Platform-side curation (e.g. Valve's Steam Next Fest response) — the observed market signal is platform-level; this workstream is developer-side [research.md, Market & Context].
- Solving the solo-validation problem (no second player exists) — owner risk accepted [intake.md clarification 8].

## Success Metrics

Grounded in research.md's candidate validation checks (i)–(viii), which research proposes. Which objective metrics the judge applies to a design is delegated to the workflow's metrics component [owner ruling 2026-12-26, intake clarification 18]; the signals below combine define-stage proposals with owner rulings (intake clarifications 18, 20).

- Trait-system verdict produced: the workstream emits a keep/kill assessment of the suspended trait system (baseline: suspended, no verdict exists).
- Verdict consistency: the same design yields the same verdict across runs and prompt permutations, with pairwise-permutation checks for position/verbosity bias (candidate check iv; baseline: unknown).
- Calibration: agreement rate between AI verdicts and the author's past recorded decisions (e.g. `trait-system/decision.md`) (candidate check vi; baseline: unknown).
- Framework-checklist scoring: designs scored against explicit published frameworks (e.g. Impact Feel 19-feature framework, MAQV-style vectors) with pass thresholds (candidate check i; baseline: no framework-grounded scoring exists).
- Handoff acceptance: design outputs are accepted as input by `/speckit-specify` or `/speckit-assess-intake` (baseline: no handoff mechanism exists; note: handoff is allowed to fail completely on license issues — an accepted outcome, not a defect [intake.md clarification 15 item 3]).
- Learning success (capability): the workstream produces clear artifacts, supported by its evaluations, that can be taken into `/speckit-specify` / `/speckit-assess-intake` to try in the game. Whether the result is "fun" — to the author or anyone — is irrelevant; the object is observing what happens [owner ruling 2026-12-26, intake clarification 20] (baseline: no such artifacts exist).
- Learning failure: the workstream cannot decide on anything — e.g. an indecision loop where it judges a design bad, the author requests alternatives, and it generates alternatives it then judges all bad, repeating indefinitely [owner ruling 2026-12-26, intake clarification 20].

## Cost of Inaction

If nothing is built, the trait-system suspension persists, leaving `001-3d-adv-game`'s critical path blocked — 9 trait-dependent tasks (T021, T024, T027–T032, T044) plus the T019 research task cannot proceed, and FR-005/US2 scenario 3 fail [research.md, Market & Context, citing `.specify/assessments/trait-system/problem.md`]. The author's unaided judgment remains the sole quality gate for every non-technical design aspect, which the author distrusts; design decisions continue to be made without independent assessment, or deferred/killed.

## Open Questions

None remaining — all questions carried forward from intake.md and research.md were resolved by owner rulings recorded in intake.md (clarifications 16–21).
