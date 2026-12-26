# Idea Intake: Effect-Trait Combo System (3D Action-Adventure Vertical Slice)

- **Slug**: trait-system
- **Created**: 2026-12-26T03:46:00Z
- **Source**: repo paths `specs/001-3d-adv-game/spec.md` (FR-005, US2 scenario 3, Key Entities), `specs/001-3d-adv-game/research.md` (R6), `specs/001-3d-adv-game/data-model.md` (§4–5), `specs/001-3d-adv-game/tasks.md` (T019 Critical Path banner)
- **Type**: new-capability

## Idea (as captured)

The effect-trait system is the combat-design core of the already-assessed 3D action-adventure vertical slice (`3d-adv-game`). As captured in `spec.md`:

> Combat includes a combo system that rewards stacking different effect traits (from characters, weapons, or attack types) within a single combo, inspired by the combo depth of Genshin Impact without copying its specific elemental reaction system.

> **FR-005**: System MUST include a combo system that encourages stacking effects applied by different traits of characters, weapons, or attack types: chaining attacks with distinct traits in one combo MUST produce a stacked or amplified effect beyond repeating a single trait. The specific traits, effects, and stacking rules are game-design decisions deferred to the planning phase.

> **Effect trait**: A distinct effect applied by an attack, sourced from a character, weapon, or attack type; key attributes: trait type, stack count; relationship: different traits chained in one combo produce stacked or amplified outcomes on enemies.

The provisional design recorded in `research.md` R6 (marked **superseded in part, 2026-12-26**):

> **Decision**: Data-driven trait definitions plus a combo tracker with an explicit stacking rule. Proposed default ruleset (initial values, tunable during implementation):
> - **Combo tracker**: records the trait sequence of hits within a combo window (timer resets on each hit; combo ends when the window expires).
>   - Each **distinct** trait in the current combo amplifies all trait effects: potency multiplier = `1 + 0.25 × (distinctTraits − 1)`.
>   - Repeating the **same** trait adds stacks at diminishing returns: stack *n* potency = base × `0.5^(n−1)` (second stack half, third quarter, …) — repeating one trait never matches chaining distinct traits (FR-005 requirement).
>   - At 3 distinct traits, a bonus "resonance" burst effect triggers once per combo. **(PROVISIONAL 2026-12-26 — existence/shape TBD by research task T019)**
> - Just-attack timing (PSO2 inspiration): attack input buffered during the active/recovery frames of the current attack chains into the next combo step if pressed within the chain window.

And the current project state, from `tasks.md` (Critical Path banner, 2026-12-26):

> **Decision (2026-12-26)**: T019 (located in Phase 4 below) is the **very next thing to do** — schedule it immediately, before or in parallel with Phase 1–3 work; do NOT wait for Phase 4 to begin. Rationale: the project is effectively blocked without the trait design — even performance validation is gated, because trait apply/trigger/react VFX may impact the FPS target (SC-002), so meaningful performance measurement requires trait test graphics. T019 blocks all trait-dependent US2 tasks (T021, T024, T027–T032) and trait-related performance validation (T044).

> T019 [US2] dedicated game-design research task: design the effect-trait system from a game-design perspective — trait identities/names, count (spec allows 2–3), sources (character/weapon/attack type), effects, and combo stacking rules incl. whether a resonance-style bonus exists.

Rejected alternatives recorded in R6: a Genshin-style named elemental reaction matrix (rejected: multiplies design/test surface) and hard-coded combo logic (rejected: data-driven definitions keep tuning out of code). The previously proposed trait names `ember`/`frost`/`gale` are **invalid** (rejected as too derivative of Genshin Impact).

## Restated

The proposed concept is a standalone effect-trait combat system for the 3D action-adventure vertical slice: a small set (2–3) of distinct effect traits applied by attacks, combined with a combo tracker whose stacking rules reward chaining distinct traits over repeating one. It is being assessed as a new concept because its concrete design — trait identities, sources, effects, and stacking rules — is currently undefined (invalidated provisional design, blocking research task T019) and is the critical path of the parent feature.

## Origin & Context

- **Raised by**: Author of the `3d-adv-game` assessment and `specs/001-3d-adv-game` (same repo owner; name not stated in documents) [NEEDS CLARIFICATION: confirm owner]
- **Trigger**: The 2026-12-26 design review that rejected the provisional trait names `ember`/`frost`/`gale` as too derivative of Genshin Impact, invalidating the provisional design in research.md R6 / data-model.md §4 and spawning research task T019 to redesign the system from a game-design perspective. The design gap now blocks all trait-dependent implementation and performance validation in the parent feature.
- **Relationship to parent**: This is a subsystem of the already-decided `3d-adv-game` vertical slice (assessment `.specify/assessments/3d-adv-game/`, feature `specs/001-3d-adv-game/`), not an independent product. The parent spec deliberately keeps the trait set small (2–3 traits) and defers all concrete trait design to this effort (FR-005, spec assumptions, SC-004 risk of combat-design surface growth).

## First-Glance Unknowns

> Status after owner answers (2026-12-26, supplied in session; folded in). Each item shows its current state.

- **RESOLVED — Relationship to parent / T019**: Yes, and possibly more. Once this trait-system research is done, it must be folded into the whole project, not necessarily via T019 alone: system decisions could affect graphics, data model, etc., and may cause task regeneration. The owner decides where the output lands.
- **RESOLVED — Trait count**: 3.
- **RESOLVED — Trait sources**: No — all three source types (character / weapon / attack type) are not needed in the one-character slice; attack types are the real source.
- **OPEN (needs research) — Effect archetypes**: What feels intuitive to players when stacking combos on enemies, and how do we make the effects rewarding? (Partially researched — see research.md "Effect Archetypes & Player Feel"; concrete archetype assignment is specification-stage design work.)
- **RESOLVED (as a requirement) — Resonance-style bonus**: Not a requirement. The owner does not currently know which interactions are affected by traits; the only constraint is that outcomes should be *more than just raw damage buffs* to be satisfying. Whether a resonance-style bonus exists is a design choice, not a given.
- **OPEN — VFX/feedback budget**: Still unknown, since we don't know whether players would want to sacrifice other graphical details to have flashier combos (Intel Iris FPS target SC-002 applies).
- **RESOLVED — Future extensibility**: Yes — the trait system should be designed for extensibility beyond the slice (more traits, more sources), not strictly slice-scoped and disposable.
- **RESOLVED — Just-attack chain timing scope**: No — separate from this system. A player should not effectively be penalised twice for missing chain timing (unless they mis-time so badly that any status effects actually timed out on the enemy).
