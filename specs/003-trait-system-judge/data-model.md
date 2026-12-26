# Data Model: Trait-System Judge

**Feature**: `003-trait-system-judge` | **Date**: 2026-12-26

This feature has no runtime data model (no database, no persisted state). It defines the **information structures** the skill reads and writes.

---

## Entities

### 1. Trait-System Design Documents (input)

**Source**: `.specify/assessments/trait-system/` (5 markdown files)

| File | Role in assessment |
|---|---|
| `intake.md` | Original idea capture, owner decisions, resolved/unresolved unknowns |
| `research.md` | Prior art, evidence base, constraints, evidence-against, suspension record |
| `problem.md` | Problem statement, goals, non-goals, success metrics, cost of inaction |
| `concept.md` | Design options (A–D), recommendation (Option B), trade-offs, assumptions |
| `decision.md` | **Kill verdict (2026-12-26)**, scorecard, revisit condition — the current decision record |
| `decision.old.md` | Superseded go verdict (on hold), scorecard, handoff, suspension addendum — retained for audit |

**Key attributes the skill extracts**:
- Trait identities and their causal grounding (from concept.md Option B)
- Stacking/compounding rules (from concept.md, research.md)
- Player-reciprocity envelope (≤5 s disable ceiling, from problem.md/research.md)
- VFX/performance demands vs. 30 FPS Intel Iris budget (from research.md Data & Constraints)
- Success metrics and their measurability (from problem.md)

### 2. Objective Metrics Catalog (reference)

**Source**: `.specify/assessments/ai-game-design-workstream/research.md` — "Objective metrics catalog for a combat-design gate" section.

**Subsets used by this skill** (per research.md R3):

| Category | Metrics | Design-time? |
|---|---|---|
| A. Combat math | TTK/DPS bands, kill-rate parity, structural/graph metrics | Yes |
| D. Framework checklists | Impact Feel 19-feature, MAQV-style vectors | Yes |
| E. Technical constraints | Frame budget vs. 30 FPS Intel Iris target | Yes (constraint check) |
| B. Simulated-play | ~~Skill ordering, balance prediction~~ | No — excluded (FR-007) |
| C. Telemetry | ~~Death rate, retry rate, usage rates~~ | No — excluded (FR-007) |

### 3. Verdict (output)

**Destination**: `.specify/assessments/trait-system/judge-verdict.md`

**Structure** (contract in `contracts/verdict-format.md`):

| Field | Type | Required | Description |
|---|---|---|---|
| `verdict` | `KEEP \| KILL \| ABSTAIN` | Yes | The overall judgment |
| `metrics_applied` | List of `{metric, finding}` | Yes (if KEEP/KILL) | Each metric applied and what it found |
| `metrics_skipped` | List of `{metric, reason}` | No | Metrics considered but not applicable, with reason |
| `abstention_reason` | String | Yes (if ABSTAIN) | Why no metric could be applied |
| `design_docs_read` | List of filenames | Yes | Which input files were read |
| `timestamp` | ISO 8601 | Yes | When the assessment ran |

**Validation rules**:
- If `verdict` is `KEEP` or `KILL`, `metrics_applied` MUST be non-empty (FR-003, FR-004).
- If `verdict` is `ABSTAIN`, `abstention_reason` MUST be present and `metrics_applied` MUST be empty (FR-005).
- `metrics_skipped` MUST explain why each skipped metric was not applicable (spec Edge Cases).
- The verdict MUST NOT attempt to measure game feel (spec Edge Cases; research.md Evidence Against #2).

### 4. Skill Definition

**Destination**: `.vibe/skills/speckit-assess-trait-system/SKILL.md`

**Structure**: Standard Vibe skill format (YAML frontmatter + markdown instructions), following the pattern of existing `.vibe/skills/speckit-*/SKILL.md` files.

| Frontmatter field | Value |
|---|---|
| `name` | `speckit-assess-trait-system` |
| `description` | Assess the suspended trait-system design and render a keep/kill verdict grounded in design-time objective metrics |
| `compatibility` | Requires spec-kit project structure with .specify/ directory |
| `user-invocable` | `true` |
| `disable-model-invocation` | `false` |

---

## Relationships

```
Trait-System Design Docs (input)
       │
       ├─── read by ───→ Skill (SKILL.md)
       │                      │
       │                      ├─── references ───→ Metrics Catalog (research.md)
       │                      │
       │                      └─── writes ───→ Verdict (judge-verdict.md)
       │
       └─── assessed by ───→ Verdict
```
