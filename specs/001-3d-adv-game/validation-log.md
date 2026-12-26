# Manual Validation Log — 001-3d-adv-game

Point-in-time records of the quickstart.md §4 validation scenarios (V1–V5).
The release checklist (quickstart.md §6, task T043) verifies against these
entries.

## 2026-12-26 — V1–V5 session (task T040)

**Setup**: Chromium on Linux, Vite dev server (`npm run dev`), Xbox
controller via Bluetooth/USB. Automated e2e already covers V2's
WebGPU-disabled case (tests/e2e/unsupported-platform.spec.ts).

| # | Scenario | Result | Notes |
|---|----------|--------|-------|
| V1 | Instant launch, no install (SC-001) | ✅ PASS | Loading indicator → interactive gameplay at the spawn point |
| V2 | Unsupported-platform message (FR-006) | ✅ PASS | Requirements message shown on unsupported browsers; no blank screen. WebGPU-disabled case covered by automated e2e |
| V3 | Controller basic-attack encounter (SC-003) | ✅ PASS (after fix) | 4 hits (25 dmg × 4) defeat the placeholder enemy; enemy removed after the ~500 ms defeat display |
| V4 | Controller disconnect mid-encounter (FR-004) | ✅ PASS | Reconnect prompt shown; input resumes on reconnect |
| V5 | No controller connected | ✅ PASS (after fix) | Connect prompt shown; game still reaches `playing` |

**Defects found and fixed during the session** (commit `bdc5d73`):

1. Connect prompt read "No controller connected" with a pad attached —
   Chromium hides a pad from `getGamepads()` until a button is pressed
   after page load. Prompt reworded to cover both cases; hide-on-first-
   `gamepadconnected` behavior was already correct.
2. Movement Y-axis inverted (stick-up walked toward the camera): the
   camera sits at +z looking at the origin, so screen-forward is −z.
   Erroneous `moveY` negation removed from the bootstrap wiring.

Re-verified after the fix: V3 movement direction and attacks, V5 prompt
behavior.
