// Waystation geometry (src/world/waystation.ts per plan.md Project
// Structure). data-model.md §4; research.md R5/R6; spec FR-010, FR-015.
// Terrace, oversized boiler/pipes/gauge props (caricatured, meeting the
// SC-008 pixel floors at the 19 m drone camera), valve wheel with cyan
// signature ring, button-glyph sprite (in-world, not DOM — FR-012),
// lift tower + platform with cyan edge strip, ledge dressing, and the
// activation-chain effect meshes (steam puffs, pressure-burst ring).
// All code-generated primitives — no assets (FR-021).

import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicNodeMaterial,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  type Color,
} from "three/webgpu";
import {
  BOILER,
  LEDGE_Y,
  LIFT_CENTER,
  LIFT_PLATFORM_SIZE,
  TERRACE,
  TERRACE_CENTER,
  VALVE_POSITION,
  type Vec3,
} from "./terrain";

export interface WaystationParts {
  readonly group: Group;
  /** Valve wheel — rotated by spinAngle while turning. */
  readonly valveWheel: Group;
  /** Cyan signature ring — pulses when the player is in range (FR-012). */
  readonly signatureRing: Mesh;
  /** One button glyph above the valve — visible in range, no text. */
  readonly glyph: Group;
  /** Gauge needle pivot — sweeps red → green during the chain (FR-013). */
  readonly gaugeNeedle: Group;
  /** Lift platform mesh — y set from the lift position function. */
  readonly platform: Group;
  /** Cyan emissive edge strip — switched on when the lift rises. */
  readonly edgeStrip: Group;
  /** 8 steam puff sprites (billboarded quads), hidden until the chain. */
  readonly steamPuffs: Mesh[];
  /** One cyan pressure-burst ring at the boiler base (0.4 s expand). */
  readonly burstRing: Mesh;
  /** World anchors for the steam puffs (pipe joints + valve housing). */
  readonly steamAnchors: Vec3[];
}

const PALETTE = {
  paving: 0xa8a29a,
  boiler: 0x5a5a66,
  boilerBand: 0x3f3f4a,
  copper: 0xb87333,
  gaugeFace: 0xf0e6d2,
  gaugeRed: 0xd94f4f,
  gaugeGreen: 0x4fbf6a,
  needle: 0x2a2a30,
  brass: 0xc9a227,
  cyan: 0x35e0e0,
  timber: 0x6b4f2a,
  iron: 0x8a8a95,
  crate: 0x9a6b3f,
  glyph: 0xffffff,
} as const;

function flat(geometry: BoxGeometry | CylinderGeometry | SphereGeometry | TorusGeometry | RingGeometry | CircleGeometry, color: number): Mesh {
  const material = new MeshBasicNodeMaterial();
  material.color.set(color) as unknown as Color;
  return new Mesh(geometry, material);
}

function box(w: number, h: number, d: number, color: number): Mesh {
  return flat(new BoxGeometry(w, h, d), color);
}

/**
 * Build the waystation. Origins: terrace center (67, 26); boiler at
 * (67, 26.5); valve on the far (north) side at (67, 23); lift at
 * (61, 18.5) against the cliff, tower ~10 m so it reads on the skyline
 * from spawn (SC-001).
 */
export function buildWaystation(): WaystationParts {
  const group = new Group();

  // Terrace paving (14 × 12 m at the cliff base, FR-009).
  const paving = box(
    TERRACE.maxX - TERRACE.minX,
    0.1,
    TERRACE.maxZ - TERRACE.minZ,
    PALETTE.paving,
  );
  paving.position.set(TERRACE_CENTER.x, -0.05, TERRACE_CENTER.z);
  group.add(paving);

  // Oversized boiler: Ø 3 m × 4 m (SC-008 silhouette floor).
  const boiler = flat(new CylinderGeometry(BOILER.radius, BOILER.radius, BOILER.height, 20), PALETTE.boiler);
  boiler.position.set(BOILER.x, BOILER.height / 2, BOILER.z);
  group.add(boiler);
  const boilerTop = flat(new SphereGeometry(BOILER.radius, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), PALETTE.boiler);
  boilerTop.position.set(BOILER.x, BOILER.height, BOILER.z);
  group.add(boilerTop);
  for (const y of [1.2, 2.8]) {
    const band = flat(new CylinderGeometry(BOILER.radius + 0.06, BOILER.radius + 0.06, 0.18, 20), PALETTE.boilerBand);
    band.position.set(BOILER.x, y, BOILER.z);
    group.add(band);
  }

  // Steam pipes: boiler → lift tower and boiler → valve housing.
  const pipeRun = (from: Vec3, to: Vec3, radius: number): Mesh => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;
    const len = Math.hypot(dx, dy, dz);
    const pipe = flat(new CylinderGeometry(radius, radius, len, 10), PALETTE.copper);
    pipe.position.set((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
    pipe.lookAt(to.x, to.y, to.z);
    pipe.rotateX(Math.PI / 2);
    return pipe;
  };
  group.add(pipeRun({ x: BOILER.x - 1.2, y: 3.4, z: BOILER.z }, { x: LIFT_CENTER.x, y: 8.5, z: LIFT_CENTER.z }, 0.22));
  group.add(pipeRun({ x: BOILER.x, y: 1.0, z: BOILER.z - 1.4 }, { x: VALVE_POSITION.x, y: 1.0, z: VALVE_POSITION.z + 0.4 }, 0.18));

  // Pressure gauge on the boiler's south face (approach side): face
  // Ø 0.8 m (≥ 30 px floor), red/green zones, needle pivot.
  const gauge = new Group();
  gauge.position.set(BOILER.x, 2.6, BOILER.z + BOILER.radius + 0.06);
  const face = flat(new CircleGeometry(0.4, 24), PALETTE.gaugeFace);
  gauge.add(face);
  const redZone = box(0.16, 0.1, 0.02, PALETTE.gaugeRed);
  redZone.position.set(-0.22, 0.18, 0.01);
  redZone.rotation.z = Math.PI / 6;
  gauge.add(redZone);
  const greenZone = box(0.16, 0.1, 0.02, PALETTE.gaugeGreen);
  greenZone.position.set(0.22, 0.18, 0.01);
  greenZone.rotation.z = -Math.PI / 6;
  gauge.add(greenZone);
  const gaugeNeedle = new Group();
  gaugeNeedle.position.set(0, 0, 0.03);
  const needleMesh = box(0.05, 0.34, 0.02, PALETTE.needle);
  needleMesh.position.y = 0.15;
  gaugeNeedle.add(needleMesh);
  gaugeNeedle.rotation.z = Math.PI / 3; // resting in the red zone
  gauge.add(gaugeNeedle);
  group.add(gauge);

  // Valve wheel on the far side of the boiler (FR-011) with the cyan
  // signature ring (outer Ø ~1.5 m, stroke 0.16 m — SC-008 floors).
  const valveWheel = new Group();
  valveWheel.position.set(VALVE_POSITION.x, 1.0, VALVE_POSITION.z);
  const wheel = flat(new TorusGeometry(0.6, 0.08, 10, 24), PALETTE.brass);
  valveWheel.add(wheel);
  for (let i = 0; i < 4; i++) {
    const spoke = box(0.07, 1.12, 0.07, PALETTE.brass);
    spoke.rotation.z = (i * Math.PI) / 4;
    valveWheel.add(spoke);
  }
  const hub = flat(new CylinderGeometry(0.12, 0.12, 0.16, 12), PALETTE.brass);
  hub.rotation.x = Math.PI / 2;
  valveWheel.add(hub);
  group.add(valveWheel);

  const signatureRing = flat(new TorusGeometry(0.66, 0.08, 10, 32), PALETTE.cyan);
  signatureRing.position.set(VALVE_POSITION.x, 1.0, VALVE_POSITION.z - 0.06);
  group.add(signatureRing);

  // Valve housing + stem connecting the wheel to the pipe.
  const housing = box(0.5, 0.5, 0.5, PALETTE.iron);
  housing.position.set(VALVE_POSITION.x, 0.5, VALVE_POSITION.z + 0.1);
  group.add(housing);

  // One button glyph above the valve (in-world sprite, no text, FR-012):
  // a rounded plate with an X — the interact button.
  const glyph = new Group();
  glyph.position.set(VALVE_POSITION.x, 2.3, VALVE_POSITION.z);
  const plate = flat(new CircleGeometry(0.22, 20), PALETTE.glyph);
  glyph.add(plate);
  const crossA = box(0.26, 0.06, 0.02, PALETTE.boilerBand);
  crossA.rotation.z = Math.PI / 4;
  crossA.position.z = 0.01;
  glyph.add(crossA);
  const crossB = box(0.26, 0.06, 0.02, PALETTE.boilerBand);
  crossB.rotation.z = -Math.PI / 4;
  crossB.position.z = 0.01;
  glyph.add(crossB);
  glyph.visible = false;
  group.add(glyph);

  // Lift tower (~10 m, reads ~78 px from spawn) + platform + edge strip.
  const tower = new Group();
  const half = LIFT_PLATFORM_SIZE / 2 + 0.15;
  const postOffsets: Array<[number, number]> = [
    [-half, -half],
    [half, -half],
    [-half, half],
    [half, half],
  ];
  for (const [dx, dz] of postOffsets) {
    const post = box(0.3, 10, 0.3, PALETTE.timber);
    post.position.set(LIFT_CENTER.x + dx, 5, LIFT_CENTER.z + dz);
    tower.add(post);
  }
  const beam = box(LIFT_PLATFORM_SIZE + 0.9, 0.4, 0.4, PALETTE.timber);
  beam.position.set(LIFT_CENTER.x, 10, LIFT_CENTER.z);
  tower.add(beam);
  const pulley = flat(new CylinderGeometry(0.5, 0.5, 0.2, 16), PALETTE.iron);
  pulley.position.set(LIFT_CENTER.x, 9.6, LIFT_CENTER.z);
  pulley.rotation.z = Math.PI / 2;
  tower.add(pulley);
  group.add(tower);

  const platform = new Group();
  platform.position.set(LIFT_CENTER.x, 0, LIFT_CENTER.z);
  const deck = box(LIFT_PLATFORM_SIZE, 0.3, LIFT_PLATFORM_SIZE, PALETTE.iron);
  deck.position.y = -0.15;
  platform.add(deck);
  group.add(platform);

  const edgeStrip = new Group();
  edgeStrip.position.set(LIFT_CENTER.x, 0.02, LIFT_CENTER.z);
  const stripSpecs: Array<[number, number, number, number]> = [
    [0, half, LIFT_PLATFORM_SIZE, 0.1],
    [0, -half, LIFT_PLATFORM_SIZE, 0.1],
    [half, 0, 0.1, LIFT_PLATFORM_SIZE],
    [-half, 0, 0.1, LIFT_PLATFORM_SIZE],
  ];
  for (const [dx, dz, w, d] of stripSpecs) {
    const strip = box(w, 0.06, d, PALETTE.cyan);
    strip.position.set(dx, 0, dz);
    edgeStrip.add(strip);
  }
  edgeStrip.visible = false; // switched on when the lift rises (FR-013)
  group.add(edgeStrip);

  // Ledge dressing: crates + a barrel at the vista point (FR-015).
  const crateA = box(0.8, 0.8, 0.8, PALETTE.crate);
  crateA.position.set(59.5, LEDGE_Y + 0.4, 14.5);
  group.add(crateA);
  const crateB = box(0.6, 0.6, 0.6, PALETTE.crate);
  crateB.position.set(60.4, LEDGE_Y + 0.3, 14.2);
  crateB.rotation.y = 0.4;
  group.add(crateB);
  const barrel = flat(new CylinderGeometry(0.35, 0.35, 0.9, 12), PALETTE.timber);
  barrel.position.set(62.8, LEDGE_Y + 0.45, 14.6);
  group.add(barrel);

  // Activation-chain effects (FR-013; research.md R6): 8 steam puff
  // billboards at pipe joints + valve housing, one pressure-burst ring
  // at the boiler base. Hidden until the chain plays; main.ts animates.
  const steamAnchors: Vec3[] = [
    { x: BOILER.x - 1.2, y: 3.6, z: BOILER.z },
    { x: BOILER.x + 1.0, y: 3.2, z: BOILER.z - 0.8 },
    { x: LIFT_CENTER.x + 0.8, y: 8.2, z: LIFT_CENTER.z },
    { x: VALVE_POSITION.x, y: 1.4, z: VALVE_POSITION.z + 0.3 },
    { x: BOILER.x - 0.6, y: 4.1, z: BOILER.z + 0.6 },
    { x: BOILER.x + 0.9, y: 1.6, z: BOILER.z + 1.2 },
    { x: VALVE_POSITION.x - 0.4, y: 0.9, z: VALVE_POSITION.z - 0.2 },
    { x: BOILER.x, y: 4.3, z: BOILER.z },
  ];
  const steamPuffs = steamAnchors.map((anchor, i) => {
    const puff = flat(new SphereGeometry(0.35 + (i % 3) * 0.08, 8, 6), 0xe8e8f0);
    puff.position.set(anchor.x, anchor.y, anchor.z);
    puff.visible = false;
    group.add(puff);
    return puff;
  });

  const burstRing = flat(new RingGeometry(0.9, 1.0, 32), PALETTE.cyan);
  burstRing.rotation.x = -Math.PI / 2;
  burstRing.position.set(BOILER.x, 0.06, BOILER.z);
  burstRing.visible = false;
  group.add(burstRing);

  return {
    group,
    valveWheel,
    signatureRing,
    glyph,
    gaugeNeedle,
    platform,
    edgeStrip,
    steamPuffs,
    burstRing,
    steamAnchors,
  };
}
