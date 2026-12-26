# Dependency License Provenance

**Feature**: `001-3d-adv-game` (slice 1) | **Task**: T005 | **Date**: 2026-12-26

License provenance record for every npm dependency introduced during project
setup (constitution Principle IV — Apache-2.0 Clean). Exact pins are owned by
`package.json` + `package-lock.json` (research.md R1 amendment log); this
record documents the license verification performed at setup time.

| Dependency | Version at setup | License | Source | Apache-2.0 compatible |
|---|---|---|---|---|
| `three` | 0.188.0 (r18x line per research.md R1) | MIT | npm registry | ✓ (research.md R1) |
| `typescript` | 7.1.2 | Apache-2.0 | npm registry | ✓ |
| `vite` | 8.4.6 | MIT | npm registry | ✓ |
| `vitest` | 5.1.2 | MIT | npm registry | ✓ |
| `@playwright/test` | 1.66.1 | Apache-2.0 | npm registry | ✓ |
| `@types/node` | 26.6.12 | MIT | npm registry | ✓ |
| `@types/three` | 0.188.0 | MIT | npm registry | ✓ |
| `happy-dom` | 21.0.4 | MIT | npm registry | ✓ (DOM test environment for unit tests) |

Dependency vulnerability scan at setup: `npm audit` — 0 vulnerabilities
(ASVS 15.1.1/15.2.1 per docs/security/asvs-l1.md §6; rescanning on every push).

No assets are committed in `assets/` for this slice — placeholder geometry is
generated in code (research.md R7), so the asset sourcing gate has no entries
yet.
