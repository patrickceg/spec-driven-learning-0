# Research: One-Shot Install Script

**Feature**: `002-one-shot-install` | **Plan**: [plan.md](./plan.md)

Resolves every NEEDS CLARIFICATION from plan.md Technical Context. The installer
modules (`scripts/installers/*.sh`) are the reference for *what* the script
installs once implemented; this document owns only *how* each item is installed,
verified, and tested. GPU flag choices
remain owned by `specs/001-3d-adv-game/research.md` R4 and are referenced, not restated.

---

## R1. Node.js + npm install method

**Decision**: Install from the **official nodejs.org prebuilt Linux x64 tarball**, user-mode (no sudo). Resolve the current LTS version at run time from `https://nodejs.org/dist/index.json` (entries with `lts !== false`, newest first); download `node-v<version>-linux-x64.tar.xz` from `https://nodejs.org/dist/v<version>/`; verify its SHA256 against that release's `SHASUMS256.txt` (same HTTPS origin) before extracting; extract to `$HOME/.local/node-v<version>-linux-x64/`; symlink `node`, `npm`, `npx` into `$HOME/.local/bin` (on PATH for future login shells via Ubuntu's default `~/.profile`). Skip rule: if `node` on PATH already reports a major version ≥ the resolved LTS major, skip (no downgrade, idempotent). Verify: `node --version` and `npm --version` exit 0.

**Rationale**: Ubuntu 26.04's APT Node.js (22.x) is older than the current LTS available at nodejs.org. The official distribution supports user-mode installation — the tarball extracts entirely within the home directory (no sudo, no system directories) and bundles node/npm/npx. Runtime LTS resolution replaces a stale-prone pin with ~one cached HTTP fetch.

**Alternatives considered**:
- **Ubuntu 26.04 apt repository** (`sudo apt install nodejs npm`): rejected — ships Node.js 22.x, older than the current nodejs.org LTS; requires sudo.
- **Exact version pin in the script**: rejected — goes stale and recreates the original complaint within months.
- **NodeSource APT repo**: rejected — third-party repo, needs sudo, not "directly from nodejs.org".
- **nvm**: rejected — user-mode but adds a version manager plus shell-integration complexity; YAGNI.
- **Appending a PATH export line to the user's `~/.bashrc`**: rejected — symlinks into `~/.local/bin` achieve the same with no shell-rc editing, since Ubuntu's default `~/.profile` already puts `$HOME/.local/bin` on PATH.
- **snap node**: rejected — confinement issues with native build tooling; not the standard dev experience.

**Provenance**: nodejs.org official prebuilt binaries over HTTPS with SHA256 verification — official channel, Apache-2.0 Clean gate satisfied (Node.js is MIT-licensed; nothing is committed to the repo — the script downloads at run time).

**Cancellation (2026-12-27, UTC — owner decision)**: the same-run PATH-prepend clause is cancelled — `install.sh` does NOT prepend `$HOME/.local/bin` to its own PATH (documentation-only change; no code changed). Accepted consequence: on a machine where `$HOME/.local/bin` is not already on the invoking shell's PATH, a Node.js installed earlier in the same run is not visible to `verify()` or to later modules (`npm ci`, `npx playwright`) within that run; post-run, a new login shell picks up `$HOME/.local/bin` via Ubuntu's default `~/.profile` (quickstart.md §3). Trace: /speckit-converge finding F1; tasks.md T028 cancelled.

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

**Decision**: Root-level **`install.sh`** entry point plus sourced modules under **`scripts/installers/`** (`<name>.sh`, one per dependency). The OS gate, runtime-dep fail-fast, and reporting functions (`record_pass`/`record_skip`/`record_fail`/`print_summary`) are folded into `install.sh` itself — small, single-consumer, and testable through `install.sh` runs. Each installer module implements a uniform function contract (detailed in [contracts/installer-module.md](./contracts/installer-module.md)): metadata (`dep_name`, required/optional), `is_installed`, `install`, `verify`. `install.sh` orchestrates: OS gate → runtime-dep fail-fast (FR-009) → for each dependency: skip-if-present → install → verify → record result → aggregated summary + exit code (FR-003/FR-004).

**Rationale**: One discoverable entry point (US3/FR-006); per-dependency modules are independently unit-testable with bats (mocked) and lintable with shellcheck; the uniform contract makes adding a future dependency a new module, not an edit to orchestration logic. The YAGNI trim dropped the `scripts/lib/` nesting level — with the framework files folded into `install.sh`, `lib/` no longer denoted anything.

**Alternatives considered**:
- **Single monolithic `install.sh`**: rejected — untestable in isolation per dependency; bats would need to mock the whole script's environment for every test.
- **Separate `scripts/lib/` for framework modules** (`os-detect.sh`, `report.sh`): rejected — each has exactly one consumer (the orchestrator) and is testable through `install.sh` runs; separate files were excessive.
- **A declarative manifest file (e.g. YAML/JSON) + generic engine**: rejected — over-engineering for ~6 dependencies (YAGNI); a separate manifest risks drifting from the installer code (constitution Principle II); the module itself is the registry entry.

## R6. OS detection and gate behavior

**Decision**: Parse **`/etc/os-release`** (`ID` and `VERSION_ID` fields — the standard, no extra dependency; `lsb_release` not required). Behavior: if `ID` ≠ `ubuntu` **or** `VERSION_ID` ≠ `26.04`, print a clear message showing the detected ID/VERSION_ID and the supported target (Ubuntu 26.04 LTS), and **exit non-zero before any install action** (FR-005). No override flag (YAGNI); the message tells the user exactly what was detected.

**Rationale**: `/etc/os-release` is present on every systemd distro and is the canonical source; a hard gate with a clear message satisfies the spec edge case ("detect the OS and version and either warn or exit gracefully with a clear message") with the simplest deterministic behavior — and it is trivially testable in bats by stubbing the file read.

**Alternatives considered**:
- **Warn-and-continue on non-26.04 Ubuntu**: rejected — non-deterministic outcomes across machines undermine the repeatable-onboarding promise (SC-003); a hard gate forces the environment to match the tested target.
- **`lsb_release -a`**: rejected — extra package dependency on minimal installs; `/etc/os-release` needs nothing.
- **Override flag (`--force` / env var)**: rejected — YAGNI; no requirement asks for it; can be added later with justification if a real need appears.

## R7. Test strategy (bats-core + shellcheck, installers mocked)

**Decision**: Confirmed the pre-selected tools ([README.md](../../../README.md) §8): **bats-core** for unit tests, **shellcheck** for lint. Mocking approach: each bats test's `setup()` creates a stub directory inside `$BATS_TEST_TMPDIR`, writes fake `apt`/`apt-get`/`snap`/`npx`/`curl`/`vulkaninfo`/`node` etc. executables that return controlled output/exit codes, and **prepends the stub directory to `PATH`** — the script under test then runs fully isolated from the real system and network. Tests assert exit status, output (per-dep PASS/FAIL lines, summary), and skip/install/verify behavior for success, already-installed, and failure paths. shellcheck runs over `install.sh`, `scripts/installers/*.sh`, and the `.bats` files (with `# shellcheck shell=bats` directives). Tests run in a temp dir; no real system state is touched.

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
- **Reporting (FR-003/FR-004)**: `install.sh` provides `record_pass` / `record_skip` / `record_fail` / `print_summary`; at the end it prints a summary listing every dependency with its outcome and exits 0 only if all *required* dependencies passed (skips count as pass); any required failure → non-zero exit with the failed list.
- **Fail-fast (FR-009)**: before any install action, the script checks its own runtime deps (bash version, `apt`, `sudo`, `curl`, coreutils) and exits non-zero with a clear message if unmet.

**Rationale**: This pattern satisfies FR-002/FR-003/FR-004/FR-009 directly, keeps each dependency's logic independent (R5), and makes every behavior unit-testable with stubs (R7).

**Alternatives considered**:
- **`set -euo pipefail` with trap-based reporting**: rejected — aborts on first failure, conflicting with FR-004's aggregated success/failure listing; per-dependency explicit handling is clearer in bash.
- **Continue-on-error only for optional deps, abort on required**: rejected — FR-004 wants the full picture in one run; all deps report, exit code reflects required failures.

---

## Summary of decisions

| ID | Unknown resolved | Decision |
|----|-------------------|----------|
| R1 | Node.js install method | nodejs.org official prebuilt Linux x64 tarball, user-mode into `~/.local`, SHA256-verified, current LTS resolved at run time from `dist/index.json` |
| R2 | Playwright browser + libs; npm ci orchestration | `npx playwright install --with-deps chromium` via pinned local Playwright (≥1.61 for resolute; `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64` fallback); script delegates `npm ci` when node_modules absent |
| R3 | Chromium validation browser | `snap install chromium` (official Canonical path; apt chromium-browser is a snap transitional wrapper on 26.04) |
| R4 | Headless WebGPU stack | apt: `libvulkan1 mesa-vulkan-drivers vulkan-tools xvfb xauth`; verify via `vulkaninfo --summary` |
| R5 | Script structure | `install.sh` (entry point + OS gate + reporting + orchestration) + sourced modules `scripts/installers/*.sh` with uniform function contract |
| R6 | OS detection / gate | `/etc/os-release` ID+VERSION_ID; hard exit non-zero with clear message unless Ubuntu 26.04; no override flag |
| R7 | Test approach | bats-core with PATH stubs in `$BATS_TEST_TMPDIR`; shellcheck over all scripts + bats files; manual one-time install of both tools (README §8 exception) |
| R8 | Error/idempotency pattern | No global `set -e`; check-then-install per dep; per-dep verify; aggregated report; exit non-zero on any required failure; fail-fast runtime-dep check |

**License provenance (constitution Principle IV)**: all scripts are original work authored in-repo under Apache-2.0 (repo `LICENSE`); no third-party code or assets are committed. Install channels are official only: nodejs.org dist with SHA256 verification (R1), Ubuntu signed apt archive (R4), Canonical snap store (R3), npm lock file + Playwright CDN via pinned local Playwright (R2).
