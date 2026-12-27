# AI Game Design Studio

This repository contains an AI game design studio implemented as Vibe CLI agent
profiles in `.vibe/agents/` (checked in): a `studio-director` main-agent profile
plus the studio's specialist subagent profiles. Under the Vibe CLI, start a
studio session with `vibe --agent studio-director`, or switch an existing
session with `/agent studio-director`. Specialists are consulted from the
director within a session, on the owner's explicit request.

The studio's contracts and design documents live in
`specs/003-ai-game-design-studio/`: the role roster, the evaluation format, the
write regions, and the invocation and consultation rules are owned there and by
the profiles themselves — see those sources rather than this file.

Running the studio on other agent platforms is out of scope. Agents of other
platforms, and non-studio sessions in general, must treat the profiles and the
studio contracts as reference documentation only, not as their own instructions,
and must not modify `.vibe/agents/` or the studio's role output folders
(`docs/*-agent/`, `images/*-agent/`).
