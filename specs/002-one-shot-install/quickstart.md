# Quickstart: Validating the One-Shot Install Script

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26
**Proves**: spec SC-001–SC-004, FR-001–FR-010
**Details referenced, not duplicated**: dependency registry in
[data-model.md](./data-model.md); CLI/output contract in
[contracts/script-cli.md](./contracts/script-cli.md); module interface in
[contracts/installer-module.md](./contracts/installer-module.md); install methods in
[research.md](./research.md) R1–R8; what the script installs: the installer modules
`scripts/installers/*.sh` (intended set in plan.md until implemented).

## 1. Prerequisites

- **For automated tests (any OS)**: bash, git, plus the script's own test tools —
  **shellcheck** and **bats-core**, installed manually one time per
  [README.md](../../../README.md) §8 (documented Test-First exception: the script
  cannot install its own test tools).
- **For the real end-to-end run**: a fresh **Ubuntu 26.04 LTS** machine or VM with
  sudo access and an internet connection (spec assumptions), git installed.

## 2. Automated validation (test-first gate)

Run from the repository root:

```bash
# Lint (all scripts + bats files)
shellcheck install.sh scripts/installers/*.sh tests/install/*.bats

# Unit tests (installers mocked via PATH stubs — no real system changes)
bats tests/install/
```

**Expected outcomes**:

- shellcheck exits 0 with no warnings.
- Every bats test passes, covering at minimum:
  - **OS gate (FR-005)**: stubbed `/etc/os-release` read → non-Ubuntu and wrong-version
    inputs exit non-zero with a clear message and install nothing; Ubuntu 26.04 proceeds.
  - **Idempotency (FR-002)**: with all `is_installed` stubs returning "present", the run
    reports all `skip`, exits 0, and invokes no install command.
  - **Failure aggregation (FR-003/FR-004)**: with one installer stub failing, the run
    continues past the failure, the summary lists both succeeded and failed
    dependencies, and the exit code is non-zero.
  - **Per-installer behavior**: each module's install/verify/skip paths, including
    partial-failure recovery (a re-run with the previously-failing stub now succeeding
    converges to all-pass).
  - **Fail-fast (FR-009)**: with a runtime tool (e.g. `curl`) stubbed missing, the
    script exits non-zero before any install action.
  - **Node.js user-mode install (FR-010)**: with `dist/index.json`, `SHASUMS256.txt`,
    and the tarball download stubbed, the installer resolves the current LTS, verifies
    the SHA256, extracts into a stubbed `$HOME/.local`, and symlinks into
    `$HOME/.local/bin`; a checksum mismatch fails the dependency (non-zero exit,
    reported per FR-004); a `node` already on PATH with major ≥ the resolved LTS
    major is skipped (no downgrade, idempotent); no sudo invocation occurs anywhere
    in the node module.

## 3. End-to-end validation on a fresh Ubuntu 26.04 machine (manual)

This is the acceptance run for SC-001/SC-002 — manual because it needs real hardware/VM
(documented Test-First exception, plan Constitution Check).

```bash
# On the fresh machine:
git clone <repo-url> && cd <repo>
./install.sh          # first run — expect all [pass], exit 0
./install.sh          # second run — expect all [skip], exit 0
```

**Expected outcomes**:

- **SC-001**: clone → working dev environment in **under 30 minutes** (time the first
  run; includes apt/snap/npm downloads).
- **SC-002**: second run completes in **under 2 minutes**, exits 0, reports `skip` for
  every dependency (FR-002 idempotency on a real system).
- **SC-003**: every dependency the script is responsible for (per its installer
  modules: Node.js, Vulkan stack, xvfb, Chromium, Playwright Chromium) is installed
  by the script — zero scriptable items require document lookup.
- **FR-003/FR-004 spot check**: each `[pass]` line corresponds to a working tool
  (`node --version` resolving from `~/.local/bin` — user-mode install per FR-010,
  no sudo; `npx playwright --version`, `chromium --version`,
  `vulkaninfo --summary`, `xvfb-run` presence). If `node` is not on PATH in the
  current shell after the run, open a new login shell (Ubuntu's default `~/.profile`
  puts `$HOME/.local/bin` on PATH).
- **Post-run proof**: the project's own dev environment starts — `npm run dev` (Vite)
  and `npm run test:e2e` (Playwright Chromium with the GPU flags per
  [README.md](../../../README.md) §4) work without further system installs.

## 4. Failure-path validation on the real machine (manual)

- **OS gate (FR-005)**: run `./install.sh` on a non-Ubuntu or non-26.04 system (or a
  VM with a different release) → clear message naming the detected OS, non-zero exit,
  nothing installed.
- **Recovery (edge case)**: interrupt a first run mid-install (Ctrl-C during an apt
  step), then re-run `./install.sh` → the script re-checks each dependency and
  completes only what is missing, exiting 0.

## 5. Documentation validation (FR-006/FR-007, US3)

- A new developer reading [README.md](../../../README.md) finds the install-script
  reference with when/how to run it, and the manual-steps section covering every
  non-scriptable item (hardware/controller items; the script's own test tools per
  README §8).
- **SC-004**: following only the README + the scripts misses zero required dependencies.

## 6. After validation

Record results (dates, timings, machine specs) in the feature's task notes when
executing tasks.md; do not rewrite this guide to match later changes — append a dated
amendment per constitution Principle II if a decision here is superseded.
