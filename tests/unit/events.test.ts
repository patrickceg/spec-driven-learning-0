import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/core/events";

// Internal event bus: events `hitLanded` and `enemyDefeated` (plan.md Project
// Structure, src/core/events.ts; tasks T008/T009).

describe("Event bus", () => {
  it("delivers a hitLanded event with its payload to subscribers", () => {
    const bus = createEventBus();
    const received: Array<{ damage: number }> = [];
    bus.on("hitLanded", (payload) => {
      received.push(payload);
    });
    bus.emit("hitLanded", { damage: 10 });
    expect(received).toEqual([{ damage: 10 }]);
  });

  it("delivers an enemyDefeated event with its payload to subscribers", () => {
    const bus = createEventBus();
    const received: string[] = [];
    bus.on("enemyDefeated", (payload) => {
      received.push(payload.enemyId);
    });
    bus.emit("enemyDefeated", { enemyId: "enemy-1" });
    expect(received).toEqual(["enemy-1"]);
  });

  it("delivers an event to every subscriber of that event only", () => {
    const bus = createEventBus();
    const hits: number[] = [];
    const defeats: string[] = [];
    bus.on("hitLanded", (payload) => {
      hits.push(payload.damage);
    });
    bus.on("enemyDefeated", (payload) => {
      defeats.push(payload.enemyId);
    });
    bus.emit("hitLanded", { damage: 5 });
    expect(hits).toEqual([5]);
    expect(defeats).toEqual([]);
  });

  it("stops delivering after a subscriber is removed via off()", () => {
    const bus = createEventBus();
    const received: number[] = [];
    const handler = (payload: { damage: number }) => {
      received.push(payload.damage);
    };
    bus.on("hitLanded", handler);
    bus.off("hitLanded", handler);
    bus.emit("hitLanded", { damage: 7 });
    expect(received).toEqual([]);
  });

  it("emitting with no subscribers does not throw", () => {
    const bus = createEventBus();
    expect(() => bus.emit("hitLanded", { damage: 1 })).not.toThrow();
    expect(() => bus.emit("enemyDefeated", { enemyId: "e" })).not.toThrow();
  });
});
