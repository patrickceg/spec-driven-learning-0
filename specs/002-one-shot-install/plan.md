# Implementation Plan: One-Shot Dependency Install Script

**Branch**: `002-one-shot-install` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

Deliver the single command specified in [spec.md](./spec.md) (FR-001–FR-011):
`./install.sh` at the repository root provisions a fresh Ubuntu LTS machine
with every installable item from the [README.md](../../../README.md) inventory,
idempotently, with per-item verification and a complete outcome report.
Technical approach resolved in [research.md](./research.md) (decisions R1–R7): a
Bash script that parses a machine-readable install manifest embedded in
README.md at runtime (R2 — honoring FR-002 and constitution Principle II),
installs the JavaScript runtime user-local via fnm (R1), npm dependencies via
a committed lockfile (R7), and the Playwright Chromium browser per-user (R5),
with the conditional xvfb step handled per R4. Requirement values are owned by
the spec, project-wide rules by the constitution, architecture constraints by
this plan, and current tooling versions by
[README.md](../../../README.md) — referenced, not restated, per Principle II.

## Technical Context

**Language/Version**: Bash (the script; Ubuntu's default shell, no additional
runtime required). The JavaScript runtime the script installs is specified in
[README.md](../../../README.md) §1 (authoritative home for the required
version; spec FR-002/FR-003).

**Primary Dependencies**: fnm for user-local runtime installation (research
R1); npm, bundled with the runtime per [README.md](../../../README.md) §1;
Playwright CLI and Chromium browser per [README.md](../../../README.md) §4;
xvfb, conditional system package per [README.md](../../../README.md) §4 and
research R4; bats-core and shellcheck for the two test layers (research R6) —
both one-time manual installs per [README.md](../../../README.md) §8, not
script-installed. Current versions of all adopted tools are authored in
[README.md](../../../README.md) per the constitution's Additional Constraints —
this plan references that home; adding fnm's row to README.md is an
implementation task (bats-core and shellcheck are already recorded in README.md
§8).

**Storage**: N/A — no persistence. Script state is machine state; the Install
Report (data-model.md §2) is emitted to stdout only.

**Testing**: Two automated layers, both executed before any manual scenario
([quickstart.md](./quickstart.md) §0): (1) a **shellcheck lint test** over
`install.sh` and `scripts/lib/*.sh`; (2) **bats-core unit tests** with mocked
installers, written before the implementation they verify (research R6;
constitution Principle III). Both tools are one-time **manual** installs
recorded in [README.md](../../../README.md) §8 — the script MUST NOT install
its own test tools, or test-first task ordering deadlocks (chicken-and-egg;
see Complexity Tracking). Presence or correct configuration of these tools is
assumed developer-verified and is explicitly **not tested** (documented
exception, see Constitution Check §III). Full fresh-machine validation (spec SC-001/SC-003)
is manual per [quickstart.md](./quickstart.md) — documented Principle III
exception, see Constitution Check §III and Complexity Tracking.

**Target Platform**: Ubuntu LTS releases on the allowlist defined in research
R3 (architecture constraint owned by this plan per the constitution's Additional
Constraints); all other platforms refused before any changes (spec FR-010).

**Project Type**: CLI developer-tooling script (single project; no backend,
no UI).

**Performance Goals**: Per spec SC-001 (owned by the spec; not restated here).

**Constraints**: No elevated privileges except the conditional xvfb step,
announced up front (spec FR-003/FR-005; research R4); dependency set and
versions parsed from README.md at runtime, never restated in the script (spec
FR-002; research R2); idempotent re-runs (spec FR-006); all code
Apache-2.0-redistributable (constitution Principle IV; see `LICENSE` at repo
root); deferred and manual-only items never installed (spec FR-009/FR-011).

**Scale/Scope**: One developer machine per run; the item set is exactly the
[README.md](../../../README.md) inventory (spec FR-001, FR-011); solo learning
project (spec assumptions).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Pre-Phase-0 evaluation (2026-12-26, against constitution v1.1.0)**:

- **I. Spec-Driven Development**: spec.md exists (produced via
  `/speckit-specify`; requirements checklist passed); this plan follows;
  tasks.md will be produced by `/speckit-tasks` before implementation.
  Compliant.
- **II. Single Source of Truth**: the design keeps README.md as the sole home
  for the dependency set and versions — the script parses the README.md install
  manifest at runtime (research R2) and stores no version numbers; this plan
  and research.md reference authoritative homes (spec, constitution, README.md)
  rather than restating values. The README.md edit introducing the manifest
  block is designed so version constraints appear in exactly one place
  (contracts/readme-inventory-format.md). Compliant.
- **III. Test-First (NON-NEGOTIABLE)**: the shellcheck lint test and bats-core
  unit tests are written and run before the script implementation they verify
  (research R6), with both tools manually installed per
  [README.md](../../../README.md) §8 so test tasks can execute before the
  script exists; task ordering in tasks.md MUST encode test-first (every
  implementation task preceded by its failing-test task). Documented
  exceptions: (1) full fresh-machine validation (spec SC-001/SC-003) cannot be
  automated from inside the machine being provisioned and is manual per
  quickstart.md, mirroring the accepted exception precedent in
  `specs/001-3d-adv-game/plan.md`; (2) presence or misconfiguration of the
  manual test tools (shellcheck, bats-core) is **not tested** — the developer
  has verified installation per [README.md](../../../README.md) §8, and testing
  not-installed/misconfigured bash tooling is low-value depth excluded per
  Principle V (YAGNI); if a tool is absent, the quickstart §0 gate fails with
  the tool's own error message, with no custom handling or tests. Justification
  for both is recorded here and in Complexity Tracking. Compliant with
  documented exceptions.
- **IV. Apache-2.0 Clean**: all delivered code is original Bash/bats,
  redistributable under Apache-2.0 (see `LICENSE`); no third-party assets are
  committed — installed tools (fnm, Playwright browsers) enter the user's
  machine, not the repository. No asset-sourcing gate events expected; any that
  arise are recorded in research notes before commit. Compliant.
- **V. Simplicity (YAGNI)**: single entry point plus sourced modules; the
  README.md manifest block (research R2) is the one added complexity,
  justified by FR-002/Principle II (see Complexity Tracking); Docker-based
  integration testing rejected (research R6); runtime manifest generation
  rejected (research R7). Compliant.
- **VI. Web Security Standard**: ASVS checkpoint below. Compliant.

**Result**: PASS (two documented exceptions). Open action for
`/speckit-tasks`: encode test-first ordering; do NOT create tasks that test
for absent or misconfigured shellcheck/bats-core (exception 2 above).

### ASVS L1 Checkpoint (required by constitution Principle VI)

Tailoring reference: [docs/security/asvs-l1.md](../../../docs/security/asvs-l1.md).
This feature is a local developer-tooling script: no UI, no network service,
no untrusted input (its inputs are repository-controlled files — README.md,
package.json — and machine state).

Applicable development-time requirements (asvs-l1.md §3.1), verified during
implementation of this feature:

- **1.3.2** — no `eval` or dynamic code execution in the script or tests;
  enforced by code review and the shellcheck gate (research R6). (Shell-hook
  lines a version manager suggests for the user's own rc files are
  user-machine configuration, not repository code.)
- **15.1.1 / 15.2.1** — dependency policy per asvs-l1.md §6 is unchanged: the
  script installs only versions pinned in README.md (spec FR-002/FR-004);
  `npm audit`/Dependabot scanning stays on its CI/weekly cadence per
  asvs-l1.md §6, not in this script. Downloads are HTTPS-only from official
  publisher sources.

Not applicable, with rationale: §3.1 items 1.2.1/1.2.2/1.2.3/2.1.1/2.2.1/3.2.2
(no DOM rendering, no dynamic URL or code construction from untrusted input,
no user-input validation surface); §3.2 deployment-time items (no server is
deployed by this feature). Conditional triggers (asvs-l1.md §4) reviewed: none
activated — this feature adds no backend, accounts, or browser-stored settings.

**Post-Phase-1 re-evaluation (2026-12-26)**: design artifacts (research.md
R1–R7, data-model.md, contracts/, quickstart.md) conform to the decisions
gated above; no drift introduced by design. Result: still PASS.

## Project Structure

### Documentation (this feature)

```text
specs/002-one-shot-install/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── install-command.md
│   └── readme-inventory-format.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
install.sh               # The single command (spec FR-001); thin entry point sourcing scripts/lib/*
scripts/lib/
├── platform.sh          # OS/release allowlist gate; refusal before changes (research R3; FR-010)
├── manifest.sh          # README.md install-manifest parsing + unhandled-item detection (R2; contracts/readme-inventory-format.md)
├── detect.sh            # Already-satisfied / outdated detection per item (FR-006; spec US2)
├── install.sh           # Per-item installers: fnm runtime (R1), npm ci (R7), Playwright Chromium (R5), conditional xvfb (R4)
├── verify.sh            # Post-install verification per item (FR-007)
└── report.sh            # Outcome aggregation, final summary, exit code (FR-007/FR-008; SC-004/SC-005; data-model.md §2)
tests/unit/              # bats-core tests (*.bats), written before implementation (R6); installers mocked
package.json + lockfile  # Committed by this feature (R7); pins recorded in README.md (FR-004)
README.md                # Gains the install-manifest block (R2) and the fnm adopted-tool row (test tooling already recorded in README §8)
```

**Structure Decision**: Single CLI script project. `install.sh` at the
repository root is the one command (FR-001) and stays thin; all logic lives in
sourced modules under `scripts/lib/` so each concern (platform gate, manifest
parsing, detection, installation, verification, reporting) is unit-testable in
isolation with bats-core (R6). No `src/` tree — this feature delivers no
application code; the game codebase arrives with `001-3d-adv-game`.

## Complexity Tracking

> Justified additions and documented exceptions only.

| Item | Why Needed | Simpler Alternative Rejected Because |
|------|------------|--------------------------------------|
| Machine-readable install-manifest block inside README.md (R2) | FR-002 + Principle II require the script to source the dependency set and versions from README.md without restating them; prose tables are not safely parseable | Parsing the existing prose tables (fragile, untestable); a manifest file outside README.md (moves the authoritative home, violating FR-002); hardcoded versions (explicitly forbidden by FR-002) |
| Manual fresh-machine validation instead of automated E2E (R6) — documented Principle III exception | A provisioning script cannot automate verification of a truly fresh machine from inside that machine; spec SC-001/SC-003 need a real fresh Ubuntu LTS target | Docker-based integration (Docker not guaranteed on the target; orchestration complexity without proven need — YAGNI); manual-only testing overall (script logic would regress silently — rejected in R6) |
| One-time manual install of the test tools — shellcheck and bats-core ([README.md](../../../README.md) §8) | Test-first ordering (Principle III) requires tests to run and be confirmed failing before the script exists; the script cannot install its own test tools | Script-installed test tools (deadlocks task ordering — chicken-and-egg); bats-core as an npm devDependency (requires Node.js first, reintroducing the cycle for the earliest test tasks) |
| No tests for absent or misconfigured test tooling (shellcheck, bats-core) — documented exception | The developer has verified installation (README.md §8); testing not-installed/misconfigured bash tooling is low-value depth for this project (Principle V, YAGNI) | Presence-detection tests and graceful-degradation handling (excluded scope; the quickstart §0 gate fails with the tool's own error message) |
