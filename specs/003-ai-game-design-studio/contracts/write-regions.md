# Contract: Write Regions — role output folders and write-scope rules

**Feature**: `003-ai-game-design-studio` | **Phase**: 1 output

This contract owns the studio's write-scope rules: where each role may write (FR-017), what is never writable (FR-016), and how Spec Kit-realm needs are handled (FR-018/FR-019). The pattern `[root]/[role]-agent/` is owned by the spec's Clarifications section; this contract applies it per role. Enforcement mechanics per profile kind are decided in [research.md](../research.md) R5.

## 1. Per-role output folders

| Role (profile) | `docs/` folder | `images/` folder | Typical outputs |
|---|---|---|---|
| AI Director (`studio-director`) | `docs/director-agent/` | `images/director-agent/` | Concept records, evaluation write-ups, vision critiques (FR-020) |
| Writer (`studio-writer`) | `docs/writer-agent/` | — | Story arcs, lore drafts, dialogue sketches |
| Combat System Designer (`studio-combat-system-designer`) | `docs/combat-system-designer-agent/` | — | Combat concept notes, encounter sketches |
| Game Feel Specialist (`studio-game-feel-specialist`) | `docs/game-feel-specialist-agent/` | — | Interaction-naturalness notes, feel critiques |
| UX Designer (`studio-ux-designer`) | `docs/ux-designer-agent/` | — | Interface concept notes, flow sketches |
| Art Director (`studio-art-director`) | `docs/art-director-agent/` | `images/art-director-agent/` | Art direction briefs, style guidance |
| Character Design Artist (`studio-character-design-artist`) | `docs/character-design-artist-agent/` | `images/character-design-artist-agent/` | Character concepts (SVG), design notes |
| Map Designer (`studio-map-designer`) | `docs/map-designer-agent/` | `images/map-designer-agent/` | Map concepts (SVG), layout notes |
| Concept Artist (`studio-concept-artist`) | `docs/concept-artist-agent/` | `images/concept-artist-agent/` | Title/mood art (SVG), visual explorations |
| Environmental Design Specialist (`studio-environmental-designer`) | `docs/environmental-designer-agent/` | `images/environmental-designer-agent/` | Map feeling notes, player-interaction designs |
| Environmental Storytelling Specialist (`studio-environmental-storyteller`) | `docs/environmental-storyteller-agent/` | `images/environmental-storyteller-agent/` | Evidence-placement notes, story-weaving concepts |

Rules:

- Folders are created on first write (`mkdir -p` via the shell tool is permitted); they do not need to pre-exist.
- `docs/` carries Markdown outputs; `images/` carries SVG (text-authored) outputs. A role uses the root appropriate to the artifact; image roles have both folders available.
- File names are chosen by the role, prefixed clearly (e.g. `docs/writer-agent/story-arc-1.md`, `images/concept-artist-agent/title-art.svg`).

## 2. Never writable (FR-016, FR-018)

Spec Kit trees, specs, and source are read-only for every studio agent:

- `specs/**` — all Spec Kit feature artifacts
- `.specify/**` — Spec Kit scripts, memory (including the constitution), templates
- `src/**`, `tests/**`, `scripts/**` — source and test code
- `.vibe/**` — agent profiles themselves (agents must not rewrite the studio)
- `docs/security/**`, `docs/performance/**` — governed project records
- `docs/vision.md` — user-authored; the studio critiques it (FR-020) but never edits it
- `docs/concepts/**` — non-authoritative research stays as the user wrote it
- Root manifests and configs: `package.json`, lock files, `*.config.*`, `install.sh`, `README.md`, `AGENTS.md`, `LICENSE`

## 3. Mechanical enforcement per profile kind

- **Specialist subagents**: file-write/edit tools carry `permission = "ask"`, a **denylist** covering every tree in §2, and an **allowlist** of that role's folders from §1. Denylist wins over allowlist (protected trees are impossible to write); role folders write without a prompt; any other path prompts the user.
- **Director (main agent)**: file-write/edit tools carry `permission = "ask"` — every attempted write surfaces an approval prompt — plus instruction-level rules confining outputs to its §1 folders and forbidding §2 writes. Main-agent profiles cannot carry allow/denylists (Vibe format; research.md R5).
- **Shell writes**: not mechanically confined (known limitation, accepted for the MVP — research.md R5). The constitution (FR-015) binds behavior; non-approved shell writes still pass the session's approval flow.

## 4. Spec Kit realm needs (FR-019)

When a studio agent concludes something belongs in a Spec Kit-managed file (a new feature spec, a constitution amendment, a task addition), it MUST NOT write it. It proposes to the user instead: paste-ready input for `/speckit-specify` (or the appropriate Spec Kit command), composed in conversation or dropped into the role's own folder as a proposal draft. The user executes the Spec Kit command in a normal session. Studio agents are not bound by Spec Kit gates and cannot be, since they cannot write Spec Kit files (FR-018).

## 5. Originality (constitution Principle IV)

Everything written to a role folder is original content produced by the agent: no copied or license-encumbered material, in prose, notes, or SVG. This applies to every artifact the studio produces, since all of it is checked into an Apache-2.0 repository.
