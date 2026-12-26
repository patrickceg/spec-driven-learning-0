// three.js WebGPURenderer setup (src/render/renderer.ts per plan.md Project
// Structure). Renderer choice: WebGPURenderer + TSL node materials
// (research.md R1). Fixed internal render resolution (720p, spec FR-005)
// with anti-aliasing off and pixel ratio capped at 1 (spec FR-005,
// research.md R9), CSS-upscaled to the window (index.html styles).

import {
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGPURenderer,
} from "three/webgpu";

/** Fixed internal render resolution — 720p (spec FR-005). */
export const RENDER_WIDTH = 1280;
export const RENDER_HEIGHT = 720;

export interface GameRenderer {
  readonly renderer: WebGPURenderer;
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /** Render one frame. */
  render(): void;
  dispose(): void;
}

/**
 * Create the WebGPU renderer, scene, and camera. Must only be called AFTER
 * the platform detection gate passed (contracts/platform-support.md §1 —
 * no silent WebGL fallback).
 */
export async function createRenderer(canvasHost: HTMLElement): Promise<GameRenderer> {
  const renderer = new WebGPURenderer({
    antialias: false, // anti-aliasing off (spec FR-005)
  });
  renderer.setPixelRatio(1); // pixel ratio capped at 1 (research.md R9)
  // Fixed internal resolution, CSS-upscaled to the window by #app canvas
  // styles in index.html; updateStyle=false so CSS keeps control of layout.
  renderer.setSize(RENDER_WIDTH, RENDER_HEIGHT, false);
  await renderer.init();

  canvasHost.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = null;

  const camera = new PerspectiveCamera(60, RENDER_WIDTH / RENDER_HEIGHT, 0.1, 100);
  // Framing for the 20×20 placeholder arena (data-model.md §3): an elevated
  // third-person angle that keeps the spawn point and the enemy placement
  // in view. Encounter meshes (floor, player, enemy) are added to the scene
  // by the bootstrap (src/main.ts, T035 wiring).
  camera.position.set(0, 12, 14);
  camera.lookAt(new Vector3(0, 0, 0));

  return {
    renderer,
    scene,
    camera,
    render() {
      renderer.render(scene, camera);
    },
    dispose() {
      renderer.dispose();
    },
  };
}
