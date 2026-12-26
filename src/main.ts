// Bootstrap (src/main.ts per plan.md Project Structure):
// platform detection gate → renderer creation → game loop start →
// GameState transition loading → playing (data-model.md §4;
// contracts/platform-support.md §2). On detection failure: requirements
// message instead of the game, failure logged to console (§3); no renderer
// is created and the game loop never starts.

import { createEventBus } from "./core/events";
import { createGameLoop, type FrameInput } from "./core/loop";
import { createGameState } from "./core/state";
import { getBrowserEnvironment, runPlatformGate } from "./platform/detect";
import { createRenderer } from "./render/renderer";
import {
  hideLoadingIndicator,
  showLoadingIndicator,
  showUnsupportedMessage,
} from "./ui/prompts";

const messageContainer = document.querySelector<HTMLElement>("#message-container");
const loadingIndicator = document.querySelector<HTMLElement>("#loading-indicator");
const canvasHost = document.querySelector<HTMLElement>("#app");

// No controller in this part of the slice: the launch path (US1) must be
// testable without a pad (spec edge case). Gamepad wiring arrives with US2.
function sampleInput(): FrameInput {
  return { moveX: 0, moveY: 0, attackPressed: false };
}

async function bootstrap(): Promise<void> {
  if (!messageContainer || !canvasHost || !loadingIndicator) {
    throw new Error("Bootstrap failed: required DOM containers are missing");
  }

  // 1. Platform detection gate — BEFORE any renderer creation.
  const gate = await runPlatformGate(getBrowserEnvironment());
  if (!gate.supported) {
    // Log which check failed to aid support/debugging (§3, SHOULD)…
    console.error(
      `[platform] Unsupported platform: ${gate.failedCheck} check failed. ` +
        "This game requires a Chromium-based browser on Linux with WebGPU enabled.",
    );
    // …and show the requirements message instead of the game (§3, MUST).
    showUnsupportedMessage(messageContainer);
    return;
  }

  // 2. Supported path: loading indicator while the scene initializes (§2).
  showLoadingIndicator(loadingIndicator);

  const gameState = createGameState();
  const eventBus = createEventBus(); // hit landed / enemy defeated (US2 wiring)

  let placeholderRotation = 0;
  const game = await createRenderer(canvasHost);

  // 3. Game loop: input sampled once per frame, then update, then render
  //    (contracts/input-mapping.md §4).
  const loop = createGameLoop({
    sampleInput,
    update: (_input: FrameInput, deltaMs: number) => {
      placeholderRotation += (deltaMs / 1000) * 0.5;
      game.placeholder.rotation.y = placeholderRotation;
      game.placeholder.rotation.x = placeholderRotation * 0.3;
    },
    render: () => {
      game.render();
    },
  });

  // Initial scene ready → GameState transition loading → playing
  // (data-model.md §4; the only transition in this slice).
  loop.start();
  gameState.transitionToPlaying();
  hideLoadingIndicator(loadingIndicator);

  // Test hook so e2e can observe the minimal run state (data-model.md §4).
  (window as unknown as { __gameState?: { state: string } }).__gameState = gameState;

  // Keep references reachable for the US2 encounter wiring (T035).
  (window as unknown as { __eventBus?: unknown }).__eventBus = eventBus;
}

bootstrap().catch((error: unknown) => {
  // Never leave a blank/broken screen: any bootstrap failure on the
  // supported path also shows the requirements message (contracts §3).
  console.error("[bootstrap] Fatal error during launch:", error);
  if (messageContainer) {
    showUnsupportedMessage(messageContainer);
  }
});
