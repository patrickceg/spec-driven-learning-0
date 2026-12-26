---

description: "Task list for feature 002-one-shot-install"
---

# Tasks: One-Shot Dependency Install Script

**Input**: Design documents from `/specs/002-one-shot-install/`

**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required for user stories), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: REQUIRED. Constitution Principle III (Test-First, NON-NEGOTIABLE) and
[plan.md](./plan.md) Constitution Check §III demand automated tests written and
confirmed failing before the implementation they verify. Every implementation
task below is preceded by its failing-test task. Two documented exceptions
apply and are NOT turned into tasks: (1) full fresh-machine validation (spec
SC-001/SC-003) is manual per [quickstart.md](./quickstart.md) — T037; (2) absence
or misconfiguration of shellcheck/bats-core is **not** tested (see
[plan.md](./plan.md) Complexity Tracking).

**Organization**: Tasks are grouped by user story (spec.md US1–US3, in priority
order) so each story is independently implementable and testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions
- Field constraints are **cited**, not restated: `data-model.md` + exact `Entity.field`

## Path Conventions

Single CLI script project at the repository root (plan.md Project Structure):
`install.sh`, `scripts/lib/*.sh`, `tests/unit/*.bats`, `package.json`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Author the authoritative inputs the script parses and the test
infrastructure every test-first task depends on.

- [ ] T001 Author the `install-manifest` block in `README.md` covering every inventory item (README.md §1–§8) per [contracts/readme-inventory-format.md](./contracts/readme-inventory-format.md); each item MUST satisfy the constrained fields [`Dependency Item.id`, `Dependency Item.name`, `Dependency Item.category`, `Dependency Item.version-constraint`, `Dependency Item.installable`, `Dependency Item.install-method`, `Dependency Item.verify-command`] defined in data-model.md §1 and the derived [`Dependency Item.classification`] rule (README.md)
- [ ] T002 Update `README.md` for research R1/R7 in the same change as T001: add fnm to the §1/§2 adopted-tooling rows and record `package.json`/lockfile pinning as this feature's job, and rewrite the Install status rows that say "No `package.json` yet (created at T002)" to point at this feature (README.md §1–§2, Install status)
- [ ] T003 [P] Create `package.json` and `package-lock.json` at the repository root with the pinned runtime/build/testing dependencies whose constraints are owned by `README.md` (spec FR-004; research R7) — no version numbers restated anywhere else (package.json, package-lock.json)
- [ ] T004 [P] Create `tests/test_helper.bash` with installer mocks (fnm, npm, playwright, apt/xvfb, verify commands) and fixture manifests mirroring the README.md block, so every later bats test runs anywhere without touching the machine (tests/test_helper.bash)

**Checkpoint**: Parse target and test harness exist; test-first work can begin.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared modules every user story consumes — manifest parsing, the
platform gate, outcome recording, and the entry pipeline.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T005 [P] Write the FAILING bats test for manifest parsing and validation in `tests/unit/manifest.bats`: required/derived field validation for [`Dependency Item.id`, `Dependency Item.name`, `Dependency Item.category`, `Dependency Item.version-constraint`, `Dependency Item.installable`, `Dependency Item.install-method`, `Dependency Item.verify-command`, `Dependency Item.classification`] per data-model.md §1, duplicate-`id` rejection, and "parse error → non-zero exit, zero changes" (contracts/readme-inventory-format.md parser rules 1–2)
- [ ] T006 Implement `scripts/lib/manifest.sh`: extract the `install-manifest` fenced block, parse YAML, enforce the same [`Dependency Item.*`] field constraints from data-model.md §1, and derive `Dependency Item.classification` (`installable: true` → `installable`; `false` + `category: deferred` → `deferred`; otherwise `manual-only`)
- [ ] T007 [P] Write the FAILING bats test for the platform gate in `tests/unit/platform.bats`: allowlist 22.04/24.04/26.04 LTS accepted, all other `/etc/os-release` values (non-Ubuntu, non-LTS, out-of-window) refused with non-zero exit and zero changes (research R3; spec FR-010)
- [ ] T008 Implement `scripts/lib/platform.sh`: read `/etc/os-release`, enforce the research R3 allowlist, refuse before any change
- [ ] T009 [P] Write the FAILING bats test for outcome recording and exit-code computation in `tests/unit/report.bats`, covering [`Install Report.items[]`, `Install Report.items[].outcome`, `Install Report.items[].reason`, `Install Report.exit-code`] exactly as constrained in data-model.md §2 (one entry per item, no duplicates; `reason` required when `failed`; `exit-code` 0 vs non-zero rules)
- [ ] T010 Implement `scripts/lib/report.sh` outcome recorder: append one entry per [`Install Report.items[]`] with [`Install Report.items[].outcome`] drawn from the data-model.md §2 enum, require [`Install Report.items[].reason`] on `failed`, and compute [`Install Report.exit-code`] per the data-model.md §2 rules
- [ ] T011 [P] Write the FAILING bats test for entry orchestration in `tests/unit/install_entry.bats`: `./install.sh` takes no arguments, runs platform gate → manifest parse → per-item loop → report, propagates the exit code, and makes zero changes when the gate or parse fails (contracts/install-command.md Invocation + Pre-change guarantees 1–2)
- [ ] T012 Implement `install.sh` at the repository root: thin entry that sources `scripts/lib/*.sh` and runs the ordered pipeline, with no arguments and no required environment variables (contracts/install-command.md; spec FR-001)

**Checkpoint**: Foundation ready — US1, US2, US3 can proceed.

---

## Phase 3: User Story 1 - Single-command setup on a fresh Ubuntu machine (Priority: P1) 🎯 MVP

**Goal**: One command on a fresh Ubuntu machine installs and verifies every
installable `README.md` item (spec FR-001–FR-005, FR-007).

**Independent Test**: [quickstart.md](./quickstart.md) §2 Scenario A — on a
fresh Ubuntu LTS VM run `./install.sh`, confirm every installable item is
present and verified, exit code 0.

### Tests for User Story 1 ⚠️ (write first, confirm failing)

- [ ] T013 [P] [US1] Write the FAILING bats test for the user-local runtime installer in `tests/unit/install_runtime.bats`: fnm install into the home directory, no sudo, version taken from the parsed [`Dependency Item.version-constraint`] (research R1; spec FR-003)
- [ ] T014 [P] [US1] Write the FAILING bats test for the npm installer in `tests/unit/install_npm.bats`: `npm ci` when a lockfile is present, `npm install` fallback otherwise, no sudo (research R7; spec FR-004)
- [ ] T015 [P] [US1] Write the FAILING bats test for the Playwright Chromium installer in `tests/unit/install_playwright.bats`: per-user browser download, no elevated privileges, missing-shared-library failure surfaces as `failed` with remediation (research R5; spec FR-005)
- [ ] T016 [P] [US1] Write the FAILING bats test for the conditional xvfb step in `tests/unit/install_xvfb.bats`: announced up front before any change when neither `DISPLAY` nor `WAYLAND_DISPLAY` is set and xvfb is absent, escalation requested for that step only, skipped entirely on a display session (research R4; spec FR-005)
- [ ] T017 [P] [US1] Write the FAILING bats test for post-install verification in `tests/unit/verify.bats`: each installable item's [`Dependency Item.verify-command`] is executed and a failing check records [`Install Report.items[].outcome`] `failed` (spec FR-007)
- [ ] T018 [P] [US1] Write the FAILING bats test for handler coverage in `tests/unit/handler_coverage.bats`: every README.md manifest item with `installable: true` maps to a handler for its [`Dependency Item.install-method`] value; anything else is `unhandled`, never silently skipped (contracts/readme-inventory-format.md parser rule 4; spec SC-005)

### Implementation for User Story 1

- [ ] T019 [US1] Implement `scripts/lib/install.sh` with one handler per [`Dependency Item.install-method`] enum value (`fnm-runtime`, `npm-ci`, `playwright-chromium`, `xvfb-conditional`), keyed on [`Dependency Item.id`] so handlers and tests resolve items identically (data-model.md §1; research R1/R4/R5/R7)
- [ ] T020 [US1] Implement `scripts/lib/verify.sh` to run each installable item's [`Dependency Item.verify-command`] after installation and hand the outcome to `scripts/lib/report.sh` (spec FR-007)
- [ ] T021 [US1] Wire the US1 flow into `install.sh`: early connectivity check, up-front xvfb announcement before any change, then per item install → verify with one [`Install Report.items[]`] entry recorded (contracts/install-command.md Pre-change guarantees 2–3)
- [ ] T022 [US1] Implement the `unhandled` path: an installable item with no handler is recorded as [`Install Report.items[].outcome`] `unhandled` and forces a non-zero [`Install Report.exit-code`] (data-model.md §2; spec SC-002/SC-005)

**Checkpoint**: US1 delivers a fully provisioned fresh machine on its own (MVP).

---

## Phase 4: User Story 2 - Safe re-run on a partially or fully provisioned machine (Priority: P2)

**Goal**: Re-running the command detects satisfied items and installs only
what is missing or out of date (spec FR-006; US2 acceptance scenarios).

**Independent Test**: [quickstart.md](./quickstart.md) §3 Scenario B — run
`./install.sh` twice; the second run reports `already-present` for every item,
changes nothing, exits 0.

- [ ] T023 [P] [US2] Write the FAILING bats test for detection in `tests/unit/detect.bats`: satisfied / absent / outdated classification compared against each item's [`Dependency Item.version-constraint`], including an outdated-but-present case and a partially installed case (spec FR-006; research R1)
- [ ] T024 [US2] Implement `scripts/lib/detect.sh`: per-item satisfied/absent/outdated detection driven by [`Dependency Item.version-constraint`] and the item's own tool, never by pin files (research R1)
- [ ] T025 [US2] Integrate detection into the per-item flow in `install.sh` before any install action so a re-run records [`Install Report.items[].outcome`] `already-present` (no change) or `updated` (brought to the README.md constraint) and never reinstalls (data-model.md §3; spec FR-006/SC-003)
- [ ] T026 [P] [US2] Write the FAILING bats test for interrupted-run recovery in `tests/unit/recovery.bats`: a half-finished item is detected on the next run and completed or cleanly redone (spec edge case; data-model.md §3 re-run invariants)
- [ ] T027 [US2] Implement interrupted-run recovery in `scripts/lib/detect.sh` and `scripts/lib/install.sh`: detect the partial state left by a killed run and complete or cleanly redo the affected item (data-model.md §3)

**Checkpoint**: US1 and US2 both work independently; re-runs are trustworthy.

---

## Phase 5: User Story 3 - Clear visibility into manual items and failures (Priority: P3)

**Goal**: After any run the developer sees what was installed, what was already
present, what failed and why, and which manual items remain (spec FR-008,
FR-009, FR-011; SC-004, SC-005).

**Independent Test**: [quickstart.md](./quickstart.md) §6 Scenario E plus §5
Scenario D — read only the command output and account for every item in both
the success and the failure case.

- [ ] T028 [P] [US3] Write the FAILING bats test for summary rendering in `tests/unit/report_summary.bats`: required section order (installed / already-present / updated / failed+reason+remediation / manual-only / deferred / unhandled), exactly one entry per manifest item across the summary, and failed entries carrying [`Install Report.items[].reason`] (contracts/install-command.md Output contract; spec SC-005)
- [ ] T029 [US3] Implement final summary rendering in `scripts/lib/report.sh`: the ordered sections, per-item `<id>: <outcome>` lines, and the [`Install Report.remaining-manual[]`] list of all manual-only items as remaining work (data-model.md §2; spec FR-009/SC-004)
- [ ] T030 [US3] Implement accounting of non-installable items: report every item whose [`Dependency Item.classification`] is `manual-only` or `deferred` with [`Install Report.items[].outcome`] `manual-only` / `deferred` and never attempt to install them (data-model.md §1–§2; spec FR-009/FR-011)
- [ ] T031 [US3] Implement failure reporting: [`Install Report.items[].reason`] states cause **and** suggested remediation for every `failed` item, including unreachable-download items detected by the connectivity check (data-model.md §2; spec FR-008; contracts/install-command.md Output contract)

**Checkpoint**: All three user stories are independently functional; output alone answers "what's left?".

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Quality gates, constitution compliance, and manual validation that
spans all stories.

- [ ] T032 [P] Run `shellcheck install.sh scripts/lib/*.sh` and resolve every finding, including the no-`eval` requirement (ASVS 1.3.2 as recorded in [plan.md](./plan.md) ASVS L1 checkpoint) — the lint layer of [quickstart.md](./quickstart.md) §0 (install.sh, scripts/lib/*.sh)
- [ ] T033 [P] Verify implementation-time constraints: downloads are HTTPS-only from official publisher sources, no third-party assets are committed, and any asset provenance is recorded in [research.md](./research.md) before commit (constitution Principle IV; ASVS 15.1.1/15.2.1)
- [ ] T034 Confirm `install.sh` and `scripts/lib/*.sh` contain no version numbers — the dependency set and constraints are parsed from the README.md manifest at runtime (spec FR-002; constitution Principle II review check)
- [ ] T035 Append a dated amendment entry to `specs/001-3d-adv-game/tasks.md` recording that `package.json` creation moved to this feature (T003), keeping 001's T002 snapshot intact (constitution Principle II amendment rule; research R7 coordination note)
- [ ] T036 Update the `README.md` Install status table to reflect what this feature now provisions and how to run it, without restating versions (README.md Install status; spec FR-002)
- [ ] T037 Execute [quickstart.md](./quickstart.md) §0 automated gate then Scenarios A–G manually on a fresh Ubuntu LTS VM, recording the measured wall-clock against spec SC-001 and the outcomes of SC-002–SC-005 (documented Principle III exception; quickstart.md)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: starts immediately. T001 blocks T004 (fixtures mirror the README.md block) and T005 (parser test reads real inventory items); T003 is independent.
- **Foundational (Phase 2)**: depends on Setup; **BLOCKS all user stories**. Internal order: T005→T006, T007→T008, T009→T010, T011→T012; T005/T007/T009/T011 are mutually parallel.
- **User Stories (Phase 3–5)**: depend on Foundational completion.
  - **US1 (P1)**: no other story dependency; delivers the MVP.
  - **US2 (P2)**: needs US1's per-item flow to attach detection to (T021/T025); independently testable once T019–T021 exist.
  - **US3 (P3)**: needs Foundational report recording (T010) and, for `failed` reasons, US1's outcome paths (T022); summary rendering is independent of detection.
- **Polish (Phase 6)**: depends on all desired stories.

### Within Each User Story

- Tests are written and confirmed FAILING before the implementation they verify (constitution Principle III): T013–T018 before T019–T022; T023 before T024; T026 before T027; T028 before T029–T031.
- Detection and recovery (US2) land before summary rendering claims `already-present`/`updated` sections meaningfully, but neither breaks story independence.

### Parallel Opportunities

- Setup: T003 and T004 run in parallel with each other (T004 after T001).
- Foundational: the four test tasks T005, T007, T009, T011 are parallel (different files); their implementations follow one-by-one.
- US1: all six test tasks T013–T018 are parallel (six distinct `.bats` files).
- US2: T026 is parallel with T023/T024 work.
- US3: T028 is parallel with any remaining US1/US2 work.
- Polish: T032 and T033 are parallel.

---

## Parallel Example: User Story 1

```bash
# Launch every US1 test task together (six different files, all mocks-based):
bats tests/unit/install_runtime.bats      # T013
bats tests/unit/install_npm.bats          # T014
bats tests/unit/install_playwright.bats   # T015
bats tests/unit/install_xvfb.bats         # T016
bats tests/unit/verify.bats               # T017
bats tests/unit/handler_coverage.bats     # T018
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 Setup — README.md manifest (T001) is the gate for everything.
2. Phase 2 Foundational — parser, platform gate, report recorder, entry (CRITICAL: blocks all stories).
3. Phase 3 US1 — installers, verification, unhandled path.
4. **STOP and VALIDATE**: [quickstart.md](./quickstart.md) §2 on a fresh VM.
5. Ship: a fresh Ubuntu machine provisioned by one command.

### Incremental Delivery

1. Setup + Foundational → foundation ready.
2. US1 → fresh-machine provisioning works (MVP).
3. US2 → re-runs are safe and idempotent.
4. US3 → output alone answers "what's left, and why did it fail".
5. Polish (T032–T037) → gates green, README.md and 001's record reconciled.

### Notes

- [P] tasks touch different files and have no incomplete dependencies.
- Version numbers appear only in `README.md` (spec FR-002); tasks cite
  `data-model.md` field identities instead of restating constraints.
- Do not add tasks that test absence/misconfiguration of shellcheck or
  bats-core (documented exception, [plan.md](./plan.md) Complexity Tracking).
- Commit after each task or logical group; `git` is already initialized.
