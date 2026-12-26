# Decision: Effect-Trait Combo System — Kill (Unjudgeable With Available Tooling)

- **Slug**: trait-system
- **Decided**: 2026-12-26T23:46:57Z
- **Verdict**: kill
- **Artifacts reviewed**: intake.md | research.md | problem.md | concept.md | judge-verdict.md | decision.old.md (superseded `go`, retained for audit)
- **Supersedes**: the `go` verdict recorded in `decision.old.md` (2026-12-26T04:42:00Z, already on hold with its handoff invalidated by amendment)

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | adequate | The problem — no concrete, non-derivative trait design for FR-005 — is real and sharply defined in problem.md. But it is no longer blocking: the owner confirmed the parent slice's MVP (US1, Phases 1–3) does not depend on the trait system (research.md suspension record), and features 001 and 002 are complete. |
| Evidence strength | weak | judge-verdict.md returned **ABSTAIN**: not one design-time objective metric (TTK/DPS bands, kill-rate parity, structural/graph metrics, impact-feel checklist, MAQV-style vectors, frame-budget check) could be applied, because concept.md explicitly defers all concrete numbers to specification and five NEEDS CLARIFICATION markers remain open. The evidence required to judge this design does not exist at this stage. |
| Value vs. inaction | weak | Inaction now costs little: the MVP ships without traits, and the 2026-12-26 project ruling states next steps must come from game design, not further technical specification. Proceeding means building a system whose quality cannot be measured with any tooling the project has. |
| Feasibility / appetite | weak | Option B (Primer & Compound States) was a credible medium-appetite option on paper, but it is unvalidatable: no metric catalog entry can score it, VFX legibility on Intel Iris is unverified, and the sole judge of "rewarding" and "non-derivative" is the author. Building it now is assumption-driven end to end. |
| Strategic fit | adequate | The concept aligns with the owner-settled constraints (3 traits, attack-type sourcing, player-reciprocity, non-derivative identities), but the current project direction — game design first, fresh decision required before any specification — does not include building this system now. |
| Risk posture | weak | Decisive. The major risks are identified but **not mitigated**: the design cannot be objectively judged with available tooling (judge abstained on every metric category), a second "too derivative" rejection remains possible at identity-selection time (research.md, Evidence Against), and state-VFX legibility at 30 FPS is an untested assumption. Serious, unmitigated risk. |

## Verdict & Rationale

**Kill.** The decisive reason: **the project does not have the tooling to judge this design, and proceeding without that tooling is too high risk.** judge-verdict.md abstained on every metric category because the design documents deliberately defer all concrete numbers — so any build decision now would rest entirely on the author's unverifiable solo judgment, with no objective way to detect failure until after the build cost is spent. Against that, the value of proceeding has dropped: the confirmed MVP no longer depends on the trait system, and the project ruling of 2026-12-26 requires game-design work and a fresh decision before any future specification. Cost > value, with unmitigated risk. This kill supersedes the earlier on-hold `go` (preserved in `decision.old.md`); the assessment is closed, and the artifacts (intake, research, problem, concept, judge-verdict) remain as design-source material.

**Revisit condition** (for auditability, not a handoff): this kill should be revisited only if (a) tooling exists to apply design-time objective metrics to the design, and (b) the design is specified with concrete numbers (state durations, damage values, knockdown windows, VFX budget) sufficient for those metrics to produce findings — per judge-verdict.md's own conclusion. Until both hold, any future trait-system work starts from game design and a fresh decision record, not from this assessment's handoff.
