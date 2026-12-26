# Problem Definition: No accessible, gacha-free open-world action adventure

- **Slug**: 3d-adv-game
- **Created**: 2026-12-26T00:52:05Z
- **Updated**: 2026-12-26T01:21:03Z (refreshed with intake answers and gate interview results)
- **Inputs used**: intake.md + research.md

## Problem Statement

Players who want a free, open-world action adventure are priced out twice over: games like Genshin Impact pair gacha monetization and power creep with rising hardware requirements (2025 minimum: Intel Iris Xe or GTX 1050, 8GB RAM, 110GB storage) and no Linux support. Today these players must settle for native gacha-free alternatives with their own trade-offs or abandon the genre entirely — leaving demand for an accessible, fairly-monetized experience unmet.

## Affected Users & Stakeholders

- **Users**: Genshin Impact players experiencing "gacha fatigue" — affected by monetization criticism and public protests over rewards through 2024–2025 (research, confidence: medium)
- **Users**: Linux gamers — Genshin Impact offers no Linux support; Linux reached ~3.19% of the Steam market as of December 2025, and Firefox on Linux still lacks default WebGPU support, constraining browser-based options too (research, confidence: high)
- **Users**: Players on modest integrated graphics (e.g. Intel Iris) — rising system requirements exclude their hardware from current titles (research, confidence: high)
- **Stakeholders**: Project originator / builder — solo project by the repo author, no timeline, budget CAD 100/month excluding AI token fees (per intake update, 2026-12-26)
- **Stakeholders**: Browser game audience — HTML5 games on itch.io alone host 586,000+ titles with millions of daily players, indicating an existing reachable audience for instant-access games (research, confidence: medium)

## Goals

- Provide an open-world action adventure experience free of gacha and paid power progression (direct response to documented gacha fatigue)
- Make the experience playable on modest PC hardware such as basic Intel Iris integrated graphics, without forcing players to upgrade (research documents Iris-class hardware as the current minimum for dominant titles)
- Serve players on Linux, the original pain point that existing alternatives overlook
- Reach players through instant-access channels where browser-game audiences already gather

## Non-Goals

- Matching Genshin Impact's content scale or graphical fidelity — research assesses a full open-world 3D action-adventure as extremely large scope for a solo developer or small team (confidence: high)
- Introducing gacha, paid progression, or any monetization that recreates the power-creep dynamics being rejected
- Multiplayer — single-player only, with no intent of ever adding it (intake update, 2026-12-26)
- Native desktop or mobile ports — browser only, Chromium on Linux (gate interview, 2026-12-26)

## Success Metrics

- Playable frame rate on Intel Iris integrated graphics at the stated target — 720p, 45 fps, anti-aliasing off, using WebGPU in Chromium on Linux (per intake update and gate interview, 2026-12-26) (baseline: unknown; research indicates Iris Xe suits ~1080p low-to-medium native gaming but may struggle with browser-based 3D)
- Runs in Chromium-based browsers on Linux with WebGPU — Firefox and other browsers are incidental and out of support scope (per intake update, 2026-12-26) (baseline: Chromium on Linux supports WebGPU by default)
- Free and open-source (Apache license) with zero gacha or paid power progression (per intake update, 2026-12-26) (baseline: N/A — design commitment, verified at release)
- No formal adoption/engagement targets — learning goals suffice for this learning project (gate interview, 2026-12-26)

## Cost of Inaction

Players frustrated with gacha and rising hardware requirements continue to cope with native alternatives (Zelda, Once Human, Where Winds Meet) or abandon the open-world action genre; Linux players remain underserved, and the documented gacha-fatigue demand goes unaddressed in accessible, instant-access formats (research, confidence: medium).

## Open Questions

- [NEEDS CLARIFICATION: AI-generated asset licensing — assets are planned via AI tooling; whether they can be redistributed under the repo's Apache license is unresolved and flagged for the research stage]

All other previously listed questions were answered — see `intake.md` → "Intake Update: First-Glance Unknowns Answered" and "Intake Update: Gate Interview Answers" (2026-12-26).
