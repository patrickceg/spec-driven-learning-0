# Implementation Plan: One-Shot Install Script

**Branch**: `002-one-shot-install` | **Spec**: [spec.md](./spec.md)

> **Status**: Implementation complete — all tasks done (T026/T027 manual fresh-VM validation cancelled by owner decision); see [spec.md](./spec.md) Status and [tasks.md](./tasks.md).

## Summary

Deliver an idempotent, self-verifying bash install script (`install.sh` + modules under `scripts/installers/`) that sets up every system-level dependency of this project that npm does not manage — Node.js runtime (official nodejs.org tarball, user-mode per FR-010), Vulkan/WebGPU stack, xvfb, Chromium validation browser, Playwright Chromium browser binary + system libs — on Ubuntu 26.04 LTS, with per-dependency verification, aggregated success/failure reporting, an OS gate, and README documentation of both the scripts and the remaining manual steps. Primary requirements: spec FR-001–FR-010, SC-001–SC-004. The set of dependencies the script installs is owned by the installer modules themselves (`scripts/installers/*.sh`) — the script is the main reference for its dependencies once implemented; until then the intended set is recorded in this plan and [research.md](./research.md). Technical approach is resolved in [research.md](./research.md) (decisions R1–R8).

## Technical Context

**Language/Version**: Bash (Ubuntu 26.04 LTS ships bash 5.x); scripts target Ubuntu 26.04 LTS only (spec FR-005, assumptions)

**Primary Dependencies**: Script runtime deps: bash, coreutils, `apt`, `sudo`, `curl`, `tar` + `xz` (for the nodejs.org tarball extraction) — fail-fast checked per FR-009. Managed system deps (intended set recorded here; the installer modules become the reference for what the script installs once implemented), methods decided in [research.md](./research.md): Node.js + npm via the official nodejs.org prebuilt linux-x64 tarball, user-mode into `~/.local` with SHA256 verification against the release's SHASUMS256.txt (R1, spec FR-010); Vulkan stack + xvfb via apt (R4); Chromium validation browser via snap (R3); Playwright Chromium binary + system libs via pinned local `npx playwright install --with-deps chromium` (R2). Code-level deps (three.js, TypeScript, Vite, Vitest, Playwright npm package) remain npm-managed per spec scope; the script delegates `npm ci` to npm when node_modules is absent (R2) — npm stays authoritative for code deps.

**Storage**: N/A — no persistent data; output is stdout plus package-manager state. No log files, no state database (YAGNI).

**Testing**: bats-core unit tests with installers mocked via PATH stubs in `$BATS_TEST_TMPDIR`, plus shellcheck lint over all scripts and test files — tools pre-selected in [README.md](../../../README.md) §8; mocking approach decided in research R7. Fresh-VM end-to-end run is manual validation (documented Test-First exception, see Constitution Check).

**Target Platform**: Ubuntu 26.04 LTS x86_64 with sudo and internet access (spec assumptions); non-Ubuntu / other releases rejected by an OS gate parsing `/etc/os-release` with a hard non-zero exit and clear message (research R6).

**Project Type**: Project tooling — developer-onboarding CLI scripts (not a web component; no game code in this feature).

**Performance Goals**: Per spec SC-001 (fresh machine clone → working dev env < 30 min) and SC-002 (idempotent re-run < 2 min).

**Constraints**: Idempotency via check-then-install per dependency (FR-002, research R8); per-dependency verification and aggregated reporting with non-zero exit on any required failure (FR-003/FR-004, R8); OS gate (FR-005, R6); fail-fast on unmet script runtime deps (FR-009); no global `set -e` — explicit per-dependency error capture so runs continue past failures (R8); Node.js user-mode install with SHA256 verification against nodejs.org SHASUMS256.txt and current-LTS resolution at run time (FR-010, R1); Apache-2.0 Clean (constitution Principle IV); no `eval`, downloads only from official sources (ASVS checkpoint below).

**Scale/Scope**: Dependency groups (Node.js, Vulkan stack, xvfb, Chromium, Playwright Chromium, git presence check); single distro target; solo learning project.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Spec-Driven Development**: spec.md exists (002-one-shot-install, checklist passed); this plan produced via `/speckit-plan`; research.md, data-model.md, contracts/, quickstart.md, and tasks.md all present. Compliant.
- **II. Single Source of Truth**: the set of dependencies the script installs is owned by the installer modules (`scripts/installers/*.sh`) — the script is the main reference for its dependencies. Install methods are owned by research.md. GPU flag choices are owned by `specs/001-3d-adv-game/research.md` R4. Module interface and CLI format each have exactly one home (contracts/). README owns only run instructions (FR-006) and manual steps (FR-007). The `npm ci` delegation (R2) keeps the lock file authoritative for code-dep versions. This plan references those homes and restates no version pins. Compliant.
- **III. Test-First (NON-NEGOTIABLE)**: automated tests are bats-core + shellcheck (README §8). Task ordering encodes test-first (every implementation task preceded by its failing-test task). Documented exceptions: (a) shellcheck and bats-core themselves are manual one-time installs — the script cannot install its own test tools before its tests exist (chicken-and-egg; recorded in README §8); (b) the fresh-Ubuntu-VM end-to-end run (SC-001/SC-002) is manual validation on a real machine — automated bats tests cover script logic with mocked installers. Compliant with documented exceptions.
- **IV. Apache-2.0 Clean**: all scripts are original bash authored in-repo; no third-party code or assets are committed. Install sources are official channels only (Ubuntu archive via signed apt, Canonical snap store, npm lock file + Playwright CDN via the pinned local Playwright, nodejs.org dist with SHA256 verification per FR-010) — provenance recorded in research.md R1–R4. Compliant.
- **V. Simplicity (YAGNI)**: single distro target, no override flags, no logging framework, stdout-only reporting, no state files, no declarative manifest engine. The module split is justified by testability (R5), not preference. Compliant.
- **VI. Web Security Standard (ASVS L1)**: checkpoint below. Compliant.

**Result**: PASS.

### ASVS L1 Checkpoint (required by constitution Principle VI)

This feature ships developer tooling scripts, not a web component, so most ASVS L1 application requirements are not applicable; the tailoring in [docs/security/asvs-l1.md](../../../docs/security/asvs-l1.md) remains owned by that document. Applicable items verified during implementation of this feature:

- **1.3.2 (no `eval` / dynamic code construction)**: shell analog — no `eval`, no `source` of untrusted input, no `curl | sh` pattern; all downloads originate from official sources over HTTPS (Ubuntu signed apt repos, snap store, npm lock file, Playwright CDN via pinned local Playwright, nodejs.org dist with mandatory SHA256 verification against the release's SHASUMS256.txt per FR-010).
- **15.1.1 / 15.2.1 (dependency scanning and remediation)**: npm-managed deps remain covered by `npm audit` / Dependabot per asvs-l1.md §6; system deps installed by this script come only from the official channels above (signed apt, Canonical snap store).
- **Input validation analog**: the script takes no untrusted user input (no arguments processing user data); the OS gate (FR-005) validates the environment before any install action.

Deployment-time requirements (asvs-l1.md §3.2) and the pre-release checklist (§7) are unaffected by this feature and run before any public release of the game.

## Project Structure

### Documentation (this feature)

```text
specs/002-one-shot-install/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── script-cli.md
│   └── installer-module.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
install.sh                   # Entry point: OS gate, runtime-dep fail-fast, reporting, orchestration (FR-001–FR-005, FR-009)
scripts/
└── installers/              # One sourced module per dependency (FR-003 per-dep verify/report)
    ├── node.sh              # Node.js + npm: nodejs.org tarball, user-mode, SHA256-verified (FR-010)
    ├── vulkan.sh            # Vulkan/WebGPU stack (research R4)
    ├── xvfb.sh              # xvfb + xauth (research R4)
    ├── chromium.sh          # Validation browser (research R3)
    └── playwright.sh        # Playwright Chromium binary + system libs (research R2)
tests/
└── install/                 # bats tests; PATH stubs generated per-test in $BATS_TEST_TMPDIR (research R7)
    ├── os-gate.bats         # FR-005 scenarios
    ├── idempotency.bats     # FR-002 scenarios
    ├── failure-reporting.bats # FR-003/FR-004 scenarios
    └── installers.bats      # Per-installer install/verify/skip behavior
README.md                    # Updated: script reference + run instructions (FR-006), manual steps (FR-007)
```

**Structure Decision**: single-project layout at repository root, trimmed against YAGNI (elements with ≥50% confidence of being excessive were cut). `install.sh` at the root is the discoverable one-shot entry point (FR-006, US3) and also carries the OS gate, runtime-dep fail-fast, and result reporting — previously separate `scripts/lib/os-detect.sh` (~10 lines) and `report.sh` modules; each has exactly one consumer (the orchestrator) and is testable through `install.sh` runs, so separate files were excessive (~70% / ~55% confidence). Installers stay one sourced module per dependency under `scripts/installers/` — kept, because FR-003 requires per-dependency verify/report and bats tests each module independently (~30% confidence excessive) — but the extra `scripts/lib/` nesting level was dropped (~65% confidence; with the framework files folded into `install.sh`, `lib/` no longer denoted anything). The committed `tests/stubs/` directory was dropped (~85% confidence): research R7 already specifies stubs are generated per-test inside `$BATS_TEST_TMPDIR`. `tests/install/` is kept as a namespace — feature 001 plans `tests/unit/` and `tests/e2e/` under the same shared `tests/` root. Note: this flattens the `install.sh` + `scripts/lib/*.sh` layout anticipated by README §8; that mention is historical, not authoritative.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — none — | | |
