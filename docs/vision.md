# Project Vision

**Status**: Starter draft — open for critique by the studio agents (spec 003, FR-020)
**Created**: 2026-12-27 (UTC)
**Author**: Patrick (starter drafted with AI assistance from the `docs/concepts/vision-statement-003-cq.md` interview answers; edits welcome)

This document states the project's intended direction. It exists so the AI
game design studio (spec 003) has something to evaluate concepts against
(FR-009), something to mention divergence from without gating (FR-012), and
something to critique — including vagueness and contradictions (FR-020).
It is a north star, not a rulebook: only the Non-Negotiables and Non-Goals
below stand; everything else is open to studio proposals.

## Vision Statement

An adventure exploration game set in a world of steam and magic powers.

The player should feel a sense of wonder — the sense that there is something
to see or fight at the other side of that mountain, town, or cave.

Genshin Impact is an inspiration source only; this project is not based on
it. The shared fantasy worth keeping is the drive to always explore and
learn more about the world.

## Design Pillars

1. **Exploration first** — the core of the experience.
2. **Environmental storytelling** — the world teaches its story through
   what is placed in it.

Combat is part of the experience, not its primary part. Since combat is not
a pillar, the combat system may be simplified so that combat reads as one
part of the experience rather than the experience itself.

## Non-Negotiables

These stand. The studio may not propose changing them.

- **Reference hardware**: the game must run on the reference platform
  documented in `docs/performance/2026-12-26-sc002-iris-xe.md` (Intel Iris Xe
  class integrated graphics). Detail lives there, not here.
- **Free**: the game is free — it is being committed to a public repository
  under the project's license (see the constitution, Principle IV).
- **Single player**: no multiplayer of any kind.

## Negotiable, With Context

- **Platform**: the current browser-based platform (spec 001: Chromium on
  Linux with WebGPU) is negotiable, not a non-negotiable. The studio should
  weigh that changing platform means changing the tech stack built so far.

## Non-Goals

These are explicitly out of scope. The studio should not propose them.

- **Photorealistic graphics**.

## Open Frontier

Questions the studio is meant to help explore — no answers yet:

- How to mix combat and puzzles into environmental storytelling.
- Since combat is not a main focus, how to make it accessible so a player
  can shorten combat encounters if they choose.

## Relationship to Other Artifacts

- The project constitution (`.specify/memory/constitution.md`) binds all
  work and all studio agents; this vision does not override it.
- Concept starters in `docs/concepts/` are non-authoritative background,
  including the interview answers this document grew from.
- This vision is itself open to critique by studio agents (spec 003,
  FR-020); pointing out vagueness or contradictions here is useful output.
