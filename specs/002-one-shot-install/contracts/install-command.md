# Contract: Install Command Interface

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26
**Implements**: spec FR-001, FR-007–FR-011; semantics in [data-model.md](../data-model.md) §2–3

## Invocation

- Single command from the repository root: `./install.sh` (FR-001).
- No arguments; no required environment variables. Inputs are the README.md
  install manifest ([readme-inventory-format.md](./readme-inventory-format.md))
  and machine state.
- Run from the repository root (the clone); git itself is not installed by
  this command (spec assumptions).

## Pre-change guarantees

1. **Platform gate first**: unsupported OS or release → clear refusal message,
   non-zero exit, zero changes made (FR-010).
2. **Elevated privileges announced up front**: the only step that may ask is
   the conditional xvfb step (FR-005); it is stated before any changes are
   made and asks separately for that step only (research R4).
3. **Connectivity checked early**: unreachable resources are reported per
   item, not as a generic crash (spec edge cases).

## Output contract

- Per-item line as each item completes: `<id>: <outcome>`, outcome enum per
  data-model.md §2.
- Final summary sections, in order: installed / already-present / updated /
  failed (each with reason + remediation) / manual-only (remaining work) /
  deferred / unhandled.
- Every manifest item appears exactly once across the summary (SC-005); after
  any run the developer can identify all remaining work from this output alone
  (SC-004).

## Exit codes

| Code | Meaning |
|------|---------|
| `0` | Every installable item satisfied (`installed` / `already-present` / `updated`); manual-only and deferred items may remain and are listed |
| non-zero | Platform refusal (FR-010); any item `failed` (FR-008); or any installable item `unhandled` (plan-level refinement: the run cannot claim success per SC-002) |

## Idempotency (FR-006)

Detection (`scripts/lib/detect.sh`) runs before any install action, per item.
Re-running never reinstalls, duplicates, or breaks satisfied items.
