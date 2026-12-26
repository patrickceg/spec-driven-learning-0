# Idea Research: Free Browser-Based 3D Open-World Action Adventure Game

- **Slug**: 3d-adv-game
- **Created**: 2026-12-26T00:50:17Z
- **Updated**: 2026-12-26T01:29:09Z (added AI asset licensing research)
- **Evidence confidence (overall)**: medium

## Users & Demand

- Genshin Impact players have expressed growing "gacha fatigue" and monetization criticism through 2024–2025, including public protests over rewards — [source: https://www.gamesindustry.biz/genshin-impacts-protesting-players-arent-just-entitled-gamers-opinion] (confidence: medium)
- Linux gaming market share on Steam reached ~3.19% as of December 2025, driven partly by Steam Deck adoption — [source: https://www.phoronix.com/news/Steam-December-2025-Survey] (confidence: high)
- HTML5 browser games on itch.io continue to grow, with 586,000+ HTML5 games hosted and millions of daily players — [source: https://itch.io/games/html5] (confidence: medium)
- The idea's origin is a single first-person account (the repo author's experience with Genshin Impact); no broader survey or interview data was provided — [source: docs/concepts/action-game.md] (confidence: low, ASSUMPTION for broader demand)

## Prior Art

- **Realm of Peaks**: a browser-based WebGPU open-world action MMORPG with boss raids and expansive environments, playable instantly in a tab — proves browser-based open-world 3D is technically feasible — [source: https://realmofpeaks.com/, https://foundplay.io/made-with/webgpu] (confidence: high)
- **gpuengine / webgpu-world / Ruhrside**: WebGPU-powered browser 3D demos including procedural open worlds, day/night cycles, weather, and voxel avatars — [source: https://gpuengine.github.io/, https://github.com/estebanrfp/webgpu-world] (confidence: high)
- **PlayCanvas**: open-source JavaScript engine (WebGL + WebGPU) with an official "Open World" example project and 250+ live examples — [source: https://playcanvas.com/project/621332/overview/open-world] (confidence: high)
- **Babylon.js**: full-featured engine capable of large open 3D environments with terrain, heightmap, and procedural generation support — [source: https://www.babylonjs.com/] (confidence: medium)
- **Non-browser gacha-free alternatives already exist**: Once Human (survival, no gacha), Where Winds Meet (open-world wuxia action RPG, no character gacha) — covers part of the demand natively, not in browser — [source: https://pcgaminguniverse.com/best-games-like-genshin-impact/] (confidence: medium)

## Market & Context

- WebGPU is supported by ~84–89% of global browsers (Chrome, Edge, Safari fully; Firefox on Windows/Mac), but Firefox on Linux still lacks default WebGPU support as of late 2026 — [source: https://github.com/gpuweb/gpuweb/wiki/Implementation-Status] (confidence: high)
- Genshin Impact minimum PC requirements (2025): Intel Iris Xe or GTX 1050, 8GB RAM, 110GB storage — the "rising system requirements" pain point is real and documented by the developer — [source: https://genshin.hoyoverse.com/en/news/detail/158502] (confidence: high)
- The HTML5 browser game space is experiencing a revival in 2025 with instant-access, high-quality titles — [source: https://aifeefee.com/the-html5-gaming-revolution-why-2025-is-the-golden-age-of-browser-games/] (confidence: medium)
- Cost of doing nothing: players frustrated with gacha and hardware requirements currently cope with native alternatives (Zelda, Once Human, Where Winds Meet) or abandon the genre — [source: https://pcgaminguniverse.com/best-games-like-genshin-impact/] (confidence: medium)

## Data & Constraints

- Intel Iris Xe integrated graphics averages ~22,344 points in WebGPU browser benchmarks; suitable for 1080p low-to-medium native gaming but may struggle with demanding browser-based 3D games — [source: https://gpubenchtest.com/gpu/intel-r-iris-r-xe-graphics] (confidence: medium)
- WebGPU actual usage is only ~0.004% of page loads despite ~84% browser support — indicates a discoverability/adoption gap for WebGPU-specific content — [source: https://enterno.io/en/s/research-webgpu-adoption-browsers-2026] (confidence: low)
- Firefox on Linux requires manual `dom.webgpu.enabled` flag for WebGPU — directly impacts the Linux use case if WebGPU is the rendering target — [source: https://browsergaming.com/guides/webgpu-not-working/] (confidence: high)
- WebGPU outperforms WebGL for larger workloads and compute-heavy algorithms; WebGL may be preferable for smaller, simpler scenes — [source: https://dl.acm.org/doi/10.1145/3730567.3764504] (confidence: medium)

## AI Asset Licensing

**Question**: Can AI-tooled assets (images, 3D models, textures, audio) be redistributed under the repo's Apache 2.0 license?

### Copyrightability of AI-generated works

- Under US law (as reaffirmed by the U.S. Copyright Office in 2025), purely AI-generated material without sufficient human creative input is **not copyrightable** — only natural persons can be authors. Works incorporating AI-generated material are protected only to the extent of the human author's original contributions (selection, arrangement, modification). — [source: https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf, https://www.copyright.gov/newsnet/2025/1060.html] (confidence: high)
- This means purely AI-generated assets may have **no copyright protection**, which simplifies Apache 2.0 licensing (you can apply the license to uncopyrightable material) but also means downstream users get no copyright assurance. — [source: https://www.apache.org/legal/generative-tooling.html] (confidence: high)

### Apache Software Foundation guidance

- The ASF has explicit **Generative Tooling Guidance**: tool terms must not restrict use of output inconsistently with the Open Source Definition; contributors must have sufficient rights to license output under Apache 2.0; AI-generated output should be disclosed; contributors are responsible for ensuring no copyright infringement. — [source: https://www.apache.org/legal/generative-tooling.html] (confidence: high)
- The ASF notes that purely AI-generated material may not be copyrightable under US law, but this **does not legally prevent** contribution to Apache-licensed projects provided all other conditions are met. — [source: https://www.apache.org/legal/generative-tooling.html] (confidence: high)

### AI tool Terms of Service — critical variability

Tool terms differ significantly and determine whether assets can be redistributed under Apache 2.0:

| Tool | Commercial use | Open-source redistribution | Notes |
|------|---------------|---------------------------|-------|
| **Midjourney** (non-paid) | No | No — CC BY-NC 4.0 | Non-commercial license, incompatible with Apache 2.0 |
| **Midjourney** (paid) | Yes | Unclear — broad license granted to Midjourney | User owns assets but grants perpetual license to platform; ToS does not explicitly permit open-source redistribution |
| **Microsoft Bing Image Creator** | No | No | Personal use only |
| **Adobe Firefly** | Yes | Likely yes | Commercial use allowed with indemnity for some customers |
| **OpenAI** (as of Jan 2026) | Yes | Likely yes | User retains all rights to outputs |
| **Open-source 3D models** (TRELLIS.2, TripoSR, Hunyuan3D) | Yes | Yes | MIT or Apache 2.0 licensed — fully compatible |

— [sources: https://docs.midjourney.com/hc/en-us/articles/32083055291277-Terms-of-Service, https://metacreations.com/3d/open-source-ai-3d/] (confidence: high for Midjourney/Bing restrictions; medium for others — terms change frequently)

### Key findings

1. **Open-source AI models are the safest path**: Running local/open-source AI models (TRELLIS.2 under MIT, Hunyuan3D under Apache 2.0, Stable Diffusion under various licenses) produces assets that are fully compatible with Apache 2.0 redistribution. — [source: https://metacreations.com/3d/open-source-ai-3d/] (confidence: high)

2. **Hosted AI tools are risky**: Many hosted generators (Midjourney free tier, Bing Image Creator) have terms that prohibit commercial use or open-source redistribution. Even paid tiers may grant broad licenses to the platform that create ambiguity. — [source: https://docs.midjourney.com/hc/en-us/articles/32083055291277-Terms-of-Service] (confidence: high)

3. **Human modification matters**: If a human substantially modifies, selects, or arranges AI-generated content, the resulting work may be copyrightable to the extent of human contribution — providing a clearer licensing path. — [source: https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf] (confidence: high)

4. **Disclosure is recommended**: The ASF guidance encourages transparency about AI-generated content in contributions. — [source: https://www.apache.org/legal/generative-tooling.html] (confidence: high)

### Recommendation for this project

- **Preferred approach**: Use open-source AI models with permissive licenses (MIT, Apache 2.0) run locally, or use hosted tools whose terms explicitly permit commercial use AND open-source redistribution (e.g., Adobe Firefly, OpenAI as of 2026).
- **Avoid**: Midjourney free tier, Bing Image Creator, or any tool with NC (NonCommercial) or unclear redistribution terms.
- **Best practice**: Have a human substantially curate/modify AI outputs to establish copyrightable human authorship, and disclose AI assistance in project documentation.

## Evidence Against the Idea

- Browser-based 3D games on integrated graphics (Intel Iris) are performance-limited; the hardware target may not comfortably run an open-world action game in-browser — [source: https://gpubenchtest.com/gpu/intel-r-iris-r-xe-graphics] (confidence: medium)
- Firefox on Linux lacks default WebGPU support, undermining the Linux accessibility use case if WebGPU is required; a WebGL fallback would be needed — [source: https://github.com/gpuweb/gpuweb/wiki/Implementation-Status] (confidence: high)
- Free, gacha-free open-world alternatives already exist on native platforms (Once Human, Where Winds Meet, Zelda), reducing the uniqueness of the value proposition — [source: https://pcgaminguniverse.com/best-games-like-genshin-impact/] (confidence: medium)
- Building a full open-world 3D action-adventure game is an extremely large scope for a solo developer or small team, regardless of platform — ASSUMPTION (confidence: high)
- WebGPU's low actual usage (0.004% of page loads) suggests browser game discoverability and audience reach may be challenging — [source: https://enterno.io/en/s/research-webgpu-adoption-browsers-2026] (confidence: low)
- AI asset licensing is tool-dependent and legally uncertain: purely AI-generated works may not be copyrightable, and many hosted AI tools restrict commercial use or open-source redistribution — [source: https://www.apache.org/legal/generative-tooling.html, https://docs.midjourney.com/hc/en-us/articles/32083055291277-Terms-of-Service] (confidence: high)

## Gaps & Open Questions

- [RESOLVED 2026-12-26: AI-generated asset licensing — can AI-tooled assets be redistributed under Apache 2.0?] See "AI Asset Licensing" section above. **Answer**: Yes, but tool-dependent. Open-source AI models with permissive licenses (MIT/Apache 2.0) are fully compatible. Hosted tools vary — Midjourney free tier and Bing Image Creator are incompatible; Adobe Firefly and OpenAI (2026) permit commercial use. Human curation/modification of outputs establishes clearer copyright. Disclose AI assistance per ASF guidance.
- [NEEDS CLARIFICATION: Single-player or multiplayer? Scope of "open world" (size, content volume)?]
- [NEEDS CLARIFICATION: What does "free" mean — fully free, free with cosmetics, open source?]
- [NEEDS CLARIFICATION: Target frame rate / resolution on "basic Intel Iris graphics"?]
- [NEEDS CLARIFICATION: Browser technology expectations (WebGL vs WebGPU) and which browsers must be supported?]
- [NEEDS CLARIFICATION: Is Linux support (the original pain point) an explicit requirement, and does the browser target cover it implicitly?]
- [NEEDS CLARIFICATION: Art style and asset sourcing (original assets, asset store, procedurally generated)?]
- [NEEDS CLARIFICATION: Who would build this — solo project, team, timeline, budget?]
- [NEEDS CLARIFICATION: Is this a learning project (repo name suggests spec-driven learning) or a serious product attempt?]
- [NEEDS CLARIFICATION: Combat design references beyond Genshin Impact — any other games that inspire the action combat?]

## Sources

- https://www.gamesindustry.biz/genshin-impacts-protesting-players-arent-just-entitled-gamers-opinion (host: gamesindustry.biz, policy: auto-refused — not on allowlist)
- https://www.phoronix.com/news/Steam-December-2025-Survey (host: phoronix.com, policy: auto-refused — not on allowlist)
- https://itch.io/games/html5 (host: itch.io, policy: auto-refused — not on allowlist)
- https://realmofpeaks.com/ (host: realmofpeaks.com, policy: auto-refused — not on allowlist)
- https://foundplay.io/made-with/webgpu (host: foundplay.io, policy: auto-refused — not on allowlist)
- https://gpuengine.github.io/ (host: gpuengine.github.io, policy: auto-refused — not on allowlist)
- https://github.com/estebanrfp/webgpu-world (host: github.com, policy: allowlisted)
- https://playcanvas.com/project/621332/overview/open-world (host: playcanvas.com, policy: auto-refused — not on allowlist)
- https://www.babylonjs.com/ (host: babylonjs.com, policy: auto-refused — not on allowlist)
- https://pcgaminguniverse.com/best-games-like-genshin-impact/ (host: pcgaminguniverse.com, policy: auto-refused — not on allowlist)
- https://github.com/gpuweb/gpuweb/wiki/Implementation-Status (host: github.com, policy: allowlisted)
- https://genshin.hoyoverse.com/en/news/detail/158502 (host: genshin.hoyoverse.com, policy: auto-refused — not on allowlist)
- https://aifeefee.com/the-html5-gaming-revolution-why-2025-is-the-golden-age-of-browser-games/ (host: aifeefee.com, policy: auto-refused — not on allowlist)
- https://gpubenchtest.com/gpu/intel-r-iris-r-xe-graphics (host: gpubenchtest.com, policy: auto-refused — not on allowlist)
- https://enterno.io/en/s/research-webgpu-adoption-browsers-2026 (host: enterno.io, policy: auto-refused — not on allowlist)
- https://dl.acm.org/doi/10.1145/3730567.3764504 (host: dl.acm.org, policy: auto-refused — not on allowlist)
- https://browsergaming.com/guides/webgpu-not-working/ (host: browsergaming.com, policy: auto-refused — not on allowlist)
- https://www.apache.org/legal/generative-tooling.html (host: apache.org, policy: auto-refused — not on allowlist)
- https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf (host: copyright.gov, policy: auto-refused — not on allowlist)
- https://www.copyright.gov/newsnet/2025/1060.html (host: copyright.gov, policy: auto-refused — not on allowlist)
- https://docs.midjourney.com/hc/en-us/articles/32083055291277-Terms-of-Service (host: midjourney.com, policy: auto-refused — not on allowlist)
- https://metacreations.com/3d/open-source-ai-3d/ (host: metacreations.com, policy: auto-refused — not on allowlist)
- https://opensource.org/license/Apache-2.0 (host: opensource.org, policy: auto-refused — not on allowlist)
