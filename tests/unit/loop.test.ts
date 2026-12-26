import { describe, expect, it } from "vitest";
import { createGameLoop } from "../../src/core/loop";

// Game loop: update before render; gamepad state sampled once per frame
// BEFORE the update step (contracts/input-mapping.md §4). Injectable
// update/render functions — unit-testable without GPU or DOM (plan.md
// Structure Decision).

describe("Game loop (contracts/input-mapping.md §4)", () => {
  it("per frame: samples input once, then updates, then renders, in that order", () => {
    const calls: string[] = [];
    const loop = createGameLoop({
      sampleInput: () => {
        calls.push("input");
      },
      update: () => {
        calls.push("update");
      },
      render: () => {
        calls.push("render");
      },
    });
    loop.step();
    expect(calls).toEqual(["input", "update", "render"]);
  });

  it("samples input exactly once per frame even if update queries it repeatedly", () => {
    let inputSamples = 0;
    let updates = 0;
    const loop = createGameLoop({
      sampleInput: () => {
        inputSamples += 1;
      },
      update: () => {
        updates += 1;
        loop.lastInput(); // reading the sampled frame input must not re-sample
      },
      render: () => {},
    });
    loop.step();
    loop.step();
    expect(inputSamples).toBe(2);
    expect(updates).toBe(2);
  });

  it("passes the per-frame input snapshot to update()", () => {
    const loop = createGameLoop({
      sampleInput: () => ({ moveX: 1, attackPressed: false }),
      update: (input) => {
        expect(input).toEqual({ moveX: 1, attackPressed: false });
      },
      render: () => {},
    });
    loop.step();
  });

  it("passes the frame delta time to update()", () => {
    const loop = createGameLoop({
      sampleInput: () => ({}),
      update: (_input, deltaMs) => {
        expect(deltaMs).toBeGreaterThan(0);
      },
      render: () => {},
    });
    loop.step(16);
  });

  it("step() can be driven repeatedly and keeps the ordering invariant", () => {
    const calls: string[] = [];
    const loop = createGameLoop({
      sampleInput: () => {
        calls.push("input");
      },
      update: () => {
        calls.push("update");
      },
      render: () => {
        calls.push("render");
      },
    });
    loop.step();
    loop.step();
    loop.step();
    expect(calls).toEqual([
      "input",
      "update",
      "render",
      "input",
      "update",
      "render",
      "input",
      "update",
      "render",
    ]);
  });
});
