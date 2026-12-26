// three.js WebGPURenderer setup (src/render/renderer.ts per plan.md Project
// Structure). Renderer choice: WebGPURenderer + TSL node materials
// (research.md R1). Fixed internal render resolution (720p, spec FR-005)
// with anti-aliasing off and pixel ratio capped at 1 (spec FR-005,
// research.md R9), CSS-upscaled to the window (index.html styles).

import {
  BoxGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGPURenderer,
  type Color,
} from "three/webgpu";

/** Fixed internal render resolution — 720p (spec FR-005). */
export const RENDER_WIDTH = 1280;
export const RENDER_HEIGHT = 720;

export interface GameRenderer {
  readonly renderer: WebGPURenderer;
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /** The placeholder object rendered on the launch path (US1 scene proof). */
  readonly placeholder: Mesh;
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
  camera.position.set(0, 2, 5);
  camera.lookAt(new Vector3(0, 0, 0));

  // Placeholder geometry generated in code — no art assets (research.md R7).
  // TSL node material per research.md R1 (custom GLSL is unsupported in
  // WebGPURenderer).
  const material = new MeshBasicNodeMaterial();
  material.color.set(0x6688cc) as unknown as Color;
  const placeholder = new Mesh(new BoxGeometry(1, 1, 1), material);
  scene.add(placeholder);

  return {
    renderer,
    scene,
    camera,
    placeholder,
    render() {
      renderer.render(scene, camera);
    },
    dispose() {
      renderer.dispose();
    },
  };
}
