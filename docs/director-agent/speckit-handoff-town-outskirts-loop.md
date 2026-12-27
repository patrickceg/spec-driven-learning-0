# Spec Kit Handoff — Town Outskirts Exploration Loop (next game slice)

**Status**: Proposal draft — **not a spec**. Spec Kit files (`specs/**`) are writable only by `/speckit-specify`, run by the owner in a normal session. This document is the handoff input for that command (write-regions.md §4).
**Author**: AI Director (studio session, iteration 1 concept)
**Created**: 2026-12-27 (UTC) · **Revision**: v3 — synced with Map Designer v2 (re-derived at the decided game-feel numbers). All specialist artifacts now agree; movement/camera/interaction/feedback numbers are **DECIDED**, not assumptions. Supersedes v1/v2 entirely (never consumed by `/speckit-specify`).
**Target feature**: next sequential spec (likely `specs/004-…`; the number is assigned by `/speckit-specify`). Suggested short name: `town-outskirts-loop`.

---

## 1. How to invoke

Run in a **normal (non-studio) session**, from the repository root:

```
/speckit-specify Read docs/director-agent/speckit-handoff-town-outskirts-loop.md and use the "Feature description" in section 3 as the feature description input. Treat section 3 as authoritative; the repo files it references are readable context.
```

If your client supports `@` file mentions, this also works:

```
/speckit-specify @docs/director-agent/speckit-handoff-town-outskirts-loop.md — use the "Feature description" in section 3 as the input.
```

After the spec is created: review it, check the open items in section 5, then `/speckit-plan` → `/speckit-tasks` → `/speckit-implement` per the constitution's workflow.

## 2. Source artifacts (authoritative references — reference, don't restate)

| Artifact | Role |
|---|---|
| `docs/concepts/concept-01.md` | Owner's concept pitch (iteration 1) — governing direction |
| `docs/concept-artist-agent/loop-storyboard-notes.md` + `images/concept-artist-agent/loop-storyboard-panel-1…5.svg` | Storyboard of the loop; visual grammar (brass+pipes = steam-magic tech, cyan = active/magic, red wheel = manual control) |
| `docs/map-designer-agent/slice-map-size-recommendation.md` (**v2**) | **Authoritative home for slice dimensions, boundaries, layout, and the performance budget** (§1–§3) — fully synced with the game-feel numbers |
| `images/map-designer-agent/slice-map-layout.svg` (**v2**) | Top-down layout sketch, 4 px = 1 m (spawn, path, stream + ford, waystation, valve, lift, ledge, boundaries) |
| `docs/game-feel-specialist-agent/slice-feel-targets.md` | **Authoritative home for ALL movement, camera, interaction, and feedback numbers** (§1 table, §3 DECIDED list) — adopt without clarification flags |
| `specs/001-3d-adv-game/spec.md` | FR-004 (Xbox controller), FR-005 (performance target) — reference, do not restate. 001 pins no movement/camera/FOV numbers; this slice is the first to decide them (no conflict) |
| `docs/vision.md` | Vision, design pillars, Non-Negotiables |
| `.specify/memory/constitution.md` | Binding principles (esp. I, II, IV, V) |

**Director rulings in force** (from the storyboard, map, and game-feel consultations — do not reopen without owner direction):

1. Interactible readability via **caricatured/oversized props** with the fixed drone camera — no contextual camera lean-in this slice.
2. The valve is **visible with a cyan signature ring**; "locate" is spatial (short walk around the boiler), never pixel-hunting.
3. The lift ride **keeps player control** (moving platform, player parented, step off anytime) — no cutscene.
4. Boundary margins are **re-verified at each future ability unlock** (standing rule). Verified margins with decided numbers (Map Designer v2): cliff 10.0× jump height, ledge 5.8×, river 3.0× max jump distance; stream intentionally clearable at run (1.3×) and not at walk (0.5×).
5. **Path length decided at ~125 m** (verified 125.4 m by segment sum; straight-line 106.3 m to terrace center; ~25 s run / ~63 s walk). Walk speed is not raised (protects drone-camera readability). **Floor: no further shortening below ~125 m path** — the near terrace edge (~100 m) already touches the Map Designer's lower readability bound.
6. If the performance budget gets squeezed, the first lever is **backdrop LOD / fog distance, not slice size**. (Map Designer v2: farthest in-slice view ~164 m, well inside the 260 m fog cutoff; ~20% geometry headroom against the unchanged caps.)
7. **Jump retune accepted**: gravity 22 m/s² (was 9.81 — floaty ~1 s hang time), jump height kept at 1.2 m so all vertical margins are untouched; horizontal jump distance ~3.3 m at run / ~1.3 m at walk, which forced the stream retune (ruling 8) and improved the river margin to 3.0×.
8. **Stream wade-anywhere accepted**: 2.5 m wide, wadeable anywhere at 1.0 m/s (honors the no-invisible-walls rule); run-jump = fast line, stepping-stone ford = fast walk line. Deep-water/push-back alternative **rejected**. **Consequence (Map Designer v2 flag): the stream can never serve as a boundary** — any future water boundary must be river-class (≥ ~10 m wide, ≥ 3.0× max jump distance, visible bank edge).
9. **Camera clipping into the south town geometry near the boundary is an accepted, documented limitation** this slice (no camera collision). Spawn re-placed in Map Designer v2 so the frame-1 camera sits clear of the town band; walking south still clips — the golden path runs north away from it.
10. **Activation feedback strengthened** per the game-feel chain (needle sweep → 6–8 steam puffs → one 0.4 s cyan pressure-burst ring → lift rise with emissive edge strip) — large cues carry the beat at 17 m, small cues reward proximity; within the owner's "noticeable but not overblown" rule and the Iris Xe budget.
11. All feel numbers are **pre-playtest targets**: the first playable *validates* (walk pacing, jump-arc readability at 17 m, activation strength, ford-stone collision tolerance) — it does not reopen decisions.
12. **Bowl size decided at 150 m × 160 m (2.4 ha)** per Map Designer v2 — the v1 southern 40 m existed only to lengthen the path and was removed per YAGNI.

## 3. Feature description (paste-ready input for `/speckit-specify`)

```text
Feature: Town Outskirts Exploration Loop — the next playable slice on top of specs/001-3d-adv-game.

Prove the core exploration loop in one small bounded area at the outskirts of a town: the player sees a point of interest in the distance, traverses to it, completes one challenge, and receives an immediate visible reward that opens progression.

AUTHORITATIVE SOURCES (reference, do not restate their tables):
- Dimensions, boundaries, layout, performance budget: docs/map-designer-agent/slice-map-size-recommendation.md (v2) and images/map-designer-agent/slice-map-layout.svg (v2).
- ALL movement, camera, interaction, and feedback numbers: docs/game-feel-specialist-agent/slice-feel-targets.md sections 1 and 3 — authoritative; adopt its DECIDED list without clarification flags.
Headline figures: playable area ~150 m x 160 m (2.4 ha, one connected bowl); spawn-to-waystation ~125 m along the path (106 m straight-line to terrace center; ~25 s at run, ~63 s at walk); waystation terrace 14 x 12 m at the cliff base; lift ledge +7 m above the floor; boundaries are visible natural terrain only (cliff top +12 m along west/north, river 10 m wide at -2 m along east, town wall and rooftops along south).

User stories:
1. Spawn and see: the player spawns near the town edge (exact point per the v2 layout sketch), facing the waystation with the camera behind them (the panel-1 composition fires on frame 1 without player input), and can see one distinct point of interest in the distance — a broken steam-powered lift at a cliffside waystation (at 106 m the ~10 m lift tower reads ~78 px and the 4 m boiler ~31 px at 720p/vFOV 50°, larger than the ~69 px player character).
2. Traverse: the player moves with the Xbox controller analog stick (walk/run, camera-relative) and single jump along the ~125 m path, including one stream-crossing beat — a 2.5 m wide stream, wadeable anywhere at 1.0 m/s, with a stepping-stone ford on the path (gaps <= 0.7 m, walkable at full walk speed without jumping); a run-jump (~3.3 m) clears the stream as the fast line. No invisible walls anywhere.
3. Interact: at the waystation the player finds one interactible device — boiler, steam pipes, pressure gauge — drawn with caricatured/oversized props so it reads at the drone camera distance at 720p. The valve is visible with a cyan signature ring on the far side of the boiler, so reaching it requires a short walk around the device (~14 m, no pixel-hunting). Interact range 2.5 m, single button press, no control lock (the valve wheel auto-spins ~1.0 s and activation completes even if the player walks away); in-range cue is the ring pulsing plus one button glyph, no text. The challenge: turn the valve.
4. Reward and progression: turning the valve triggers the decided activation chain (gauge needle sweeps red to green, 6-8 steam puffs, one 0.4 s cyan pressure-burst ring at the boiler base, then the lift rises). The lift is a moving platform at 1.0 m/s with 0.5 s ease-in/ease-out — the player is parented to it, keeps control throughout, can step off anytime, no cutscene, no fall damage this slice — and reaches a previously unreachable ledge (+7 m, ~7-8 s ride) with a vista (valley, fields, river, airship, switchback road as the visible way onward). The reward is immediate, visible, and opens progression; the reward is a place, not a popup.

Movement this slice (all values DECIDED per the game-feel doc — adopt without flags): analog walk/run plus single jump only. Character 1.7 m; walk 2.0 m/s; run 5.0 m/s sustainable indefinitely; stick radial deadzone 0.15, linear mapping, full deflection = run; camera-relative movement; ground acceleration 25 / deceleration 35 m/s^2 with instant direction reversal. Jump: fixed full-height impulse, height 1.2 m, gravity 22 m/s^2, airtime ~0.66 s, horizontal distance ~3.3 m at run / ~1.3 m at walk, air speed magnitude locked at takeoff (stick steers direction only); coyote time 0.12 s; jump input buffer 0.15 s; NO variable jump height this slice. Landing feedback: small dust puff; walk/run animation playback scales with actual speed (no foot-sliding). All boundaries remain unreachable with this ability set (verified margins: cliff 10.0x jump height, ledge 5.8x, river 3.0x max jump distance); re-verify margins at each future ability unlock. There is no death/respawn/out-of-bounds system this slice — state this explicitly so none is invented.

Camera (DECIDED per the game-feel doc): third-person drone-like follow camera, 17 m behind and 8.5 m above the player (10 / 5 character-heights at 1.7 m), pitch fixed ~26.6 degrees down, yaw-only orbit via right stick (max 135 deg/s, 0.1 s input ramp), follow smoothing ~0.2 s time constant, look-ahead <= 1.5 m in movement direction scaled by speed, vertical FOV 50 degrees. No camera collision/occlusion handling this slice — accepted limitation, including clipping into the south town geometry near the boundary when walking south (the golden path runs north away from it; spawn is placed so frame 1 is clear). Interactible readability is achieved via oversized props, not camera changes.

Out of scope: combat encounters and enemy AI; special movement abilities (double-jump, crouch/crawl, i-frame dodge, dash gap-closer, cooldowns) and variable jump height; character swapping; audio of any kind; cutscenes (story conveyed via environment placement only); RPG-style incremental progression; additional interactibles or POIs; interiors (waystation is an open-air terrace); water simulation and swim systems; fall damage; death/respawn system; camera collision, pitch orbit, auto-recenter, contextual lean-in; streaming/chunking beyond static mesh merging; invisible walls anywhere; a second route to the ledge; using the interior stream as a boundary (wade-anywhere rule — future water boundaries must be river-class).

Constraints: maintain the performance target defined in specs/001-3d-adv-game/spec.md FR-005 (reference, do not restate) and the slice performance budget in docs/map-designer-agent/slice-map-size-recommendation.md section 3.5 (reference, do not restate); Xbox controller input per 001 FR-004; single-player only; all assets original and Apache-2.0 clean per the constitution (named existing titles are tone references only — no derived assets); art direction and visual grammar per docs/concept-artist-agent/loop-storyboard-notes.md (3DS/Wii-era cartoon JRPG style, vibrant colors, caricatured proportions, restrained effects); path length floor ~125 m (no further shortening — readability lower bound).
```

## 4. Explicit out-of-scope summary (for spec review)

Combat/enemies, all special movement abilities and variable jump height, character swapping, audio, cutscenes, incremental RPG progression, extra POIs, interiors, water sim/swim, fall damage, death/respawn, camera collision/pitch-orbit/auto-recenter/lean-in, streaming, invisible walls, second route to the ledge, stream-as-boundary. Rationale: YAGNI (constitution Principle V) — this slice proves the loop with exactly one interactible; 001 already proved the combat input path.

## 5. Open items for the owner (status after Map Designer v2)

1. **RESOLVED — movement-speed assumptions**: DECIDED by the Game Feel Specialist (`docs/game-feel-specialist-agent/slice-feel-targets.md` §1/§3).
2. **RESOLVED — game-feel consultation**: completed; all feel numbers pinned.
3. **RESOLVED — walk pacing**: path shortened to ~125 m (ruling 5).
4. **RESOLVED — Map Designer re-derivation**: v2 delivered — bowl 150×160 m (2.4 ha), path 125.4 m verified, margins verified arithmetically, spawn re-placed, layout SVG updated. Map doc, layout sketch, game-feel doc, and this handoff now agree.
5. **RESOLVED — exact spawn point**: fixed in the v2 layout sketch (frame-1 camera clear of the town band).
6. **OPEN — playtest validation** (first playable): walk pacing, jump-arc readability at 17 m, activation-beat strength, **ford-stone collision tolerance** (≤0.7 m gaps at full walk speed — Map Designer v2 flag). Validation only — does not reopen decisions (ruling 11).
7. **OPEN — interactible-signature style guide ownership**: deferred to the Art Director when a second interactible type appears.
8. **OPEN — backdrop ring budget**: if the Iris Xe budget gets squeezed, first lever is backdrop LOD/fog distance, not slice size (ruling 6; v2 notes ~20% geometry headroom).
9. **STANDING CONSTRAINT — path length floor**: no shortening below ~125 m path (ruling 5); **standing rule — future water boundaries must be river-class** (ruling 8).

---

*All content original, authored for this repository (Apache-2.0). This handoff records studio-session iteration 1 outputs; it does not modify any Spec Kit artifact.*
