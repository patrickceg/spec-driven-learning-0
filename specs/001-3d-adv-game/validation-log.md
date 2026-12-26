# Manual Validation Log — 001-3d-adv-game

Validation records of the quickstart.md §4 validation scenarios (V1–V5).
New entries MAY be appended as further validation sessions occur.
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

## 2026-12-26 — ASVS L1 development-time verification (task T042)

Per plan.md ASVS checkpoint and `docs/security/asvs-l1.md` §3.1; results of
static audit and scans on the final slice-1 code:

| ID | Requirement | Result | Evidence |
|----|-------------|--------|----------|
| 1.2.1 / 3.2.2 | Safe DOM rendering | ✅ PASS | All UI text (requirements message, controller prompts, telemetry overlay) via `textContent`/`createElement`; zero uses of `innerHTML`/`insertAdjacentHTML`/`document.write` in `src/` (grep audit) |
| 1.2.2 / 1.2.3 | No dynamic URL/code construction | ✅ PASS | No `window.open`/`fetch`/URL construction from input anywhere in `src/` (grep audit) |
| 1.3.2 | No `eval`/`new Function` | ✅ PASS | Zero occurrences in `src/` (grep audit) |
| 2.1.1 | Input validation documented | ✅ PASS | `specs/001-3d-adv-game/contracts/input-mapping.md` (actions, indices, deadzone) |
| 2.2.1 | Input validated against mapping tables | ✅ PASS | `tests/unit/input-mapping.test.ts` (binding coverage, no orphans, range checks); gamepad layer reads only mapped indices — unknown buttons/axes ignored |
| 15.1.1 / 15.2.1 | Dependency scanning + remediation | ✅ PASS | `npm audit`: 0 vulnerabilities (full and `--omit=dev`, 2026-12-26); policy and timeframes in `docs/security/asvs-l1.md` §6 |

Deployment-time items (asvs-l1.md §3.2) and the §7 pre-release checklist run
before public release, not per feature.

## 2026-12-26 — SC-002 performance session + release checklist (tasks T041, T043)

**T041 — SC-002 performance validation: PASS.** On the reference hardware
(spec FR-005: Dell Latitude 7430, i7-1265U, Intel Iris Xe), Chromium
159.0.8154.112 (snap, no flags), Kubuntu 26.04 LTS: avg 60.0 fps, 1% low
58.1 fps over >120 s of active encounter play at 1280×720 / AA off —
target 45 fps comfortably met (vsync-capped at 60 Hz). Full evidence
record per contracts/telemetry.md §3 committed at
`docs/performance/2026-12-26-sc002-iris-xe.md`.

**T043 — release checklist per quickstart.md §6 (SC-004): PASS.**

| Item | Result | Evidence |
|------|--------|----------|
| Apache-2.0 Clean licensing | ✅ PASS | `LICENSE` at repo root is Apache 2.0; `assets/` is empty — all placeholder geometry is generated in code (research.md R7), so the asset sourcing gate has nothing to review and no AI-assistance disclosure is required |
| No monetization (FR-008) | ✅ PASS | No gacha/purchase/payment/store/subscription code paths (grep audit of `src/` + `index.html`) |
| Single-player only (FR-007) | ✅ PASS | No multiplayer/socket/session code paths (grep audit of `src/`) |
| Performance evidence committed | ✅ PASS | `docs/performance/2026-12-26-sc002-iris-xe.md` |
| V1–V5 all pass | ✅ PASS | 2026-12-26 manual session (see above in this log) |

Deployment-time ASVS items (asvs-l1.md §3.2) and the §7 pre-release
checklist run before any public release on a self-hosted server, per that
document's scope — not part of this feature's completion.
