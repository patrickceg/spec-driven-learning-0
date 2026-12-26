# Feature Specification: One-Shot Install Script

**Feature Branch**: `002-one-shot-install`

**Created**: 2026-12-26

**Status**: Implemented 2026-12-26 — all tasks complete (T026/T027 manual fresh-VM validation cancelled by owner decision; see tasks.md)

**Input**: User description: "An install script to set up any dependencies that are not managed by npm or other code package managers for an Ubuntu machine, so that onboarding or resetting after a fresh install is repeatable and recorded by actual scripts rather than documents. For anything that cannot fit in the script, they can go as manual install steps in README.md."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fresh Machine Onboarding (Priority: P1)

A developer joins the project or resets their Ubuntu machine to a fresh install. They clone the repository and run the install scripts that set up all system-level dependencies not managed by npm or other code package managers (e.g., system libraries, CLI tools, browser binaries). The scripts are idempotent — running them multiple times produces the same end state without errors.

**Why this priority**: This is the core value proposition. Without a repeatable, script-driven onboarding path, every new developer or machine reset requires following a document manually, which is error-prone and drifts out of date. This story alone delivers a viable MVP.

**Independent Test**: Can be fully tested by cloning the repo on a fresh Ubuntu VM, running the install scripts, and verifying that all expected system dependencies are present and the project's dev environment starts successfully.

**Acceptance Scenarios**:

1. **Given** a fresh Ubuntu machine with git installed, **When** the developer clones the repo and runs the install scripts, **Then** all non-package-manager dependencies are installed and verified present.
2. **Given** a machine where the install scripts have already been run, **When** the developer runs them again, **Then** the scripts detect existing installations, skip them, and exit successfully without errors.
3. **Given** a machine missing a required system dependency, **When** the install scripts run, **Then** the missing dependency is installed and reported as successful.

---

### User Story 2 - Manual Steps for Non-Scriptable Dependencies (Priority: P2)

Some dependencies cannot be automated in scripts (e.g., GUI applications requiring license acceptance, browser extensions, manual account sign-ins). For these, the README.md documents clear manual installation steps that complement the automated scripts.

**Why this priority**: Not all dependencies can be scripted. Having a documented fallback for manual steps ensures nothing is missed during onboarding, but the scriptable majority should be automated first (P1).

**Independent Test**: Can be tested by identifying a dependency that cannot be scripted, following the README manual steps, and verifying the dependency is correctly installed.

**Acceptance Scenarios**:

1. **Given** a dependency that requires manual installation, **When** the developer follows the README.md manual steps, **Then** the dependency is installed and the project works correctly.
2. **Given** the README.md manual steps section, **When** a developer reads it, **Then** each manual step is clearly described with enough detail to complete without ambiguity.

---

### User Story 3 - Script Discovery and Documentation (Priority: P3)

The install scripts are easy to discover — referenced prominently in README.md with clear instructions on when and how to run them. The scripts themselves are self-documenting with comments explaining what each section installs and why.

**Why this priority**: Discoverability and maintainability are important but secondary to the scripts actually working (P1) and covering manual gaps (P2).

**Independent Test**: Can be tested by a new developer reading the README and successfully finding and running the install scripts without asking for help.

**Acceptance Scenarios**:

1. **Given** a new developer reading README.md, **When** they look for setup instructions, **Then** they find a clear reference to the install scripts with run instructions.
2. **Given** the install script sources, **When** a maintainer reads them, **Then** each section has comments explaining what it installs and why it is needed.

---

### Edge Cases

- What happens when the scripts are run on a non-Ubuntu Linux distribution or a different Ubuntu release? They should detect the OS and version and either warn or exit gracefully with a clear message.
- How do the scripts handle a dependency that fails to install (e.g., network error, missing GPG key)? They should report the failure clearly and exit with a non-zero code, listing what succeeded and what failed.
- What happens when a dependency requires a newer Ubuntu version than 26.04 LTS? The scripts should detect version requirements and warn or fail with a clear message.
- How do the scripts handle partially-installed dependencies from a previous failed run? They should be idempotent and capable of recovering from intermediate states.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide one or more executable scripts that install all system-level dependencies not managed by npm or other code package managers.
- **FR-002**: Scripts MUST be idempotent — running them multiple times on the same machine MUST NOT produce errors or duplicate installations.
- **FR-003**: Scripts MUST verify each dependency after installation and report success or failure for each.
- **FR-004**: Scripts MUST exit with a non-zero code if any required dependency fails to install, and MUST list which dependencies succeeded and which failed.
- **FR-005**: Scripts MUST detect the operating system and warn or exit gracefully if run on a system other than Ubuntu 26.04 LTS.
- **FR-006**: README.md MUST reference the install scripts with clear instructions on when and how to run them.
- **FR-007**: README.md MUST document manual installation steps for any dependencies that cannot be automated in scripts.
- **FR-008**: Scripts MUST include comments explaining what each section installs and why it is needed.
- **FR-009**: Scripts SHOULD fail fast with a clear error message if their own runtime dependencies (e.g., required shell tools, interpreters, or system utilities) are unmet, rather than proceeding and failing ambiguably mid-run. This is a SHOULD rather than a MUST because some failure conditions (e.g., a corrupted operating system) may be impossible to detect or test for reliably.
- **FR-010**: The Node.js runtime (with bundled npm) MUST be installed from the official nodejs.org prebuilt binary distribution for Linux x64 — NOT from the Ubuntu APT repository, whose Node.js is older than the current nodejs.org LTS. Because the official distribution supports user-mode installation, the script MUST install Node.js user-mode (no sudo, entirely within the developer's home directory). The installed version MUST be the current LTS release available from nodejs.org at install time, and the downloaded tarball MUST be integrity-verified (SHA256 against the release's published SHASUMS256.txt) before installation.

### Key Entities *(include if feature involves data)*

- **System Dependency**: A software package or tool required by the project that is not managed by npm or other code package managers. Attributes: name, installation method, verification command, whether it can be scripted or requires manual steps.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A developer on a fresh Ubuntu machine can go from git clone to a fully working dev environment by running the install scripts and following any documented manual steps, in under 30 minutes.
- **SC-002**: Running the install scripts a second time on the same machine completes without errors in under 2 minutes (idempotency verified).
- **SC-003**: 100% of scriptable system dependencies are installed by the scripts; 0% require manual document lookup for scriptable items.
- **SC-004**: The README.md accurately reflects all manual (non-scriptable) installation steps; a developer following only the README and the scripts misses zero required dependencies.

## Assumptions

- The target operating system is Ubuntu 26.04 LTS, fully updated as of December 2026. The scripts should verify the OS version and warn or exit if run on a different Ubuntu release or a non-Ubuntu system.
- The developer has sudo/access to install system packages where required (apt and snap items); the Node.js runtime installs user-mode without sudo (FR-010).
- The developer has an internet connection for downloading packages.
- The official nodejs.org Linux x64 prebuilt tarball supports user-mode installation (extract into the home directory plus PATH), so Node.js requires no sudo and writes no system directories (FR-010).
- "Dependencies not managed by npm or other code package managers" means system-level tools, libraries, and applications installed via apt, snap, manual binary installs, or similar OS-level mechanisms.
- The scripts will be bash or shell scripts (specific implementation details deferred to planning).
- The project already uses npm (or another code package manager) for code-level dependencies; these scripts complement but do not replace those.
