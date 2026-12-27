# Archived feature: 003-trait-system-judge

- **Retired**: 2026-12-27
- **Original locations**: `specs/003-trait-system-judge/` (now `spec/`) and
  `.vibe/skills/speckit-assess-trait-system/` (now `skill/`)
- **What it was**: a one-shot feature that delivered the
  `speckit-assess-trait-system` skill — an AI judge that read the suspended
  trait-system design documents and rendered a keep/kill verdict grounded in
  design-time objective metrics.
- **Outcome**: the skill ran once and returned ABSTAIN across all metric
  categories (`/.specify/assessments/trait-system/judge-verdict.md`), which
  closed the trait-system assessment with a kill decision
  (`/.specify/assessments/trait-system/decision.md`). The feature had no
  further consumers; feature 001 was rescoped and completed without traits.
- **Why archived rather than deleted**: retained as an audit record of the
  assessment workstream, per the project's audit-trail conventions. Contents
  are unchanged snapshots; path references inside them (e.g. the skill's
  `source:` frontmatter and its `contracts/verdict-format.md` references)
  point at the original locations and are historical, not live.
- **Runtime effects of retirement**: the skill is no longer discovered by
  Vibe (it lived under `.vibe/skills/`), and `.specify/feature.json` (a
  gitignored local pointer that referenced this feature) was removed; speckit
  scripts treat its absence as "no current feature".

To restore: move `spec/` back to `specs/003-trait-system-judge/` and `skill/`
back to `.vibe/skills/speckit-assess-trait-system/`, and update the internal
path references if the feature is ever revived.
