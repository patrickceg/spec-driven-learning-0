# Contract: README.md Install-Manifest Format

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26
**Implements**: spec FR-002; research R2; parsed by `scripts/lib/manifest.sh`

The authoritative **machine** representation of the dependency inventory lives
inside [README.md](../../../README.md) — which remains the single authoritative
home document per constitution Principle II — as a fenced code block tagged
`install-manifest` containing YAML. The script parses this block at runtime and
stores no version numbers of its own (FR-002).

## Block format

````yaml
```install-manifest
items:
  - id: example-tool          # required; unique; kebab-case; stable across edits
    name: Example Tool        # required; human-readable
    category: testing-tool    # required; enum below
    version-constraint: ">=1.2 <2"   # required when installable; authoritative home is this block
    installable: true         # required
    install-method: npm-ci    # required when installable; enum below
    verify-command: "example-tool --version"  # required when installable
    notes: "optional free text"
```
````

(The example above is illustrative only; real items and their constraints live
in README.md.)

## Field schema

| Field | Required | Constraints |
|-------|----------|-------------|
| `id` | yes | Unique within the block; kebab-case; parser and tests key on it |
| `name` | yes | Non-empty string |
| `category` | yes | Enum: `runtime`, `build-tooling`, `runtime-library`, `testing-tool`, `browser-hardware`, `security-quality`, `deferred` |
| `version-constraint` | when `installable: true` | Non-empty string; the single authoritative statement of the required version inside README.md |
| `installable` | yes | Boolean |
| `install-method` | when `installable: true` | Enum: `fnm-runtime`, `npm-ci`, `playwright-chromium`, `xvfb-conditional` (research R1/R4/R5/R7) |
| `verify-command` | when `installable: true` | Non-empty string; executed post-install (FR-007) |
| `notes` | no | Free text |

**Derived classification** (data-model.md §1): `installable: true` →
`installable`; `installable: false` with `category: deferred` → `deferred`
(FR-011); `installable: false` otherwise → `manual-only` (FR-009).

## Parser rules

1. The block must parse as YAML and validate against the schema above;
   validation failure → error message, non-zero exit, zero changes.
2. Duplicate `id` values → parse error, non-zero exit, zero changes.
3. An item with `installable: true` but an unrecognized `install-method` is
   reported as `unhandled` in the summary — never silently skipped (spec edge
   case; SC-005).
4. A bats test (research R6) asserts every manifest item maps to a handler, so
   README.md edits that add items without script support fail the test gate.

## Sync rule with the human-readable tables

Within README.md, the manifest block is the authoritative machine
representation; the human-readable inventory tables are updated in the same
change as the block (README.md's own change rule). Reviews flag drift between
the two representations (constitution Development Workflow duplication check) —
there is exactly one home document, and drift inside it is a review finding,
not a second source.
