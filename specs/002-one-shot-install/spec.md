# Feature Specification: One-Shot Dependency Install Script

**Feature Branch**: `002-one-shot-install`

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "a one-shot install script so an Ubuntu machine can run one command and get all README.md dependencies"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Single-command setup on a fresh Ubuntu machine (Priority: P1)

A developer clones the repository onto a fresh Ubuntu machine and runs one
command from the repository root. After the command finishes, every
installable dependency listed in `README.md` (the authoritative tooling
inventory per the constitution's Single Source of Truth principle) is
present and verified, and the developer can proceed to the implementation
stages of `specs/001-3d-adv-game` without consulting any other setup
documentation.

**Why this priority**: This is the core value of the feature — eliminating
manual, error-prone setup. Without it the feature delivers nothing.

**Independent Test**: On a fresh Ubuntu machine (or clean VM/container),
run the single command and verify each installable item from `README.md`
is present and functional. Delivers a fully provisioned development machine.

**Acceptance Scenarios**:

1. **Given** a fresh Ubuntu machine with none of the `README.md` dependencies installed, **When** the developer runs the one command from the repository root, **Then** all installable dependencies are installed and the command exits successfully.
2. **Given** the command has completed successfully, **When** the developer verifies each installable `README.md` item, **Then** every item is present at a version satisfying the requirement recorded in `README.md`.
3. **Given** a fresh Ubuntu machine, **When** the command runs, **Then** the developer is not required to run any additional install command for installable items.

---

### User Story 2 - Safe re-run on a partially or fully provisioned machine (Priority: P2)

A developer re-runs the same command on a machine where some or all
dependencies are already installed (for example after an interrupted
previous run, or a routine re-check). The command detects what is already
satisfied, installs only what is missing or out of date, and completes
without errors or duplicate installations.

**Why this priority**: Setup scripts are routinely re-run; without
idempotency the script becomes a source of machine state corruption and
loses trust.

**Independent Test**: Run the command twice on the same machine; the second
run reports already-satisfied items, changes nothing, and exits
successfully.

**Acceptance Scenarios**:

1. **Given** a machine where all dependencies are already installed, **When** the developer re-runs the command, **Then** nothing is reinstalled or modified and the command exits successfully.
2. **Given** a machine where only some dependencies are installed, **When** the developer runs the command, **Then** only the missing or non-conforming items are installed.
3. **Given** a machine with an outdated version of a dependency, **When** the developer runs the command, **Then** the dependency is brought to a version satisfying `README.md`.

---

### User Story 3 - Clear visibility into manual items and failures (Priority: P3)

Some `README.md` items cannot be installed by a script (physical browsers,
Xbox controller, reference hardware, GitHub-side Dependabot). When the
command finishes — successfully or not — the developer sees a summary of
what was installed, what was already present, what failed and why, and
which manual items remain for them to arrange.

**Why this priority**: Prevents silent partial setups and sends the
developer to the right manual steps; valuable but secondary to the install
itself.

**Independent Test**: Run the command on a machine lacking a manual item
(e.g. no Xbox controller) and on a machine where an install step fails;
inspect the output summary in both cases.

**Acceptance Scenarios**:

1. **Given** the command completes, **When** the developer reads the final summary, **Then** it lists each installable item with its outcome and each manual-only item as remaining manual work.
2. **Given** an install step fails, **When** the command exits, **Then** it exits non-zero, names the failed item, and states the reason and the suggested remediation.

---

### Edge Cases

- What happens when the machine has no internet connectivity? → The command must detect the failure, exit non-zero, and report which items could not be reached/installed.
- How does the command handle being run on a non-Ubuntu or unsupported Ubuntu release? → It must refuse early with a clear message rather than attempting a partial install.
- What happens when a previous run was interrupted mid-install? → The re-run must detect partial state and complete or cleanly redo the affected item.
- How are items requiring elevated privileges handled? → Installation is user-local by default (FR-003); the single known exception (xvfb, FR-005) must be flagged up front and asks for elevated privileges for that step only.
- What happens when `README.md` lists an item the script does not know how to install? → The script must report it as unhandled rather than silently skipping it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The feature MUST provide a single command, runnable from the repository root on an Ubuntu machine, that installs all installable dependencies listed in `README.md`.
- **FR-002**: The set of dependencies and their required versions MUST be sourced from `README.md` (the authoritative home per the constitution); the script and its documentation MUST NOT restate version numbers that can drift from `README.md`.
- **FR-003**: The command MUST install the JavaScript runtime and package manager required by `README.md` when absent or below the required version, using a user-local installation confined to the developer's home directory (no sudo). Feasibility was verified by research on 2026-12-26: user-local runtime installation via a version manager in the home directory is standard practice on Ubuntu, and the Playwright browser downloads to a per-user cache directory without elevated privileges.
- **FR-004**: The command MUST ensure the project's npm dependencies (runtime, build, and testing libraries listed in `README.md`) are installed. If no project manifest exists yet (README.md notes one is created at T002 of `001-3d-adv-game`), the implementation MAY create the manifest with pinned dependencies as part of this feature; any versions so pinned MUST be recorded in `README.md` as their authoritative home per the constitution's Single Source of Truth principle.
- **FR-005**: The command MUST install the Playwright Chromium browser (per-user, no elevated privileges) and handle the conditional headless-WebGPU support package (xvfb) listed in `README.md`. xvfb is a system package with no user-local equivalent; if it proves necessary, the command MUST ask for elevated privileges for that step only, state this up front before making any changes, and proceed without it when the conditional need does not apply.
- **FR-006**: The command MUST be idempotent: re-running it MUST NOT reinstall, duplicate, or break already-satisfied items.
- **FR-007**: The command MUST verify each installable item after installation and report per-item outcomes (installed / already present / updated / failed).
- **FR-008**: The command MUST exit non-zero and print an actionable error message when any install or verification step fails.
- **FR-009**: The command MUST list manual-only `README.md` items (browsers, controller, reference hardware, GitHub-side tooling) as remaining manual work rather than attempting to install them.
- **FR-010**: The command MUST refuse to run on unsupported operating systems or Ubuntu releases, with a clear message, before making any changes.
- **FR-011**: The command MUST NOT install items `README.md` marks as deferred to pre-release.

### Key Entities *(include if feature involves data)*

- **Dependency Item**: An entry in `README.md` representing a required tool, library, or hardware item; attributes: name, category, required version/constraint (authoritative in `README.md`), installable-by-script flag, verification method.
- **Install Report**: The command's final output; attributes: per-item outcome, failed items with reasons, remaining manual items.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A fresh Ubuntu machine goes from none of the installable `README.md` dependencies to all of them verified present via a single command, in under 10 minutes on a typical broadband connection.
- **SC-002**: 100% of installable `README.md` items are verified present and conforming after a successful run.
- **SC-003**: A second consecutive run completes successfully with zero changes to already-satisfied items.
- **SC-004**: After any run (success or failure), the developer can identify what remains to be done — including manual-only items — from the command's output alone, without reading other documents.
- **SC-005**: 0 silent skips: every `README.md` item is accounted for in the output as installed, already present, manual-only, deferred, or failed.

## Assumptions

- The target machine is a supported Ubuntu LTS release with internet connectivity; other distributions are out of scope.
- The developer running the command has permission to install software in their own user environment; elevated privileges are needed only for the conditional xvfb step (FR-005), if it applies.
- `README.md` remains the authoritative home for tool versions per the constitution's Single Source of Truth principle; this spec intentionally does not restate version numbers.
- Manual-only items (physical browsers, Xbox controller, reference hardware, GitHub-side Dependabot alerts) cannot be scripted and are reported, not installed.
- Items `README.md` marks as deferred to pre-release (self-hosted TLS server, certificates, external scans) are out of scope.
- The git repository is already initialized on the target machine (the command is run from a clone), so git itself is not installed by this feature.
