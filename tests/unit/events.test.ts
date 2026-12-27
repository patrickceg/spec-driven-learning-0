import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/core/events";

// Internal event bus, extended for the town-outskirts loop
// (data-model.md §7; tasks T003/T006): events `valveActivated`,
// `liftArrived`, `landed`, each carrying a `{ position: Vec3 }` payload.
// The 001 events `hitLanded` / `enemyDefeated` are removed with the
// combat modules (research.md R1).

const POS = { x: 1, y: 2, z: 3 };

describe("Event bus (data-model.md §7)", () => {
  it("delivers valveActivated with its position payload to subscribers", () => {
    const bus = createEventBus();
    const received: Array<{ x: number; y: number; z: number }> = [];
    bus.on("valveActivated", (payload) => {
      received.push(payload.position);
    });
    bus.emit("valveActivated", { position: { ...POS } });
    expect(received).toEqual([POS]);
  });

  it("delivers liftArrived with its position payload to subscribers", () => {
    const bus = createEventBus();
    const received: Array<{ x: number; y: number; z: number }> = [];
    bus.on("liftArrived", (payload) => {
      received.push(payload.position);
    });
    bus.emit("liftArrived", { position: { ...POS } });
    expect(received).toEqual([POS]);
  });

  it("delivers landed with its position payload to subscribers", () => {
    const bus = createEventBus();
    const received: Array<{ x: number; y: number; z: number }> = [];
    bus.on("landed", (payload) => {
      received.push(payload.position);
    });
    bus.emit("landed", { position: { ...POS } });
    expect(received).toEqual([POS]);
  });

  it("delivers an event to every subscriber of that event only", () => {
    const bus = createEventBus();
    const valve: number[] = [];
    const lift: number[] = [];
    const landed: number[] = [];
    bus.on("valveActivated", () => valve.push(1));
    bus.on("liftArrived", () => lift.push(1));
    bus.on("landed", () => landed.push(1));
    bus.emit("valveActivated", { position: { ...POS } });
    expect(valve).toEqual([1]);
    expect(lift).toEqual([]);
    expect(landed).toEqual([]);
  });

  it("stops delivering after a subscriber is removed via off()", () => {
    const bus = createEventBus();
    const received: number[] = [];
    const handler = () => {
      received.push(1);
    };
    bus.on("landed", handler);
    bus.off("landed", handler);
    bus.emit("landed", { position: { ...POS } });
    expect(received).toEqual([]);
  });

  it("emitting with no subscribers does not throw", () => {
    const bus = createEventBus();
    expect(() =>
      bus.emit("valveActivated", { position: { ...POS } }),
    ).not.toThrow();
    expect(() => bus.emit("liftArrived", { position: { ...POS } })).not.toThrow();
    expect(() => bus.emit("landed", { position: { ...POS } })).not.toThrow();
  });
});
