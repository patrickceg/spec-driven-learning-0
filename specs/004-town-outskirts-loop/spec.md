# Feature Specification: Town Outskirts Exploration Loop

**Feature Branch**: `004-town-outskirts-loop`

**Created**: 2026-12-27

**Status**: Draft

**Input**: User description: "Feature: Town Outskirts Exploration Loop — the next playable slice on top of specs/001-3d-adv-game.

Prove the core exploration loop in one small bounded area at the outskirts of a town: the player sees a point of interest in the distance, traverses to it, completes one challenge, and receives an immediate visible reward that opens progression.

AUTHORITATIVE SOURCES (reference, do not restate their tables):
- Dimensions, boundaries, layout: docs/map-designer-agent/slice-map-size-recommendation.md (v2) and images/map-designer-agent/slice-map-layout.svg (v2). Its §3.5 performance budget remains a design reference only — performance validation is exempt this slice (see Clarifications).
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

Constraints: Xbox controller input per 001 FR-004 (input mapping only — connection-lifecycle prompts are not inherited, see Clarifications); single-player only; all assets original and Apache-2.0 clean per the constitution (named existing titles are tone references only — no derived assets); art direction and visual grammar per docs/concept-artist-agent/loop-storyboard-notes.md (3DS/Wii-era cartoon JRPG style, vibrant colors, caricatured proportions, restrained effects); path length floor ~125 m (no further shortening — readability lower bound)."

## Clarifications

### Session 2026-12-27

- Q: When the player is riding the lift (parented moving platform) and presses the jump button, what should happen? → A: Jump works normally. The lift's vertical velocity is added to the jump (player can jump higher relative to the ground when on an ascending lift). Lift influence is validated via unit test only (no end-to-end test extension).
- Q: Does the controller disconnect/reconnect prompt requirement from 001 FR-004 carry forward to this slice? → A: Yes, inherit full FR-004 (including the reconnect prompt).
- Q: After the valve is activated and the lift rises to the ledge, what is the lift's long-term behavior — can the player ride it back down or call it back if they miss it? → A: One-shot lift: it rises once on activation and stays at the top; the player descends from the ledge by walking or jumping off (no fall damage this slice); there is no call button or return trip.
- Q: If the player reloads the page or restarts the session after activating the valve, should the slice's progress (valve turned, lift at the top) persist, or reset to the initial state? → A: No persistence: reloading resets all slice state — the player respawns at the spawn point with the valve unturned and the lift at the bottom.

### Session 2026-12-27 (scope exemption — supersedes the connect/disconnect and reload answers above)

- Q: Does 004 inherit 001 FR-004's controller connection-lifecycle behavior (no-pad connect prompt, mid-session disconnect/reconnect prompt) and its validations? → A: No. FR-003 inherits 001 FR-004 input mapping only; connection-lifecycle prompts and their validations are out of scope for this slice.
- Q: Is reload-reset behavior a specified, validated requirement? → A: No. FR-028 is removed; reload reset is inherent to the in-memory design but is not specified or validated this slice. Save/persistence systems remain out of scope via FR-024.
- Q: Are performance target validations required (001 FR-005 target, map-doc §3.5 budget, SC-005)? → A: No. FR-019 and SC-005 are removed; the map-doc §3.5 budget remains a design reference only (research.md R10), with no frame-rate validation this slice.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Spawn and See the Point of Interest (Priority: P1)

The player spawns near the town edge, facing the waystation with the camera behind them, and can see one distinct point of interest in the distance — a broken steam-powered lift at a cliffside waystation. The panel-1 composition fires on frame 1 without player input.

**Why this priority**: This is the hook of the entire loop — the player must see the goal before they can pursue it. Without this, the slice has no direction.

**Independent Test**: Can be fully tested by loading the slice and verifying the frame-1 camera composition shows the waystation lift tower (~78 px at 106 m distance, 720p/vFOV 50°) and boiler (~31 px), both larger than the player character (~69 px).

**Acceptance Scenarios**:

1. **Given** the slice is loaded, **When** the player takes no input, **Then** the frame-1 camera shows the waystation in the distance with the lift tower and boiler clearly visible.
2. **Given** the player is at spawn, **When** they look around with the right stick, **Then** the yaw-only orbit works (max 135 deg/s) and the waystation remains identifiable.

---

### User Story 2 - Traverse the Path to the Waystation (Priority: P1)

The player moves with the Xbox controller analog stick (walk/run, camera-relative) and single jump along the ~125 m path, including one stream-crossing beat. The stream is 2.5 m wide, wadeable anywhere at 1.0 m/s, with a stepping-stone ford on the path (gaps ≤ 0.7 m, walkable at full walk speed without jumping). A run-jump (~3.3 m) clears the stream as the fast line. No invisible walls anywhere.

**Why this priority**: Traversal is the core of the exploration loop — the player must be able to move through the space and overcome the one obstacle (the stream) to reach the interactible.

**Independent Test**: Can be fully tested by spawning the player and walking/running/jumping the full ~125 m path to the waystation terrace, including crossing the stream via ford (walk) or run-jump.

**Acceptance Scenarios**:

1. **Given** the player is at spawn, **When** they hold the left stick forward, **Then** the character walks at 2.0 m/s (camera-relative).
2. **Given** the player is walking, **When** they fully deflect the left stick, **Then** the character transitions to run at 5.0 m/s.
3. **Given** the player approaches the stream on foot, **When** they walk into it, **Then** they wade across at 1.0 m/s (no invisible wall).
4. **Given** the player is on the stepping-stone ford, **When** they walk across at full walk speed, **Then** they cross without jumping (gaps ≤ 0.7 m are walkable).
5. **Given** the player is at the stream's edge at run speed, **When** they jump, **Then** they clear the 2.5 m stream (~3.3 m horizontal jump distance).
6. **Given** the player jumps, **When** they are airborne, **Then** air speed magnitude is locked at takeoff (stick steers direction only); coyote time is 0.12 s; jump input buffer is 0.15 s.

---

### User Story 3 - Interact with the Valve (Priority: P1)

At the waystation the player finds one interactible device — boiler, steam pipes, pressure gauge — drawn with caricatured/oversized props so it reads at the drone camera distance at 720p. The valve is visible with a cyan signature ring on the far side of the boiler, so reaching it requires a short walk around the device (~14 m, no pixel-hunting). Interact range is 2.5 m, single button press, no control lock (the valve wheel auto-spins ~1.0 s and activation completes even if the player walks away); in-range cue is the ring pulsing plus one button glyph, no text. The challenge: turn the valve.

**Why this priority**: This is the "challenge" beat of the loop — the player must identify and interact with the one interactible to trigger the reward.

**Independent Test**: Can be fully tested by walking the player to the valve (around the boiler, ~14 m), entering interact range (2.5 m), and pressing the interact button once.

**Acceptance Scenarios**:

1. **Given** the player approaches the waystation device, **When** they come within 2.5 m of the valve, **Then** the cyan signature ring pulses and one button glyph appears (no text).
2. **Given** the player is in interact range of the valve, **When** they press the interact button once, **Then** the valve wheel auto-spins (~1.0 s) and activation completes even if the player walks away (no control lock).
3. **Given** the player is at the waystation, **When** they look at the device, **Then** the boiler, steam pipes, and pressure gauge are drawn with caricatured/oversized props readable at the drone camera distance.
4. **Given** the player approaches from the front of the boiler, **When** they look around, **Then** the valve with its cyan signature ring is visible on the far side (~14 m walk around the device).

---

### User Story 4 - Receive the Reward and Open Progression (Priority: P1)

Turning the valve triggers the decided activation chain (gauge needle sweeps red to green, 6-8 steam puffs, one 0.4 s cyan pressure-burst ring at the boiler base, then the lift rises). The lift is a moving platform at 1.0 m/s with 0.5 s ease-in/ease-out — the player is parented to it, keeps control throughout, can step off anytime, no cutscene, no fall damage this slice — and reaches a previously unreachable ledge (+7 m, ~7-8 s ride) with a vista (valley, fields, river, airship, switchback road as the visible way onward). The reward is immediate, visible, and opens progression; the reward is a place, not a popup.

**Why this priority**: This is the payoff of the loop — the immediate visible reward that opens progression and gives the player a reason to continue.

**Independent Test**: Can be fully tested by activating the valve and observing the full activation chain through to the lift ride reaching the ledge.

**Acceptance Scenarios**:

1. **Given** the valve has been activated, **When** the activation chain plays, **Then** the gauge needle sweeps red to green, 6-8 steam puffs emit, one 0.4 s cyan pressure-burst ring appears at the boiler base, and the lift rises.
2. **Given** the player is on the lift, **When** it rises at 1.0 m/s with 0.5 s ease-in/ease-out, **Then** the player is parented to the platform, keeps control throughout, and can step off anytime.
3. **Given** the lift reaches the top (~7-8 s ride), **When** the player steps off, **Then** they are on a previously unreachable ledge +7 m above the floor with a vista (valley, fields, river, airship, switchback road).
4. **Given** the player rides the lift, **When** they are on the platform, **Then** no cutscene plays and no fall damage applies.
5. **Given** the lift has reached the top, **When** the player wants to return down, **Then** the lift stays at the top with no call option and the player descends by walking or jumping off the ledge (no fall damage).

---

### Edge Cases

- **What happens when the player walks south toward the town boundary?** → The camera clips into the south town geometry (accepted, documented limitation — no camera collision this slice). The golden path runs north away from this; spawn is placed so frame 1 is clear.
- **What happens when the player tries to leave the bowl?** → All boundaries are visible natural terrain (cliff top +12 m west/north, river 10 m wide at -2 m east, town wall/rooftops south) and are unreachable with the current ability set (verified margins: cliff 10.0× jump height, ledge 5.8×, river 3.0× max jump distance). There are no invisible walls.
- **What happens when the player falls off the lift mid-ride?** → The player can step off anytime; no fall damage this slice. There is no death/respawn/out-of-bounds system.
- **What happens when the player tries to jump the stream at walk speed?** → The walk jump covers ~1.3 m horizontal, which does not clear the 2.5 m stream. The player wades across at 1.0 m/s instead.
- **What happens when the player jumps while on the lift?** → Normal jump physics apply; the lift's vertical velocity is added to the jump velocity (an ascending lift boosts jump height relative to the ground). The player leaves the platform's parenting after jumping. Validated via unit test only.
- **What happens when a future ability unlock could reach a boundary?** → Boundary margins MUST be re-verified at each future ability unlock (standing rule).
- **What happens if the player misses the lift or wants to return from the ledge?** → The lift is one-shot: it rises once on activation and stays at the top, with no call button or return trip. The player descends from the ledge by walking or jumping off (no fall damage this slice, no death/respawn system).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a playable area of approximately 150 m × 160 m (2.4 ha) as one connected bowl at the outskirts of a town.
- **FR-002**: System MUST spawn the player near the town edge facing the waystation, with the frame-1 camera composition showing the waystation lift tower and boiler as the distinct point of interest.
- **FR-003**: System MUST support Xbox controller input for movement (analog stick walk/run, camera-relative) and single jump, per specs/001-3d-adv-game FR-004 (input mapping only — connection-lifecycle prompts, including the reconnect prompt on mid-session disconnect, are not inherited this slice; see Clarifications).
- **FR-004**: System MUST implement character movement at walk 2.0 m/s and run 5.0 m/s (sustainable indefinitely), with stick radial deadzone 0.15, linear mapping, full deflection = run.
- **FR-005**: System MUST implement camera-relative movement with ground acceleration 25 m/s², deceleration 35 m/s², and instant direction reversal.
- **FR-006**: System MUST implement a single jump with fixed full-height impulse: height 1.2 m, gravity 22 m/s², airtime ~0.66 s, horizontal distance ~3.3 m at run / ~1.3 m at walk, air speed magnitude locked at takeoff (stick steers direction only), coyote time 0.12 s, jump input buffer 0.15 s. No variable jump height this slice.
- **FR-007**: System MUST include one stream crossing on the path: a 2.5 m wide stream, wadeable anywhere at 1.0 m/s, with a stepping-stone ford on the path (gaps ≤ 0.7 m, walkable at full walk speed without jumping). A run-jump (~3.3 m) clears the stream as the fast line.
- **FR-008**: System MUST have no invisible walls anywhere; all boundaries are visible natural terrain (cliff top +12 m along west/north, river 10 m wide at -2 m along east, town wall and rooftops along south).
- **FR-009**: System MUST place the waystation terrace (14 × 12 m) at the cliff base, approximately 125 m along the path from spawn (106 m straight-line to terrace center; ~25 s at run, ~63 s at walk).
- **FR-010**: System MUST provide one interactible device at the waystation — boiler, steam pipes, pressure gauge — drawn with caricatured/oversized props readable at the drone camera distance at 720p.
- **FR-011**: System MUST place the valve with a cyan signature ring on the far side of the boiler, requiring a short walk around the device (~14 m), with interact range 2.5 m, single button press, no control lock (valve wheel auto-spins ~1.0 s; activation completes even if the player walks away).
- **FR-012**: System MUST display an in-range cue as the ring pulsing plus one button glyph, with no text.
- **FR-013**: System MUST trigger the activation chain on valve turn: gauge needle sweeps red to green, 6-8 steam puffs, one 0.4 s cyan pressure-burst ring at the boiler base, then the lift rises.
- **FR-014**: System MUST implement the lift as a moving platform at 1.0 m/s with 0.5 s ease-in/ease-out, parenting the player to it while keeping control throughout, allowing step-off anytime, with no cutscene and no fall damage. When the player jumps while on the lift, normal jump physics apply and the lift's vertical velocity is added to the jump velocity (an ascending lift boosts jump height relative to the ground). Lift velocity influence on jump is validated via unit test only. The lift is one-shot: it rises once on activation and stays at the top; there is no call button or return trip, and the player descends from the ledge by walking or jumping off (no fall damage this slice).
- **FR-015**: System MUST provide a previously unreachable ledge +7 m above the floor, reached by the lift (~7-8 s ride), with a vista (valley, fields, river, airship, switchback road as the visible way onward).
- **FR-016**: System MUST implement a third-person drone-like follow camera: 17 m behind and 8.5 m above the player, pitch fixed ~26.6° down, yaw-only orbit via right stick (max 135 deg/s, 0.1 s input ramp), follow smoothing ~0.2 s time constant, look-ahead ≤ 1.5 m in movement direction scaled by speed, vertical FOV 50 degrees.
- **FR-017**: System MUST have no camera collision/occlusion handling this slice (accepted limitation, including clipping into south town geometry near the boundary when walking south).
- **FR-018**: System MUST scale walk/run animation playback with actual speed (no foot-sliding) and provide a small dust puff on landing.
- **FR-020**: System MUST be single-player only.
- **FR-021**: System MUST use only original assets that are Apache-2.0 clean per the constitution; named existing titles are tone references only — no derived assets.
- **FR-022**: System MUST follow the art direction and visual grammar per docs/concept-artist-agent/loop-storyboard-notes.md (3DS/Wii-era cartoon JRPG style, vibrant colors, caricatured proportions, restrained effects).
- **FR-023**: System MUST have no death/respawn/out-of-bounds system this slice.
- **FR-024**: System MUST NOT include: combat encounters and enemy AI; special movement abilities (double-jump, crouch/crawl, i-frame dodge, dash gap-closer, cooldowns) and variable jump height; character swapping; audio of any kind; cutscenes; RPG-style incremental progression; additional interactibles or POIs; interiors; water simulation and swim systems; fall damage; camera collision, pitch orbit, auto-recenter, contextual lean-in; streaming/chunking beyond static mesh merging; a second route to the ledge; save/persistence systems.
- **FR-025**: System MUST enforce a path length floor of ~125 m (no further shortening — readability lower bound).
- **FR-026**: System MUST re-verify boundary margins at each future ability unlock (standing rule).
- **FR-027**: System MUST NOT use the interior stream as a boundary (wade-anywhere rule); any future water boundary must be river-class (≥ ~10 m wide, ≥ 3.0× max jump distance, visible bank edge).

### Key Entities *(include if feature involves data)*

- **Player Character**: 1.7 m tall; moves with walk/run/jump; interacts with the valve; rides the lift.
- **Waystation Device**: boiler, steam pipes, pressure gauge, valve (with cyan signature ring); the single interactible.
- **Lift**: moving platform at 1.0 m/s; carries the player from the terrace to the +7 m ledge.
- **Stream**: 2.5 m wide; wadeable anywhere at 1.0 m/s; stepping-stone ford on the path.
- **Boundaries**: cliff top (+12 m, west/north), river (10 m wide, -2 m, east), town wall and rooftops (south) — all visible natural terrain, unreachable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The player can spawn, see the waystation point of interest on frame 1 without input, and identify it as the goal.
- **SC-002**: The player can traverse the ~125 m path from spawn to the waystation terrace in ~25 s at run or ~63 s at walk, including crossing the stream (via ford on foot or run-jump).
- **SC-003**: The player can find and activate the valve within interact range (2.5 m) with a single button press, with the activation chain playing immediately and visibly.
- **SC-004**: The player can ride the lift (~7-8 s) to the +7 m ledge, keeping control throughout, and see the vista that opens progression.
- **SC-006**: All boundaries remain unreachable with the current ability set (cliff 10.0× jump height, ledge 5.8×, river 3.0× max jump distance), verified arithmetically.
- **SC-007**: The frame-1 camera composition is clear of the south town geometry (no clipping on spawn).
- **SC-008**: The interactible device reads clearly at the drone camera distance (17 m) at 720p — the valve's cyan signature ring and the oversized props are identifiable without pixel-hunting.

## Assumptions

- All movement, camera, interaction, and feedback numbers are DECIDED per docs/game-feel-specialist-agent/slice-feel-targets.md sections 1 and 3 — adopted without clarification flags.
- Dimensions, boundaries, layout are per docs/map-designer-agent/slice-map-size-recommendation.md (v2) and images/map-designer-agent/slice-map-layout.svg (v2) — referenced, not restated. Its §3.5 performance budget remains a design reference only (validation exempt — see Clarifications).
- Performance validation is exempt this slice (see Clarifications, session 2026-12-27): no frame-rate validation against 001 FR-005 and no map-doc §3.5 budget validation is performed; the budget remains a design reference only.
- Xbox controller input follows specs/001-3d-adv-game FR-004 (input mapping only) — referenced, not restated.
- Art direction follows docs/concept-artist-agent/loop-storyboard-notes.md — referenced, not restated.
- All feel numbers are pre-playtest targets: the first playable validates (walk pacing, jump-arc readability at 17 m, activation strength, ford-stone collision tolerance) — it does not reopen decisions.
- Camera clipping into the south town geometry near the boundary is an accepted, documented limitation this slice (no camera collision).
- The stream can never serve as a boundary (wade-anywhere rule); future water boundaries must be river-class.
- If the performance budget gets squeezed, the first lever is backdrop LOD / fog distance, not slice size.
- Interactible readability is achieved via caricatured/oversized props with the fixed drone camera — no contextual camera lean-in this slice.
- The lift ride keeps player control (moving platform, player parented, step off anytime) — no cutscene.
- Path length floor: no further shortening below ~125 m — the near terrace edge (~100 m) already touches the lower readability bound.
