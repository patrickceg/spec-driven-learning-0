# Research: One-Shot Dependency Install Script

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

Resolves every unknown from the plan's Technical Context. Authoritative homes:
requirement values in [spec.md](./spec.md); project-wide rules in
`.specify/memory/constitution.md`; current tooling versions in
[README.md](../../../README.md). Per constitution Principle II this document
references those homes and restates no version numbers.

## R1. User-local JavaScript runtime installation (FR-003)

**Decision**: **fnm** (Fast Node Manager), driven non-interactively by the
install script. The script reads the runtime requirement from the README.md
install manifest (R2), installs a satisfying release into the user's home
directory via fnm, and puts it on PATH for the current session and future
shells. No pin files (`.nvmrc`, `.node-version`, `package.json` volta fields)
are used as a version source — README.md remains the single authoritative home
for the required version (Principle II; spec FR-002).

**Rationale**: fnm is a single static binary, installs user-local with no
sudo, and is scriptable without interactive shell hooks. The spec's
2026-12-26 feasibility research confirmed home-directory version-manager
installation is standard practice on Ubuntu.

**Alternatives considered**:
- **nvm**: function-based, slow shell sourcing, fragile in non-interactive
  scripts; rejected.
- **Volta**: pins the runtime in `package.json`, creating a second version
  home that can drift from README.md (violates Principle II / FR-002);
  rejected.
- **mise**: polyglot scope beyond this project's needs (YAGNI); rejected.
- **Direct tarball into `~/.local`**: the script would hand-roll version
  management and upgrade detection (spec US2) it then must maintain; rejected.

## R2. Sourcing the dependency set from README.md without restating versions (FR-002)

**Decision**: README.md gains a machine-readable fenced code block tagged
`install-manifest` (YAML) listing every inventory item: id, name, category,
version constraint, installable-by-script flag, install method, verification
command, and classification. This block is the authoritative *machine*
representation **within** README.md — README.md remains the single
authoritative home document (Principle II; spec FR-002). The script parses the
block at runtime and stores no version numbers of its own. The format is defined
in [contracts/readme-inventory-format.md](./contracts/readme-inventory-format.md);
a bats test (R6) asserts every manifest item is handled by the script, so an
item the script does not know how to install is reported as `unhandled`, never
silently skipped (spec edge case; SC-005).

**Rationale**: parsing the prose "Requirement" columns of the existing tables
is fragile (free text); a manifest file outside README.md would move the
authoritative home (FR-002); hardcoding versions in the script is explicitly
forbidden by FR-002. A fenced block inside README.md satisfies the constitution
and gives the script a stable, testable parse target.

**Alternatives considered**:
- **Parse the existing markdown tables**: rejected — free-text cells, format
  drift risk, untestable.
- **Separate machine-readable file referenced by README.md**: rejected — moves
  the authoritative home out of README.md (FR-002, Principle II).
- **Script-embedded manifest**: rejected — explicitly forbidden by FR-002.

## R3. Supported platform allowlist (FR-010)

**Decision**: Supported targets are the Ubuntu LTS releases inside their
standard support window, verified 2026-12-26: **22.04 LTS** (standard support
to May 2027), **24.04 LTS** (to May 2029), **26.04 LTS** (to May 2031).
Detection reads `/etc/os-release` (`ID=ubuntu` plus a `VERSION_ID` allowlist);
anything else — non-Ubuntu, non-LTS, or out-of-window releases — is refused
with a clear message before any changes (spec FR-010 and edge cases). This
allowlist is an architecture constraint owned by this feature's plan per the
constitution's Additional Constraints, and is revisited when the support
window changes.

**Alternatives considered**:
- **Accept any LTS without an explicit allowlist**: rejected — "supported"
  must be explicit and testable (FR-010, spec edge case).
- **Support Debian derivatives**: rejected — out of scope per spec assumptions.

## R4. Conditional xvfb handling (FR-005)

**Decision**: Environment-based rule, evaluated and announced **up front,
before any changes**: if neither `DISPLAY` nor `WAYLAND_DISPLAY` is set
(headless machine) and `xvfb` is not already present, the script flags the
conditional system-package step, states it up front, and asks for elevated
privileges for that step only. On machines with a display session the
conditional need does not apply and the step is skipped. Builds on
`specs/001-3d-adv-game/research.md` R4 ("headless WebGPU on Linux may also
need xvfb"; README.md §4).

**Alternatives considered**:
- **Post-install WebGPU probe** (try headless Chromium WebGPU, install xvfb
  only on failure): rejected — late, fragile failure mode; the spec requires
  the elevated-privilege need to be stated up front before changes.
- **Always install xvfb**: rejected — violates "proceed without it when the
  conditional need does not apply" (FR-005) and least privilege.

## R5. Playwright Chromium system libraries on a fresh machine (FR-003/FR-005 risk)

**Decision**: The script downloads the Playwright Chromium browser per-user
(no elevated privileges, per spec FR-005 and the 2026-12-26 feasibility
research) and then verifies it with a launch smoke check (FR-007). **Known
risk, verified 2026-12-26**: the browser binary needs shared libraries (e.g.
libnss3) that minimal Ubuntu installs may lack, and Playwright's own
`install-deps` requires root. Handling: on standard Ubuntu Desktop LTS
releases these libraries are present; if the smoke check fails on missing
libraries, the item is reported `failed` with the actionable remediation
(FR-008) — the developer runs `sudo npx playwright install-deps chromium`
manually (an elevated step outside the script, like other manual items) —
rather than the script attempting root or third-party rootless library shims.

**Alternatives considered**:
- **Rootless `.deb` extraction with `LD_LIBRARY_PATH`** (third-party
  technique): rejected — unvetted provenance, fragile, complexity without
  proven need (Principles IV, V).
- **Script auto-runs `sudo install-deps`**: rejected — violates FR-003's
  no-sudo default; the spec permits an elevated prompt only for the
  conditional xvfb step (FR-005).

## R6. Test strategy (constitution Principle III — Test-First)

**Decision**: Two layers —
1. **bats-core** (actively maintained as of 2026-12, verified via the project
   repository) unit tests for all script logic, written before the
   implementation they verify: platform refusal (R3), manifest parsing and
   unhandled-item detection (R2), already-satisfied/outdated detection
   (FR-006), per-item outcome aggregation and report rendering (FR-007,
   SC-005), and error paths with non-zero exits (FR-008). Installers are
   mocked so tests run anywhere without touching the machine.
2. **shellcheck** as a lint test over `install.sh` and `scripts/lib/*.sh`,
   executed alongside the bats tests in the automated gate
   ([quickstart.md](./quickstart.md) §0).

**Tooling provisioning (decision 2026-12-26)**: shellcheck and bats-core are
one-time **manual** installs, recorded in
[README.md](../../../README.md) §8 as manual-only items — the script MUST NOT
install its own test tools. Test-first task ordering (Principle III) requires
the tests to run and be confirmed failing before the script exists, so
script-installed test tooling deadlocks (chicken-and-egg). bats-core as an npm
devDependency was rejected for the same reason (it requires Node.js first,
reintroducing the cycle for the earliest test tasks). Consequence: until the
developer installs them, the script reports both tools as remaining manual
work (FR-009).

**Scope exception (2026-12-26)**: automated tests do **not** cover absence or
misconfiguration of these tools — installation is assumed developer-verified
per README.md §8 (documented in plan.md, Constitution Check §III, exception 2).
If a tool is absent, the quickstart §0 gate fails with the tool's own error
message; no custom handling or presence tests are in scope.

Full fresh-machine runs (SC-001, SC-003) and real-install integration are
**manual validation scenarios** in [quickstart.md](./quickstart.md) — a
documented exception to Test-First per constitution Principle III (a
provisioning script cannot automate verification of a truly fresh machine
from inside that same machine; mirrors the accepted frame-rate-validation
exception in `specs/001-3d-adv-game/plan.md`).

**Alternatives considered**:
- **Docker-based integration tests**: rejected for now — Docker is not
  guaranteed on the target machine and adds orchestration complexity (YAGNI);
  may be revisited if CI is introduced.
- **Manual testing only**: rejected — script logic (parsing, idempotency,
  reporting) regresses silently without automated tests.

## R7. Project manifest creation (FR-004)

**Decision**: This feature's implementation commits `package.json` (and
lockfile) with pinned dependencies at the repository root — the spec's FR-004
permission — with every pinned version recorded in README.md as their
authoritative home (FR-004; Principle II). The script then runs `npm ci` when
a lockfile is present (falling back to `npm install`). The script does not
generate the manifest at runtime.

**Rationale**: npm-native pinning with a lockfile is deterministic and
verifiable; runtime generation from parsed markdown would be fragile and
duplicate npm's job (YAGNI).

**Coordination note**: README.md's install-status table currently records "No
`package.json` yet (created at T002)" for `001-3d-adv-game`. This feature now
owns manifest creation; updating that README row and coordinating with 001's
T002 expectation is handled in this feature's tasks.md.

**Alternatives considered**:
- **Script generates `package.json` at runtime from the README manifest**:
  rejected — fragile, duplicates npm semantics, harder to test.
