# Quickstart — Town Outskirts Exploration Loop

**Feature**: `004-town-outskirts-loop` | **Phase**: 1 (`/speckit-plan`) | **Date**: 2026-12-27

Runnable validation guide for the slice. This guide references the contracts and data model instead of duplicating them; implementation details belong to `tasks.md` and the implementation phase.

## 1. Prerequisites

- Node.js and npm per [README.md](../../../README.md) §1–2 (authoritative versions); exact pins in `package.json` + lock file.
- A Chromium browser with WebGPU on Linux per [001 contracts/platform-support.md](../../001-3d-adv-game/contracts/platform-support.md) (inherited platform gate).
- For manual scenarios: an Xbox controller (W3C `standard` mapping).

## 2. Setup and run

```bash
npm ci                  # install exact pinned dependencies
npm run dev             # Vite dev server — open the printed URL in Chromium
npm run typecheck       # static type checking (must be clean)
npm run test:unit       # Vitest unit suite
npm run test:e2e        # Playwright Chromium e2e (GPU flags per README §4)
npm run build           # typecheck + production build
```

## 3. Validation scenarios

Each scenario maps to the spec's user stories and success criteria. Contract references: [input-mapping.md](./contracts/input-mapping.md), [slice-state.md](./contracts/slice-state.md); entity details: [data-model.md](./data-model.md).

### V1 — Launch and frame-1 composition (US1, SC-001, SC-007) — e2e + manual

1. `npm run test:e2e` — the launch spec asserts: platform gate passes, canvas renders, `window.__gameState.state === "playing"`, and `window.__slice.waystationVisibleOnFrame1 === true` (the POI renders on frame 1 without input).
2. Manual: load the slice, take no input. Expected: the camera sits behind the player facing the waystation; the lift tower and boiler are visible in the distance, larger than the player character; no south-town geometry clipping on frame 1. Pixel-size checks (~78 px tower / ~31 px boiler / ~69 px character at 720p per the spec) are **manual visual measurements** (documented Test-First exception, plan.md Testing (a)).
3. Device readability (SC-008): at the reference pose (player at the valve, no look-ahead) measure a lossless 720p screenshot at 19 m camera-to-subject anywhere in the interact volume (D ≤ 21.3 m) — ring outer diameter ≥ 45 px, ring stroke ≥ 4 px, device silhouette ≥ 130 × 95 px, gauge face ≥ 30 px, needle-tip travel ≥ 15 px. Sub-part detail is out of scope for the check.

### V2 — Full scripted loop (US1–US4, SC-001–SC-004) — e2e

`npm run test:e2e` — the loop spec installs a synthetic gamepad stub (research.md R8) and drives: spawn → run the path → cross the stream (ford and run-jump lines) → walk around the boiler to the valve → interact → ride the lift → step off at the ledge. Assertions via `window.__slice`: valve transitions `unturned → turning → turned`, lift transitions `bottom → rising → top` (contracts/slice-state.md §2–3), player position reaches the ledge height.

### V3 — Manual playthrough with a physical controller (US1–US4, feel validation) — manual

1. `npm run dev`, connect the Xbox controller, load the slice.
2. Verify walk (partial stick) and run (full stick), camera-relative; orbit the camera with the right stick (yaw only).
3. Traverse the ~125 m path to the waystation (~25 s at run / ~63 s at walk per the spec); cross the stream three ways: wade anywhere, the stepping-stone ford at full walk speed without jumping, and the run-jump fast line.
4. At the waystation: confirm the oversized boiler/pipes/gauge read at the drone camera distance; walk around the boiler (~14 m) to the valve; confirm the in-range cue (ring pulse + one button glyph, no text); press interact once and walk away mid-spin — activation still completes (no control lock).
5. Observe the activation chain (needle sweep → steam puffs → pressure-burst ring → lift rise); ride the lift (~7–8 s) keeping control; step off at the +7 m ledge and view the vista (valley, fields, river, airship, switchback road).
6. Jump while riding the lift (ascending boost); step off mid-ride (no fall damage); confirm the lift stays at the top with no call option; descend by walking/jumping off.
7. Art direction (FR-022, manual review): confirm the look matches `docs/concept-artist-agent/loop-storyboard-notes.md` — flat vibrant colors, caricatured proportions, restrained effects, boundaries read as natural terrain rather than invisible walls.
8. Feel validation targets (pre-playtest targets per the spec's assumptions — validate, do not reopen): walk pacing, jump-arc readability at 19 m, activation-beat strength, ford-stone collision tolerance.

### V4 — Boundary and margin checks (FR-008, SC-006) — unit + manual

- Unit: boundary margin arithmetic against the DECIDED jump numbers (cliff / ledge / river margins per map-doc v2 §3.2); terrain height function region checks; collider push-out incl. ford stone gaps; no invisible walls (movement is never blocked by non-terrain volumes).
- Manual: attempt to leave the bowl at each boundary (cliff top west/north, river east, town south) — all are visible natural terrain and unreachable with the current ability set. Attempt to jump the stream at walk speed — fails cleanly (wade instead).

> **Out of scope this slice** (spec.md Clarifications, session 2026-12-27): controller connection-lifecycle prompts and their validations (no-pad connect prompt, mid-session disconnect/reconnect), reload-reset behavior, and performance validation (001 FR-005 target / map-doc §3.5 budget) — no scenarios for these.

## 4. Quality gates before merge (per constitution)

- `npm run typecheck` clean; `npm run test:unit` and `npm run test:e2e` all pass.
- ASVS L1 development-time checkpoint per plan.md (safe DOM rendering, no eval, input contract validation, dependency scanning per `docs/security/asvs-l1.md` §6).
- All geometry and effects generated in code, original, Apache-2.0 clean (research.md R5/R6) — no external assets to audit.
