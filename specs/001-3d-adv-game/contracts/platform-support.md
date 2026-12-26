# Contract: Platform Support Detection

**Feature**: `001-3d-adv-game` | **Implements**: FR-001, FR-006; US1 scenarios 1–2 | **Module**: `src/platform/detect.ts`

This is the user-facing contract for how the game decides whether the current browser/platform is supported, and what the player sees when it is not.

## 1. Detection checks (evaluated at bootstrap, in order)

| # | Check | Pass condition | Implementation notes |
|---|---|---|---|
| 1 | WebGPU available | `navigator.gpu` exists **and** `navigator.gpu.requestAdapter()` resolves non-null | Adapter request must complete before renderer creation |
| 2 | Chromium-based browser | `navigator.userAgentData.brands` includes a Chromium brand (e.g. "Chromium", "Google Chrome", "Microsoft Edge") | Fallback: `navigator.userAgent` matches `Chrome\/\d` and not `Firefox\|Safari(?!.*Chrome)` |
| 3 | Linux platform | `navigator.userAgentData.platform === "Linux"` | Fallback: `Linux` present in `navigator.userAgent` |

All three checks MUST pass for the game to initialize. There is **no silent WebGL fallback** — three.js's automatic fallback must never activate because the renderer is only created after this gate passes.

## 2. Supported path (all checks pass)

1. Show a loading indicator while assets load.
2. Initialize renderer and game; transition `GameState: loading → playing` (data-model.md §4).
3. Player reaches interactive gameplay with no install step (US1 scenario 1; SC-001).

## 3. Unsupported path (any check fails)

The player MUST see a clear requirements message **instead of** the game (no blank screen, no broken partial render). Required message content:

> **Unsupported platform**
> This game requires a Chromium-based browser on Linux with WebGPU enabled.
> Please open this page in Chromium on Linux, and ensure WebGPU is available (see the project README for enablement flags).

Contract points:
- Message MUST state all three requirements (Chromium, Linux, WebGPU) regardless of which check failed.
- Message MUST be visible without any controller or input interaction.
- The game loop MUST NOT start; no renderer is created.
- Detection failures SHOULD be logged to the console (which check failed) to aid support/debugging, without blocking the message.

## 4. Verification

- Unit: check functions are pure and unit-tested with mocked `navigator` objects (each check passing/failing independently).
- E2E (Playwright): (a) launch with WebGPU disabled → requirements message visible; (b) launch on supported config → game canvas appears and `GameState` reaches `playing`.
- Manual: opening the URL in Firefox on Linux and in Chromium on Windows shows the message (US1 scenario 2).
