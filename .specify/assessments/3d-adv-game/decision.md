# Decision: Browser-Based 3D Action Adventure — Gate Verdict

- **Slug**: 3d-adv-game
- **Decided**: 2026-12-26T01:21:03Z
- **Verdict**: go
- **Artifacts reviewed**: intake.md + research.md + problem.md + concept.md

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | adequate | Gacha fatigue, rising hardware requirements, and missing Linux support are documented (research: medium–high confidence on components); demand beyond the single first-person account remains unvalidated, but the project is confirmed as a learning project, so market demand is no longer decision-critical |
| Evidence strength | adequate | Research medium overall: high-confidence technical facts (Genshin min specs, WebGPU browser support) alongside single-source, low-confidence demand evidence — acknowledged; less critical now that intent is a learning project |
| Value vs. inaction | adequate | Solving beats doing nothing for the Linux / modest-hardware / gacha-fatigued cohort, though native alternatives already cover part of demand |
| Feasibility / appetite | adequate | Option A (browser vertical slice) fits the confirmed solo learning-project appetite (no timeline, CAD 100/month); scope is now bounded: single-player only, Chromium-on-Linux with WebGPU, no native ports |
| Strategic fit | adequate | Learning project confirmed, matching the repo's spec-driven-learning purpose; no ratified constitution exists (template only) — acknowledged |
| Risk posture | adequate | Key risks identified and credibly mitigated by Option A: Iris 720p/45fps performance (tested first by design), Firefox/WebGPU gap removed by the Chromium-only target, scope blowout bounded by single-player/no-ports; remaining risks: browser combat feel and AI asset licensing (open, flagged for research) |

## Verdict & Rationale

**go.** The previous needs-clarification verdict was blocked on fundamental unknowns — project intent, builder capacity, scope definitions, and technical targets. All are now answered: learning project, solo builder with bounded budget, single-player only, fully open-source and free, 720p/45fps target on Intel Iris, Chromium-on-Linux with WebGPU, no native ports, no formal engagement targets. Problem validity and evidence strength remain adequate, and the recommended concept option (Option A, browser vertical slice) is unchanged and now better bounded. One item carries forward — AI-generated asset licensing vs. the Apache license — flagged for research; it is a specification-stage detail, not a gate blocker.

## If go — Handoff to `/speckit-specify`

- **Problem**: Players on Linux and modest Intel Iris hardware who want a free, open-world action adventure are underserved by gacha-driven, requirement-heavy titles like Genshin Impact.
- **Chosen approach**: Option A — browser vertical slice: a small self-contained, single-player browser experience (one compact handcrafted environment, simple action combat) targeting Chromium on Linux with WebGPU at 720p / 45 fps with anti-aliasing off on Intel Iris, Xbox controller support, released free and open-source under Apache 2.0. The full open-world ambition (3+ towns) is deferred beyond the slice.
- **In scope / out of scope**: In — vertical slice with action combat (references: PSO2 pre-New Genesis just-attack/flight/positioning; Genshin elemental combo gauge), 3DS/JRPG-style art direction (Xenoblade I, Bravely Default inspiration), Chromium/Linux/WebGPU, controller support. Out — full open world, multiplayer (never), native ports, any monetization, AAA-scale content, formal adoption metrics.
- **Success metrics**: 720p @ 45 fps, AA off, on Intel Iris in Chromium-on-Linux via WebGPU; runs in Chromium on Linux; free/open-source with zero gacha or paid progression; no formal engagement targets (learning project).
- **Carried-forward open questions**:
  - [NEEDS CLARIFICATION: AI-generated asset licensing — can AI-tooled assets be redistributed under Apache 2.0? Flagged for research]
  - Validate during specification: browser 3D combat feel and Intel Iris performance at the stated target (the slice's core test)
