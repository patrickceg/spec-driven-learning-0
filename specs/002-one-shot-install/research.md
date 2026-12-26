# Research: One-Shot Install Script

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26 | **Plan**: [plan.md](./plan.md)

Resolves every NEEDS CLARIFICATION from plan.md Technical Context. The installer
modules (`scripts/installers/*.sh`) are the reference for *what* the script
installs once implemented; this document owns only *how* each item is installed,
verified, and tested. GPU flag choices
remain owned by `specs/001-3d-adv-game/research.md` R4 and are referenced, not restated.

---

## R1. Node.js + npm install method

**Decision**: Install from the **official Ubuntu 26.04 apt repository** (`sudo apt install nodejs npm`). Ubuntu 26.04 LTS (Resolute) ships Node.js 22.x in its default repo — verified December 2026 — which satisfies the project's Node 20+ requirement ([README.md](../../../README.md) §1). Idempotency check: `command -v node` plus a major-version ≥ 20 check; verify: `node --version` and `npm --version` exit 0.

**Rationale**: The distro package is signed, maintained by Canonical, requires no third-party repository or GPG key management, and meets the stated requirement. Simplest path that satisfies SC-001; aligns with YAGNI.

**Alternatives considered**:
- **NodeSource APT repo** (offers Node 22/24/26 on 26.04 via a `nodistro` suite): rejected — adds a third-party repo trust anchor and GPG key lifecycle for no required benefit (distro Node 22 already meets the 20+ requirement). May be revisited if a future slice needs a newer Node than the distro ships.
- **nvm** (user-local): rejected — user-local rather than system-level, doesn't fit the spec's "system-level dependencies" framing, and complicates sudo contexts.
- **snap node**: rejected — confinement issues with native build tooling; not the standard dev experience.

**Provenance**: Ubuntu archive (signed apt) — official channel, Apache-2.0 Clean gate satisfied (no third-party code committed).

## R2. Playwright Chromium browser binary + system libraries

**Decision**: The script runs **`npx playwright install --with-deps chromium`** using the *project-pinned* Playwright from the repo's own `node_modules` (version authority stays with `package.json` + lock file per constitution Principle II). `--with-deps` installs both the browser binary (into `~/.cache/ms-playwright`, outside npm's management) and the apt system libraries Chromium needs — both are system-level and therefore in this script's scope per spec US1 ("browser binaries"). Playwright ≥ 1.61 is required for Ubuntu 26.04 (resolute) platform support (verified December 2026); if Playwright's OS detection rejects 26.04, the documented fallback is `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64` (24.04's dependency list is compatible in most cases).

**Orchestration of `npm ci`**: when a `package.json` + lock file exist but `node_modules` is absent, the script runs **`npm ci` itself** before the Playwright step. This is *delegation, not management*: npm remains the authoritative manager of code-level dependencies (the lock file stays the single source of truth for their versions); the script merely invokes the standard npm workflow so the one-shot promise (SC-001: clone → working dev env by running the install scripts) holds. If no `package.json` exists (script run outside the project), the Playwright step is skipped with a clear note.

**Rationale**: The browser binary and its system libs are explicitly non-npm-managed system state, so they belong here (FR-001); using the pinned local Playwright avoids version drift that `npx playwright@latest` would introduce.

**Alternatives considered**:
- **Script stops at system deps; README documents `npm ci` + `npx playwright install` as manual steps**: rejected — weakens the one-shot promise (SC-001) and leaves a browser binary (explicitly in US1 scope) to document-driven drift, the very problem this feature exists to solve.
- **`npx --yes playwright@latest install --with-deps chromium`** (no local node_modules needed): rejected — unpinned version, bypasses the lock file's authority (constitution Principle II).
- **Hand-maintained apt list of Chromium system libs**: rejected — duplicates Playwright's own dependency data and drifts out of date.

**Provenance**: npm lock file (pinned Playwright) + Playwright CDN over HTTPS + signed apt (via `--with-deps`) — official channels only.

## R3. Chromium validation browser (manual validation browser)

**Decision**: **`sudo snap install chromium`** (with a fail-fast snapd presence check per FR-009; `sudo apt install snapd` if missing). Verification: `command -v chromium` (snap exposes `/snap/bin/chromium`) and `chromium --version` exits 0.

**Rationale**: On Ubuntu 26.04, `apt install chromium-browser` is only a transitional package that installs the snap anyway — so snap is the official Canonical path either way, with automatic updates and no third-party trust anchor. The validation browser's role (README §5: primary manual-validation browser with WebGPU) needs a current Chromium; the snap channel tracks upstream closely.

**Alternatives considered**:
- **`apt install chromium-browser`**: rejected — it is a snap transitional wrapper on 26.04; using snap directly is the same end state with fewer indirection layers.
- **Third-party PPA providing a `.deb` (e.g. xtradeb)**: rejected — third-party trust anchor and manual maintenance burden; violates the official-sources-only constraint (plan ASVS checkpoint).
- **Flatpak**: rejected — adds a whole additional runtime (flatpak + flathub remote) for one package; YAGNI.
- **Google Chrome `.deb`**: rejected — proprietary license (constitution Principle IV asset-sourcing gate) and not Chromium.

**Provenance**: Canonical snap store — official channel.

## R4. Vulkan/WebGPU stack + xvfb (headless WebGPU e2e support)

**Decision**: Install via apt: **`libvulkan1 mesa-vulkan-drivers vulkan-tools xvfb xauth`**. Verification: `vulkaninfo --summary` (from `vulkan-tools`) exits 0 and lists at least one Vulkan driver (hardware or Mesa lavapipe software); `command -v xvfb-run` and `command -v Xvfb`.

**Rationale**: Feature 001's research R4 chose Playwright Chromium e2e with GPU flags and noted headless WebGPU on Linux "may also need `xvfb`" ([README.md](../../../README.md) §4). Current (December 2026) community evidence confirms: headless Chromium WebGPU rendering works with `--enable-unsafe-webgpu` + Vulkan/ANGLE flags and `mesa-vulkan-drivers` (lavapipe software Vulkan), but canvas capture/screenshots in headless mode require a virtual display — hence `xvfb` + `xauth` (run under `xvfb-run`). Installing all five packages is cheap, idempotent, and covers both the rendering and capture paths; the flag choices themselves stay owned by feature 001 R4 / README §4.

**Alternatives considered**:
- **Install only `mesa-vulkan-drivers`, skip xvfb**: rejected — e2e screenshot/canvas-capture validation (feature 001 T012/T013 flows) fails without a display; the conditional "may also need" is now resolved to "needed".
- **SwiftShader-only flags, no Vulkan packages**: rejected — Chrome is deprecating SwiftShader for WebGPU; Mesa lavapipe is the current recommended software path.

**Provenance**: Ubuntu archive (signed apt) — official channel.

## R5. Script structure and module contract

**Decision**: Root-level **`install.sh`** entry point plus sourced modules under **`scripts/lib/`** (`os-detect.sh`, `report.sh`, `installers/*.sh`) — the structure already anticipated by [README.md](../../../README.md) §8. Each installer module implements a uniform function contract (detailed in [contracts/installer-module.md](./contracts/installer-module.md)): metadata (`dep_name`, required/optional), `is_installed`, `install`, `verify`. `install.sh` orchestrates: OS gate → runtime-dep fail-fast (FR-009) → for each dependency: skip-if-present → install → verify → record result → aggregated summary + exit code (FR-003/FR-004).

**Rationale**: One discoverable entry point (US3/FR-006); per-dependency modules are independently unit-testable with bats (mocked) and lintable with shellcheck; the uniform contract makes adding a future dependency a new module, not an edit to orchestration logic.

**Alternatives considered**:
- **Single monolithic `install.sh`**: rejected — untestable in isolation per dependency; bats would need to mock the whole script's environment for every test.
- **A declarative manifest file (e.g. YAML/JSON) + generic engine**: rejected — over-engineering for ~6 dependencies (YAGNI); a separate manifest risks drifting from the installer code (constitution Principle II); the module itself is the registry entry.

## R6. OS detection and gate behavior

**Decision**: Parse **`/etc/os-release`** (`ID` and `VERSION_ID` fields — the standard, no extra dependency; `lsb_release` not required). Behavior: if `ID` ≠ `ubuntu` **or** `VERSION_ID` ≠ `26.04`, print a clear message showing the detected ID/VERSION_ID and the supported target (Ubuntu 26.04 LTS), and **exit non-zero before any install action** (FR-005). No override flag (YAGNI); the message tells the user exactly what was detected.

**Rationale**: `/etc/os-release` is present on every systemd distro and is the canonical source; a hard gate with a clear message satisfies the spec edge case ("detect the OS and version and either warn or exit gracefully with a clear message") with the simplest deterministic behavior — and it is trivially testable in bats by stubbing the file read.

**Alternatives considered**:
- **Warn-and-continue on non-26.04 Ubuntu**: rejected — non-deterministic outcomes across machines undermine the repeatable-onboarding promise (SC-003); a hard gate forces the environment to match the tested target.
- **`lsb_release -a`**: rejected — extra package dependency on minimal installs; `/etc/os-release` needs nothing.
- **Override flag (`--force` / env var)**: rejected — YAGNI; no requirement asks for it; can be added later with justification if a real need appears.

## R7. Test strategy (bats-core + shellcheck, installers mocked)

**Decision**: Confirmed the pre-selected tools ([README.md](../../../README.md) §8): **bats-core** for unit tests, **shellcheck** for lint. Mocking approach: each bats test's `setup()` creates a stub directory inside `$BATS_TEST_TMPDIR`, writes fake `apt`/`apt-get`/`snap`/`npx`/`curl`/`vulkaninfo`/`node` etc. executables that return controlled output/exit codes, and **prepends the stub directory to `PATH`** — the script under test then runs fully isolated from the real system and network. Tests assert exit status, output (per-dep PASS/FAIL lines, summary), and skip/install/verify behavior for success, already-installed, and failure paths. shellcheck runs over `install.sh`, `scripts/lib/*.sh`, `scripts/lib/installers/*.sh`, and the `.bats` files (with `# shellcheck shell=bats` directives). Tests run in a temp dir; no real system state is touched.

**Rationale**: PATH stubbing is the standard bats mocking pattern and requires no test framework beyond bats itself; it lets every FR scenario (idempotency, failure aggregation, OS gate) be tested deterministically on any machine — including machines that are not Ubuntu 26.04.

**Alternatives considered**:
- **shunit2 / plain bash test scripts**: rejected — bats is already the recorded choice (README §8) and has better assertions/output tooling.
- **Testing against a real Ubuntu 26.04 VM in an automated pipeline**: rejected for unit level — heavy, slow, and unnecessary when stubs give determinism; the real-VM run remains as manual E2E validation (quickstart.md), a documented Test-First exception.
- **Mocking via bash function overrides instead of PATH stubs**: rejected — PATH stubs also intercept subprocess invocations (`sudo apt ...`), which function overrides do not.

**Documented exception (Test-First, constitution Principle III)**: shellcheck and bats-core are manual one-time installs ([README.md](../../../README.md) §8) — the script cannot install its own test tools before its tests exist. Their presence is developer-verified, not project-tested.

## R8. Error handling, idempotency, and reporting pattern

**Decision**:
- **No global `set -e`** in `install.sh`; each installer's commands are wrapped with explicit error capture so a failure in one dependency does not abort the run — FR-004 requires listing *both* what succeeded and what failed, which demands continuing past failures.
- **Idempotency = check-then-install**: every module's `is_installed` runs first; present → skip with a "already present" record; absent → `install` → `verify`. Re-running after a partial failure therefore recovers from intermediate states (spec edge case) because each dependency independently re-checks its own state.
- **Verification (FR-003)**: each module's `verify` runs a real check command (version query, `vulkaninfo`, `command -v`, etc.) and must exit 0; result recorded per dependency.
- **Reporting (FR-003/FR-004)**: `report.sh` provides `record_pass` / `record_fail` / `record_skip`; at the end `install.sh` prints a summary listing every dependency with its outcome and exits 0 only if all *required* dependencies passed (skips count as pass); any required failure → non-zero exit with the failed list.
- **Fail-fast (FR-009)**: before any install action, the script checks its own runtime deps (bash version, `apt`, `sudo`, `curl`, coreutils) and exits non-zero with a clear message if unmet.

**Rationale**: This pattern satisfies FR-002/FR-003/FR-004/FR-009 directly, keeps each dependency's logic independent (R5), and makes every behavior unit-testable with stubs (R7).

**Alternatives considered**:
- **`set -euo pipefail` with trap-based reporting**: rejected — aborts on first failure, conflicting with FR-004's aggregated success/failure listing; per-dependency explicit handling is clearer in bash.
- **Continue-on-error only for optional deps, abort on required**: rejected — FR-004 wants the full picture in one run; all deps report, exit code reflects required failures.

---

## Summary of decisions

| ID | Unknown resolved | Decision |
|----|-------------------|----------|
| R1 | Node.js install method | Ubuntu 26.04 official apt repo (`nodejs` + `npm`, Node 22 ≥ required 20) |
| R2 | Playwright browser + libs; npm ci orchestration | `npx playwright install --with-deps chromium` via pinned local Playwright (≥1.61 for resolute; `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64` fallback); script delegates `npm ci` when node_modules absent |
| R3 | Chromium validation browser | `snap install chromium` (official Canonical path; apt chromium-browser is a snap transitional wrapper on 26.04) |
| R4 | Headless WebGPU stack | apt: `libvulkan1 mesa-vulkan-drivers vulkan-tools xvfb xauth`; verify via `vulkaninfo --summary` |
| R5 | Script structure | `install.sh` + sourced modules `scripts/lib/{os-detect,report}.sh` + `scripts/lib/installers/*.sh` with uniform function contract |
| R6 | OS detection / gate | `/etc/os-release` ID+VERSION_ID; hard exit non-zero with clear message unless Ubuntu 26.04; no override flag |
| R7 | Test approach | bats-core with PATH stubs in `$BATS_TEST_TMPDIR`; shellcheck over all scripts + bats files; manual one-time install of both tools (README §8 exception) |
| R8 | Error/idempotency pattern | No global `set -e`; check-then-install per dep; per-dep verify; aggregated report; exit non-zero on any required failure; fail-fast runtime-dep check |

**License provenance (constitution Principle IV)**: all scripts are original work authored in-repo under Apache-2.0 (repo `LICENSE`); no third-party code or assets are committed. Install channels are official only: Ubuntu signed apt archive (R1, R4), Canonical snap store (R3), npm lock file + Playwright CDN via pinned local Playwright (R2).

---

## Amendment log

- **2026-12-26** — **What changed**: R1 (Node.js + npm via Ubuntu 26.04 apt) is
  superseded. **When**: 2026-12-26, maintainer decision during planning.
  **Why**: Ubuntu 26.04's APT Node.js (22.x) is older than the current LTS
  available at nodejs.org; the maintainer directed the script to install
  Node.js directly from nodejs.org, user-mode if possible.
  **Research result**: user-mode IS possible — the official nodejs.org
  Linux x64 prebuilt tarball extracts entirely within the home directory
  (no sudo, no system directories) and bundles node/npm/npx; the current
  LTS is resolvable at run time from `https://nodejs.org/dist/index.json`
  (entries with `lts !== false`, newest first); each release publishes
  `SHASUMS256.txt` for SHA256 verification of the tarball.
  **New decision (supersedes R1)**: resolve the current LTS version at run
  time from `dist/index.json`; download
  `node-v<version>-linux-x64.tar.xz` from `https://nodejs.org/dist/v<version>/`;
  verify its SHA256 against that release's `SHASUMS256.txt` (same HTTPS
  origin) before extracting; extract to `$HOME/.local/node-v<version>-linux-x64/`;
  symlink `node`, `npm`, `npx` into `$HOME/.local/bin` (on PATH for future
  login shells via Ubuntu's default `~/.profile`); `install.sh` prepends
  `$HOME/.local/bin` to its own PATH so later steps (`npm ci`, Playwright)
  use it in the same run. Skip rule: if `node` on PATH already reports a
  major version ≥ the resolved LTS major, skip (no downgrade, idempotent).
  **Alternatives considered**: exact version pin in the script (rejected —
  goes stale and recreates the original complaint within months); NodeSource
  APT repo (rejected — third-party repo, needs sudo, not "directly from
  nodejs.org"); nvm (rejected — user-mode but adds a version manager plus
  shell-integration complexity; YAGNI); appending a PATH export line to the
  user's `~/.bashrc` (rejected — symlinks into `~/.local/bin` achieve the
  same with no shell-rc editing, since Ubuntu's default `~/.profile` already
  puts `$HOME/.local/bin` on PATH).
  **Authoritative current sources**: spec.md FR-010 (requirement) and this
  amendment (method); plan.md Technical Context and data-model.md updated to
  reference this amendment. Original R1 text above is untouched per
  constitution Principle II (point-in-time records; *superseded rule — per
  constitution v2.5.0, research documents under `specs/` are living
  documents and MAY be edited directly*).
- **2026-12-26** — **What changed**: mentions of README.md §1–§8 as the
  authoritative home of the dependency inventory are removed from this
  feature's artifacts (this document's header, plan.md, data-model.md,
  quickstart.md). **When**: 2026-12-26, maintainer direction. **Why**: the
  script naturally becomes the main reference for the dependencies it
  installs; citing README as the inventory home risks drift being resolved
  in README's favor and damaging the script's usability. **New home**: the
  installer modules (`scripts/lib/installers/*.sh`) are the reference for
  what the script installs; README.md retains only its spec-mandated roles —
  run instructions (FR-006) and manual steps for non-scriptable items
  (FR-007). Citations of README inside the original R1–R8 text above are
  historical records, not current authority. **Authoritative current
  sources**: this amendment; plan.md "Inventory-home re-evaluation" block.
- **2026-12-26** — **What changed**: YAGNI trim of the planned directory
  structure. `os-detect.sh` and `report.sh` are folded into `install.sh`
  (small, single-consumer, testable through `install.sh` runs); the
  `scripts/lib/` nesting level is dropped — installers live at
  `scripts/installers/*.sh` (R5's module-per-dependency contract is
  unchanged); the committed `tests/stubs/` directory is dropped — R7
  already specifies stubs are generated per-test inside
  `$BATS_TEST_TMPDIR`. **When**: 2026-12-26, maintainer request to confirm
  the structure against YAGNI and trim elements with ≥50% confidence of
  being excessive. **Why**: fewer files and nesting levels for a small
  install script; no behavior change. **Authoritative current source**:
  plan.md Project Structure / Structure Decision. Original R5/R7 text above
  is untouched per constitution Principle II (point-in-time records;
  *superseded rule — per constitution v2.5.0 this is a living document,
  editable directly*); their `scripts/lib/` paths are historical.
- **2026-12-26** — **What changed**: this document's header path is updated
  from `scripts/lib/installers/*.sh` to `scripts/installers/*.sh` to match
  the third amendment above (YAGNI trim dropped the `scripts/lib/` nesting).
  The header was previously updated for README references (second amendment)
  but the path was not corrected. **When**: 2026-12-26. **Why**: the header
  referenced a stale path after the directory restructure. **Authoritative
  current source**: plan.md Project Structure / Structure Decision.
