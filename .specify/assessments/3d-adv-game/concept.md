# Concept: Browser-Based 3D Action Adventure — Shaped Options

- **Slug**: 3d-adv-game
- **Created**: 2026-12-26T00:52:56Z
- **Recommended option**: Option A — Browser vertical slice (validate before committing to full scope)

## Options

### Option A — Browser vertical slice (smallest thing that could work)
- **Sketch**: A small, self-contained browser-playable action-adventure slice: one compact handcrafted 3D environment (a fraction of an open world), simple action combat, Xbox controller support, and no monetization of any kind. The player experience is "open a tab and play a short, complete adventure," not "explore a vast world." Its purpose is to prove the risky parts of the vision — playable performance on Intel Iris-class integrated graphics, Linux browser compatibility, and controller-driven combat feel — before anything larger is attempted.
- **Appetite**: small (days) for a technical playable spike; medium (weeks) for a polished vertical slice with real combat. Uncertainty: no builder capacity data exists [NEEDS CLARIFICATION].
- **Trade-offs**: Wins — directly tests the success metrics (frame rate on Iris, Firefox-on-Linux without manual flags) at bounded cost; produces evidence for or against the full vision; fits a learning-project framing suggested by the repo name. Sacrifices — not an open world, minimal content, no audience reach yet; does not by itself resolve player demand.
- **Rabbit holes**: Making 3D action combat *feel* good in a browser (input latency, camera, hit feedback) can consume far more time than the 3D itself; performance tuning on integrated graphics can expand unexpectedly; scope creep from "one environment" toward "open world" is the classic failure mode.

### Option B — Full vision: free browser-based 3D open-world action adventure
- **Sketch**: The original intake idea in full: a free-to-play, gacha-free, open-world 3D action adventure playable in a browser on modest PC hardware (basic Intel Iris graphics) with Xbox controller support, positioned as an alternative to Genshin Impact for players frustrated with gacha, rising requirements, and missing Linux support.
- **Appetite**: large (months — plausibly years for a solo builder; research assesses full open-world 3D action-adventure as extremely large scope for a solo developer or small team, confidence: high). Marked uncertain: no team, timeline, or budget data exists.
- **Trade-offs**: Wins — fully addresses every goal in the problem definition, including Linux and modest hardware; would be a genuinely differentiated offering since existing gacha-free alternatives are native, not browser. Sacrifices — enormous scope with high abandonment risk; performance on Intel Iris in-browser is evidence-flagged as likely difficult; Firefox on Linux lacks default WebGPU support, so a fallback path would be required; discoverability is weak (WebGPU actual usage ~0.004% of page loads despite ~84% browser support).
- **Rabbit holes**: Open-world content volume (world size, quests, art production); combat depth matching player expectations set by Genshin Impact; asset sourcing (original vs. store vs. procedural — unresolved); the single-player-vs-multiplayer question, which alone could double the scope; long-tail performance work across browsers.

### Option C — Do nothing / use existing alternatives instead of building
- **Sketch**: No build. Players frustrated with gacha and hardware requirements adopt existing native gacha-free alternatives (Once Human, Where Winds Meet, Zelda-class titles) or existing browser indie games, and the demand is left to those products.
- **Appetite**: small (days) — no meaningful build effort.
- **Trade-offs**: Wins — zero cost, zero scope or execution risk; respects the evidence that alternatives already cover part of the demand. Sacrifices — does not address the specific intersection the problem definition identifies: free + gacha-free + modest hardware + Linux + instant browser access; research notes existing alternatives cover only part of demand, natively rather than in browser; Linux players remain underserved.

## Recommendation

**Option A — Browser vertical slice.** The evidence does not support committing to Option B's full scope right now: research flags extreme scope for a solo/small team, uncertain performance on the exact hardware class the problem targets, and a Linux/WebGPU compatibility gap. Option A is the smallest option that can actually clear the problem's success metrics — it either demonstrates playable frame rate on Intel Iris and working Firefox-on-Linux play, or it produces that evidence cheaply and ends the discussion. Option C fails the problem's goals outright (Linux and browser access remain unaddressed). If, after the slice, the answers are encouraging *and* the builder confirms capacity, Option B remains a later decision for `/speckit-assess-decide` — not a commitment made here.

## Out of Scope (for the recommended option)

- A full or persistent open world — any large contiguous world, world-streaming, or content-volume ambitions (inherited non-goal: no AAA-scale matching)
- Gacha, paid progression, cosmetics stores, or any monetization system
- Multiplayer or MMO features (unresolved question — excluded until clarified)
- Native desktop or mobile ports (inherited non-goal, pending confirmation)
- Detailed engine/architecture choices — those belong to `/speckit-specify` onward, not this concept

## Assumptions to Validate

- **Confirmed by intake updates (2026-12-26)**: learning project (not a commercial product attempt); solo builder, no timeline, CAD 100/month excluding AI tokens; fully open-source under the Apache license and free; single-player only, no multiplayer ever; Chromium-on-Linux browsers only, using WebGPU; no native ports; no formal adoption/engagement targets
- 3D action combat can be made playable in a browser on Intel Iris-class integrated graphics at the stated target of 720p / 45 fps with anti-aliasing off (research: medium confidence that it may struggle) — Option A exists precisely to test this
- Xbox controller input works acceptably in browser contexts (Gamepad API behavior is assumed, not verified here)
- [NEEDS CLARIFICATION: AI-generated asset licensing — whether AI-tooled assets can be redistributed under the Apache license is unresolved; flagged for the research stage]
