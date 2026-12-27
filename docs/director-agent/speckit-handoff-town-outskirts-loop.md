# Spec Kit Handoff — Town Outskirts Exploration Loop (next game slice)

**Status**: Proposal draft — **not a spec**. Spec Kit files (`specs/**`) are writable only by `/speckit-specify`, run by the owner in a normal session. This document is the handoff input for that command (write-regions.md §4).
**Author**: AI Director (studio session, iteration 1 concept)
**Created**: 2026-12-27 (UTC)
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

After the spec is created: review it, resolve the open items in section 5 (via `/speckit-clarify` or directly), then `/speckit-plan` → `/speckit-tasks` → `/speckit-implement` per the constitution's workflow.

## 2. Source artifacts (authoritative references — reference, don't restate)

| Artifact | Role |
|---|---|
| `docs/concepts/concept-01.md` | Owner's concept pitch (iteration 1) — governing direction |
| `docs/concept-artist-agent/loop-storyboard-notes.md` + `images/concept-artist-agent/loop-storyboard-panel-1…5.svg` | Storyboard of the loop; visual grammar (brass+pipes = steam-magic tech, cyan = active/magic, red wheel = manual control) |
| `docs/map-designer-agent/slice-map-size-recommendation.md` | **Authoritative home for slice dimensions, pacing, boundaries, and the performance budget** (§2 numbers, §3 rationale, §3.5 budget) |
| `images/map-designer-agent/slice-map-layout.svg` | Top-down layout sketch (same numbers) |
| `specs/001-3d-adv-game/spec.md` | FR-004 (Xbox controller), FR-005 (performance target) — reference, do not restate |
| `docs/vision.md` | Vision, design pillars, Non-Negotiables |
| `.specify/memory/constitution.md` | Binding principles (esp. I, II, IV, V) |

**Director rulings already integrated** (from the storyboard and map consultations — do not reopen without owner direction):

1. Interactible readability via **caricatured/oversized props** with the fixed drone camera — no contextual camera system this slice.
2. The valve is **visible with a cyan signature ring**; "locate" is spatial (short walk around the boiler), never pixel-hunting.
3. The lift ride **keeps player control** (moving platform) — no cutscene, consistent with the no-cutscenes rule.
4. Boundary margins are **re-verified at each future ability unlock** (standing rule).
5. If walk pacing playtests slow, **shorten the path toward ~120 m — do not raise walk speed** (protects drone-camera readability).
6. If the performance budget gets squeezed, the first lever is **backdrop LOD / fog distance, not slice size**.

## 3. Feature description (paste-ready input for `/speckit-specify`)

```text
Feature: Town Outskirts Exploration Loop — the next playable slice on top of specs/001-3d-adv-game.

Prove the core exploration loop in one small bounded area at the outskirts of a town: the player sees a point of interest in the distance, traverses to it, completes one challenge, and receives an immediate visible reward that opens progression.

Authoritative dimension source: docs/map-designer-agent/slice-map-size-recommendation.md — reference its section 2 numbers and section 3 rationale; do not restate its tables. Headline figures: playable area ~150 m x 200 m (one connected bowl); spawn-to-waystation ~160 m along the path (~32 s at run, ~80 s at walk under the stated speed assumptions); waystation terrace 14 x 12 m at the cliff base; lift ledge +7 m above the floor; boundaries are visible natural terrain only (cliff top +12 m along west/north, river 10 m wide at -2 m along east, town wall and rooftops along south).

User stories:
1. Spawn and see: the player spawns near the town edge and can see one distinct point of interest in the distance — a broken steam-powered lift at a cliffside waystation (composition per storyboard panel 1: one skyline POI, leading-line path, town rooftops behind the player).
2. Traverse: the player moves with the Xbox controller analog stick (walk/run) and single jump along the ~160 m path, including one stream-crossing beat (stepping-stone ford; the 3-4 m stream is jumpable at run but not at walk except at the ford), to reach the waystation. No invisible walls anywhere.
3. Interact: at the waystation the player finds one interactible device — boiler, steam pipes, pressure gauge — drawn with caricatured/oversized props so it reads at the drone camera distance at 720p. The valve is visible with a cyan signature ring on the far side of the boiler, so reaching it requires a short walk around the device (~14 m, no pixel-hunting). The challenge: turn the valve.
4. Reward and progression: turning the valve activates the lift with clear, restrained feedback (gauge needle swings to green, a few steam puffs, lift platform rising). The lift is a moving platform — the player keeps control throughout, no cutscene — and reaches a previously unreachable ledge (+7 m) with a vista (valley, fields, river, airship, switchback road as the visible way onward). The reward is immediate, visible, and opens progression; the reward is a place, not a popup.

Movement this slice: analog walk/run plus single jump only. Assumed tuning (pending owner confirmation — see open items in the handoff document): character height 1.7 m, walk 2 m/s, run 5 m/s sustainable indefinitely, jump 1.2 m high (~4.9 m horizontal at run). All boundaries must remain unreachable with this ability set (margins per the map recommendation: cliff 10x jump height, ledge 5.8x, river 2x max run-jump); re-verify margins at each future ability unlock.

Camera: third-person drone-like follow camera, ~10 character-heights behind and ~5 above the player, rotatable with an analog stick. No camera collision/occlusion handling this slice (terrain kept open) — documented limitation. Interactible readability is achieved via oversized props, not camera changes.

Out of scope: combat encounters and enemy AI; special movement abilities (double-jump, crouch/crawl, i-frame dodge, dash gap-closer, cooldowns); character swapping; audio; cutscenes (story conveyed via environment placement only); RPG-style incremental progression; additional interactibles or POIs; interiors (waystation is an open-air terrace); water simulation; streaming/chunking beyond static mesh merging; invisible walls anywhere; a second route to the ledge.

Constraints: maintain the performance target defined in specs/001-3d-adv-game/spec.md FR-005 (reference, do not restate) and the slice performance budget in docs/map-designer-agent/slice-map-size-recommendation.md section 3.5 (reference, do not restate); Xbox controller input per 001 FR-004; single-player only; all assets original and Apache-2.0 clean per the constitution (named existing titles are tone references only — no derived assets); art direction and visual grammar per docs/concept-artist-agent/loop-storyboard-notes.md (3DS/Wii-era cartoon JRPG style, vibrant colors, caricatured proportions, restrained effects).
```

## 4. Explicit out-of-scope summary (for spec review)

Combat/enemies, all special movement abilities, character swapping, audio, cutscenes, incremental RPG progression, extra POIs, interiors, water sim, streaming, invisible walls, second route to the ledge. Rationale: YAGNI (constitution Principle V) — this slice proves the loop with exactly one interactible; 001 already proved the combat input path.

## 5. Open items for the owner (resolve before or during `/speckit-clarify`)

1. **Movement-speed assumptions are unconfirmed.** The Map Designer assumed character 1.7 m, walk 2 m/s, run 5 m/s, jump 1.2 m — these drive every sizing number (the ratios are defensible; absolutes scale linearly with tuning). Confirm, adjust, or consult a specialist before the plan locks them.
2. **Proposed consultation (not yet requested)**: Game Feel Specialist — walk/run/jump feel targets, camera feel, stream-beat tuning sensitivity, and the playtest flag that restrained activation feedback may read too weakly in motion at drone distance.
3. **Walk pacing**: ~80 s at walk over 160 m may playtest slow; the agreed fallback is shortening the path toward ~120 m, not raising walk speed.
4. **Backdrop ring budget**: the panel-5 vista lives outside the playable boundaries inside the triangle cap; if art wants a richer backdrop later, squeeze backdrop LOD/fog first, not slice size.

---

*All content original, authored for this repository (Apache-2.0). This handoff records studio-session iteration 1 outputs; it does not modify any Spec Kit artifact.*
