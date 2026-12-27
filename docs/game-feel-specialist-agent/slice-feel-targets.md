# Slice Feel Targets — Town-Outskirts Loop (Game Feel Specialist pass)

**Role:** Game Feel Specialist (studio session, iteration 1)
**Request:** AI Director — decided feel numbers for the town-outskirts loop slice so the upcoming spec has no assumption flags on movement tuning.
**Scope:** non-combat interaction naturalness only — movement, controls, camera feel, interaction beats. Other dimensions (art, map layout, story) belong to other roles and are noted only where they interact with feel.
**Context sources (all non-authoritative per repo policy; the Director's consultation request is the governing direction):** `docs/concepts/concept-01.md` (owner's pitch), `docs/concept-artist-agent/loop-storyboard-notes.md`, `docs/map-designer-agent/slice-map-size-recommendation.md` (authoritative for dimensions until amended here), `docs/director-agent/speckit-handoff-town-outskirts-loop.md`. Checked `specs/001-3d-adv-game/spec.md`: it pins **no** movement speeds, jump tuning, camera offsets, or FOV (camera control was explicitly out of scope there), so this pass introduces no conflicts — this slice is the first to decide these numbers.
**Status:** pre-playtest targets. First playable should *validate* these (walk pacing, jump-arc readability at drone distance, activation-beat strength) — validation, not re-decision.

---

## 1. Confirmed / tuned numbers

Legend: **CONFIRM** = adopted as assumed · **ADJUST** = changed, downstream map numbers listed · **NEW** = not previously pinned anywhere.

| Quantity | Value | Status | Rationale |
|---|---|---|---|
| Character height (collision capsule) | 1.7 m | CONFIRM | Humanoid capsule; caricatured head (~1/3 height) is visual only. All camera offsets derive from it. |
| Camera offset | 17 m back / 8.5 m up, pitch fixed ~26.6° down | CONFIRM | Owner's 10 / 5 character-heights. Yaw-orbit only this slice (see Q5). |
| Vertical FOV | 50° | NEW | Unpinned in spec 001. At 19.0 m camera distance this makes the 1.7 m character ≈ 69 px tall at 720p (oversized head ≈ 23 px) — small but readable for a high-contrast caricature; wide enough to see the POI on approach. |
| Walk speed | 2.0 m/s | CONFIRM | Deliberate and readable at drone distance; fine control near the valve. Director ruling: do not raise. |
| Run speed | 5.0 m/s, sustainable indefinitely | CONFIRM | ≈ 2.9 body-heights/s — reads as a jog, not a sprint, at 17 m. Walk:run ratio 1:2.5 gives clean analog separation. Changing it would ripple through jump distance and stream tuning for no feel gain. |
| Stick mapping | Radial deadzone 0.15; linear magnitude → speed; full deflection = 5.0 m/s (≈ 40% deflection = 2.0 m/s walk) | NEW | Simple, decidable, standard. Deadzone 0.15 kills stick drift without eating fine control. |
| Ground acceleration / deceleration | 25 m/s² / 35 m/s² (0→run in ~0.2 s; run→stop in ~0.14 s) | NEW | Responsive without ice-skating; instant direction reversal (no turn-radius — cartoon JRPG responsiveness). |
| Movement reference frame | Camera-relative (stick direction relative to camera yaw) | NEW | Spec 001 used world-aligned axes; with an orbit camera, camera-relative is the only natural mapping. Must be stated in the spec. |
| Jump height | 1.2 m, fixed impulse (v₀ ≈ 7.27 m/s) | CONFIRM | Keeping **height** at 1.2 m preserves every vertical boundary margin (cliff 10×, ledge 5.8×, future double-jump margins) — only horizontal distances change (below). |
| Gravity | **22 m/s²** (was 9.81) | ADJUST | 0.99 s airtime at real gravity feels floaty and unresponsive — a full second of hang time per jump. 22 m/s² is the normal range for snappy 3D cartoon movement. |
| Jump airtime | **~0.66 s** (was ~0.99 s) | ADJUST (derived) | Snappier arc, easier to read the landing at drone distance. |
| Jump horizontal distance | **~3.3 m at run / ~1.3 m at walk** (was ~4.9 / ~2.0 m) | ADJUST (derived) | Distance = takeoff speed × airtime, with air speed magnitude locked at takeoff (see Q4). **Map numbers that scale:** stream width (Q3), river boundary margin (2× → **3.0×**, safer). All height-based margins unchanged. |
| Coyote time | 0.12 s | NEW | Running off a stream bank and pressing jump a fraction late is exactly this slice's failure case; cost ~nothing. |
| Jump input buffer | 0.15 s | NEW | Press slightly before landing → jump fires on landing; supports chaining the ford stones. |
| Variable jump height | **None this slice** (fixed full-height impulse) | NEW (decided against) | The one jump beat always needs full height; variable height would let players short-hop the stream and fail confusingly. Defer until precision platforming exists. |
| Air control | Speed magnitude locked at takeoff value; analog stick steers direction only | NEW | Makes jump distance exactly predictable (walk jump always 1.3 m, run jump always 3.3 m) — required for the stream beat to be mathematically decidable, and standard platformer feel. |
| Path length, spawn → waystation | **~125 m along the path** (was ~160 m); straight-line ~105–115 m | ADJUST (Q2) | See Q2. Traversal becomes **~25 s at run / ~63 s at walk**. Map Designer re-derives layout; all ratio-based margins unchanged. |
| Stream width | **2.5 m** (was 3–4 m) | ADJUST (Q3) | Forced by the jump retune: run jump 3.3 m clears 2.5 m with ~0.8 m margin; walk jump 1.3 m fails by >1 m. Acceptable range 2.2–2.8 m. |
| Stream wade rule | Water ~0.6 m deep; wading allowed anywhere at **1.0 m/s**; banks walkable-out both sides | NEW (Q3) | Honors the no-invisible-walls rule; the run-jump remains the fast line and the ford the fast walk line. Deviates from the map doc's "walkable only at the ford" framing — flagged for the Director (Concerns). |
| Ford | Stepping stones on the golden path; flat tops ~+0.2 m above water; gaps ≤ 0.7 m; **walkable at full walk speed without jumping** | CONFIRM + detail | If a stone required a hop, the ford would become a second jump beat and stop being the no-jump route. |
| River boundary (east) | 10 m wide, water at −2 m, steep rocky banks; movement stops at the bank edge (visible barrier); no swim system | CONFIRM | Margin vs. max jump distance improves to 3.0× with the retuned jump. Bank edge is visible terrain, not an invisible wall. |
| Valve walk-around | ~14 m around the boiler (~7 s at walk) | CONFIRM | Good size for a "tiny spatial puzzle"; unchanged by tuning. |
| Interact range / trigger | 2.5 m from valve center; **single button press**; **no control lock** — valve wheel auto-spins ~1.0 s once triggered; player can walk away mid-turn and activation still completes | NEW (Q6/Q7) | Respects the no-cutscenes pillar; a machine once triggered runs. No hold-to-interact (YAGNI). |
| In-range interact cue | Cyan signature ring pulses faster + one controller-button glyph bobbing above the valve; no text | NEW | Diegetic, cheap (one sprite), readable at 17 m. |
| Lift ride | 1.0 m/s, **0.5 s ease-in/ease-out** at both ends, ~7–8 s total; player parented to platform while standing on it; can step off anytime; **no fall damage this slice** (a mid-ride step-off lands on the terrace unharmed) | CONFIRM + detail | Ease in/out prevents a jerking start/stop that would fight "player keeps control". No damage system exists this slice — say so explicitly rather than leaving it implied. |
| Camera orbit | Right stick **yaw only**; max **135°/s** at full deflection; **0.1 s input ramp**; pitch fixed | NEW (Q5) | 135°/s is responsive without whip-pan nausea at 17 m radius; ramp removes jerk. Pitch orbit deferred (YAGNI). |
| Camera follow smoothing | Position spring, **~0.2 s time constant** (critically damped) | NEW (Q5) | Quick direction changes don't snap the camera; still tight enough to feel attached. |
| Camera look-ahead | Look-at target offset in movement direction, **≤ 1.5 m**, scaled linearly with speed (0 at rest) | NEW (Q5) | At drone distance the player needs to see where they're going; small enough not to fight manual orbit. |
| Activation feedback | Strengthened chain — see Q6 | ADJUST (Q6) | Storyboard's restrained beat likely reads too weakly in motion at 17 m; strengthened within the owner's effects rule at negligible Iris Xe cost. |
| Landing feedback | Small dust puff (2–4 particles) on jump landing; no takeoff puff | NEW | With no audio this slice, the landing puff is the primary jump-impact cue. YAGNI: takeoff cue deferred. |
| Animation rate | Walk/run cycle playback scales with actual speed (no foot-sliding); blend by speed | NEW | Foot-sliding is the most common break of movement naturalness; pin it now, it's cheap. |
| Spawn orientation | Player spawns facing the waystation; initial camera yaw behind the player looking north (panel-1 composition) | NEW | Guarantees the "see something interesting in the distance" beat fires on frame 1 without player input. |

---

## 2. Answers to the Director's questions

### Q1 — Confirm or adjust the assumed numbers
Confirmed: character height 1.7 m, walk 2.0 m/s, run 5.0 m/s, jump **height** 1.2 m. Adjusted: **gravity 9.81 → 22 m/s²**, which changes airtime (~0.99 → ~0.66 s) and horizontal jump distances (run ~4.9 → ~3.3 m, walk ~2.0 → ~1.3 m). Rationale: real-Earth gravity produces a full second of hang time per jump, which feels floaty and unresponsive in a cartoon JRPG; height was deliberately kept so all **vertical** boundary margins (cliff 10×, ledge 5.8×, and the future double-jump margins) are untouched. **Map numbers that scale with the change:** stream width (3–4 m → 2.5 m, Q3) and the river margin (2× → 3.0× max jump distance, safer). Everything speed-based (traversal times, valve walk-around, lift ride) is unchanged because walk/run speeds are unchanged. Separately, path length shortens per Q2 (~160 → ~125 m). New pins the spec needs that were assumed nowhere: stick mapping/deadzone, acceleration, camera-relative movement, FOV 50°, coyote time, jump buffer, air-control rule, camera orbit/smoothing/look-ahead values (table above).

### Q2 — Walk pacing: 80 s at walk over 160 m
**Feel assessment: shorten now, don't wait for playtest.** Target **~125 m of path (straight-line ~105–115 m)**, walk speed stays 2.0 m/s per the standing ruling. Rationale:
1. A prove-the-loop slice is replayed dozens of times by reviewers; 80 s walk / 32 s run per replay is heavy, and ~63 s / ~25 s is not.
2. At a fixed 17 m drone distance with no camera collision, a long traversal has zero visual variety — the camera does nothing but follow. Monotony amplifies over distance; this is a camera-feel problem, not just a pacing one.
3. The Map Designer's own readability bounds bracket the answer: the POI stops reading as a *destination* beyond ~150–180 m straight-line and loses the traversal beat under ~100 m. Straight-line ~105–115 m sits inside both bounds while the path shortens.
4. Most players will traverse at run (full stick) anyway; the walk figure is the worst case, and it improves proportionally.
This amends the map doc's §2 path figure — the Map Designer should re-derive the layout at ~125 m; every ratio-based margin is unaffected.

### Q3 — Stream beat
The beat's *design* is right for a prove-the-loop slice: one movement-skill moment, not a gate. But the assumed widths are wrong under the retuned jump — at 3–4 m the stream would no longer be jumpable at run (3.3 m), killing the beat. **Retune: width 2.5 m** (run jump clears with ~0.8 m margin; walk jump 1.3 m fails by >1 m — clean separation). Ford stays on the golden path, visible on approach, stones walkable at full walk speed (gaps ≤ 0.7 m, flat tops). One deviation to arbitrate: I recommend **wading be allowed anywhere at 1.0 m/s** (shallow ~0.6 m water, banks walkable-out both sides) rather than the map doc's "walkable only at the ford". Reason: the owner's no-invisible-walls rule — blocking water entry outside the ford would be an invisible wall. The run-jump stays the fast line (~0.7 s vs ~2.5 s wading) and the ford stays the fast walk line, so the beat still teaches and rewards the jump without gating anything. If the Director prefers the ford to be the *only* walk crossing, the alternative is deep water + a push-back current, which I do not recommend (adds a system, feels like a wall).

### Q4 — Jump input affordances (YAGNI minimum)
Require exactly two, both cheap and standard: **coyote time 0.12 s** and **jump input buffer 0.15 s**. Justification: the stream banks are this slice's only jump context, and "pressed jump a fraction too late leaving the bank" / "pressed slightly before landing" are the two failures players will actually hit. **Variable jump height: explicitly NOT needed this slice** — fixed full-height impulse; the single jump beat always needs full height, and variable height would only add a confusing failure mode (short-hopping the stream). Defer variable height until precision platforming exists. Also pin the **air-control rule** (speed magnitude locked at takeoff, direction steerable) — without it, a walk-jump plus mid-air acceleration could clear the stream and silently break the Q3 beat math.

### Q5 — Camera feel (fixed 17 m back / 8.5 m up, analog orbit, no collision)
The geometry itself is fine — at FOV 50° the character reads at ~69 px with a ~23 px oversized head, and the POI reads on the skyline. Concerns and pins:
- **Orbit:** yaw-only via right stick, max **135°/s**, **0.1 s ramp**. Faster than this whip-pans at 17 m radius; slower feels drunk. Pitch orbit deferred (YAGNI); auto-recenter deferred.
- **Smoothing:** position spring **~0.2 s** time constant — attached but not snappy-snapping on direction changes.
- **Look-ahead:** **≤ 1.5 m** in movement direction, scaled by speed — at drone distance you need to see ahead; keep it small so it doesn't fight manual orbit.
- **No camera collision (accepted limitation):** flag concretely — when the player walks south toward the town edge, the camera backs into the town wall/hedgerow geometry and will clip through it. Accept and document in the spec this slice; the golden path runs north away from it.
- **Movement must be camera-relative** (new pin, Q1 table) — with an orbit camera, world-aligned sticks (as in spec 001's arena) feel broken.

### Q6 — Activation feedback strength (valve-turn → lift-activation)
The storyboard's instinct is right: three small puffs + a needle swing will read weakly *in motion* at 17 m. Recommended chain, all diegetic, nothing obscuring the player or device, negligible Iris Xe cost (~10 particles, one ring quad, one emissive swap):
1. **t+0.0–0.5 s — gauge needle** sweeps red→green fast with a caricatured overshoot bounce. (Secondary cue — even oversized, a needle is small at 17 m; it rewards players who walked close.)
2. **t+0.2–1.7 s — steam:** 6–8 puffs (up from 3), larger, from pipe joints and the valve housing, drifting up ~1.5 s. This is a primary at-distance cue.
3. **t+0.3 s — one pressure-burst ring:** a flat cyan ring at the boiler base expanding ~1→6 m over 0.4 s, fading. This is the single stronger beat the Concept Artist flagged; it is brief and ground-anchored so it never covers the player — inside the owner's "noticeable but not overblown" rule.
4. **t+1.0 s — lift starts rising** (1.0 m/s, 0.5 s ease-in), cyan emissive strip along the platform edge switches on, chevron above the lift bobs. The moving lift itself is the strongest cue and the actual reward.
Trigger interaction: **single press within 2.5 m, no control lock** — the valve wheel auto-spins ~1.0 s and the machine runs to completion even if the player walks away. In-range cue: signature ring pulses + one button glyph, no text. The cause→effect chain (valve → gauge → steam → ring → lift) is what makes the beat readable at drone distance; design the large cues (steam column, ring, rising lift) to carry it, and let the small cues (needle) reward proximity.

### Q7 — Other moment-to-moment naturalness to pin now vs. defer
**Pin now** (all in the §1 table): camera-relative movement; stick deadzone/mapping; ground accel/decel and instant direction reversal; air-control rule; coyote time + jump buffer; landing dust puff (the no-audio impact cue); animation rate scaling with speed (no foot-sliding); interact range/trigger/no-control-lock + in-range cue; lift parenting, ease in/out, step-off-anytime, no fall damage; spawn orientation facing the POI; stream wade rule; FOV 50°; explicit statement that there is no death/respawn/out-of-bounds system this slice (the bounded bowl makes it unreachable — say it so the spec writer doesn't invent one).
**Defer (open):** variable jump height; double-jump/dash/crouch and their affordances (with the standing rule that boundary margins are re-verified at each ability unlock); camera collision, pitch orbit, auto-recenter, contextual lean-in (lean-in is already rejected this slice by Director ruling #1 — oversized props carry readability); audio of any kind; fall damage; swim/water simulation; the interactible-signature style guide ownership (belongs to the Art Director); final FOV/art tuning after first playable; exact spawn point ± a few meters (Map Designer).

---

## 3. DECIDED vs. OPEN for the spec writer

**DECIDED — adopt without clarification flags:**
1. Character 1.7 m; camera 17 m back / 8.5 m up, pitch fixed 26.6° down, yaw-only orbit 135°/s max with 0.1 s ramp; follow smoothing 0.2 s; look-ahead ≤ 1.5 m scaled by speed; FOV 50° vertical; no camera collision (documented limitation incl. south-boundary clipping).
2. Walk 2.0 m/s, run 5.0 m/s indefinite; stick deadzone 0.15, linear mapping, full deflection = run; camera-relative movement; ground accel 25 / decel 35 m/s², instant direction reversal.
3. Jump: fixed impulse, height 1.2 m, gravity 22 m/s², airtime ~0.66 s, distance ~3.3 m run / ~1.3 m walk; air speed locked at takeoff, direction steerable; coyote time 0.12 s; jump buffer 0.15 s; no variable jump height.
4. Path ~125 m (straight-line ~105–115 m); traversal ~25 s run / ~63 s walk; walk speed unchanged.
5. Stream 2.5 m wide; wadeable anywhere at 1.0 m/s; ford = walkable stepping stones on the path (gaps ≤ 0.7 m); river boundary blocked at visible steep bank edge, no swim.
6. Interact: range 2.5 m, single press, no control lock, auto-spinning valve; in-range cue = ring pulse + button glyph, no text.
7. Activation chain per Q6 (needle sweep → 6–8 puffs → one 0.4 s pressure ring → lift ease-in rise at 1.0 m/s with cyan edge strip), all diegetic, within the effects rule and Iris Xe budget.
8. Lift: moving platform, player parented, keeps control, step off anytime, 0.5 s ease in/out, ~7–8 s ride, no fall damage.
9. Landing dust puff; animation rate scales with speed; spawn faces the POI with camera behind; no death/respawn system this slice.
10. Boundary margins with these numbers: cliff 10× jump height, ledge 5.8×, river 3.0× max jump distance; re-verify at each future ability unlock (standing rule).

**OPEN — defer, do not block the spec on:**
1. Variable jump height; all special movement abilities and their affordances; per-unlock boundary re-verification.
2. Camera collision, pitch orbit, auto-recenter, contextual lean-in (rejected this slice).
3. Audio, fall damage, swim/water sim, death plane.
4. Interactible-signature style guide ownership (Art Director).
5. Playtest *validation* of walk pacing, jump-arc readability at 17 m, and activation-beat strength on first playable; final FOV/art tuning; exact spawn point.

---

## 4. Concerns flagged to the Director

1. **Path shortening amends an authoritative figure.** The map doc (§2) is the authoritative dimension home and says 160 m path; my feel assessment says shorten to ~125 m now rather than after playtest. This needs the Map Designer to re-derive the layout — ratios all survive.
2. **Stream retune is forced by the gravity change.** If the Director prefers keeping the 3–4 m stream, the only consistent alternative is keeping g = 9.81 (floaty ~1 s jumps) — not recommended.
3. **Wade-anywhere deviates from the map doc's "walkable only at the ford."** Chosen to honor the no-invisible-walls rule; the ford remains the fast walk route. Needs Director arbitration (Q3).
4. **Camera clipping at the south boundary** (no camera collision) is real, not theoretical — document it as an accepted limitation in the spec.
5. **All numbers are pre-playtest targets.** First playable should validate (not reopen) walk pacing, jump readability at drone distance, and activation-beat strength.

---

*All content original, authored for this repository (Apache-2.0). Named existing titles in the owner's pitch are tone references only; nothing here derives from them. This document proposes feel targets for the spec writer; it does not modify any Spec Kit artifact — anything belonging in `specs/**` must go through `/speckit-specify` run by the owner.*
