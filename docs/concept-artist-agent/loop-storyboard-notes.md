# Core Exploration Loop — Storyboard Design Notes

**Role:** Concept Artist (studio session, iteration 1)
**Request:** AI Director — storyboard of the core exploration loop (town-outskirts slice), paper/design artifact only.
**Panels:** `images/concept-artist-agent/loop-storyboard-panel-1-spawn-vista.svg` through `loop-storyboard-panel-5-reward-vista.svg`

Context source: the owner's pitch `docs/concepts/concept-01.md` and the director's prepared slice. Per repo policy, `docs/concepts/` is non-authoritative context; where this note interprets anything beyond the director's slice, that interpretation is mine and open to correction.

## Style choices

- **Original artwork only.** Every shape is authored here as text SVG; nothing is derived from the named tone references (Xenoblade, ALttP, FFIX). Those titles informed *goals* (vibrant color, caricature, readability at distance), not any drawn element.
- **Caricature for readability.** The player has an oversized head (~1/3 of total height) and a high-contrast kit — teal coat, red scarf, brass goggles — so the silhouette reads at the mandated drone distance (~10 character-heights back, ~5 up) and at 720p. Props get the same treatment: the valve wheel and pressure gauge are drawn larger than realistic so they read as targets.
- **Consistent visual grammar.** Brass/copper + visible pipes = steam-magic technology; cyan glow = magic/active state; red wheel = manual control. Reused across all five panels so the language itself can be evaluated.
- **Restrained effects.** Activation feedback in panel 4 is deliberately small: three steam puffs, a needle swing, one glow ellipse, one chevron. Noticeable, but never obscuring the player or the device — per the concept's effects rule, and cheap for the Iris Xe / 720p target.
- **Camera honesty, with one declared cheat.** Panels 1, 2, and 5 are drawn from roughly the player camera. Panels 3–4 (the interact beat) cheat the camera closer, because at a strict 10-heights-back distance a gauge needle and valve spokes would be only a few pixels at 720p. This cheat is a *question to the project*, not a silent decision — see open questions.
- **Panels 3 and 4 share framing** on purpose: a before/after pair so the director can judge reward clarity as a delta, not as two unrelated pretty pictures.
- **YAGNI.** Flat fills, no textures, no gradients beyond skies/ground. This is a readability storyboard, not key art.

## Panel-by-panel: the quality each panel exists to demonstrate

| Panel | Beat | Quality demonstrated |
|---|---|---|
| 1 — Spawn / Vista | Spawn | **Wonder / composition.** Exactly one point of interest on the skyline (broken lift + waystation), a winding path as a visual leading line, and a small cyan glint as the "something intriguing" hook. Town rooftops behind the player establish "outskirts of a town" without a cutscene. |
| 2 — Traverse | Traverse | **Traversal readability.** Jump arc, landing shadow, and obstacle (stream) all readable at a glance; cliff wall (left) and river (right) are *visible* natural boundaries, demonstrating the no-invisible-walls rule. The waystation grows between panels 1 and 2 to show approach progress. |
| 3 — Interact | Interact | **Interactible signature legibility.** Boiler, steam pipes, and pressure gauge read as "device" immediately; the valve carries a dashed cyan signature ring so it reads as *the* interactible. Needle sits in the red zone = clearly unpressurized, so the puzzle state is visible before touching anything. |
| 4 — Reward (feedback) | Reward, part 1 | **Reward clarity / cause-and-effect.** Same framing as panel 3: valve rotated, needle swung into the green zone, three restrained puffs, lift platform rising with a chevron and glow. The player can verify *what changed and why* without any text or cutscene. |
| 5 — Reward (vista) | Reward, part 2 | **Payload of the reward.** The previously unreachable ledge pays out immediately: valley, patchwork fields, river, distant town, an airship (world signature), and a switchback road as the visible "way onward". Reward is a place, not a popup. |

## Open questions and concerns the panels surfaced

1. **Interact-beat camera distance (needs a camera/UX decision).** At the specified ~10-heights-back drone camera, gauge needles and valve spokes will be only a few pixels at 720p. Panels 3–4 cheat closer. Options: a contextual lean-in/zoom when near an interactible, or permanently oversized prop proportions (caricature applied to devices). This belongs to the camera/UX roles, but it directly constrains whether the interactible signature can work at all.
2. **"Locate the valve" — visible or hidden?** Panel 3 assumes the valve is *visible with a signature*. If "locate" means searching the waystation, we need a fairness rule (proximity cue, gauge needle twitch, audio) or it risks becoming pixel-hunting, which fights the readability pillar. Needs an owner/director decision.
3. **The lift ride vs. the no-cutscenes pillar.** If riding the lift takes control away from the player, it brushes against "no cutscenes". Panel 5 assumes the player steps off under their own power. Recommend the ascent keep player control (or be skippable/instant).
4. **Interactible signature system needs an owner.** This storyboard establishes one entry in the grammar (steam device = pipes + gauge; manual control = red wheel; active = cyan). The concept doc already suggests electric = cord/battery terminal. Recommend the Art Director owns a signature style guide so every interactible type shares one visual language; otherwise each area will invent its own.
5. **Is the restrained feedback *too* restrained?** Panel 4's effects are intentionally small for the performance target and the effects rule, but at drone distance the reward beat may read weakly in motion. Worth a playtest flag for the game-feel specialist: possibly one slightly stronger beat (e.g., a pressure-burst ring at the gauge) if the delta doesn't read.
6. **Sequence-break check on the boundaries.** Panel 2 shows cliff + river as walls, but the movement spec includes double-jump and later vertical dash abilities. Map/design roles should verify the cliff is legitimately unscalable with the *current* ability set and that the lift ledge can't be reached by an intended jump — otherwise the reward gate leaks. The panels assume the cliff reads as "too high", which is a legibility claim, not a verified one.
