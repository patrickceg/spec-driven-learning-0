# SUPERSEDED — 2026-12-26

This decision record is **superseded** by the kill verdict in `decision.md`
(same directory, decided 2026-12-26). The `go` verdict below — already on hold,
with its handoff invalidated by amendment — is closed by that decision: the
trait-system assessment is killed because the project lacks the tooling to
judge the design (see `judge-verdict.md`: ABSTAIN across all metric
categories), making proceeding too high risk. Retained for audit history only;
do not execute the handoff below.

---

# Decision: Effect-Trait Combo System (Non-Derivative Rebuild)

- **Slug**: trait-system
- **Decided**: 2026-12-26T04:42:00Z
- **Verdict**: go
- **Artifacts reviewed**: intake.md | research.md | problem.md | concept.md

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | strong | The parent project is explicitly blocked on this design (tasks.md Critical Path banner: trait tasks T021/T024/T027–T032 and performance validation T044 cannot proceed); FR-005 and US2 scenario 3 fail without it. The problem is real, stated in the spec, and now sharply defined in problem.md. |
| Evidence strength | adequate | Structural and mechanical claims are well-supported: multi-source agreement on GW1's lead/offhand/dual chain, XCX's Stagger→Topple priming, industry CC duration norms, and standard chemistry/biology (thermite fuse, alkali-metal + water, galvanic corrosion, passivation, vestibular knockdown scale). Weaker where it matters most for a feel-driven system: whether a 3-trait set *feels* deep and whether state VFX read at 30 FPS on Intel Iris — assumption-driven, with the author as sole judge and no playtesters. Not weak: the design direction rests on cited mechanisms, not enthusiasm. |
| Value vs. inaction | strong | Inaction leaves the slice's core differentiator unproven and the critical path blocked indefinitely; the MVP-only fallback ships a movement + basic-combat demo rather than the intended combat vertical slice. Solving it strictly dominates doing nothing. |
| Feasibility / appetite | adequate | Option B (Primer & Compound States) is a medium appetite that maps onto the already-planned trait tasks rather than creating new ones; concrete numbers and the resonance question are deliberately deferred to specification. The open VFX-budget allocation is the main feasibility unknown, with Option A as the documented fallback. |
| Strategic fit | strong | Directly satisfies FR-005 and the owner-settled decisions (3 traits, attack-type sourcing, extensibility, resonance optional, more-than-damage outcomes), plus all three owner-review requirements (non-elemental mechanisms, player-reciprocity, non-game inspiration). Matches the Test-First/data-driven implementation constraints already fixed in the parent plan. |
| Risk posture | adequate | Key risks are identified and credibly mitigated: derivative risk countered by non-elemental prior art and causal (not thematic) identities; player-unfairness risk countered by the soft-state + ≤3 s knockdown envelope inside the owner's ≤5 s ceiling and industry norms; scope risk countered by excluding the full interaction grid and new animation systems. Two risks remain unmitigated by design and are carried as open questions: VFX legibility on integrated graphics, and solo-author validation of "rewarding". |

## Verdict & Rationale

**Go.** The problem is real and blocking (strong problem validity, strong value vs. inaction); the recommended concept — Option B, Primer & Compound States — resolves all three owner-review issues by construction rather than patching them, and stays inside every owner-settled decision. Evidence strength is adequate, not strong, for an honest reason: the mechanical foundations are cited, but the satisfaction judgment is the author's alone. That is not a clarification gap — no additional research can answer it; only specifying, building, and playing the slice can. The verdict therefore hands off to specification with the feel-risk and VFX-risk carried explicitly as open questions, and Option A recorded as the fallback if the VFX legibility assumption fails during implementation.

## If go — Handoff to `/speckit-specify`

- **Problem**: The slice's core differentiator (FR-005 combo depth from stacking distinct effect traits) has no concrete design — the prior design was invalidated as too derivative — blocking all trait-dependent tasks and performance validation; it must be rebuilt from non-elemental, causally-grounded foundations that remain fair when later applied to the player.
- **Chosen approach**: Concept Option B — **Primer & Compound States**: 3 attack-type-sourced traits, each applying a persistent, visible enemy state with a real causal story (armed/coated → later hits detonate; destabilized → knockdowns land; compromised/stripped → everything after hits harder); distinct co-present states compound into outcomes unavailable to any single trait (short knockdowns, detonations, vulnerability windows); same-state repeats refresh rather than multiply. Hard control only as primed ~2–3 s knockdowns with visible tells; otherwise soft states. Whether a resonance-style bonus exists is a specification-stage tuning decision.
- **In scope / out of scope**: In — 3 traits, attack-type sourcing, combo tracker + stacking rules satisfying the distinct>repeat inequality, persistent state VFX within the Intel Iris 30 FPS budget, data-driven definitions and unit-tested stacking math per the parent plan, extensibility design (more traits/sources; player-applied states later). Out — pairwise reaction matrix, character/weapon sources in-slice, just-attack timing, player-applied effects in the slice, gacha/meta-progression, instant death, disables > ~5 s, the full 3×3 interaction grid, new animation systems, concrete tuning numbers (settled during implementation).
- **Success metrics**: provable distinct-trait > repeat potency inequality (unit-tested); FR-005 / US2 scenario 3 acceptance passes; author judgment of non-derivativeness and rewardingness; 9 blocked tasks unblocked.
- **Carried-forward open questions**:
  - Concrete trait identities — which state families (armed, destabilized, stripped, degraded) map to the 3 traits, and what each does.
  - Which specific compoundings exist (keep it a handful, not a grid); whether a resonance bonus exists.
  - Exact hard-CC ceiling within the ≤5 s envelope (evidence suggests ≤3 s with tells).
  - VFX/feedback budget allocation for persistent state visuals at 30 FPS on Intel Iris — open, player-preference dependent; Option A is the fallback if it fails.
  - Fold-in order across the parent feature's artifacts (data-model §4–5, contracts, quickstart, tasks — possibly regenerated), per the owner's project-wide fold expectation.

## Addendum (2026-12-26) — Verdict on hold: assessment suspended

Immediately after this decision was recorded, the owner accepted the argument that the parent slice's confirmed MVP (US1, Phases 1–3) does not depend on the trait system, and chose to defer the trait system rather than hand it to `/speckit-specify`. The **`go` verdict above is therefore on hold**: it stands as the audit record of what the evidence supports, but the handoff must not be executed while the suspension is active (see the suspension record in `research.md`). The parent feature `specs/001-3d-adv-game` will be rescoped so the first slice's combat is completable with a basic attack only. When the trait system is revisited, resume from the handoff below (Option B — Primer & Compound States is still the recommended option), re-validate the assumptions against the then-current codebase, and lift the suspension in `research.md` and here in the same commit.

---

## Amendment 2026-12-26 — Handoff to `/speckit-specify` invalidated, pending game design (append-only; original content above unchanged)

**What changed**: The suspended handoff above — including the instruction to
"resume from the handoff below (Option B — Primer & Compound States)" when
the trait system is revisited — is invalidated as a plan. No trait-system
spec is scheduled, and the `go` verdict remains on hold.

**When/why**: On 2026-12-26, with features 001 and 002 complete, the
maintainer determined that next steps for the project must come from game
design rather than further technical specifications. The trait system
remains deferred; the assessment artifacts (intake, research, problem,
concept, decision) stand as design-source material, but any future
specification of the trait system must be preceded by game-design work and
a fresh decision — not an automatic resume of this handoff.

**Authoritative current source**: This amendment and the "Out of scope"
section of `specs/001-3d-adv-game/spec.md`.

**Procedure note**: appended under the append-only amendment permission added
to constitution Principle II in version 1.1.0 (2026-12-26); original content
above unchanged.
