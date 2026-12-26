# Quickstart: Trait-System Judge

**Feature**: `003-trait-system-judge` | **Date**: 2026-12-26

Validation guide for the trait-system judge skill. Since the deliverable is a SKILL.md instruction document (not executable code), validation is manual: invoke the skill and inspect the verdict against the contract.

---

## Prerequisites

- The trait-system design documents exist at `.specify/assessments/trait-system/` (intake.md, research.md, problem.md, concept.md, decision.md).
- The metrics catalog exists at `.specify/assessments/ai-game-design-workstream/research.md`.
- The skill file exists at `.vibe/skills/speckit-assess-trait-system/SKILL.md`.

## Validation scenarios

### Scenario 1: Verdict production (P1 — primary flow)

**Given** the trait-system design documents exist, **when** the skill is invoked, **then** a verdict document is produced at `.specify/assessments/trait-system/judge-verdict.md`.

**Steps**:
1. Invoke the skill: `/speckit-assess-trait-system`
2. Verify `judge-verdict.md` exists at `.specify/assessments/trait-system/`
3. Verify the verdict states `KEEP`, `KILL`, or `ABSTAIN`
4. If KEEP or KILL: verify `Metrics Applied` is non-empty and each entry cites specific design doc sections
5. If ABSTAIN: verify the rationale explains which metrics were considered and why none applied

**Expected outcome**: A structured verdict conforming to `contracts/verdict-format.md`.

### Scenario 2: Metrics transparency (P1)

**Given** the skill runs, **when** it applies design-time metrics, **then** the verdict states which metrics were applied and what each found.

**Steps**:
1. Read the `Metrics Applied` section of the verdict
2. For each metric, verify it names the metric, its catalog source, and cites specific evidence from the design documents
3. Verify skipped metrics (if any) include reasons

**Expected outcome**: Every metric applied or skipped is explicitly accounted for (FR-004, spec Edge Cases).

### Scenario 3: Honest abstention (P2)

**Given** design documents that lack sufficient structured detail for any design-time metric, **when** the skill runs, **then** it abstains explicitly.

**Steps**:
1. Invoke the skill on the current trait-system documents (which defer concrete numbers to a future spec stage)
2. Verify the verdict is `ABSTAIN` (expected, since concept.md explicitly defers concrete numbers)
3. Verify the abstention rationale lists each metric considered and why it could not be applied

**Expected outcome**: An explicit `ABSTAIN` verdict with per-metric skip reasons (FR-005). This is a valid experimental outcome, not a failure.

### Scenario 4: Missing input handling (Edge case)

**Given** the trait-system design documents are missing or incomplete, **when** the skill is invoked, **then** it reports the missing input and abstains.

**Steps**:
1. Temporarily rename one design document (e.g. `mv concept.md concept.md.bak`)
2. Invoke the skill
3. Verify the verdict reports the missing file and abstains
4. Restore: `mv concept.md.bak concept.md`

**Expected outcome**: The skill does not fabricate a verdict from incomplete input; it reports the gap and abstains (spec Edge Cases).

### Scenario 5: No feel measurement (Edge case)

**Given** the design documents contain feel-based language (e.g. "chaining distinct traits feels rewarding"), **when** the skill runs, **then** the verdict does not attempt to measure or judge feel.

**Steps**:
1. Read the verdict
2. Search for any language that claims to assess how the design "feels"
3. Verify the Caveats section states the assessment does not measure game feel

**Expected outcome**: No feel-based judgments in the verdict (spec Edge Cases; research.md Evidence Against #2).

---

## Success criteria mapping

| Spec SC | Validated by |
|---|---|
| SC-001: Verdict produced | Scenario 1 |
| SC-002: Metrics stated or abstention explicit | Scenarios 2, 3 |
| SC-003: Grounded in cited metrics, not opinion | Scenario 2 |
| SC-004: Small appetite (days) | Single skill file; single-session execution |
