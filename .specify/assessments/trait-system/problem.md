# Problem Definition: Effect-Trait Combo System (3D Action-Adventure Vertical Slice)

- **Slug**: trait-system
- **Created**: 2026-12-26T04:30:00Z
- **Inputs used**: intake.md | research.md (expanded 2026-12-26)

## Problem Statement

The 3D action-adventure vertical slice's core differentiator — combo depth from stacking distinct effect traits (FR-005) — has no concrete design: the trait identities, effects, and stacking rules were invalidated as too derivative of Genshin Impact, which blocks all trait-dependent implementation and performance validation in the parent project. The design must now be rebuilt from non-derivative foundations: non-elemental combo mechanisms, effects that remain fair when later applied to the player, and inspiration beyond games.

## Affected Users & Stakeholders

- **Users**: The repo author as player — the slice's combat currently has no trait system at all, so the intended satisfaction of chaining distinct effects (US2 scenario 3) cannot be experienced; the author is also the sole judge of whether the design feels rewarding and non-derivative.
- **Stakeholders**: The repo author as project owner — decides where the design lands project-wide (graphics, data model, possible task regeneration), and set the binding constraints (3 traits, attack-type-only sourcing, extensibility, player-reciprocity, more-than-damage outcomes).

## Goals

- A concrete, implementable design for 3 distinct effect traits sourced from attack types, with combo stacking rules that provably reward chaining distinct traits over repeating one (FR-005's MUST).
- Trait identities and effects that are **not derivative of Genshin Impact or of elemental (earth/air/water/fire) aesthetics** — grounded instead in non-elemental combo mechanisms (sequence contracts, status priming) and physical/chemical/biological causality.
- Outcomes that are **more than raw damage buffs**: effects that change the fight's shape (resistance removal, vulnerability windows, priming, compounding states).
- Effects that pass the **player-reciprocity test**: none would be excessive if applied to the player in a later revision (no instant death, no disable beyond ~5 s of lost control).
- A design that is **extensible** beyond the slice (more traits, more sources, player-applied effects) without rework.
- The design unblocks the parent project: trait-dependent tasks (T021, T024, T027–T032) and trait-gated performance validation (T044) can proceed.

## Non-Goals

- A Genshin-style named pairwise reaction matrix (rejected in R6: multiplies design/test surface against SC-004).
- Character or weapon trait sources in the slice (owner: attack types are the real source in a one-character slice; character/weapon sources are for later extensibility).
- Just-attack chain timing (owned by the parent combat system; no double-penalty for missed chain windows — statuses lapse only if they genuinely time out).
- Applying effects to the player *in the slice* — only designing so that it is viable later.
- Gacha, character swapping, team composition, or any meta-progression (parent project explicitly rejects these).
- Instant-death effects, long stunlock chains, or any disable exceeding ~5 s of lost control.

## Success Metrics

- Stacking math satisfies the provable inequality: max single-trait repeat potency < distinct-trait chain potency (unit-tested; baseline: not implemented).
- FR-005 and US2 scenario 3 pass their acceptance checks in the shipped slice (baseline: fail — no trait system exists).
- Qualitative (author judgment, no playtesters): the design review finds trait identities non-derivative; chaining distinct traits feels subjectively rewarding and legible in play, with effects perceivable beyond damage numbers. [NEEDS CLARIFICATION: no second player available — author-only validation]
- Trait-dependent tasks and trait-gated performance validation are unblocked (baseline: 9 tasks blocked: T021, T024, T027–T032, T044 + the T019 research task itself).

## Cost of Inaction

The parent project remains effectively blocked on its critical path: the trait-dependent US2 tasks and performance validation (T044, gated on trait test graphics for the Intel Iris 30 FPS target) cannot proceed, FR-005 and US2 fail, and the slice's core differentiator (combo depth) ships unproven. The confirmed MVP (US1, Phases 1–3) could still ship without it, but the slice would then be a movement + basic-combat demo rather than an action-adventure combat vertical slice.

## Open Questions

- [NEEDS CLARIFICATION: Concrete trait identities — which physical/chemical/biological state families (armed/coated, destabilized, stripped, degraded) map to the 3 traits, and what each does]
- [NEEDS CLARIFICATION: Which stacking mechanisms carry the system — distinct-trait amplification, sequence marks (GW1-style), status priming (XCX-style), or a combination; whether a resonance-style bonus exists]
- [NEEDS CLARIFICATION: Exact hard-CC ceiling within the ≤5 s player-reciprocity envelope (industry norms suggest ≤3 s with visible tells)]
- [NEEDS CLARIFICATION: VFX/feedback budget allocation for persistent state-based trait VFX within the 30 FPS Intel Iris target — open, player-preference dependent]
- [NEEDS CLARIFICATION: Fold-in order across the parent feature's artifacts (data-model §4–5, contracts, quickstart, tasks — possibly regenerated)]
