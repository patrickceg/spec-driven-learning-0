// Bootstrap (src/main.ts per plan.md Project Structure):
// platform detection gate → renderer creation → game loop start →
// GameState transition loading → playing (data-model.md §4;
// contracts/platform-support.md §2). On detection failure: requirements
// message instead of the game, failure logged to console (§3); no renderer
// is created and the game loop never starts.
//
// US2 encounter wiring (T035): gamepad input is sampled once per frame
// before the update step (contracts/input-mapping.md §4), then
// input → player → combat → enemy → events:
//   player.update clamps inside Arena.bounds (data-model.md §1);
//   combat.resolveActiveHit evaluates the hit during attackState: active
//     and publishes hitLanded / enemyDefeated via the event bus
//     (data-model.md §1–2);
//   enemy.update runs the passive defeat-display timer (data-model.md §2).

import {
  BoxGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  type Color,
} from "three/webgpu";
import { createEventBus } from "./core/events";
import { createGameLoop, type FrameInput } from "./core/loop";
import { createGameState } from "./core/state";
import { createCombat } from "./game/combat";
import { createEnemy } from "./game/enemy";
import { createPlayer } from "./game/player";
import { createGamepadInput } from "./input/gamepad";
import { getBrowserEnvironment, runPlatformGate } from "./platform/detect";
import { createRenderer, type GameRenderer, RENDER_HEIGHT, RENDER_WIDTH } from "./render/renderer";
import { createDefaultArena } from "./world/arena";
import { createTelemetry, createTelemetryOverlay } from "./ui/telemetry";
import {
  hideLoadingIndicator,
  setupControllerPromptLifecycle,
  showConnectPrompt,
  showLoadingIndicator,
  showUnsupportedMessage,
} from "./ui/prompts";

const messageContainer = document.querySelector<HTMLElement>("#message-container");
const loadingIndicator = document.querySelector<HTMLElement>("#loading-indicator");
const canvasHost = document.querySelector<HTMLElement>("#app");
const controllerPrompt = document.querySelector<HTMLElement>("#controller-prompt");

/** Placeholder geometry generated in code — no art assets (research.md R7). */
function createPlaceholderBox(
  width: number,
  height: number,
  depth: number,
  color: number,
): Mesh {
  // TSL node material per research.md R1 (custom GLSL is unsupported in
  // WebGPURenderer).
  const material = new MeshBasicNodeMaterial();
  material.color.set(color) as unknown as Color;
  return new Mesh(new BoxGeometry(width, height, depth), material);
}

async function bootstrap(): Promise<void> {
  if (!messageContainer || !canvasHost || !loadingIndicator || !controllerPrompt) {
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
  const eventBus = createEventBus(); // hitLanded / enemyDefeated (data-model.md §2)

  // 3. Encounter scene: arena, player, and placeholder enemy
  //    (data-model.md §1–3; spec FR-002/FR-003).
  const arena = createDefaultArena();
  const player = createPlayer(arena.spawnPoint);
  const enemy = createEnemy(arena.enemyPlacement.enemyId, arena.enemyPlacement.position);
  const combat = createCombat();
  const gamepad = createGamepadInput();
  let lastSampledFrameTime: number | undefined;
  let previousStickClicksPressed = false;

  const game: GameRenderer = await createRenderer(canvasHost);

  // 3b. Telemetry (observational only — must not alter game behavior;
  //     contracts/telemetry.md §1–§2). Sampling runs only while playing.
  const telemetry = createTelemetry();
  const telemetryOverlay = createTelemetryOverlay(
    document.querySelector<HTMLElement>("#telemetry-overlay") ??
      (() => {
        throw new Error("Bootstrap failed: #telemetry-overlay is missing");
      })(),
    telemetry,
    {
      renderWidth: RENDER_WIDTH,
      renderHeight: RENDER_HEIGHT,
      antialias: "off", // spec FR-005
      rendererBackend: "WebGPU", // confirmed by the platform gate (no fallback)
      getRenderInfo: () => ({
        // Per-frame counters (three.js Info: autoReset zeroes these at the
        // start of each render() — `render.calls` is cumulative and must
        // NOT be used here).
        drawCalls: game.renderer.info.render.drawCalls,
        triangles: game.renderer.info.render.triangles,
      }),
    },
  );

  // Arena floor sized from the bounds default (data-model.md §3).
  const arenaWidth = arena.bounds.max.x - arena.bounds.min.x;
  const arenaDepth = arena.bounds.max.z - arena.bounds.min.z;
  const floor = createPlaceholderBox(arenaWidth, 0.2, arenaDepth, 0x2a3a4a);
  floor.position.set(
    (arena.bounds.min.x + arena.bounds.max.x) / 2,
    -0.1,
    (arena.bounds.min.z + arena.bounds.max.z) / 2,
  );
  game.scene.add(floor);

  const playerMesh = createPlaceholderBox(0.6, 1.2, 0.6, 0x66cc88);
  game.scene.add(playerMesh);

  const enemyMesh = createPlaceholderBox(0.8, 1.4, 0.8, 0xcc5555);
  game.scene.add(enemyMesh);

  // 4. Game loop: input sampled once per frame, then update, then render
  //    (contracts/input-mapping.md §4).
  const loop = createGameLoop({
    sampleInput: (): FrameInput => gamepad.poll(),
    update: (input: FrameInput, deltaMs: number) => {
      // Telemetry: sample the true frame interval (performance.now()
      // deltas per contracts/telemetry.md §1), only while playing.
      if (gameState.state === "playing") {
        const now = performance.now();
        if (lastSampledFrameTime !== undefined) {
          telemetry.recordFrame(now - lastSampledFrameTime);
        }
        lastSampledFrameTime = now;
      }

      // Overlay toggle, gamepad side: LS+RS click together (edge-detected;
      // contracts/telemetry.md §2). The F3 side lives in the overlay itself.
      const stickClicksPressed = gamepad.areBothStickClicksPressed();
      if (stickClicksPressed && !previousStickClicksPressed) {
        telemetryOverlay.toggle();
      }
      previousStickClicksPressed = stickClicksPressed;

      // World-axis-aligned movement (contracts/input-mapping.md §2). The
      // camera sits at +z looking toward the origin, so screen-forward is
      // −z: stick up (axes[1] = −1) must DECREASE z — pass the axis through
      // un-negated. Stick right (axes[0] = +1) increases x, which appears
      // right on screen for this camera.
      player.update({ moveX: input.moveX, moveY: input.moveY }, deltaMs, arena.bounds);
      if (input.attackPressed) {
        player.startAttack(); // no-op while an attack is in progress
      }
      // Hit evaluated during attackState: active (data-model.md §1);
      // publishes hitLanded / enemyDefeated (data-model.md §2).
      combat.resolveActiveHit(player, enemy, eventBus);
      enemy.update(deltaMs);

      // Sync the placeholder meshes with the entities.
      playerMesh.position.set(player.position.x, 0.6, player.position.z);
      playerMesh.rotation.y = player.facing;
      enemyMesh.position.set(enemy.position.x, 0.7, enemy.position.z);
      // Visibly removed after the defeat display (data-model.md §2).
      enemyMesh.visible = !enemy.removed;
    },
    render: () => {
      game.render();
      // Refresh the overlay AFTER rendering: three.js resets the per-frame
      // draw-call/triangle counters on its internal animation-loop tick
      // between our frames, so this is the only point where the current
      // frame's values are still live (contracts/telemetry.md §2).
      telemetryOverlay.update();
    },
  });

  // 5. Controller prompts (contracts/input-mapping.md §1): the game reaches
  //    `playing` with no pad; `gamepadconnected`/`gamepaddisconnected` drive
  //    the connect/reconnect prompts.
  setupControllerPromptLifecycle(controllerPrompt);
  if (!gamepad.hasController()) {
    showConnectPrompt(controllerPrompt);
  }

  // Initial scene ready → GameState transition loading → playing
  // (data-model.md §4; the only transition in this slice).
  loop.start();
  gameState.transitionToPlaying();
  hideLoadingIndicator(loadingIndicator);

  // Test hooks so e2e can observe the run state and the encounter scene.
  (window as unknown as { __gameState?: { state: string } }).__gameState = gameState;
  (window as unknown as { __eventBus?: unknown }).__eventBus = eventBus;
  (window as unknown as { __encounter?: unknown }).__encounter = {
    get enemyVisible(): boolean {
      return enemyMesh.visible;
    },
    get playerVisible(): boolean {
      return playerMesh.visible;
    },
  };
}

bootstrap().catch((error: unknown) => {
  // Never leave a blank/broken screen: any bootstrap failure on the
  // supported path also shows the requirements message (contracts §3).
  console.error("[bootstrap] Fatal error during launch:", error);
  if (messageContainer) {
    showUnsupportedMessage(messageContainer);
  }
});
