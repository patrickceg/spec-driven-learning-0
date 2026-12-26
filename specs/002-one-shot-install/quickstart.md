# Quickstart Validation: One-Shot Dependency Install Script

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26
**Proves**: spec SC-001–SC-005 and the acceptance scenarios of spec US1–US3

This is a validation/run guide, not implementation documentation. Interfaces
are defined in [contracts/install-command.md](./contracts/install-command.md)
and [contracts/readme-inventory-format.md](./contracts/readme-inventory-format.md);
entity semantics in [data-model.md](./data-model.md); platform allowlist in
[plan.md](./plan.md) Technical Context / research R3. Success-criterion values
are owned by [spec.md](./spec.md) and are not restated here.

## 0. Automated gate (run first, on any machine)

Prerequisite: shellcheck and bats-core installed one-time, manually, per
[README.md](../../../README.md) §8 — the script deliberately does not install
its own test tools (research R6).

```bash
shellcheck install.sh scripts/lib/*.sh
bats tests/unit/
```

Both must pass before any manual scenario. These are the test-first tests
(research R6); they mock installers and provision nothing. If a tool is absent
or misconfigured, this gate fails with the tool's own error message —
presence/configuration testing is explicitly out of scope (documented exception
in [plan.md](./plan.md), Constitution Check §III).

## 1. Prerequisites for manual scenarios

- A fresh Ubuntu LTS machine (VM or bare metal) on the supported allowlist
  (plan.md / research R3), with internet connectivity; a fresh snapshot to
  compare machine state before/after
- The repository cloned; all commands run from the repository root
- shellcheck and bats-core installed (one-time, manual) per
  [README.md](../../../README.md) §8 — required for the §0 gate; the script
  does not install its own test tools (research R6)
- sudo password available (needed only if the conditional xvfb prompt
  appears, FR-005)

## 2. Scenario A — Fresh machine, single command (SC-001, SC-002; US1)

1. On the fresh machine, run `./install.sh`.
2. Expected: every installable README.md item is installed and verified;
   per-item outcome lines stream; the final summary lists installed items and
   remaining manual-only items; exit code 0.
3. Wall-clock the run and compare against spec SC-001.
4. Spot-check each installable item with its `verify-command`
   (data-model.md §1).

## 3. Scenario B — Immediate re-run (SC-003, FR-006; US2)

1. Run `./install.sh` again on the same machine.
2. Expected: every previously satisfied item reports `already-present`; zero
   changes; exit code 0.

## 4. Scenario C — Unsupported platform refusal (FR-010; spec edge case)

1. Run `./install.sh` on a non-allowlisted OS or release (e.g. a non-Ubuntu
   container).
2. Expected: clear refusal message, non-zero exit, and verified zero changes
   to the machine.

## 5. Scenario D — Failure handling (FR-008; spec edge case: no internet)

1. Disconnect the machine from the internet (or block the primary download
   host) and run `./install.sh`.
2. Expected: non-zero exit; each unreachable item named `failed` with reason
   and suggested remediation in the summary.

## 6. Scenario E — Complete accounting (SC-004, SC-005, FR-009, FR-011; US3)

1. After any run above, read only the command output.
2. Expected: every README.md inventory item is accounted for exactly once —
   installed, already-present, updated, failed, manual-only, deferred, or
   unhandled — and the remaining manual work (browsers, controller, reference
   hardware, GitHub-side tooling) is identifiable without opening any other
   document.

## 7. Scenario F — Conditional xvfb prompt (FR-005; spec edge case)

1. On a headless machine (no `DISPLAY`/`WAYLAND_DISPLAY`) without xvfb, run
   `./install.sh`.
2. Expected: the elevated-privilege step is announced up front, before any
   changes; the prompt covers that step only. On a machine with a display
   session, the step is skipped entirely (research R4).

## 8. Scenario G — Interrupted run recovery (spec edge case)

1. Interrupt `./install.sh` mid-install (Ctrl-C), then re-run it.
2. Expected: the re-run detects the partial state and completes or cleanly
   redoes the affected item (detection per data-model.md §3).
