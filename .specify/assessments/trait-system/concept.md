# Concept: Effect-Trait Combo System (Non-Derivative Rebuild)

- **Slug**: trait-system
- **Created**: 2026-12-26T04:35:00Z
- **Recommended option**: Option B — Primer & Compound States

## Options

### Option A — Amplify with New Identities (smallest thing that could work)
- **Sketch**: Keep the already-built provisional *structure* — a combo tracker where each distinct trait in the combo amplifies all trait effects and repeating one trait adds stacks at diminishing returns — but replace the rejected elemental identities with three non-derivative, causally-grounded states drawn from the physical/biological vocabulary (an "armed" coating, a "destabilized" balance state, a "stripped" protection state). One optional primer relationship (e.g. destabilized targets are easier to knock down) adds a first "more than damage" outcome. The player experiences: same trait repeated feels progressively weaker; distinct traits chained feel clearly stronger, with short, visible state effects on the enemy.
- **Appetite**: small (days of design + implementation within the already-planned trait tasks)
- **Trade-offs**: Wins — fastest unblocking of the parent critical path; the stacking inequality is already proven math; minimal VFX surface beyond the states themselves. Sacrifices — the amplification may still read as a flat multiplier players don't perceive (the research's core slice-fit concern); the primer is a single bolt-on, so the system risks feeling token rather than deep; weakest differentiation from the rejected Genshin *feel* even with new names.
- **Rabbit holes**: identity churn (naming/re-theming cycles that never satisfy the non-derivative bar); tuning the multiplier until it "feels" rewarding without playtesters.

### Option B — Primer & Compound States (recommended)
- **Sketch**: Build the system around *states and their causal interactions* rather than amplification multipliers. Each of the 3 traits applies a persistent, visible enemy state grounded in real causality (from the research's state families): one **arms** the target with a latent substance that specific later hits trigger (alkali-coating / magnesium-fuse pattern), one **destabilizes** the target's balance so knockdown-type follow-ups land (vestibular / XCX Stagger→Topple pattern), and one **compromises** the target's protection so all subsequent effects hit harder (passivation-stripping / fatigue pattern). Distinct co-present states *compound* (galvanic pattern) — the payoff for chaining distinct traits is that their interactions unlock outcomes unavailable to any single trait (knockdowns, detonations, widened vulnerability windows), not just bigger numbers. Same-state repeats refresh rather than multiply. Hard control exists only as short, primed knockdowns (~2–3 s with visible tells); everything else is soft states — so the whole effect set is fair when the same system is later applied to the player. Whether a distinct-trait "resonance" bonus exists is a tuning decision left to specification.
- **Appetite**: medium (a few weeks spanning the already-blocked trait tasks: design, data-driven definitions, stacking math, VFX legibility)
- **Trade-offs**: Wins — satisfies every owner constraint by construction (more-than-damage outcomes, player-reciprocity, non-derivative identities with causal stories, extensibility — states are generic and attach to players later as-is); the compounding gives GW1/GW2/XCX-class combo depth without a reaction matrix; each interaction has a built-in cause→effect chain players can *read*. Sacrifices — persistent state VFX (sheens, posture wobbles, exposed surfaces) must be legible at 30 FPS on integrated graphics or the chemistry reads as color swaps; more tuning surface than Option A (state durations, interactions, knockdown windows); interaction design (which states trigger which) must stay small or it recreates the rejected matrix.
- **Rabbit holes**: VFX legibility work ballooning into a graphics project; designing the full 3×3 interaction grid instead of a handful of chosen compoundings; knockdown/interrupt animation work spreading beyond trait scope into enemy animation systems.

### Option C — Strict Attack-Sequence Contract (considered, not recommended)
- **Sketch**: Adopt the GW1 Assassin structure wholesale: attacks are typed into an explicit sequence, later attacks require the previous step's mark on the target (~15 s), out-of-sequence attacks miss. Combo depth comes entirely from the legible sequence contract; traits color the steps.
- **Appetite**: medium-large (sequence typing touches the parent's attack/animation/input systems, which the parent spec deferred)
- **Trade-offs**: Wins — the strongest evidence that a *small, non-elemental* contract can feel deep (one profession's 3-step chain, no matrix); maximal legibility (players see exactly what unlocked what). Sacrifices — out-of-sequence failure is punishing for casual play and polarizing even in its source game; it invades the parent combat system's just-attack/input territory that the owner explicitly scoped *out* of this system; the largest test and animation surface of the three options.
- **Rabbit holes**: input-buffering/sequence-tracking UX conflicts with the parent's chain-timing design; the "punishing, not rewarding" failure mode for the author as sole playtester.

### Option D — Defer the Trait System (do-nothing baseline)
- **Sketch**: Ship the slice's confirmed MVP (US1, Phases 1–3: movement + basic combat) without a trait system; keep FR-005 unsatisfied and revisit the trait design later.
- **Appetite**: zero for this system
- **Trade-offs**: Wins — the MVP does not depend on traits at all, so nothing else is lost short-term. Sacrifices — FR-005 and US2 fail; the slice's core differentiator ships unproven; the parent's critical-path block (including trait-gated performance validation, T044) persists indefinitely; deferral does not shrink the design problem, it just delays it.
- **Rabbit holes**: none — it is the baseline `/speckit-assess-decide` weighs against.

## Recommendation

**Option B — Primer & Compound States.** It is the only option that resolves all three owner-review issues *by construction* rather than by patching: the effect vocabulary comes from physical/chemical/biological causality (issue 3), the combo mechanisms come from non-elemental precedents (GW1 marks, XCX priming, galvanic compounding — issue 1), and the soft-state + short-knockdown envelope passes the player-reciprocity test with margin against industry CC norms (issue 2). It directly targets the success metrics: outcomes are more-than-damage by design (knockdowns, detonations, vulnerability windows), the distinct-trait inequality holds because compound interactions *only* exist when distinct states co-present, and the states are generic enough to attach to the player in later revisions unchanged. Option A is the fallback if Option B's VFX legibility risk proves unmanageable within the Intel Iris budget; Option D is the baseline if the owner judges the medium appetite not worth it now.

## Out of Scope (for the recommended option)

- All problem.md non-goals (reaction matrix, character/weapon sources in-slice, just-attack timing, player-applied effects in-slice, gacha/meta-progression, instant death, disables > ~5 s).
- A full pairwise interaction grid — only the specific compoundings chosen during specification exist; unlisted state pairs simply coexist without interacting.
- New animation systems for knockdowns — knockdown feedback must reuse the parent slice's existing stagger/hit-react capabilities (exact budget settled during fold-in).
- Concrete numbers (state durations, damage values, knockdown windows, whether a resonance bonus exists) — tuning belongs to specification and implementation.

## Assumptions to Validate

- Persistent state VFX (coating sheen, posture destabilization, stripped-protection look) can be made legible within the Intel Iris 30 FPS budget — the open VFX-allocation question from research.
- The existing stagger/hit-react capabilities are enough for legible 2–3 s knockdowns without new animation systems.
- Attack types alone can carry the three states distinctively in a one-character slice (each attack type plausibly maps to one state).
- The author, as sole judge, finds the state identities non-derivative and the compoundings subjectively rewarding — no external playtest signal exists.
- FR-005's disjunction reading holds: attack-type-only sourcing satisfies "characters, weapons, or attack types".
