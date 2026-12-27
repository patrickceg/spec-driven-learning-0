# Tasks: One-Shot Install Script

**Input**: Design documents from `/specs/002-one-shot-install/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Tests are MANDATORY per constitution Principle III (Test-First, NON-NEGOTIABLE). Every code implementation task is preceded by its failing-test task. Documented exceptions: (a) shellcheck/bats-core manual one-time install (README §8); (b) fresh-VM E2E run is manual validation; (c) README documentation and code comment tasks (T020–T022) are not unit-testable.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `install.sh`, `scripts/`, `tests/` at repository root
- Paths below follow plan.md Project Structure

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create directory structure: `scripts/installers/` and `tests/install/` at repository root
- [X] T002 Verify shellcheck and bats-core are installed and on PATH (documented Test-First exception: manual one-time install per README.md §8 — the script cannot install its own test tools)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core `install.sh` framework that ALL installer modules depend on — OS gate, runtime-dep fail-fast, git presence check. No user story work can begin until this phase is complete.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 Write `tests/install/os-gate.bats` covering: FR-005 (non-Ubuntu and wrong-version `/etc/os-release` inputs exit non-zero with clear message, install nothing; Ubuntu 26.04 proceeds), FR-009 (runtime tool stubbed missing → exit non-zero before any install action), git presence check. Verify tests FAIL (install.sh does not yet exist).
- [X] T004 Implement `install.sh` core: shebang, OS gate parsing `/etc/os-release` (`ID=ubuntu` + `VERSION_ID=26.04`, hard non-zero exit with detected-vs-supported message per research R6), runtime-dep fail-fast (bash, coreutils, `apt`, `sudo`, `curl`, `tar`+`xz` per FR-009), git presence check (`command -v git`). Verify `os-gate.bats` PASS.

**Checkpoint**: Foundation ready — OS gate and fail-fast work. User story implementation can now begin.

---

## Phase 3: User Story 1 - Fresh Machine Onboarding (Priority: P1) 🎯 MVP

**Goal**: Idempotent, self-verifying install scripts that set up every system-level dependency npm does not manage — Node.js (user-mode, SHA256-verified), Vulkan/WebGPU stack, xvfb, Chromium validation browser, Playwright Chromium — with per-dependency pass/skip/fail reporting and aggregated summary.

**Independent Test**: Clone repo on a fresh Ubuntu 26.04 VM, run `./install.sh`, verify all expected system dependencies are present and the project's dev environment starts successfully. Second run reports all `skip`, exits 0 in under 2 minutes.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation** (constitution Principle III)

- [X] T005 [US1] Write `tests/install/failure-reporting.bats` covering FR-003/FR-004: per-dependency `[pass]`/`[skip]`/`[fail]` stdout lines in processing order, aggregated `== Summary ==` grouping by outcome, exit 0 only when all required deps pass/skip, non-zero exit with failed list on any required failure, continue-past-failure (one dep failing does not abort remaining). Uses stub installer modules generated in `$BATS_TEST_TMPDIR` per research R7. Verify tests FAIL.
- [X] T006 [US1] Implement reporting framework and orchestration loop in `install.sh`: `record_pass`/`record_skip`/`record_fail`/`print_summary` functions, module sourcing from `scripts/installers/*.sh`, check-then-install pattern (FR-002: `is_installed` → skip or `install` → `verify`), no global `set -e` (explicit per-dependency error capture per research R8), exit-code logic per contracts/script-cli.md. Verify `failure-reporting.bats` PASS.
- [X] T007 [US1] Write `tests/install/idempotency.bats` covering FR-002: with all `is_installed` stubs returning present, run reports all `skip`, exits 0, invokes no install command; partial-failure recovery (re-run after one dep failed converges to all-pass). Verify tests FAIL.
- [X] T008 [US1] Fix any issues in `install.sh` orchestration uncovered by `idempotency.bats`. Verify `idempotency.bats` PASS.
- [X] T009 [US1] Write `tests/install/installers.bats` tests for `node.sh` covering FR-010: current LTS resolved at run time from stubbed `dist/index.json`, tarball SHA256-verified against stubbed `SHASUMS256.txt` before extraction, extract into stubbed `$HOME/.local/node-v<version>-linux-x64/`, symlinks `node`/`npm`/`npx` into `$HOME/.local/bin`, skip rule (`node` on PATH with major ≥ resolved LTS major → skip, no downgrade), checksum-mismatch → dependency fails (non-zero, reported per FR-004), no sudo invocation anywhere. Verify tests FAIL.
- [X] T010 [P] [US1] Implement `scripts/installers/node.sh` per contracts/installer-module.md interface (`dep_name`, `required`, `is_installed`, `install`, `verify` — cited from data-model.md System Dependency entity): user-mode nodejs.org tarball install with SHA256 verification, LTS resolution from `dist/index.json`, extraction to `$HOME/.local/`, symlinks into `$HOME/.local/bin`. All external commands invoked as plain PATH-resolvable names (contract rule 7). Verify node tests in `installers.bats` PASS.
- [X] T011 [US1] Write `tests/install/installers.bats` tests for `vulkan.sh`: apt install of `libvulkan1 mesa-vulkan-drivers vulkan-tools`, `is_installed` via `dpkg -s`, `verify` via `vulkaninfo --summary` listing ≥1 driver. Verify tests FAIL.
- [X] T012 [P] [US1] Implement `scripts/installers/vulkan.sh` per contracts/installer-module.md (data-model.md System Dependency): Vulkan/WebGPU stack via apt (research R4). Verify vulkan tests in `installers.bats` PASS.
- [X] T013 [US1] Write `tests/install/installers.bats` tests for `xvfb.sh`: apt install of `xvfb xauth`, `is_installed` via `command -v xvfb-run`, `verify` via `command -v Xvfb`. Verify tests FAIL.
- [X] T014 [P] [US1] Implement `scripts/installers/xvfb.sh` per contracts/installer-module.md (data-model.md System Dependency): xvfb + xauth via apt (research R4). Verify xvfb tests in `installers.bats` PASS.
- [X] T015 [US1] Write `tests/install/installers.bats` tests for `chromium.sh`: snap install chromium (with snapd fail-fast check per FR-009), `is_installed` via `command -v chromium`, `verify` via `chromium --version`. Verify tests FAIL.
- [X] T016 [P] [US1] Implement `scripts/installers/chromium.sh` per contracts/installer-module.md (data-model.md System Dependency): Chromium validation browser via snap (research R3). Verify chromium tests in `installers.bats` PASS.
- [X] T017 [US1] Write `tests/install/installers.bats` tests for `playwright.sh`: `npx playwright install --with-deps chromium` via pinned local Playwright, `npm ci` delegation when `package.json` + lock file exist but `node_modules` absent (research R2), skip with note when no `package.json`. Verify tests FAIL.
- [X] T018 [P] [US1] Implement `scripts/installers/playwright.sh` per contracts/installer-module.md (data-model.md System Dependency): Playwright Chromium binary + system libs via pinned local `npx playwright install --with-deps chromium` (research R2). Verify playwright tests in `installers.bats` PASS.
- [X] T019 [US1] Run full automated gate: `shellcheck install.sh scripts/installers/*.sh tests/install/*.bats` (zero warnings) and `bats tests/install/` (all pass). Verify `idempotency.bats` and `failure-reporting.bats` PASS against the real installer modules (not just stubs).

**Checkpoint**: At this point, User Story 1 is fully functional — `./install.sh` installs all system dependencies idempotently with per-dep verification and aggregated reporting. All automated tests pass.

---

## Phase 4: User Story 2 - Manual Steps for Non-Scriptable Dependencies (Priority: P2)

**Goal**: README.md documents clear manual installation steps for dependencies that cannot be automated in scripts (GUI applications requiring license acceptance, browser extensions, manual account sign-ins, the script's own test tools).

**Independent Test**: Identify a dependency that cannot be scripted, follow the README manual steps, verify the dependency is correctly installed and the project works.

- [X] T020 [US2] Update `README.md`: add "Manual installation steps" section (FR-007) covering all non-scriptable items — shellcheck + bats-core (per §8, documented Test-First exception), hardware/controller items, any GUI/license-acceptance dependencies. Each step must be clearly described with enough detail to complete without ambiguity.

**Checkpoint**: User Stories 1 AND 2 both work independently. A developer following only the scripts + README misses zero required dependencies (SC-004).

---

## Phase 5: User Story 3 - Script Discovery and Documentation (Priority: P3)

**Goal**: Install scripts are easy to discover (referenced prominently in README.md with clear run instructions) and self-documenting (comments explaining what each section installs and why).

**Independent Test**: A new developer reading the README successfully finds and runs the install scripts without asking for help.

- [X] T021 [US3] Update `README.md`: add prominent install-script reference with when/how to run instructions (FR-006) — mention `./install.sh` from repo root, idempotency guarantee, what it installs, pointer to manual steps section.
- [X] T022 [US3] Verify all `scripts/installers/*.sh` modules have header comments stating what the dependency is and why the project needs it (FR-008, contract rule 5). Verify `install.sh` has an equivalent header comment. Add any missing comments.

**Checkpoint**: All user stories are now independently functional. Scripts are discoverable and self-documenting.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and cross-cutting quality gates

**Status**: CLOSED — T023–T025 completed; T026–T027 CANCELLED (owner decision, see task lines). No work remains in this phase.

- [X] T023 Run `shellcheck install.sh scripts/installers/*.sh tests/install/*.bats` — zero warnings across all scripts and test files.
- [X] T024 Run `bats tests/install/` — all test files pass (os-gate, idempotency, failure-reporting, installers).
- [X] T025 Execute quickstart.md §2 automated validation gate — confirm every expected outcome (OS gate scenarios, idempotency, failure aggregation, per-installer behavior, fail-fast, Node.js FR-010 scenarios).
- [C] T026 (manual fresh-VM validation — documented Test-First exception, requires real Ubuntu 26.04 machine) Manual E2E validation on a fresh Ubuntu 26.04 VM per quickstart.md §3 (documented Test-First exception): first run all `[pass]` exit 0 in <30 min (SC-001), second run all `[skip]` exit 0 in <2 min (SC-002), post-run `npm run dev` and `npm run test:e2e` work without further system installs. **CANCELLED** (owner decision; not performed).
- [C] T027 (manual fresh-VM validation — documented Test-First exception, requires real Ubuntu 26.04 machine) Manual failure-path validation per quickstart.md §4: OS gate on non-Ubuntu/non-26.04 system (clear message, non-zero exit, nothing installed); recovery from interrupted first run (Ctrl-C during apt, re-run converges to all-pass). **CANCELLED** (owner decision; not performed).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational phase completion
- **User Story 2 (Phase 4)**: Depends on Foundational phase completion — independent of US1 (README-only changes)
- **User Story 3 (Phase 5)**: Depends on US1 completion (T022 verifies comments on modules created in US1); T021 (README reference) is independent
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) — Independent of US1 (documentation only)
- **User Story 3 (P3)**: T021 can start after Foundational; T022 depends on US1 modules existing

### Within Each User Story

- Tests MUST be written and FAIL before implementation (constitution Principle III)
- T005→T006, T007→T008, T009→T010, T011→T012, T013→T014, T015→T016, T017→T018 are test-first pairs
- Installer module implementations (T010, T012, T014, T016, T018) are independent — different files
- Installer module test-writing tasks (T009, T011, T013, T015, T017) all write to `tests/install/installers.bats` — must be sequential (same file)

### Parallel Opportunities

- T010, T012, T014, T016, T018 (installer module implementations) can run in parallel — different files, no dependencies on each other
- US2 (T020) can run in parallel with US1 implementation — different files (README.md vs scripts/)
- T021 (README script reference) can run in parallel with US1 — different file
- T023 and T024 can run in parallel — different tools (shellcheck vs bats)

---

## Parallel Example: User Story 1 Installer Modules

```bash
# After T009 (node tests written and failing), launch all module implementations together:
Task: "Implement scripts/installers/node.sh"       # T010 [P]
Task: "Implement scripts/installers/vulkan.sh"     # T012 [P] (after T011)
Task: "Implement scripts/installers/xvfb.sh"       # T014 [P] (after T013)
Task: "Implement scripts/installers/chromium.sh"   # T016 [P] (after T015)
Task: "Implement scripts/installers/playwright.sh" # T018 [P] (after T017)

# Note: Test-writing tasks (T009, T011, T013, T015, T017) must be sequential
# because they all append to tests/install/installers.bats (same file).
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T004) — OS gate + fail-fast working
3. Complete Phase 3: User Story 1 (T005–T019) — all installer modules + orchestration + reporting
4. **STOP and VALIDATE**: Run `shellcheck` + `bats tests/install/` — all pass. Test on fresh Ubuntu 26.04 VM.
5. Deploy/demo if ready — this is the MVP: a developer can clone and run `./install.sh` to get a working dev environment.

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready (OS gate, fail-fast)
2. Add User Story 1 → Test independently → Deploy/Demo (MVP! — scripts work)
3. Add User Story 2 → Test independently → Deploy/Demo (manual steps documented)
4. Add User Story 3 → Test independently → Deploy/Demo (discoverable + self-documenting)
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001–T004)
2. Once Foundational is done:
   - Developer A: US1 framework (T005–T008) then installer modules (T009–T018)
   - Developer B: US2 (T020) — README manual steps
   - Developer C: US3 T021 (README script reference)
3. After US1 modules exist: Developer A or C does T022 (script comments)
4. Team converges for Polish (T023–T027) — **phase closed**: T023–T025 completed; T026–T027 CANCELLED (see task lines)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Test-first is MANDATORY (constitution Principle III) — verify tests FAIL before implementing
- Installer module interface (`dep_name`, `required`, `is_installed`, `install`, `verify`) is defined in contracts/installer-module.md and cited from data-model.md System Dependency entity
- All external commands in modules MUST be PATH-resolvable plain names (contract rule 7) for bats PATH-stub interception
- No `eval`, no `curl | sh`, official sources only (plan ASVS L1 checkpoint)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Documented Test-First exceptions: shellcheck/bats-core manual install (T002); fresh-VM E2E manual run (T026–T027) — **T026–T027 CANCELLED** (owner decision); these exceptions no longer apply to any pending work

---

## Phase 7: Convergence

**Status**: T028 CANCELLED (owner decision, 2026-12-27 UTC — requirement cancelled via documentation change only; see research.md R1 cancellation note and contracts/script-cli.md); T029–T030 remain open.

- [C] T028 (same-run PATH-prepend requirement cancelled by owner decision, 2026-12-27 UTC — documentation change only; see research.md R1 cancellation note and contracts/script-cli.md) Prepend `$HOME/.local/bin` to `PATH` in `install.sh` before installer-module orchestration so a same-run user-mode Node.js install (FR-010) is visible to `verify()` and to later modules (e.g. `npx` in `scripts/installers/playwright.sh`), per plan research R1 and contracts/script-cli.md "Special steps" (missing) — reproduced: on a simulated fresh machine (node/npm/npx absent from PATH) the real `install.sh` records `[fail] Node.js + npm` (verify cannot see the just-installed node) and `[fail] Playwright Chromium` (`npx: command not found`), exit 1; add a bats regression test that runs the real `install.sh` with the real modules and node absent from PATH, asserting Node.js and Playwright Chromium record pass/skip, not fail. **CANCELLED** (owner decision; not performed)
- [ ] T029 Capture installer-module stderr detail into the per-dependency `[pass]`/`[skip]`/`[fail]` report lines in `install.sh` (e.g. `[fail] <dep> (<error tail>)`), per contracts/installer-module.md rule 4 and the contracts/script-cli.md output format (partial)
- [ ] T030 Align the no-`package.json` branch of `scripts/installers/playwright.sh` with the contract's "skipped with a note" behavior so the orchestrator records `skip` rather than `pass`, per contracts/script-cli.md special steps and T017 (partial)
