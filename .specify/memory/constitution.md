# Browser 3D Action-Adventure Constitution

## Core Principles

### I. Spec-Driven Development

All feature work MUST flow from an approved specification. No implementation
starts without a spec produced via `/speckit-specify`, a plan via
`/speckit-plan` (including its Constitution Check gate), and tasks via
`/speckit-tasks`. Ad-hoc coding without spec artifacts is not permitted;
the spec, plan, and tasks documents are the source of truth for scope.

### II. Single Source of Truth (Reference, Don't Restate)

Every fact, requirement, or decision SHOULD have exactly one authoritative
source: this constitution, a feature's spec or plan, or a referenced
external standard document. When producing or editing an artifact, content
SHOULD be referenced from its authoritative source, not copied. Any
restatement MUST be verified against the authoritative source and MUST
record the justification for the restatement (in the artifact or the
feature's plan notes). Duplication found in review without a documented
justification MUST be resolved by removing the copy and pointing to the
source, never by syncing two copies.
Assessment and gate records under `.specify/assessments/` are a justified
exception to this principle and are governed by the separate Point-in-Time
Records section below.

### III. Test-First (NON-NEGOTIABLE)

Implementation MUST follow a test-driven workflow: automated tests are
written before the implementation they verify, confirmed failing, then made
to pass (Red-Green-Refactor). Exceptions require a documented justification
in the feature's plan (for example, manual-only validation such as
frame-rate measurement on reference hardware, or exploratory spikes). Test
tools and frameworks are chosen per feature in the plan, not by this
constitution.

### IV. Apache-2.0 Clean

All code and assets — including AI-toolled assets — MUST be redistributable
under the Apache 2.0 license (see `LICENSE` at the repository root). This
principle applies to ANYTHING checked in to the repository, not only code
and runtime game assets: design documents, sketches, concept art, artwork,
sound and music, world-building notes, and any other creative or technical
material are all in scope. No copyleft, proprietary, or license-unknown
material may enter the repository; license-encumbered design assets,
artwork, or sound MUST NOT be checked in. The repository MUST NOT contain
a mix of Apache-licensed and license-encumbered material, to avoid license
conflict; license-encumbered reference material stays outside the
repository.

### V. Simplicity (YAGNI)

Start simple; add complexity only when proven necessary. New scope and
complexity require documented justification in the feature's plan. Specific
scope bounds are defined per feature in the spec, not by this constitution.

### VI. Web Security Standard (OWASP ASVS Level 1)

Web components MUST satisfy the OWASP ASVS 5.0.0 Level 1 requirements
applicable to this project, as tailored in `docs/security/asvs-l1.md`.
Each feature plan MUST include an ASVS checkpoint covering the applicable
requirements, and the full pre-release checklist in the tailoring document
MUST pass before any public release. Requirements marked conditional in the
tailoring document activate when their documented trigger occurs (for
example: adding a backend, accounts, or browser-stored settings) and MUST be
re-reviewed at that time.

## Point-in-Time Records

This section governs record lifecycle for assessment and gate documents, not
fact authorship. Assessment and gate documents under
`.specify/assessments/` (intake, research, problem, concept, and decision
records) snapshot decisions, validations, and evidence as they stood at a
moment in time, and MUST NOT be rewritten to match later documents once
their governing milestone — the `/speckit-assess-decide` gate decision — has
been reached. Before that milestone the document is a living working draft:
it MAY be edited, consolidated, or restructured. After the milestone,
appending a dated amendment entry IS permitted when a later decision
supersedes or corrects a reference in it; the original content MUST remain
untouched, and the amendment MUST state what changed, when, and why, and
point to the authoritative current source.

Spec Kit implementation artifacts — specs, plans, task lists, feature
research documents, and checklists under `specs/` — are NOT point-in-time
records. Per Spec Kit's living-document model they MAY be edited at any
time and SHOULD be kept synchronized with the implementation: when intended
behavior changes, the spec is updated first and the derived artifacts
(plan, tasks) are revised from it.

## Additional Constraints

- Technology stack and tools are chosen per feature and recorded in the
  plan's Technical Context; this constitution constrains outcomes and
  process, not specific tools. Architecture constraints (for example,
  frontend-only) are owned by each feature's plan.

## Development Workflow

- Work follows the Spec Kit flow: `/speckit-specify` → `/speckit-plan` →
  `/speckit-tasks` → `/speckit-implement`, with `/speckit-analyze` for
  cross-artifact consistency before implementation.
- The plan's Constitution Check gate MUST pass before Phase 0 research and
  be re-checked after Phase 1 design; violations must be justified or the
  design changed.
- Duplication check: reviews MUST flag unjustified restatements across
  artifacts (Single Source of Truth principle); copies are removed and the
  authoritative source referenced instead.
- Quality gates before merge: all automated tests (unit and end-to-end)
  pass and static type checking is clean; the specific tools are defined in
  each feature's plan.
- Security: each plan's Constitution Check includes an ASVS L1 checkpoint
  (Web Security Standard principle); the pre-release checklist in
  `docs/security/asvs-l1.md` runs before any public release.
- Concept starters in `docs/concepts/` are non-authoritative; agents must
  not treat them as reference unless explicitly asked.

## Governance

This constitution supersedes all other project practices. Amendments require
a documented rationale and a semantic version bump (MAJOR for backward-
incompatible principle removals or redefinitions, MINOR for new or materially
expanded principles, PATCH for clarifications), applied when the amended
version is committed. All pull requests and reviews MUST verify compliance
with the principles above; complexity must be justified. Runtime development
guidance lives in each feature's plan and tasks documents.

**Version**: 2.5.0 | **Ratified**: 2026-12-25 | **Last Amended**: 2026-12-26

**Amendment log**:

- **2.5.0** (2026-12-26, MINOR — narrowing of Point-in-Time Records to
  assessment and gate documents): specs, plans, task lists, feature
  research documents, and checklists are removed from point-in-time
  protection and are living documents per Spec Kit's model — editable at
  any time, with the spec updated first when intended behavior changes and
  derived artifacts revised from it. Rationale: freezing implementation
  artifacts at code generation conflicted with Spec Kit's definition of
  these artifacts as living sources of truth, and forced stale status
  markers (e.g. spec.md `Status: Draft` headers remaining after
  implementation completed) that could not be corrected in place.
  Assessment and gate documents under `.specify/assessments/` remain
  point-in-time records frozen at the decide gate, preserving the decision
  audit trail. Backward-compatible: records compliant under 2.4.0 remain
  compliant; the change relaxes rather than tightens (precedent: 2.1.0,
  2.3.0, 2.4.0).

- **2.4.0** (2026-12-26, MINOR — conditioning the append-only rule on the
  record's governing milestone, and splitting point-in-time records into
  their own section): the append-only rule now takes effect only after a
  decision has been made (for assessments) or after code has been generated
  (for implementations);
  before that milestone, documents are living working drafts that MAY be
  edited and consolidated and SHOULD be kept clean, with corrections folded
  into the body instead of accumulated as amendment entries. Rationale: the
  append-only rule as written forced owner-directed exceptions (e.g.
  `ai-game-design-workstream` research.md amendment 12) and let gigantic
  amendment logs accumulate in in-progress research documents, against the
  constitution's clean-document intent; point-in-time protection is
  retained where it matters — once the decision or implementation is
  final. The point-in-time rule is additionally moved out of Principle II
  into its own `Point-in-Time Records` section, since it governs record
  lifecycle rather than fact authorship. Backward-compatible: records
  compliant under 2.3.0 remain
  compliant; the change relaxes rather than tightens (precedent: 2.1.0,
  2.3.0).

- **2.3.0** (2026-12-26, MINOR — expansion of Principle IV's explicit
  scope; removal of the mandatory provenance-recording gate):
  Apache-2.0 Clean now states explicitly that it applies to ANYTHING
  checked in to the repository — including design-phase material (design
  documents, sketches, concept art, artwork, sound, world-building notes),
  not only code and runtime game assets — and that license-encumbered
  material MUST NOT be checked in, so the repository never mixes
  Apache-licensed and license-encumbered material. The previously
  mandatory asset-sourcing gate (recording license provenance in research
  notes before every contribution) is removed: the principle is a
  prohibition on encumbered material, not a per-contribution documentation
  requirement. Rationale: with features 001 and 002 complete, next work is
  game design (assessments, concept art, world building); the prior wording
  ("all code and assets") left design-phase material's coverage implicit,
  and the owner determined that mandatory per-step provenance recording is
  overreach — a policy of not adding encumbered items does not require
  documenting compliance at every step. Backward-compatible: material
  compliant under 2.2.0 remains compliant; the change makes the existing
  scope explicit and relaxes the process requirement. Feature-level
  sourcing gates (e.g. feature 001's research.md R7) remain valid as
  feature decisions stricter than this constitution's floor.
- **2.2.0** (2026-12-26, MINOR — expansion of Principle II's point-in-time
  exception): task lists and research documents are added to the
  point-in-time records exception, which now also covers snapshotted
  versions, not only decisions and validations. Rationale: research
  documents, like task lists, record decisions and tool versions as they
  stood when written; treating them as point-in-time records permits dated
  amendment entries (per 1.1.0) instead of rewriting history — e.g. when an
  authoritative home referenced by a research document is later removed
  (001 research.md R1, 2026-12-26).
- **2.1.0** (2026-12-26, MINOR — softening of Principle II): the
  single-authoritative-source requirement is relaxed from MUST to SHOULD;
  restatements are permitted when verified against the authoritative
  source and accompanied by a documented justification (recorded in the
  artifact or the feature's plan notes); only unjustified duplication
  MUST be removed in review. Rationale: the absolute MUST forced facts
  into homes that could not hold them and made ecosystem-native homes
  (package-manager manifests and lock files) non-compliant by
  construction (feature 002 retrospective, 2026-12-26). Backward-
  compatible: artifacts compliant under earlier versions remain
  compliant; the change relaxes rather than tightens.
- **2.0.0** (2026-12-26, MAJOR — removal of the tooling-versions clause
  from Additional Constraints): the clause governing where the current
  versions of adopted tools are authored (introduced in 1.0.1) is deleted
  entirely; the constitution no longer prescribes any home for tool
  versions. Rationale: the clause was an overreach — it forced npm
  package versions to be hand-copied into a prose document, duplicating
  the package manager's own manifest and lock file and breaking the
  ecosystem's tooling-based version workflow (feature 002 retrospective,
  2026-12-26). Per Governance, runtime development guidance (including
  version-authorship conventions) lives in each feature's plan and tasks
  documents, not in this constitution.
- **1.1.0** (2026-12-26, MINOR — new permission clause in Principle II):
  appending a dated amendment entry to a point-in-time record is now
  explicitly permitted (original content untouched; amendment states what
  changed, when, why, and the authoritative current source). Rationale:
  feature-numbering conflicts (e.g. `002` reassigned from a planned slice to
  `specs/002-one-shot-install`) created stale references in assessment
  records that could not be corrected without either rewriting history or
  leaving confusing markers; append-only amendments resolve the conflict
  while preserving the snapshot.
- **1.0.1** (2026-12-26, PATCH — clarification): designated `README.md` at
  the repository root as the authoritative home for current tooling
  versions (Additional Constraints). Rationale: single lookup point for
  agents per Principle II; eliminates version drift across long-lived
  documents. Point-in-time records (`tasks.md`, assessments, completed
  checklists) are excepted and may snapshot versions as written.
