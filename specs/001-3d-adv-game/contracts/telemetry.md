# Contract: Performance Telemetry

**Feature**: `001-3d-adv-game` | **Implements**: SC-002 measurement; spec edge case (frame-rate scope and failure policy) | **Module**: `src/ui/telemetry.ts`

This contract defines how frame-rate evidence is produced, displayed, and recorded, so the SC-002 target (values owned by spec FR-005/SC-002) can be validated and reported consistently.

## 1. Sampling

- Frame times are sampled every frame from the game loop (`performance.now()` deltas) into a rolling window of the last **300 frames** (~5–7 s).
- Sampling runs only in `GameState: playing` (paused/loading frames excluded).
- Overhead must be negligible: no allocation per frame beyond a fixed-size ring buffer.

## 2. Display (debug overlay)

Toggleable overlay (key: F3; gamepad: LS+RS click together) showing:

| Metric | Definition |
|---|---|
| Current fps | `1000 / avg frame ms` over the rolling window |
| 1% low fps | Fps at the 99th-percentile frame time (worst 1%) |
| Avg frame ms | Mean frame time over the window |
| Render resolution / AA | Confirm values per spec FR-005; pixel ratio per research.md R9 |
| Renderer backend | Confirm WebGPU (not a fallback) |
| Draw calls / triangles | From `renderer.info` — budget indicators for the reference hardware (spec FR-005) |

## 3. Evidence record (manual sessions)

When validating SC-002 on target hardware, record a session note with exactly these fields (template in quickstart.md):

```text
Date:
Hardware: (CPU / GPU — must match the reference hardware per spec FR-005)
OS / kernel:
Browser + version: (must be Chromium on Linux)
Browser flags used: (list per [README.md](../../../../README.md) §5, or "none")
Scene: (e.g. "basic-attack encounter with the placeholder enemy")
Duration sampled:
Avg fps / 1% low fps:
Resolution / AA: (values per spec FR-005)
Notes: (free text)
```

Contract points:
- Scope and failure handling for below-target results are owned by the spec's frame-rate edge case (spec.md Edge Cases; SC-002) — record all results honestly in the session note.
- The overlay and sampling code must not alter game behavior; it is observational only.
- Evidence records are committed under `docs/performance/` (created at implementation time) so SC-002 validation is auditable.

## 4. Verification

- Manual: run the quickstart.md performance scenario on the reference hardware per spec FR-005; confirm overlay values are plausible (compare against OS tools if desired) and the evidence record is complete.
- E2E: overlay toggles on/off without errors; no per-frame console spam.
