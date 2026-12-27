# Slice Map Size Recommendation — Town-Outskirts Loop Slice (Iteration 1)

**Role:** Map Designer (studio session, iteration 1)
**Request:** AI Director — concrete, defensible SIZE and SCALE recommendation for the town-outskirts prove-the-loop slice.
**Context sources:** owner's pitch `docs/concepts/concept-01.md` and concept-artist storyboard notes `docs/concept-artist-agent/loop-storyboard-notes.md` — both **non-authoritative context** per repo policy; the director's slice description in the consultation request is the governing direction. Where this note goes beyond the slice, that is my recommendation, open to correction.
**Companion sketch:** `images/map-designer-agent/slice-map-layout.svg` (top-down layout, same numbers).

---

## 1. Assumptions (stated, so they can be corrected)

| Quantity | Assumed value | Basis |
|---|---|---|
| Player character height | **1.7 m** | Humanoid; caricatured proportions (oversized head ~1/3 of height per storyboard) don't change the collision capsule much |
| Camera | **17 m behind, 8.5 m above** player | 10 and 5 character-heights × 1.7 m, per owner's camera direction |
| Walk speed | **2.0 m/s** | Analog-stick low end; typical humanoid walk |
| Run speed (sustainable indefinitely) | **5.0 m/s** | Owner: "slow run sustainable indefinitely"; brisk jog, not sprint |
| Jump height (single jump only this slice) | **1.2 m** | No double-jump/dash/crouch this slice; ~0.99 s airtime, ~4.9 m horizontal at run, ~2.0 m at walk |
| Gravity | 9.81 m/s² | Used only for the jump-arc math above |

If the game-feel specialist later tunes these, every number in §2 scales linearly — the *ratios* (margins, pacing) are the defensible part.

## 2. The numbers (the recommendation)

| Dimension | Recommendation |
|---|---|
| **Playable slice area** | **150 m (E–W) × 200 m (N–S) ≈ 3.0 hectares**, one connected bowl |
| **Spawn → waystation** | **130 m straight-line; ~160 m along the walkable path** (gentle S-curve + one stream crossing) |
| **Expected traversal time** | **~32 s at run (5 m/s), ~80 s at walk (2 m/s)** — plus a few seconds for the stream jump beat |
| **Waystation terrace footprint** | **14 m × 12 m**, carved into the cliff base; boiler Ø 3 m × 4 m tall (caricatured/oversized), lift platform 3 m × 3 m |
| **Valve position** | Far side of the boiler; reaching it is a **~14 m walk around the boiler (~7 s at walk, ~3 s at run)** — visible on approach, cyan signature ring, no pixel-hunting |
| **Lift ledge height** | **+7 m above the outskirts floor**; lift travel 7 m at ~1 m/s → **~7 s ride, player keeps control** |
| **Cliff-top boundary** | **+12 m above the floor**, cliff line along the west and north edges |
| **River boundary** | East edge, **10 m wide, water at −2 m**, steep rocky banks, full N–S length |
| **South boundary** | Town's outer edge: wall/hedgerow + rooftops (visible, establishes "outskirts") |
| **Interior stream** | One ~3–4 m wide tributary (cliff → river) crossed by stepping stones on the path; jumpable at run anywhere, walkable only at the ford — a traversal beat, **not** a boundary |
| **Content density** | **Exactly 1 interactible** (the valve/boiler) per slice; ~6–10 non-interactible set-dressing props (crates, signpost, pipe run, lift cables). Forward rule of thumb: **one POI per ~100–150 m of path** |

## 3. Rationale, number by number

### 3.1 Area size: 150 × 200 m — "big enough to prove the loop, small enough for YAGNI"
- **Loop pacing.** The core loop is *see something interesting → traverse → interact → reward vista*. The traversal leg must be long enough to feel like a journey and to let the waystation visibly grow on approach (storyboard panels 1→2), but short enough that a reviewer can replay the slice in under two minutes while iterating. 160 m of path gives **32 s at run / 80 s at walk** — a real traversal, not a corridor, and not a hike.
- **Camera readability.** At 17 m back / 8.5 m up, the player character is small on screen; the POI must read on the skyline from spawn. A waystation with a 4 m boiler and a lift tower ~10 m tall at **130 m** reads clearly as a silhouette at 720p, while still sitting *in the distance* (not looming). Much beyond ~150–180 m straight-line and the POI stops reading as a destination and starts reading as scenery; much under ~100 m and there is no traversal beat at all.
- **One connected bowl, not a corridor.** 150 m E–W gives the player room to wander off the golden path (exploration-first pillar) without needing more content: the bowl is bounded by visible terrain on all four sides, so wandering is safe and cheap. A wider map would demand more set dressing to avoid emptiness (YAGNI violation); a narrower one would feel like a tunnel.
- **YAGNI.** 3 hectares is roughly the smallest area that can contain: spawn vista, a winding path with one obstacle beat, a waystation terrace, a lift + ledge, and four visible boundaries — with breathing room. Every additional hectare would need content to justify itself, and this slice has exactly one interactible by directive.

### 3.2 Boundary placement and the sequence-break check (director ruling)
Visible natural terrain only, no invisible walls — and with this slice's ability set (1.2 m jump, ~4.9 m run-jump distance), every gate must be physically unreachable:

| Boundary | Height/width | Margin vs. current jump | Margin vs. a future double-jump (~2.4 m) |
|---|---|---|---|
| Cliff top (W + N edges) | +12 m | **10×** jump height | 5× — still safe |
| Lift ledge | +7 m | **5.8×** jump height | 2.9× — still safe |
| River (E edge) | 10 m wide + 2 m drop | **2×** max run-jump distance (4.9 m), and the drop makes it worse for the player | n/a (horizontal) |
| Town edge (S) | Wall/hedgerow + buildings | Solid occluders, not jumpable surfaces | n/a |

The 12 m / 7 m heights are deliberate **forward-compat margin**: the owner's movement spec includes double-jump and vertical dash *later*. Margins are re-verified at each ability unlock (this is storyboard open-question #6 — the panels only *claim* the cliff reads as too high; these numbers make it true). The ledge at +7 m also cannot be reached from any terrain within the bowl: the only high ground is the cliff top itself, which is the boundary.

The interior stream (3–4 m) is intentionally **inside** the jump envelope at run (~4.9 m) — it is a traversal beat, not a wall — but marginal at walk (~2.0 m), so the stepping-stone ford on the path is the walkable route. This gives the slice one movement-skill moment without gating anything.

### 3.3 Waystation footprint: 14 × 12 m terrace
- Sized so the **interact beat reads at drone distance**: boiler Ø 3 m × 4 m tall, gauge and valve wheel caricatured oversized (valve wheel ~1.2 m diameter). This directly addresses the concept artist's open question #1 — at a strict 17 m camera distance, realistically-sized props would be a few pixels at 720p; oversized props are the map-side half of that fix (the other half — contextual camera lean-in — belongs to camera/UX).
- The **~14 m walk around the boiler** to the far-side valve (~7 s at walk) satisfies the director's "short walk around, no pixel-hunting": the valve is visible with its cyan signature ring from the terrace entrance, but the boiler body means the player physically circles the device — a tiny spatial puzzle that proves place-making without a second interactible.
- 14 × 12 m is also just big enough for the lift platform (3 × 3 m), pipe runs, and 2–3 set-dressing props without the terrace feeling cramped or empty.

### 3.4 Ledge height +7 m and lift ride ~7 s
- +7 m is high enough to be **unreachable by jump (5.8× margin)** and to give a genuine *vista* payoff (panel 5: valley, fields, airship, switchback road) — at +7 m the player sees over the immediate bowl into the backdrop.
- Low enough that the lift ride is **~7 s at 1 m/s** — short enough to keep player control and not brush against the no-cutscenes pillar (storyboard open question #3), long enough to feel like a machine doing work.

### 3.5 Performance budget (Intel Iris Xe, 720p, 45 fps, AA off)
The whole 3 ha slice is visible at once from both the spawn vista and the ledge vista, so the budget must cover **full-slice visibility**, not streaming:

- **Triangles:** ≤ **120k** for the entire slice including a low-poly backdrop ring (valley/fields/airship/switchback road *outside* the boundaries, non-playable scenery for the panel-5 payoff). Playable geometry itself should be ≤ ~80k.
- **Draw calls:** ≤ **150**; static geometry merged into ~4–8 chunked meshes by material.
- **Draw distance / fog:** ~**260 m** fog cutoff — just past the farthest in-slice view (spawn → north cliff ≈ 200 m), hiding the backdrop seam.
- **Shadows:** blob/projected blob shadows only (3DS-era style supports this and it is nearly free); no realtime shadow maps.
- **Effects:** restrained steam puffs (~3 particles) at activation, per the effects rule — negligible cost.
- **Why this size fits:** 3 ha of flat-shaded, low-poly, caricatured geometry (the chosen 3DS/Wii-era style) lands comfortably inside these budgets on Iris Xe at 720p. The style choice is itself the performance strategy (owner's pitch); the map size is chosen so that *one* un-streamed visibility set stays inside budget. If a playtest build exceeds budget, the first lever is **backdrop LOD / fog distance, not slice size** — shrinking the slice would break the pacing numbers in §3.1.

### 3.6 Content density
One interactible per ~100–150 m of path is the forward rule of thumb this slice establishes: 160 m of path, one POI, plus light set dressing for environmental storytelling (a broken crate, an old signpost, a disconnected pipe run hinting the lift's history). No enemies (none this slice, and per the owner's lore rule any future enemies need a lore reason to be here), no audio, no NPCs.

## 4. What I explicitly exclude, and why

| Excluded | Why |
|---|---|
| Additional interactibles / POIs | YAGNI directive: one interactible to prove the loop |
| Combat, enemies, audio | Out of slice scope by directive |
| Double-jump / dash / crouch affordances (ledges at 2–3 m, dash gaps, crawlspaces) | Ability set this slice is walk/run + jump only; building affordances for absent abilities is speculative work |
| Interiors (waystation is an open-air terrace) | One exterior beat keeps geometry and camera problems minimal |
| Water simulation on the river/stream | Flat shaded planes with a simple flow texture read fine at drone distance and cost ~nothing on Iris Xe |
| Vegetation beyond simple low-poly clumps / billboards | Density would fight both YAGNI and the triangle budget |
| Streaming / chunking beyond static mesh merging | Whole slice is one visibility set at 3 ha; streaming is premature |
| Invisible walls anywhere | Owner's rule; all four boundaries are visible terrain |
| A second route to the ledge | Would leak the reward gate (sequence-break) |

## 5. Open questions and concerns for the director

1. **Interact-beat camera distance (blocker-adjacent, owned by camera/UX).** At 17 m back, gauge needles and valve spokes are a few pixels at 720p. My map-side mitigation is oversized props (§3.3); the camera-side fix (contextual lean-in near interactibles) is still an open decision from the storyboard. The waystation footprint assumes oversized props are acceptable.
2. **Backdrop ring cost.** The panel-5 vista payoff (valley, fields, airship, switchback road) lives *outside* the playable boundaries. I budgeted it inside the 120k triangle cap as low-poly non-playable scenery, but if the art director wants a rich backdrop, that is the first place the Iris Xe budget gets squeezed — flagging it now.
3. **Walk-speed pacing.** 80 s at walk over 160 m may feel slow in playtest. If so, my recommendation is to **shorten the path toward ~120 m, not raise walk speed** — raising walk speed shrinks the character on screen relative to the world and hurts the drone-camera readability.
4. **Forward-compat re-verification.** The 12 m cliff / 7 m ledge margins survive a future double-jump (5× / 2.9×) but a future *vertical dash* could change the math. Boundaries must be re-checked against each new ability before it ships (storyboard open question #6).
5. **Stream jump tuning.** The 3–4 m stream is jumpable at run (4.9 m) but not at walk (2.0 m) except at the ford. If game-feel tunes jump height or run speed, this beat's difficulty moves with it — it is the most tuning-sensitive number in the slice.
6. **Spawn placement.** Spawn sits ~30 m inside the south (town) boundary (sketch: y = 156 m vs. town edge at y = 188 m) — close enough that the town rooftops read behind the player at spawn (panel 1 composition), far enough that the 130 m straight-line / ~160 m path figures hold. Exact spawn point is adjustable by a few meters without affecting any other number.

---

*All content original, authored for this repository (Apache-2.0). Numbers are recommendations for a prove-the-loop slice, not a final map design.*
