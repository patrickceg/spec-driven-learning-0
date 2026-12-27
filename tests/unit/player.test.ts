import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/core/events";
import {
  AIRTIME,
  COYOTE_TIME,
  createPlayer,
  GRAVITY,
  JUMP_BUFFER,
  JUMP_HEIGHT,
  JUMP_V0,
  RUN_JUMP_DISTANCE,
  RUN_SPEED,
  WALK_JUMP_DISTANCE,
  WALK_SPEED,
  WADE_SPEED,
  type PlayerInput,
} from "../../src/game/player";
import {
  createWorldQuery,
  spawnPoint,
  STREAM_BED_Y,
  type Vec3,
  type WorldQuery,
} from "../../src/world/terrain";

// PlayerCharacter movement (data-model.md §1; tasks T015/T020):
// walk/run speeds, accel/decel, camera-relative rotation, wade clamp,
// fixed full-height jump impulse, airtime, walk/run jump distances,
// air-speed lock, coyote time 0.12 s, jump buffer 0.15 s.
// Spec FR-004, FR-005, FR-006, FR-007.

const DT = 1; // ms — fine-grained stepping for arc math
const FLAT: Vec3 = { x: 100, y: 0, z: 100 }; // open bowl floor

function stick(mag: number, dirX = 0, dirZ = -1): { moveX: number; moveY: number } {
  // dirZ = −1 is stick-up (forward); returns post-deadzone stick input.
  return { moveX: dirX * mag, moveY: dirZ * mag };
}

function input(partial: Partial<PlayerInput> = {}): PlayerInput {
  return { moveX: 0, moveY: 0, jumpPressed: false, cameraYaw: 0, ...partial };
}

function runFrames(
  player: ReturnType<typeof createPlayer>,
  world: WorldQuery,
  frames: number,
  inp: PlayerInput,
) {
  for (let i = 0; i < frames; i++) {
    player.update(inp, DT, world);
  }
}

describe("movement constants (FR-004–FR-006, game-feel DECIDED)", () => {
  it("pins walk 2.0 / run 5.0 m/s, gravity 22, jump height 1.2 m", () => {
    expect(WALK_SPEED).toBeCloseTo(2.0, 6);
    expect(RUN_SPEED).toBeCloseTo(5.0, 6);
    expect(GRAVITY).toBeCloseTo(22, 6);
    expect(JUMP_HEIGHT).toBeCloseTo(1.2, 6);
    expect(WADE_SPEED).toBeCloseTo(1.0, 6);
    expect(COYOTE_TIME).toBeCloseTo(0.12, 6);
    expect(JUMP_BUFFER).toBeCloseTo(0.15, 6);
  });

  it("derives airtime ~0.66 s and jump distances ~3.3 m run / ~1.3 m walk", () => {
    expect(AIRTIME).toBeCloseTo(0.66, 2);
    expect(RUN_JUMP_DISTANCE).toBeCloseTo(3.3, 1);
    expect(WALK_JUMP_DISTANCE).toBeCloseTo(1.3, 1);
    expect(JUMP_V0).toBeCloseTo(Math.sqrt(2 * GRAVITY * JUMP_HEIGHT), 6);
  });
});

describe("ground movement (FR-004, FR-005)", () => {
  it("walks at 2.0 m/s on ~40% stick deflection (linear mapping)", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 500, input({ ...stick(0.4) }));
    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    expect(speed).toBeCloseTo(WALK_SPEED, 1);
  });

  it("runs at 5.0 m/s on full deflection", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 500, input({ ...stick(1.0) }));
    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    expect(speed).toBeCloseTo(RUN_SPEED, 1);
  });

  it("accelerates at 25 m/s² from rest", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 100, input({ ...stick(1.0) }));
    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    expect(speed).toBeCloseTo(25 * 0.1, 0); // ~2.5 m/s after 0.1 s
  });

  it("decelerates at 35 m/s² when the stick is released", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 500, input({ ...stick(1.0) }));
    runFrames(player, world, 100, input());
    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    expect(speed).toBeCloseTo(RUN_SPEED - 35 * 0.1, 0); // ~1.5 m/s
  });

  it("reverses direction instantly on opposite input", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 500, input({ ...stick(1.0, 1, 0) })); // east
    expect(player.velocity.x).toBeGreaterThan(0);
    player.update(input({ ...stick(1.0, -1, 0) }), DT, world); // west, one frame
    expect(player.velocity.x).toBeLessThan(0);
  });

  it("moves camera-relative: stick-up follows the camera yaw", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    // Camera yawed 90°: forward is now −x.
    runFrames(player, world, 500, input({ ...stick(1.0), cameraYaw: Math.PI / 2 }));
    expect(player.position.x).toBeLessThan(FLAT.x - 1);
    expect(Math.abs(player.position.z - FLAT.z)).toBeLessThan(0.5);
  });

  it("starts grounded at the spawn point", () => {
    const player = createPlayer({ ...spawnPoint });
    expect(player.movementState).toBe("grounded");
    expect(player.position).toEqual(spawnPoint);
  });
});

describe("wading (FR-007)", () => {
  it("clamps horizontal speed to the wade speed inside the stream", () => {
    const world = createWorldQuery();
    const player = createPlayer({ x: 100, y: STREAM_BED_Y, z: 61.25 });
    runFrames(player, world, 500, input({ ...stick(1.0) }));
    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    expect(speed).toBeLessThanOrEqual(WADE_SPEED + 1e-6);
    expect(player.movementState).toBe("wading");
  });

  it("walks out of the stream on the bank (banks walkable-out both sides)", () => {
    const world = createWorldQuery();
    const player = createPlayer({ x: 100, y: STREAM_BED_Y, z: 61.25 });
    // Stick-down at yaw 0 moves +z (south); the south bank ends at z = 63.5.
    runFrames(player, world, 4000, input({ ...stick(1.0, 0, 1) }));
    expect(player.position.z).toBeGreaterThan(63.5);
    expect(player.movementState).not.toBe("wading");
  });
});

describe("jump arc (FR-006)", () => {
  it("applies a fixed full-height impulse reaching ~1.2 m", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    player.update(input({ jumpPressed: true }), DT, world);
    expect(player.velocity.y).toBeCloseTo(JUMP_V0, 1); // gravity integrates in the same frame
    let maxY = player.position.y;
    for (let i = 0; i < 2000 && player.movementState === "airborne"; i++) {
      player.update(input(), DT, world);
      maxY = Math.max(maxY, player.position.y);
    }
    expect(maxY - FLAT.y).toBeCloseTo(JUMP_HEIGHT, 1);
  });

  it("has an airtime of ~0.66 s", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    player.update(input({ jumpPressed: true }), DT, world);
    let airborneMs = 0;
    while (player.movementState === "airborne" && airborneMs < 5000) {
      player.update(input(), DT, world);
      airborneMs += DT;
    }
    expect(airborneMs / 1000).toBeCloseTo(AIRTIME, 1);
  });

  it("covers ~3.3 m horizontally when jumping at run speed", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 500, input({ ...stick(1.0) }));
    const startX = player.position.x;
    const startZ = player.position.z;
    player.update(input({ ...stick(1.0), jumpPressed: true }), DT, world);
    while (player.movementState === "airborne") {
      player.update(input({ ...stick(1.0) }), DT, world);
    }
    const dist = Math.hypot(player.position.x - startX, player.position.z - startZ);
    expect(dist).toBeCloseTo(RUN_JUMP_DISTANCE, 1);
  });

  it("covers ~1.3 m horizontally when jumping at walk speed", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 500, input({ ...stick(0.4) }));
    const startX = player.position.x;
    const startZ = player.position.z;
    player.update(input({ ...stick(0.4), jumpPressed: true }), DT, world);
    while (player.movementState === "airborne") {
      player.update(input({ ...stick(0.4) }), DT, world);
    }
    const dist = Math.hypot(player.position.x - startX, player.position.z - startZ);
    expect(dist).toBeCloseTo(WALK_JUMP_DISTANCE, 1);
  });

  it("locks the air speed magnitude at takeoff — the stick steers direction only", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    runFrames(player, world, 500, input({ ...stick(1.0) }));
    player.update(input({ ...stick(1.0), jumpPressed: true }), DT, world);
    const locked = player.airSpeedMagnitude;
    expect(locked).toBeCloseTo(RUN_SPEED, 1);
    // Full opposite stick mid-air: magnitude unchanged, direction steered.
    runFrames(player, world, 100, input({ ...stick(1.0, 0, 1) }));
    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    expect(speed).toBeCloseTo(locked, 6);
    expect(player.velocity.z).toBeGreaterThan(0);
  });

  it("publishes the landed event with the position on touchdown", () => {
    const world = createWorldQuery();
    const bus = createEventBus();
    const landed: Vec3[] = [];
    bus.on("landed", (p) => landed.push(p.position));
    const player = createPlayer({ ...FLAT }, { eventBus: bus });
    player.update(input({ jumpPressed: true }), DT, world);
    while (player.movementState === "airborne") {
      player.update(input(), DT, world);
    }
    expect(landed.length).toBe(1);
    expect(landed[0]!.y).toBeCloseTo(FLAT.y, 6);
  });
});

describe("coyote time and jump buffer (FR-006)", () => {
  // Fake world: a plateau at y=5 for z < 0, floor y=0 for z ≥ 0.
  function plateauWorld(): WorldQuery {
    const base = createWorldQuery();
    return {
      ...base,
      groundHeight: (_x, z, _feetY) => (z < 0 ? 5 : 0),
      wadeDepth: () => 0,
      waterSurfaceAt: () => Number.NEGATIVE_INFINITY,
      terrainHeight: (_x, z) => (z < 0 ? 5 : 0),
      resolveCollisions: () => {},
      resolveTerrainPenetration: () => {},
    };
  }

  function walkOffPlateau(player: ReturnType<typeof createPlayer>, world: WorldQuery) {
    for (let i = 0; i < 2000 && player.movementState !== "airborne"; i++) {
      player.update(input({ ...stick(1.0, 0, 1) }), DT, world);
    }
    expect(player.movementState).toBe("airborne");
  }

  it("allows a jump within 0.12 s after leaving the ground (coyote time)", () => {
    const world = plateauWorld();
    const player = createPlayer({ x: 0, y: 5, z: -1 });
    walkOffPlateau(player, world);
    // Within the coyote window: jump fires.
    player.update(input({ jumpPressed: true }), DT, world);
    expect(player.velocity.y).toBeCloseTo(JUMP_V0, 1); // gravity integrates in the same frame
  });

  it("rejects a jump after the coyote window has expired", () => {
    const world = plateauWorld();
    const player = createPlayer({ x: 0, y: 5, z: -1 });
    walkOffPlateau(player, world);
    runFrames(player, world, 200, input()); // 0.2 s > 0.12 s coyote
    expect(player.movementState).toBe("airborne");
    player.update(input({ jumpPressed: true }), DT, world);
    expect(player.velocity.y).toBeLessThanOrEqual(0);
  });

  it("fires a buffered jump pressed up to 0.15 s before landing", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    player.update(input({ jumpPressed: true }), DT, world);
    // Near the end of the arc (~0.6 s in), press jump again.
    runFrames(player, world, 600, input());
    expect(player.movementState).toBe("airborne");
    player.update(input({ jumpPressed: true }), DT, world);
    // The buffer survives until touchdown, then the jump fires.
    let fired = false;
    for (let i = 0; i < 500; i++) {
      player.update(input(), DT, world);
      if (player.velocity.y > 0) {
        fired = true;
        break;
      }
    }
    expect(fired).toBe(true);
  });

  it("drops a buffered press that expires before landing", () => {
    const world = createWorldQuery();
    const player = createPlayer({ ...FLAT });
    player.update(input({ jumpPressed: true }), DT, world);
    runFrames(player, world, 300, input()); // 0.3 s into a 0.66 s arc
    player.update(input({ jumpPressed: true }), DT, world);
    runFrames(player, world, 200, input()); // buffer (0.15 s) expires mid-air
    // Land, then confirm no second jump fired.
    while (player.movementState === "airborne") {
      player.update(input(), DT, world);
    }
    const vyAfterLanding = player.velocity.y;
    runFrames(player, world, 50, input());
    expect(player.velocity.y).toBe(vyAfterLanding); // no impulsive second jump
    expect(player.movementState).toBe("grounded");
  });
});

describe("traversal integration (FR-007, FR-008; tasks T016/T023)", () => {
  it("crosses the stepping-stone ford at full walk speed without jumping", () => {
    const world = createWorldQuery();
    const player = createPlayer({ x: 75, y: 0, z: 58 });
    let wasAirborne = false;
    for (let i = 0; i < 5000 && player.position.z <= 64.5; i++) {
      // Stick-down at yaw 0 walks south (+z) across the stream via the ford.
      player.update(input({ moveX: 0, moveY: 0.4 }), DT, world); // walk speed
      if (player.movementState === "airborne") wasAirborne = true;
    }
    expect(player.position.z).toBeGreaterThan(64.5);
    expect(wasAirborne).toBe(false);
    expect(player.movementState).not.toBe("wading");
  });

  it("wades across the stream away from the ford at the wade speed", () => {
    const world = createWorldQuery();
    const player = createPlayer({ x: 100, y: STREAM_BED_Y, z: 61.25 });
    for (let i = 0; i < 5000 && player.position.z <= 64.5; i++) {
      player.update(input({ moveX: 0, moveY: 1 }), DT, world);
    }
    expect(player.position.z).toBeGreaterThan(64.5);
  });

  it("stops at the visible town wall (south boundary) without entering it", () => {
    const world = createWorldQuery();
    const player = createPlayer({ x: 75, y: 0, z: 145 });
    for (let i = 0; i < 3000; i++) {
      player.update(input({ moveX: 0, moveY: 1 }), DT, world); // run south
    }
    expect(player.position.z).toBeLessThanOrEqual(150 - 0.4 + 1e-6);
    expect(player.position.z).toBeGreaterThan(148); // reached the wall
  });

  it("stops at the visible river bank edge (east boundary)", () => {
    const world = createWorldQuery();
    const player = createPlayer({ x: 130, y: 0, z: 100 });
    for (let i = 0; i < 3000; i++) {
      player.update(input({ moveX: 1, moveY: 0 }), DT, world); // run east
    }
    expect(player.position.x).toBeLessThanOrEqual(138 - 0.4 + 1e-6);
    expect(player.position.x).toBeGreaterThan(136); // reached the bank
    // Stopped at the visible bank edge — never down in the −2 m channel.
    expect(player.position.y).toBeGreaterThan(-1);
  });

  it("cannot climb the cliff face (west boundary) — no invisible wall, just steep terrain", () => {
    const world = createWorldQuery();
    const player = createPlayer({ x: 20, y: 0, z: 100 });
    for (let i = 0; i < 3000; i++) {
      player.update(input({ moveX: -1, moveY: 0 }), DT, world); // run west
    }
    expect(player.position.x).toBeGreaterThan(14); // stopped at the visible face
    expect(player.position.y).toBeLessThan(0.5); // never gained height
  });
});
