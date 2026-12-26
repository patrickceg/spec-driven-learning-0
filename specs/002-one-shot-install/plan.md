# Implementation Plan: One-Shot Install Script

**Branch**: `002-one-shot-install` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

> **Current status (2026-12-26)**: Implementation complete — all tasks done (T026/T027 manual fresh-VM validation cancelled by owner decision); see [spec.md](./spec.md) Status and [tasks.md](./tasks.md). The constitution-check evaluations below are dated historical records (run against constitution v2.2.0); per constitution v2.5.0 these artifacts are living documents, and forward-looking statements inside them (e.g. "Ready for `/speckit-tasks`", "no implementation started") are superseded.

## Summary

Deliver an idempotent, self-verifying bash install script (`install.sh` + modules under `scripts/installers/`) that sets up every system-level dependency of this project that npm does not manage — Node.js runtime (official nodejs.org tarball, user-mode per FR-010), Vulkan/WebGPU stack, xvfb, Chromium validation browser, Playwright Chromium browser binary + system libs — on Ubuntu 26.04 LTS, with per-dependency verification, aggregated success/failure reporting, an OS gate, and README documentation of both the scripts and the remaining manual steps. Primary requirements: spec FR-001–FR-010, SC-001–SC-004. The set of dependencies the script installs is owned by the installer modules themselves (`scripts/installers/*.sh`) — the script is the main reference for its dependencies once implemented; until then the intended set is recorded in this plan and [research.md](./research.md). Technical approach is resolved in [research.md](./research.md) (decisions R1–R8).

## Technical Context

**Language/Version**: Bash (Ubuntu 26.04 LTS ships bash 5.x); scripts target Ubuntu 26.04 LTS only (spec FR-005, assumptions)

**Primary Dependencies**: Script runtime deps: bash, coreutils, `apt`, `sudo`, `curl`, `tar` + `xz` (for the nodejs.org tarball extraction) — fail-fast checked per FR-009. Managed system deps (intended set recorded here; the installer modules become the reference for what the script installs once implemented), methods decided in [research.md](./research.md): Node.js + npm via the official nodejs.org prebuilt linux-x64 tarball, user-mode into `~/.local` with SHA256 verification against the release's SHASUMS256.txt (R1 as amended 2026-12-26, spec FR-010); Vulkan stack + xvfb via apt (R4); Chromium validation browser via snap (R3); Playwright Chromium binary + system libs via pinned local `npx playwright install --with-deps chromium` (R2). Code-level deps (three.js, TypeScript, Vite, Vitest, Playwright npm package) remain npm-managed per spec scope; the script delegates `npm ci` to npm when node_modules is absent (R2) — npm stays authoritative for code deps.

**Storage**: N/A — no persistent data; output is stdout plus package-manager state. No log files, no state database (YAGNI).

**Testing**: bats-core unit tests with installers mocked via PATH stubs in `$BATS_TEST_TMPDIR`, plus shellcheck lint over all scripts and test files — tools pre-selected in [README.md](../../../README.md) §8; mocking approach decided in research R7. Fresh-VM end-to-end run is manual validation (documented Test-First exception, see Constitution Check).

**Target Platform**: Ubuntu 26.04 LTS x86_64 with sudo and internet access (spec assumptions); non-Ubuntu / other releases rejected by an OS gate parsing `/etc/os-release` with a hard non-zero exit and clear message (research R6).

**Project Type**: Project tooling — developer-onboarding CLI scripts (not a web component; no game code in this feature).

**Performance Goals**: Per spec SC-001 (fresh machine clone → working dev env < 30 min) and SC-002 (idempotent re-run < 2 min).

**Constraints**: Idempotency via check-then-install per dependency (FR-002, research R8); per-dependency verification and aggregated reporting with non-zero exit on any required failure (FR-003/FR-004, R8); OS gate (FR-005, R6); fail-fast on unmet script runtime deps (FR-009); no global `set -e` — explicit per-dependency error capture so runs continue past failures (R8); Node.js user-mode install with SHA256 verification against nodejs.org SHASUMS256.txt and current-LTS resolution at run time (FR-010, R1 amendment 2026-12-26); Apache-2.0 Clean (constitution Principle IV); no `eval`, downloads only from official sources (ASVS checkpoint below).

**Scale/Scope**: Dependency groups (Node.js, Vulkan stack, xvfb, Chromium, Playwright Chromium, git presence check); single distro target; solo learning project.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Pre-Phase-0 evaluation (2026-12-26, against constitution v2.2.0)**:

- **I. Spec-Driven Development**: spec.md exists (002-one-shot-install, checklist passed); this plan produced via `/speckit-plan`; tasks.md to follow via `/speckit-tasks` before any implementation. Compliant.
- **II. Single Source of Truth**: the set of dependencies the script installs is owned by the installer modules (`scripts/installers/*.sh`) once implemented — the script is the main reference for its dependencies; GPU flag choices are owned by `specs/001-3d-adv-game/research.md` R4; tooling-version authorship follows the constitution (v2.0.0 removed the tooling-versions clause; ecosystem-native homes such as apt/lock files are authoritative). This plan references those homes and restates no version pins. README §8 anticipated `install.sh` + `scripts/lib/*.sh`; the 2026-12-26 YAGNI trim flattens this to `install.sh` + `scripts/installers/` (see Structure Decision). Compliant.
- **III. Test-First (NON-NEGOTIABLE)**: automated tests are bats-core + shellcheck (README §8). Task ordering MUST encode test-first (every implementation task preceded by its failing-test task) — open action for `/speckit-tasks`. Documented exceptions: (a) shellcheck and bats-core themselves are manual one-time installs — the script cannot install its own test tools before its tests exist (chicken-and-egg; already recorded in README §8); (b) the fresh-Ubuntu-VM end-to-end run (SC-001/SC-002) is manual validation on a real machine, analogous to feature 001's manual frame-rate validation — automated bats tests cover script logic with mocked installers. Compliant with documented exceptions.
- **IV. Apache-2.0 Clean**: all scripts are original bash authored in-repo; no third-party code or assets are committed. Install sources are official channels only (Ubuntu archive via signed apt, Canonical snap store, npm lock file + Playwright CDN via the pinned local Playwright) — provenance recorded in research.md R1–R4. Compliant.
- **V. Simplicity (YAGNI)**: single distro target, no override flags, no logging framework, stdout-only reporting, no state files. Any additional complexity introduced during design must be justified here. Compliant so far.
- **VI. Web Security Standard (ASVS L1)**: checkpoint below. Compliant.

**Result (pre-Phase-0)**: PASS — proceed to Phase 0. Open actions: tasks.md must encode test-first ordering; Complexity Tracking must stay empty unless a violation emerges.

**Post-Phase-1 re-evaluation (2026-12-26, against constitution v2.2.0)** — after research.md (R1–R8), data-model.md, contracts/, quickstart.md:

- **I. Spec-Driven Development**: all plan artifacts exist; no implementation started; tasks.md remains the next step. Compliant.
- **II. Single Source of Truth**: research.md owns install *methods* only; inventory membership is owned by the installer modules (`scripts/installers/*.sh`) — the script is the reference for what it installs; GPU flags stay in feature 001 R4/README §4; module interface and CLI format each have exactly one home (contracts/); data-model.md references rather than restates them. The `npm ci` delegation (R2) keeps the lock file authoritative for code-dep versions — the script invokes the manager, it does not restate managed state. No unjustified duplication introduced. Compliant.
- **III. Test-First**: quickstart.md §2 defines the automated gate (shellcheck + bats with PATH stubs) that tasks.md must encode test-first; the two documented exceptions (shellcheck/bats-core manual install per README §8; fresh-VM E2E manual run) are recorded here and in research R7. Open action for `/speckit-tasks` stands. Compliant with documented exceptions.
- **IV. Apache-2.0 Clean**: research.md records license provenance — original in-repo bash only; install channels official (Ubuntu signed apt, Canonical snap store, npm lock file + Playwright CDN via pinned local Playwright). No third-party code or assets committed. Compliant.
- **V. Simplicity (YAGNI)**: design review confirms no scope creep — no override flags (R6), no state files or logging framework (R8), no declarative manifest engine (R5), single distro target. The module split is justified by testability (R5), not preference. Complexity Tracking remains empty. Compliant.
- **VI. Web Security Standard**: ASVS checkpoint below re-confirmed against the final design — no `eval`, no `curl | sh`, no untrusted input, official sources only; module contract rule 6/7 enforces it at the code level. Compliant.

**Result (post-Phase-1)**: PASS. Ready for `/speckit-tasks`.

**Amendment re-evaluation (2026-12-26, against constitution v2.2.0)** — spec FR-010 added and R1 superseded (Node.js from nodejs.org, user-mode) per maintainer direction; see research.md Amendment log. This block supersedes the R1-related statements in the two evaluations above; all other statements stand.

- **I. Spec-Driven Development**: spec.md updated first (FR-010 + assumptions) before plan/research changes; no implementation started. Compliant.
- **II. Single Source of Truth**: the method change is recorded once — as a dated amendment in research.md (point-in-time record per Principle II v2.2.0; original R1 untouched — *superseded by constitution v2.5.0: research.md is now a living document*) — and referenced from spec.md FR-010, this plan, and data-model.md. No second copy of the decision created. Compliant.
- **III. Test-First**: unchanged; quickstart.md §2 gains FR-010 scenarios (stubbed index.json/SHASUMS256, checksum-mismatch failure, user-mode skip rule) that tasks.md must encode test-first. Compliant with the same documented exceptions.
- **IV. Apache-2.0 Clean**: nodejs.org official prebuilt binaries (Node.js is MIT-licensed, redistributable; nothing is committed to the repo — the script downloads at run time from the official HTTPS origin with SHA256 verification). Provenance recorded in research.md amendment. Compliant.
- **V. Simplicity (YAGNI)**: user-mode tarball + symlinks into `~/.local/bin` rejected the heavier alternatives (nvm, NodeSource repo, shell-rc editing); runtime LTS resolution replaces a stale-prone pin with ~one cached HTTP fetch. No new complexity beyond the requirement. Compliant.
- **VI. Web Security Standard**: ASVS checkpoint updated — nodejs.org downloads now carry mandatory SHA256 verification against SHASUMS256.txt (supply-chain integrity, FR-010). Compliant.

**Result (amendment)**: PASS. Ready for `/speckit-tasks`.

**Inventory-home re-evaluation (2026-12-26, against constitution v2.2.0)** — maintainer direction: README.md is no longer cited as the home of the dependency inventory anywhere in this feature's artifacts. Rationale: the script naturally becomes the main reference for the dependencies it installs, so citing README as the inventory home risks drift being resolved in README's favor and damaging the script's usability. New home: the installer modules (`scripts/installers/*.sh`) are the reference for what the script installs. README.md retains only its spec-mandated roles — run instructions (FR-006) and manual steps for non-scriptable items (FR-007). Mentions removed from this plan, research.md (header; recorded in its amendment log), data-model.md, and quickstart.md.

- **II. Single Source of Truth**: exactly one home per fact — script modules own what the script installs; research.md owns install methods; contracts/ own the interfaces; README owns manual steps only. Compliant.
- **All other principles**: unaffected by this documentation change. Compliant.

**Result (inventory-home)**: PASS. Ready for `/speckit-tasks`.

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

**Structure Decision**: single-project layout at repository root, trimmed against YAGNI (2026-12-26, maintainer request; elements with ≥50% confidence of being excessive were cut). `install.sh` at the root is the discoverable one-shot entry point (FR-006, US3) and now also carries the OS gate, runtime-dep fail-fast, and result reporting — previously separate `scripts/lib/os-detect.sh` (~10 lines) and `report.sh` modules; each has exactly one consumer (the orchestrator) and is testable through `install.sh` runs, so separate files were excessive (~70% / ~55% confidence). Installers stay one sourced module per dependency under `scripts/installers/` — kept, because FR-003 requires per-dependency verify/report and bats tests each module independently (~30% confidence excessive) — but the extra `scripts/lib/` nesting level was dropped (~65% confidence; with the framework files folded into `install.sh`, `lib/` no longer denoted anything). The committed `tests/stubs/` directory was dropped (~85% confidence): research R7 already specifies stubs are generated per-test inside `$BATS_TEST_TMPDIR`. `tests/install/` is kept as a namespace — feature 001 plans `tests/unit/` and `tests/e2e/` under the same shared `tests/` root. Note: this flattens the `install.sh` + `scripts/lib/*.sh` layout anticipated by README §8; that mention is historical, not authoritative.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — none — | | |
