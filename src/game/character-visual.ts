// Character visual (src/game/character-visual.ts per plan.md Project
// Structure). Spec FR-018/FR-022; research.md R5/R6 — 1.7 m caricatured
// figure built from three.js primitives (no assets, no skeletal
// animation), oversized head ~1/3 of height, 3-color high-contrast kit,
// four limb pivots driven by speed / strideLength so playback scales with
// actual speed (no foot-sliding). Documented deferrals: faces, gear
// detail, jump/tuck pose, landing squash.
//
// The pose math is pure and unit-tested (tests/unit/character-visual.test.ts);
// the mesh builder is a thin three.js adapter around it.

import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicNodeMaterial,
  SphereGeometry,
  type Color,
} from "three/webgpu";

/** Distance covered per full gait cycle (m) — rate = speed / strideLength. */
export const STRIDE_LENGTH = 1.4;
/** Bounded limb swing amplitude (radians). */
export const MAX_SWING_ANGLE = 0.6;

/** Gait cycle rate in cycles/s — linear in speed, zero at rest (FR-018). */
export function poseRate(speed: number): number {
  return speed / STRIDE_LENGTH;
}

/** Advance the gait phase; wraps into [0, 1) and stays continuous through
 *  acceleration ramps (phase accumulates, never resets). */
export function advancePhase(phase: number, speed: number, dtSeconds: number): number {
  const next = phase + poseRate(speed) * dtSeconds;
  return ((next % 1) + 1) % 1;
}

/**
 * Foot offset relative to the body during the gait cycle (m).
 * Contact phase φ ∈ [0, 0.5]: the planted foot moves backward linearly,
 * spanning strideLength/2 — with rate = speed/strideLength its backward
 * speed is exactly the ground speed, so world foot velocity is zero (no
 * foot-sliding, FR-018). Swing phase φ ∈ [0.5, 1]: the foot returns
 * forward; continuous at both boundaries.
 */
export function contactFootOffset(phase: number): number {
  const phi = ((phase % 1) + 1) % 1;
  const half = STRIDE_LENGTH / 4; // ±quarter-stride around the hip
  if (phi <= 0.5) {
    return half - STRIDE_LENGTH * phi; // +half → −half, slope −stride/cycle
  }
  return -half + STRIDE_LENGTH * (phi - 0.5); // −half → +half
}

/** Limb swing angle (radians), bounded by ±MAX_SWING_ANGLE. Arms use the
 *  opposite phase to legs (contralateral gait). */
export function limbSwingAngle(phase: number): number {
  return MAX_SWING_ANGLE * Math.sin(2 * Math.PI * phase);
}

// ---------------------------------------------------------------------------
// Mesh builder (three.js adapter; primitives only, research.md R5)
// ---------------------------------------------------------------------------

export interface CharacterParts {
  readonly group: Group;
  readonly pivots: {
    readonly leftArm: Group;
    readonly rightArm: Group;
    readonly leftLeg: Group;
    readonly rightLeg: Group;
  };
}

const KIT = {
  shirt: 0xd94f4f, // high-contrast red top
  pants: 0x3f5fd9, // blue trousers
  skin: 0xf2c49b, // head/hands
} as const;

function flatMesh(
  geometry: BoxGeometry | SphereGeometry,
  color: number,
): Mesh {
  const material = new MeshBasicNodeMaterial();
  material.color.set(color) as unknown as Color;
  return new Mesh(geometry, material);
}

/**
 * Build the 1.7 m caricatured avatar (FR-018/FR-022): legs 0.55 m, torso
 * 0.55 m, oversized head Ø 0.55 m (~1/3 of height). Origin at the feet;
 * the model faces +z. Limb pivots are Groups so applyPose can rotate them.
 */
export function buildCharacterMesh(): CharacterParts {
  const group = new Group();

  const makeLimb = (x: number, y: number, w: number, h: number, color: number): Group => {
    const pivot = new Group();
    pivot.position.set(x, y, 0);
    const mesh = flatMesh(new BoxGeometry(w, h, w), color);
    mesh.position.y = -h / 2;
    pivot.add(mesh);
    group.add(pivot);
    return pivot;
  };

  // Legs (pants) — hip pivots at y = 0.55.
  const leftLeg = makeLimb(-0.13, 0.55, 0.18, 0.55, KIT.pants);
  const rightLeg = makeLimb(0.13, 0.55, 0.18, 0.55, KIT.pants);

  // Torso (shirt).
  const torso = flatMesh(new BoxGeometry(0.5, 0.55, 0.3), KIT.shirt);
  torso.position.y = 0.55 + 0.275;
  group.add(torso);

  // Arms (shirt sleeves + skin hands) — shoulder pivots at y ≈ 1.05.
  const leftArm = makeLimb(-0.32, 1.05, 0.14, 0.5, KIT.shirt);
  const rightArm = makeLimb(0.32, 1.05, 0.14, 0.5, KIT.shirt);
  for (const arm of [leftArm, rightArm]) {
    const hand = flatMesh(new BoxGeometry(0.15, 0.12, 0.15), KIT.skin);
    hand.position.y = -0.56;
    arm.add(hand);
  }

  // Oversized head (~1/3 of the 1.7 m height) with a simple nose so the
  // facing direction reads at the drone camera distance.
  const head = flatMesh(new SphereGeometry(0.275, 16, 12), KIT.skin);
  head.position.y = 1.7 - 0.275;
  group.add(head);
  const nose = flatMesh(new BoxGeometry(0.08, 0.08, 0.1), KIT.skin);
  nose.position.set(0, 1.42, 0.27);
  group.add(nose);

  return { group, pivots: { leftArm, rightArm, leftLeg, rightLeg } };
}

/** Drive the four limb pivots from the gait phase (contralateral gait). */
export function applyPose(parts: CharacterParts, phase: number): void {
  parts.pivots.leftLeg.rotation.x = limbSwingAngle(phase);
  parts.pivots.rightLeg.rotation.x = limbSwingAngle(phase + 0.5);
  parts.pivots.leftArm.rotation.x = limbSwingAngle(phase + 0.5);
  parts.pivots.rightArm.rotation.x = limbSwingAngle(phase);
}
