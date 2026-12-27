# Contract: Verdict Format

**Feature**: `003-trait-system-judge` | **Date**: 2026-12-26

This document defines the structured format of the verdict produced by the trait-system judge skill. The skill MUST produce output conforming to this contract.

---

## Output location

`.specify/assessments/trait-system/judge-verdict.md`

## Format

```markdown
# Trait-System Judge Verdict

- **Date**: <ISO 8601 timestamp>
- **Skill**: speckit-assess-trait-system
- **Design docs read**: intake.md | research.md | problem.md | concept.md | decision.md
- **Verdict**: KEEP | KILL | ABSTAIN

## Metrics Applied

### <Metric name>
- **Source**: <where in the metrics catalog this metric comes from>
- **What it measures**: <brief description>
- **Finding**: <what the metric found in the design documents>
- **Evidence**: <citations to specific design doc sections>

(repeat for each metric applied)

## Metrics Skipped

- **<Metric name>**: <reason it was not applicable to these design documents>

(repeat for each metric considered but skipped)

## Verdict Rationale

<For KEEP/KILL>: <reasoning grounded in the metrics applied above>
<For ABSTAIN>: <explanation of which metrics were considered and why none applied>

## Caveats

- This assessment is grounded in design-time objective metrics only. It does not measure game feel (which requires play observation).
- <Any additional caveats specific to this assessment>
```

## Field rules

| Field | Rule | Spec reference |
|---|---|---|
| `Verdict` | MUST be exactly `KEEP`, `KILL`, or `ABSTAIN` | FR-003, FR-005 |
| `Metrics Applied` | MUST be non-empty when Verdict is KEEP or KILL | FR-003, FR-004 |
| `Metrics Applied` | MUST be empty when Verdict is ABSTAIN | FR-005 |
| `Metrics Skipped` | SHOULD list metrics considered but not applicable, with reasons | Spec Edge Cases |
| `Abstention Reason` | MUST be present (in Verdict Rationale) when Verdict is ABSTAIN | FR-005 |
| `Design docs read` | MUST list all files read from `.specify/assessments/trait-system/` | FR-001 |
| Feel measurement | MUST NOT appear anywhere in the verdict | Spec Edge Cases |
| Handoff format | MUST NOT be a speckit handoff artifact | FR-008 |

## Example: ABSTAIN verdict

```markdown
# Trait-System Judge Verdict

- **Date**: 2026-12-26T14:00:00Z
- **Skill**: speckit-assess-trait-system
- **Design docs read**: intake.md | research.md | problem.md | concept.md | decision.md
- **Verdict**: ABSTAIN

## Metrics Applied

(none)

## Metrics Skipped

- **TTK/DPS bands**: The design documents do not contain concrete damage numbers, attack speeds, or enemy HP values needed to compute time-to-kill.
- **Kill-rate parity**: No unit matchup data exists in the design documents.
- **Impact Feel 19-feature checklist**: The design documents describe state-based effects (coatings, destabilization) but do not specify hit-stop, sound design, or camera behavior needed to score impact-feel features.
- **MAQV-style vectors**: The documents do not decompose the design into mission/action blocks required for vector scoring.
- **Frame budget constraint check**: VFX demands are described qualitatively ("legible at 30 FPS") without specific draw-call or particle-count estimates to check against the Intel Iris budget.

## Verdict Rationale

The design documents describe the trait system at a conceptual level (state identities, causal grounding, combo mechanisms) but lack the concrete numerical and structural detail required for any design-time objective metric to produce a finding. The documents explicitly defer concrete numbers (state durations, damage values, knockdown windows) to a specification stage that has not occurred (concept.md Out of Scope; decision.md carried-forward open questions).

This abstention is a valid experimental outcome per the decision record: "either outcome is a valid experimental result." The design may need to be specified in greater concrete detail before objective metrics can be applied.

## Caveats

- This assessment is grounded in design-time objective metrics only. It does not measure game feel (which requires play observation).
- The suspension of the trait system (research.md Status line) is a scoping decision independent of this assessment.
```
