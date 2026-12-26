# Idea Intake: Free Browser-Based 3D Action Adventure Game

- **Slug**: 3d-adv-game
- **Created**: 2026-12-26T00:47:24Z
- **Source**: repo path `docs/concepts/action-game.md`
- **Type**: new-capability

## Idea (as captured)

> Idea: A free 3D adventure game with an open world and action based combat that can run from a browser on a PC with basic Intel Iris graphics and XBox controller support
>
> Origin: After playing the game Genshin Impact (by Hoyoverse) between version 3.0 and 5.0, but was disappointed with the Gacha power-creep, increasing system requirements, and lack of support when I switched to Linux.

## Restated

The idea is to build a free-to-play 3D open-world action adventure game that runs in a web browser on modest PC hardware (basic Intel Iris integrated graphics) and supports Xbox controllers. It is positioned as an alternative to Genshin Impact for players frustrated with gacha monetization, rising hardware requirements, and poor Linux support.

## Origin & Context

- **Raised by**: Author of `docs/concepts/action-game.md` (first-person account; name not stated in the document) [NEEDS CLARIFICATION: confirm owner]
- **Trigger**: Disappointment with Genshin Impact (Hoyoverse) after playing between versions 3.0 and 5.0 — specifically gacha power-creep, increasing system requirements, and lack of support after switching to Linux.

## First-Glance Unknowns

- [NEEDS CLARIFICATION: Single-player or multiplayer? Scope of "open world" (size, content volume)?]
- [NEEDS CLARIFICATION: What does "free" mean — fully free, free with cosmetics, open source?]
- [NEEDS CLARIFICATION: Target frame rate / resolution on "basic Intel Iris graphics"?]
- [NEEDS CLARIFICATION: Browser technology expectations (WebGL vs WebGPU) and which browsers must be supported?]
- [NEEDS CLARIFICATION: Is Linux support (the original pain point) an explicit requirement, and does the browser target cover it implicitly?]
- [NEEDS CLARIFICATION: Art style and asset sourcing (original assets, asset store, procedurally generated)?]
- [NEEDS CLARIFICATION: Who would build this — solo project, team, timeline, budget?]
- [NEEDS CLARIFICATION: Is this a learning project (repo name suggests spec-driven learning) or a serious product attempt?]
- [NEEDS CLARIFICATION: Combat design references beyond Genshin Impact — any other games that inspire the action combat?]

---

## Intake Update: First-Glance Unknowns Answered

- **Updated**: 2026-12-26T01:17:50Z
- **Source**: repo path `docs/concepts/3d-adv-game-first-glance-unknowns.txt`
- **Note**: the original capture above is preserved unchanged; this section records the answers as provided.

1. **Single-player or multiplayer? Scope of "open world"?** — Single player, with no intent of ever adding multiplayer. Open world means multiple (3+) towns plus openly explorable areas outside towns for puzzles and combat actions.
2. **What does "free" mean?** — Fully open-source and free; this is a learning project. Others can download the source and run it themselves under the repo's Apache license.
3. **Target frame rate / resolution on "basic Intel Iris graphics"?** — 720p, 45 fps, with anti-aliasing off.
4. **Browser technology (WebGL vs WebGPU) and target browsers?** — Chromium-based browsers on Linux only. Anything else is incidental and will not be tested for or supported. (The WebGL-vs-WebGPU choice itself was not explicitly made.)
5. **Is Linux support an explicit requirement?** — Yes.
6. **Art style and asset sourcing?** — Similar to Nintendo 3DS 3D adventure games or JRPGs; inspiration: the first Xenoblade Chronicles and Bravely Default. No assets yet; plans to have AI tooling build them.
7. **Who would build this?** — Solo project, no timeline, budget of CAD 100 per month not including AI token fees.
8. **Learning project or serious product attempt?** — Learning project.
9. **Combat design references?** — Phantasy Star Online 2 (before New Genesis): the just-attack system (bonus for not button-mashing), short flight durations (Gunner, twin-dagger Fighter), and positioning rewards; avoid the PSO2 Chapter 6 combat timings. Genshin Impact inspiration: the elemental gauge and aura combo system.

---

## Intake Update: Gate Interview Answers

- **Updated**: 2026-12-26T01:21:03Z
- **Source**: interactive interview on the remaining open questions from problem.md

1. **WebGL vs WebGPU?** — WebGPU. Target remains Chromium-based browsers on Linux only.
2. **Adoption/engagement targets?** — No formal targets; learning goals suffice for this learning project.
3. **Native desktop/mobile ports?** — No, browser only. Native ports are out of scope.
4. **AI-generated asset licensing?** — Needs research: whether AI-tooled assets can be redistributed under the repo's Apache license is unresolved and flagged for the research stage.
