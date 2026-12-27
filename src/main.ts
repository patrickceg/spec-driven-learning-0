// Bootstrap (src/main.ts per plan.md Project Structure) — REWIRED for the
// town-outskirts loop (research.md R1): platform gate → renderer → slice.
// Spawn at Terrain.spawnPoint facing the waystation (FR-002); drone follow
// camera (FR-016); analytic terrain + visible surface; one interactible
// (valve) driving the activation chain and the one-shot lift to the +7 m
// ledge (FR-010–FR-015). Test hooks per data-model.md §8:
// `window.__gameState` and `window.__slice` (read-only snapshot).

import { Color, Fog, SphereGeometry, Mesh, MeshBasicNodeMaterial, Vector3 } from "three/webgpu";
import { createEventBus } from "./core/events";
import { createGameLoop } from "./core/loop";
import { createGameState } from "./core/state";
import {
  advancePhase,
  applyPose,
  buildCharacterMesh,
} from "./game/character-visual";
import { createLift } from "./game/lift";
import { createPlayer } from "./game/player";
import { createValve } from "./game/valve";
import { createGamepadInput } from "./input/gamepad";
import { getBrowserEnvironment, runPlatformGate } from "./platform/detect";
import {
  createCameraRig,
  VFOV_DEGREES,
  yawToFace,
} from "./render/camera";
import { createRenderer } from "./render/renderer";
import { createSliceState } from "./slice/state";
import { buildBackdrop, createBackdropMesh, FOG_FAR, FOG_NEAR } from "./world/backdrop";
import {
  BOILER,
  createWorldQuery,
  LIFT_CENTER,
  spawnPoint,
  TERRACE_CENTER,
} from "./world/terrain";
import { buildTerrainSurface, createTerrainMesh } from "./world/terrain-mesh";
import { buildWaystation } from "./world/waystation";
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

const SKY_COLOR = 0xbfd8e8;

/** Landing dust puff pool (FR-018; research.md R6 — 2–4 particles). */
function createDustPuffs(scene: THREE_Scene): Mesh[] {
  const puffs: Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const material = new MeshBasicNodeMaterial();
    material.color.set(0xc2b280);
    const puff = new Mesh(new SphereGeometry(0.14, 6, 4), material);
    puff.visible = false;
    scene.add(puff);
    puffs.push(puff);
  }
  return puffs;
}

type THREE_Scene = import("three/webgpu").Scene;

async function bootstrap(): Promise<void> {
  if (!messageContainer || !canvasHost || !loadingIndicator || !controllerPrompt) {
    throw new Error("Bootstrap failed: required DOM containers are missing");
  }

  // 1. Platform detection gate — BEFORE any renderer creation.
  const gate = await runPlatformGate(getBrowserEnvironment());
  if (!gate.supported) {
    console.error(
      `[platform] Unsupported platform: ${gate.failedCheck} check failed. ` +
        "This game requires a Chromium-based browser on Linux with WebGPU enabled.",
    );
    showUnsupportedMessage(messageContainer);
    return;
  }

  // 2. Supported path: loading indicator while the scene initializes.
  showLoadingIndicator(loadingIndicator);

  const gameState = createGameState();
  const eventBus = createEventBus();
  const sliceState = createSliceState();

  // 3. Renderer, scene, fog, and the slice's code-generated geometry.
  const game = await createRenderer(canvasHost);
  game.camera.fov = VFOV_DEGREES;
  game.camera.updateProjectionMatrix();
  game.scene.background = new Color(SKY_COLOR);
  game.scene.fog = new Fog(SKY_COLOR, FOG_NEAR, FOG_FAR);

  game.scene.add(createTerrainMesh(buildTerrainSurface()));
  const waystation = buildWaystation();
  game.scene.add(waystation.group);
  game.scene.add(createBackdropMesh(buildBackdrop()));
  const character = buildCharacterMesh();
  game.scene.add(character.group);
  const dustPuffs = createDustPuffs(game.scene);

  // 4. Entities: player at the spawn point, camera rig behind them facing
  //    the waystation (frame-1 composition, FR-002/SC-001), valve, lift.
  const world = createWorldQuery();
  const player = createPlayer(spawnPoint, { eventBus });
  const cameraRig = createCameraRig({
    initialYaw: yawToFace(spawnPoint, {
      x: TERRACE_CENTER.x,
      y: 0,
      z: TERRACE_CENTER.z,
    }),
    playerPos: spawnPoint,
  });
  const valve = createValve({ sliceState, eventBus });
  const lift = createLift({ sliceState, eventBus });
  const gamepad = createGamepadInput({
    onConnect: () => setupControllerPromptLifecycle(controllerPrompt),
    onDisconnect: () => setupControllerPromptLifecycle(controllerPrompt),
  });

  // Landing dust puffs (FR-018): small burst at the landing position.
  const dustTimers: number[] = [0, 0, 0, 0];
  eventBus.on("landed", (payload) => {
    for (let i = 0; i < dustPuffs.length; i++) {
      const puff = dustPuffs[i]!;
      puff.position.set(
        payload.position.x + (i - 1.5) * 0.18,
        payload.position.y + 0.1,
        payload.position.z + ((i % 2) - 0.5) * 0.18,
      );
      puff.scale.setScalar(0.6);
      puff.visible = true;
      dustTimers[i] = 400;
    }
  });

  // 5. Game loop: input sampled once per frame, then update, then render
  //    (contracts/input-mapping.md §4).
  let gaitPhase = 0;
  let elapsedMs = 0;
  let frame1Checked = false;
  let waystationVisibleOnFrame1 = false;

  const loop = createGameLoop({
    sampleInput: () => gamepad.poll(),
    update: (input, deltaMs) => {
      elapsedMs += deltaMs;

      // Slice state machine + device edge detection (contracts/slice-state.md).
      sliceState.update(deltaMs);
      valve.update();

      // Player: camera-relative movement, jump, wade, lift parenting.
      player.update(
        {
          moveX: input.moveX,
          moveY: input.moveY,
          jumpPressed: input.jumpPressed,
          cameraYaw: cameraRig.yaw,
          platform: lift.platformInfo(),
        },
        deltaMs,
        world,
      );
      if (input.interactPressed) {
        valve.tryInteract(player.position);
      }
      lift.update(player);

      // Camera rig → three.js camera. The look target sits at ~head height
      // (1.6 m) so the horizon and the distant POI stay inside the 50° vFOV
      // (SC-001) — the fixed ~26.6° figure is the boom elevation
      // atan(8.5/17), not the view pitch. No collision handling (FR-017).
      cameraRig.update(deltaMs, player.position, player.velocity, input.cameraOrbitX);
      game.camera.position.set(
        cameraRig.position.x,
        cameraRig.position.y,
        cameraRig.position.z,
      );
      game.camera.lookAt(
        player.position.x + cameraRig.lookAheadOffset.x,
        player.position.y + 1.6,
        player.position.z + cameraRig.lookAheadOffset.z,
      );

      // Character visual: position, facing, speed-scaled gait (FR-018).
      character.group.position.set(player.position.x, player.position.y, player.position.z);
      character.group.rotation.y = player.facing;
      const speed = Math.hypot(player.velocity.x, player.velocity.z);
      gaitPhase = advancePhase(gaitPhase, speed, deltaMs / 1000);
      applyPose(character, gaitPhase);

      // Valve wheel spin + in-range cue (FR-011, FR-012).
      waystation.valveWheel.rotation.z = valve.spinAngle;
      const cue = valve.inRangeCue(player.position);
      const pulse = cue.ringPulse ? 1 + 0.12 * Math.sin(elapsedMs / 90) : 1;
      waystation.signatureRing.scale.setScalar(pulse);
      waystation.glyph.visible = cue.glyphVisible;
      waystation.glyph.position.y = 2.3 + 0.08 * Math.sin(elapsedMs / 220);

      // Activation chain effects (FR-013; contracts/slice-state.md §4).
      const t = sliceState.activationElapsed;
      // Gauge needle: rest in the red zone, sweep to green with overshoot.
      if (t === null) {
        waystation.gaugeNeedle.rotation.z = Math.PI / 3;
      } else if (t < 500) {
        const p = t / 500;
        const eased = 1 - Math.pow(1 - p, 3) + Math.sin(p * Math.PI) * 0.25 * (1 - p);
        waystation.gaugeNeedle.rotation.z = Math.PI / 3 - eased * ((2 * Math.PI) / 3);
      } else {
        waystation.gaugeNeedle.rotation.z = -Math.PI / 3;
      }
      // Steam puffs: 8 billboards drifting up over the steam window.
      for (let i = 0; i < waystation.steamPuffs.length; i++) {
        const puff = waystation.steamPuffs[i]!;
        const anchor = waystation.steamAnchors[i]!;
        const local = t === null ? -1 : t - 200 - i * 90;
        if (local >= 0 && local < 1500) {
          const p = local / 1500;
          puff.visible = true;
          puff.position.set(anchor.x, anchor.y + p * 2.2, anchor.z);
          puff.scale.setScalar(0.5 + p * 1.1);
        } else {
          puff.visible = false;
        }
      }
      // One 0.4 s cyan pressure-burst ring at the boiler base (1 → 6 m).
      if (t !== null && t >= 300 && t < 700) {
        const p = (t - 300) / 400;
        waystation.burstRing.visible = true;
        waystation.burstRing.scale.setScalar(1 + p * 5);
      } else {
        waystation.burstRing.visible = false;
      }
      // Lift: platform position + cyan edge strip while not at bottom.
      waystation.platform.position.y = lift.platformTop();
      waystation.edgeStrip.visible = sliceState.lift !== "bottom";
      waystation.edgeStrip.position.y = lift.platformTop() + 0.02;

      // Landing dust puffs lifetime.
      for (let i = 0; i < dustPuffs.length; i++) {
        if (dustTimers[i]! > 0) {
          dustTimers[i] = dustTimers[i]! - deltaMs;
          const puff = dustPuffs[i]!;
          const p = 1 - dustTimers[i]! / 400;
          puff.scale.setScalar(0.6 + p * 1.4);
          puff.position.y += (deltaMs / 1000) * 0.4;
          if (dustTimers[i]! <= 0) puff.visible = false;
        }
      }
    },
    render: () => {
      game.render();
      // Frame-1 composition check (SC-001): the waystation lift tower and
      // boiler must project inside the viewport on the first rendered frame.
      if (!frame1Checked) {
        frame1Checked = true;
        game.camera.updateMatrixWorld();
        const towerTop = new Vector3(LIFT_CENTER.x, 10, LIFT_CENTER.z).project(game.camera);
        const boilerTop = new Vector3(BOILER.x, BOILER.height, BOILER.z).project(game.camera);
        const inView = (v: Vector3) =>
          v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1;
        waystationVisibleOnFrame1 = inView(towerTop) && inView(boilerTop);
      }
    },
  });

  // 6. Controller prompts (inherited wiring; not a requirement this slice —
  //    spec.md Clarifications).
  setupControllerPromptLifecycle(controllerPrompt);
  if (!gamepad.hasController()) {
    showConnectPrompt(controllerPrompt);
  }

  // Initial scene ready → GameState transition loading → playing.
  loop.start();
  gameState.transitionToPlaying();
  hideLoadingIndicator(loadingIndicator);

  // 7. Test hooks (data-model.md §8) — read-only snapshots for e2e.
  (window as unknown as { __gameState?: { state: string } }).__gameState = gameState;
  (window as unknown as { __slice?: unknown }).__slice = {
    get playerPosition() {
      return { x: player.position.x, y: player.position.y, z: player.position.z };
    },
    get valveState() {
      return sliceState.valve;
    },
    get liftState() {
      return sliceState.lift;
    },
    get waystationVisibleOnFrame1() {
      return waystationVisibleOnFrame1;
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
