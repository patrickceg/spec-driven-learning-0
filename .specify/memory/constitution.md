# Browser 3D Action-Adventure Constitution

## Core Principles

### I. Spec-Driven Development

All feature work MUST flow from an approved specification. No implementation
starts without a spec produced via `/speckit-specify`, a plan via
`/speckit-plan` (including its Constitution Check gate), and tasks via
`/speckit-tasks`. Ad-hoc coding without spec artifacts is not permitted;
the spec, plan, and tasks documents are the source of truth for scope.

### II. Single Source of Truth (Reference, Don't Restate)

Every fact, requirement, or decision MUST have exactly one authoritative
home: this constitution, a feature's spec or plan, or a referenced external
standard document. When producing or editing an artifact, content MUST be
referenced from its authoritative home, not copied. Before any restatement
is edited into an artifact, it MUST be verified against the authoritative
source and the reason for the restatement recorded (in the artifact or the
feature's plan notes). Duplication found in review MUST be resolved by
removing the copy and pointing to the source, never by syncing two copies.
Point-in-time records — assessment and gate documents under
`.specify/assessments/`, and completed specification checklists — are a
justified exception: they snapshot decisions and validations at a moment in
time and MUST NOT be rewritten to match later documents. Appending a dated
amendment entry to a point-in-time record IS permitted when a later decision
supersedes or corrects a reference in it; the original content MUST remain
untouched, and the amendment MUST state what changed, when, and why, and
point to the authoritative current source.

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
under the Apache 2.0 license (see `LICENSE` at the repository root). Every
contribution passes an asset-sourcing gate: license provenance is recorded
in the feature's research notes before the asset is committed. No copyleft,
proprietary, or license-unknown assets may enter the repository.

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

## Additional Constraints

- Technology stack and tools are chosen per feature and recorded in the
  plan's Technical Context; this constitution constrains outcomes and
  process, not specific tools. The **current versions** of adopted tools
  are authored in `README.md` at the repository root (authoritative home
  for tooling versions); feature documents reference it rather than
  restating versions. Point-in-time records (`tasks.md`, assessments under
  `.specify/assessments/`, completed checklists) may snapshot versions as
  they stood when written. Architecture constraints (for example,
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

**Version**: 1.1.0 | **Ratified**: 2026-12-25 | **Last Amended**: 2026-12-26

**Amendment log**:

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
