# Slice Map Size Recommendation — Town-Outskirts Loop Slice (Iteration 1) — **v2**

**Role:** Map Designer (studio session, iteration 1)
**Request:** AI Director — re-derive the slice layout at the DECIDED game-feel numbers.
**Status:** **v2, clean overwrite superseding v1** (owner-approved; v1 not yet consumed by `/speckit-specify`). v1 figures replaced: 160 m path → **125 m**; 3–4 m stream → **2.5 m wadeable**; 200 m N–S bowl → **160 m**; river margin 2× → **3.0×**; spawn re-placed. No amendment log — this document is the current recommendation.
**Authoritative feel numbers:** `docs/game-feel-specialist-agent/slice-feel-targets.md` §1 and §3 (DECIDED list) — adopted here without clarification flags. Context sources `docs/concepts/concept-01.md` and `docs/concept-artist-agent/loop-storyboard-notes.md` remain **non-authoritative context**; the director's consultation requests govern.
**Companion sketch:** `images/map-designer-agent/slice-map-layout.svg` (v2, same numbers, 4 px = 1 m).

---

## 1. Assumptions / adopted DECIDED numbers

| Quantity | Value | Source |
|---|---|---|
| Player character height | **1.7 m** | Game-feel DECIDED #1 (CONFIRM) |
| Camera | **17 m back / 8.5 m up, pitch fixed 26.6° down, yaw-only orbit, vFOV 50°**; character reads **~69 px tall at 720p** | Game-feel DECIDED #1 |
| Walk speed | **2.0 m/s** (director ruling: not raised) | Game-feel DECIDED #2 |
| Run speed (sustainable indefinitely) | **5.0 m/s** | Game-feel DECIDED #2 |
| Jump | **Fixed impulse, height 1.2 m, gravity 22 m/s²** (v₀ ≈ 7.27 m/s), **airtime ~0.66 s**, horizontal **~3.3 m at run / ~1.3 m at walk**; **air speed magnitude locked at takeoff**, direction steerable; coyote 0.12 s, buffer 0.15 s; no variable jump height | Game-feel DECIDED #3 |
| Path length | **~125 m along path, straight-line ~105–115 m**; traversal **~25 s run / ~63 s walk** | Game-feel DECIDED #4 |
| Stream | **2.5 m wide, wadeable anywhere at 1.0 m/s** (~0.6 m deep, banks walkable-out both sides); ford = stepping stones on path, **gaps ≤ 0.7 m, walkable at full walk speed without jumping**; run-jump clears stream as fast line | Game-feel DECIDED #5 (director ruling: wade-anywhere honors no-invisible-walls; deep-water/push-back rejected) |
| River boundary | **10 m wide, water −2 m, steep rocky banks, blocked at visible bank edge, no swim** | Game-feel DECIDED #5 |
| Boundary margins | **Cliff 10× jump height, ledge 5.8×, river 3.0× max jump distance**; re-verify at each future ability unlock | Game-feel DECIDED #10 |
| Spawn orientation | Player **faces the waystation, camera behind** (panel-1 composition fires on frame 1); exact spawn point ± a few meters is Map Designer's | Game-feel DECIDED #9 / OPEN #5 |
| Accepted limitation | **No camera collision this slice** — camera clips into south town geometry near the boundary; golden path runs north away from it | Game-feel DECIDED #1 / Concern #4 |
| Lift ride | 1.0 m/s, 0.5 s ease-in/out both ends, **~7–8 s total**, player parented, step off anytime, **no fall damage** | Game-feel DECIDED #8 |
| Interact | Range 2.5 m from valve center, single press, no control lock, auto-spinning valve; in-range cue = ring pulse + button glyph | Game-feel DECIDED #6 |

All jump distances below are **exact** (air speed locked at takeoff), so every margin in §3.2 is verifiable arithmetic, not estimation.

## 2. The numbers (v2 recommendation)

| Dimension | v2 value | v1 (superseded) |
|---|---|---|
| **Playable slice area** | **150 m (E–W) × 160 m (N–S) ≈ 2.4 ha**, one connected bowl | 150 × 200 m ≈ 3.0 ha |
| **Spawn → waystation** | **~106 m straight-line** (spawn (75, 132) → terrace center (67, 26); ~100 m to the near terrace edge); **~125 m along the walkable path** | 130 m / ~160 m |
| **Expected traversal time** | **~25 s at run, ~63 s at walk** (path 125.4 m ÷ 5.0 / 2.0 m/s) | ~32 s / ~80 s |
| **Spawn placement** | **(75, 132)**, facing north toward the waystation; camera on frame 1 sits at y ≈ 149, **just clear of the town band (y 150–160)**; ~28 m inside the south boundary | (75, 182) in a 200 m bowl |
| **Waystation terrace footprint** | **14 m × 12 m** at cliff base (x 60–74, y 20–32) — **unchanged**; boiler Ø 3 m × 4 m tall (oversized), lift platform 3 × 3 m | same |
| **Valve position** | Far side of boiler; **~14 m walk around (~7 s at walk)** — unchanged; cyan signature ring, interact range 2.5 m | same |
| **Lift ledge height** | **+7 m** above floor; ride **~7–8 s** with 0.5 s ease-in/out | +7 m, ~7 s |
| **Cliff-top boundary** | **+12 m**, west + north edges — unchanged | same |
| **River boundary** | East edge, **10 m wide, water −2 m** — width unchanged, **margin now 3.0× max jump distance** (was 2×) | 10 m, 2× margin |
| **South boundary** | Town wall/hedgerow + rooftops, band **y 150–160** | y 188–200 |
| **Interior stream** | **2.5 m wide** (y 60–62.5), cliff → river; **wadeable anywhere at 1.0 m/s**; **ford on the path at x ≈ 74–76** (stones, gaps ≤ 0.7 m, full walk speed); **run-jump (3.3 m) clears it as the fast line** | 3–4 m, walkable only at ford |
| **Content density** | **Exactly 1 interactible**; ~6–10 set-dressing props; forward rule: one POI per ~100–125 m of path | 1 per 100–150 m |

## 3. Rationale, number by number (v2)

### 3.1 Area size: 150 × 160 m — re-derived, not just shortened
- **Why the bowl shrank N–S (200 → 160 m):** in v1 the extra ~40 m of southern bowl existed only to make the path long enough. With path length DECIDED at ~125 m, that area would be empty wander-space with no content — a YAGNI violation. The re-derived bowl contains exactly what the slice needs: spawn vista, ~125 m winding path with the stream beat, waystation terrace, lift + ledge, four visible boundaries — with breathing room. E–W stays 150 m: it is the wander axis (exploration-first pillar) and sets the cliff-to-river boundary separation.
- **Loop pacing.** ~25 s at run / ~63 s at walk per replay. This adopts the game-feel assessment (Q2): a prove-the-loop slice is replayed dozens of times by reviewers, and at a fixed 17 m drone distance with no camera collision a long traversal has zero visual variety — monotony amplifies over distance. Note this is exactly the mitigation v1 §5.3 recommended (shorten the path, don't raise walk speed); the director ruled walk speed stays 2.0 m/s.
- **POI readability re-check against my own v1 bounds — confirmed inside both.** v1 bounds: the POI loses the traversal beat under **~100 m** straight-line and stops reading as a *destination* beyond **~150–180 m**. The DECIDED straight-line is **~105–115 m**; the re-derived layout puts the waystation center at **106.3 m** from spawn — inside both bounds. Angular check at 720p (vFOV 50° → 14.4 px/deg): the ~10 m lift tower reads **~78 px** tall and the 4 m boiler **~31 px** at 106 m — the POI reads *larger than the 69 px player character* on frame 1. **Caveat flagged in §5:** measured to the *near terrace edge* the distance is ~100.3 m, exactly at my lower bound; the traversal beat is carried by the 125 m path (25 s at run), not the straight-line, so the beat is intact — but any further shortening would breach the bound.
- **YAGNI.** 2.4 ha is approximately the smallest bowl that contains all slice beats with wander room; every hectare must justify itself with content, and this slice has exactly one interactible by directive.

### 3.2 Sequence-break verification with the DECIDED jump numbers (director ruling)
Jump: height 1.2 m, airtime 0.66 s, run-jump 3.3 m, walk-jump 1.3 m, air speed locked at takeoff (distances exact). All gates are visible natural terrain — no invisible walls:

| Gate | Dimension | vs. jump height 1.2 m | vs. run-jump 3.3 m | vs. walk-jump 1.3 m | vs. future double-jump (~2.4 m) |
|---|---|---|---|---|---|
| **Cliff top** (W + N edges) | +12 m | **10.0×** | n/a (vertical) | n/a | 5.0× — still safe |
| **Lift ledge** | +7 m | **5.8×** | n/a (vertical) | n/a | 2.9× — still safe |
| **River** (E edge) | 10 m wide + 2 m drop, blocked at visible bank edge | n/a | **3.0×** (10 ÷ 3.3) | 7.6× | n/a (horizontal) |
| **Stream** (interior — **not a gate**) | 2.5 m wide, wadeable | n/a | **1.3× — intentionally clearable** (fast line, ~0.8 m margin) | **0.5× — fails by >1 m** (clean separation) | n/a |

- Height-based margins (cliff, ledge) are **unchanged** from v1 because jump *height* is unchanged — only horizontal distances changed, which is why the river margin *improved* (2× → 3.0×) at the same 10 m width.
- The ledge remains unreachable from any terrain in the bowl: the only high ground is the cliff top itself, which is the boundary. Air speed locked at takeoff means no mid-air acceleration can extend a jump — the margin math cannot be silently broken by air control (game-feel Q4 pin).
- The stream is deliberately **inside** the run-jump envelope: it is a route-choice beat, not a wall (see §3.4). It can never serve as a boundary — see §5.
- Standing rule retained: re-verify all margins at each future ability unlock (double-jump, vertical dash).

### 3.3 Spawn placement and the accepted camera limitation
- Spawn fixed at **(75, 132)**: bowl-centered E–W (cliff at x 15, river at x 138), facing north toward the waystation so the panel-1 composition (POI on skyline, path as leading line, town rooftops behind) **fires on frame 1** with the camera behind the player.
- Frame-1 camera position: 17 m behind spawn → y ≈ 149, **just clear of the town band at y 150–160**. The accepted no-camera-collision limitation (camera clips into town geometry when the player walks south) is therefore minimized on frame 1 and only appears if the player deliberately walks backward toward town; the golden path runs north away from it. Documented as accepted, per game-feel Concern #4.

### 3.4 The stream beat under the DECIDED rules — route choice, not a gate
The retuned jump (3.3 m run-jump) forced the stream retune (3–4 m → 2.5 m); at 3–4 m the beat would be dead. Under the director's wade-anywhere ruling the beat now offers **three lines**, all honoring no-invisible-walls:
1. **Wade anywhere at 1.0 m/s** (~0.6 m deep, banks walkable-out both sides) — the slow line, always available, never an invisible wall.
2. **Ford on the golden path** — stepping stones, flat tops ~+0.2 m above water, **gaps ≤ 0.7 m, walkable at full 2.0 m/s walk speed without jumping** — the fast *walk* line (visible on approach).
3. **Run-jump (3.3 m) clears the 2.5 m stream** with ~0.8 m margin — the fast *line* overall (~0.7 s vs ~2.5 s wading).

Design-intent change from v1 flagged honestly: the stream no longer *tests* jump skill as a gate (walk jump fails by >1 m, but wading bypasses everything); it now teaches and rewards the jump via speed. This is the director's ruling, adopted. Map-side consequence: stone placement at the path crossing (x ≈ 74–76 m) must have forgiving collision — game-feel's coyote time (0.12 s) and jump buffer (0.15 s) pins support chaining the ford.

### 3.5 Waystation, valve, ledge, lift — unchanged, re-confirmed
Terrace 14 × 12 m at the cliff base (x 60–74, y 20–32), boiler Ø 3 m × 4 m, valve on the far side with ~14 m walk-around (~7 s at walk), interact range 2.5 m, ledge +7 m, lift 3 × 3 m. None of these derive from path length or jump distance, so the game-feel retune leaves them untouched (game-feel CONFIRM rows agree). Oversized props remain the map-side readability mitigation — contextual camera lean-in is **rejected this slice** by director ruling, so props carry the interact beat at 17 m. Lift ride is now ~7–8 s with 0.5 s ease-in/out, player parented, step-off anytime, no fall damage — terrace sizing unaffected.

### 3.6 Performance budget (Intel Iris Xe, 720p, 45 fps, AA off) — unchanged caps, more headroom
- Caps **unchanged** from v1 §3.5: ≤ **120k triangles** including the low-poly backdrop ring, ≤ **150 draw calls**, static geometry merged into ~4–8 chunked meshes, fog cutoff ~**260 m**, blob shadows only, restrained diegetic effects (game-feel Q6 chain: needle sweep, 6–8 steam puffs, one 0.4 s pressure ring, lift emissive strip — ~10 particles + one ring quad, negligible).
- **The v2 bowl is smaller (2.4 ha vs 3.0 ha) and the path shorter (125 m vs 160 m)** — playable geometry drops roughly 20%, so the same caps now carry more headroom. First lever if a build ever exceeds budget remains **backdrop LOD / fog distance, not slice size**.
- **Fog/backdrop check from the new spawn and ledge positions:** farthest in-slice views are now *shorter* — spawn (75,132) → NW corner ≈ 145 m; ledge (61,15,+7 m) → SE corner ≈ **164 m**; ledge → town edge 145 m. All well inside the 260 m fog cutoff, so the backdrop ring seam stays hidden and the panel-5 vista payoff (valley, fields, airship, switchback road beyond the boundaries) is unaffected — only slightly less deep. No conflict.

### 3.7 Content density
One interactible per slice (YAGNI directive); ~6–10 non-interactible set-dressing props for environmental storytelling. Forward rule of thumb tightened to **one POI per ~100–125 m of path** (was 100–150 m), matching the DECIDED path length.

## 4. What I explicitly exclude, and why (v2)

| Excluded | Why |
|---|---|
| Additional interactibles / POIs | YAGNI directive: one interactible to prove the loop |
| Combat, enemies, audio | Out of slice scope by directive |
| Double-jump / dash / crouch affordances | Ability set this slice is walk/run + jump only; margins re-verified at each unlock |
| Interiors (waystation is an open-air terrace) | One exterior beat keeps geometry and camera problems minimal |
| Deep water / push-back current on the stream | **Rejected by director ruling** — wade-anywhere honors no-invisible-walls; push-back would feel like a wall and adds a system |
| Swim / water simulation on the river | River is blocked at the visible steep bank edge; no swim system this slice (game-feel DECIDED #5) |
| Variable jump height | Explicitly decided against this slice (game-feel DECIDED #3) — fixed full-height impulse keeps the one jump beat decidable |
| Camera collision, pitch orbit, contextual lean-in | Accepted limitation / deferred / rejected this slice (game-feel OPEN #2) |
| Death / respawn / out-of-bounds system | None this slice (game-feel DECIDED #9) — the bounded bowl with visible terrain boundaries makes it unreachable; stated so the spec writer doesn't invent one |
| Death plane, fall damage | No damage system exists this slice — stated explicitly rather than implied |
| Invisible walls anywhere | Owner's rule; all four boundaries are visible terrain |
| A second route to the ledge | Would leak the reward gate (sequence-break) |
| Stream as a boundary in future slices | Wade-anywhere ruling means water boundaries must be river-class — see §5 |

## 5. Open questions and concerns for the director (v2)

1. **Readability lower bound is touched at the near terrace edge.** Straight-line to waystation *center* is 106.3 m (inside my 100–180 m bounds); to the *near terrace edge* it is ~100.3 m — exactly at the lower bound. The traversal beat is intact (125 m path, 25 s at run) and the POI reads at ~78 px tower height, but **any further path shortening would breach my readability bound** — flag if anyone proposes going below ~125 m path.
2. **Wade-anywhere permanently disqualifies the stream as a boundary.** Future slices needing a water boundary must use river-class geometry: **≥ ~10 m wide (3.0× max jump distance) with a visible bank edge**. Noted here so no future layout repeats the v1 stream-as-obstacle framing.
3. **Camera clipping at the south boundary is real and accepted.** Spawn is placed so the frame-1 camera (y ≈ 149) is just clear of the town band (y 150–160); walking south clips the camera into town geometry. Golden path runs north away from it. Must be documented in the spec (game-feel Concern #4).
4. **Ford stone collision tolerance.** Gaps ≤ 0.7 m walkable at full 2.0 m/s walk speed require forgiving stone collision; game-feel's coyote (0.12 s) + buffer (0.15 s) pins support this, but the map-side stone placement (path crossing at x ≈ 74–76 m) should be playtest-validated on first playable.
5. **Resolved since v1:** walk pacing (director adopted shorten-path-don't-raise-walk — exactly v1 §5.3's recommendation); interact-beat camera distance (lean-in rejected; oversized props carry readability); stream width (retuned to 2.5 m, forced by the gravity change); river margin (improved to 3.0× at unchanged width).
6. **All feel numbers are pre-playtest targets.** First playable should *validate* (not reopen) walk pacing, jump-arc readability at 17 m, and activation-beat strength; exact spawn point ± a few meters remains adjustable without affecting any ratio in this document.
7. **No conflict found in re-derivation:** terrace placement is driven by the cliff boundary (unchanged); boundary separations are 150 m E–W (unchanged) and 160 m N–S (was 200 m); backdrop ring visibility from the new spawn/ledge positions is slightly *better* (shorter distances, same fog cutoff); the smaller bowl reduces geometry against an unchanged performance cap.

---

*All content original, authored for this repository (Apache-2.0). v2 supersedes v1 cleanly per owner approval; feel numbers adopted from `docs/game-feel-specialist-agent/slice-feel-targets.md` §1/§3 (DECIDED). This document recommends map dimensions only — anything belonging in `specs/**` must go through `/speckit-specify` run by the owner.*
