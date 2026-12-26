# Data Model: One-Shot Dependency Install Script

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

Entities extracted from the spec's Key Entities section. Authoritative homes:
requirement values in [spec.md](./spec.md); the dependency inventory and
version constraints in [README.md](../../../README.md) (install manifest per
research R2, format per [contracts/readme-inventory-format.md](./contracts/readme-inventory-format.md)).
This document defines structure and constraints only — it restates no version
numbers (constitution Principle II; spec FR-002).

## 1. Dependency Item

An entry in the README.md inventory representing a required tool, library, or
hardware item (spec Key Entities).

| Field | Type | Constraints | Authoritative source |
|-------|------|-------------|----------------------|
| `id` | string | Required; unique within the manifest; stable across edits (parser and tests key on it) | README.md install manifest |
| `name` | string | Required; human-readable display name | README.md install manifest |
| `category` | enum | Required; one of: `runtime`, `build-tooling`, `runtime-library`, `testing-tool`, `browser-hardware`, `security-quality`, `deferred` | README.md install manifest |
| `version-constraint` | string | Required for installable items; README.md is the authoritative home — the script and all feature documents reference it, never restate it (FR-002) | README.md install manifest |
| `installable` | boolean | Required; `false` implies classification `manual-only` or `deferred` (FR-009/FR-011) | README.md install manifest |
| `install-method` | enum | Required when `installable`; one of: `fnm-runtime`, `npm-ci`, `playwright-chromium`, `xvfb-conditional` (research R1/R4/R5/R7) | contracts/readme-inventory-format.md |
| `verify-command` | string | Required for installable items; executed post-install (FR-007) | README.md install manifest |
| `classification` | enum | Derived: `installable` / `manual-only` / `deferred`; every README.md item maps to exactly one (SC-005) | derived |

## 2. Install Report

The command's final output (spec Key Entities; interface contract in
[contracts/install-command.md](./contracts/install-command.md)).

| Field | Type | Constraints |
|-------|------|-------------|
| `items[]` | list | One entry per Dependency Item in the manifest — no item omitted, none duplicated (SC-005) |
| `items[].outcome` | enum | Exactly one of: `installed` / `already-present` / `updated` / `failed` / `manual-only` / `deferred` / `unhandled` (FR-007; SC-005; spec edge case on unknown items) |
| `items[].reason` | string | Required when `outcome = failed`; states cause and suggested remediation (FR-008) |
| `remaining-manual[]` | list | All `manual-only` items, listed as remaining work (FR-009; SC-004) |
| `exit-code` | integer | `0` when every installable item reached `installed` / `already-present` / `updated`; non-zero on platform refusal (FR-010), any `failed` item (FR-008), or any installable `unhandled` item (the run cannot claim success per SC-002) |

## 3. Outcome state transitions (per item, per run)

```text
pending → already-present   detect: satisfied; no change made (FR-006)
pending → installed         was absent; installed + verified (FR-007)
pending → updated           was present but non-conforming; brought to the README.md constraint (spec US2)
pending → failed            install or verify step failed; reason + remediation recorded (FR-008)
pending → manual-only       classification; never attempted (FR-009)
pending → deferred          README.md marks deferred to pre-release; never attempted (FR-011)
pending → unhandled         installable but no installer mapping; reported, never silently skipped (spec edge cases)
```

**Re-run invariants** (FR-006 / SC-003): a second consecutive run yields
`already-present` for every previously satisfied item and changes nothing.
An interrupted run leaves detectable partial state; the re-run completes or
cleanly redoes the affected item (spec edge cases).
