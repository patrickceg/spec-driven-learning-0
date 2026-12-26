// @vitest-environment happy-dom
import { describe, expect, it, beforeEach } from "vitest";
import { createGamepadInput } from "../../src/input/gamepad";
import {
  createTelemetry,
  createTelemetryOverlay,
  ROLLING_WINDOW_FRAMES,
  type Telemetry,
  type TelemetryOverlayInfo,
} from "../../src/ui/telemetry";

// Telemetry sampling math per contracts/telemetry.md §1:
// - rolling window of the last 300 frames
// - current fps = 1000 / avg frame ms
// - 1% low fps = fps at the 99th-percentile frame time (worst 1%)

describe("frame-time rolling window (contracts/telemetry.md §1)", () => {
  it("defaults to a 300-frame window", () => {
    expect(ROLLING_WINDOW_FRAMES).toBe(300);
    const telemetry = createTelemetry();
    for (let i = 0; i < 400; i++) {
      telemetry.recordFrame(10);
    }
    expect(telemetry.sampleCount).toBe(300);
  });

  it("reports zero stats before any sample", () => {
    const telemetry = createTelemetry();
    expect(telemetry.getStats()).toEqual({
      sampleCount: 0,
      avgFrameMs: 0,
      currentFps: 0,
      onePercentLowFps: 0,
    });
  });

  it("computes avg frame ms and current fps = 1000 / avg", () => {
    const telemetry = createTelemetry();
    telemetry.recordFrame(10);
    telemetry.recordFrame(30);
    const stats = telemetry.getStats();
    expect(stats.sampleCount).toBe(2);
    expect(stats.avgFrameMs).toBe(20);
    expect(stats.currentFps).toBe(50);
  });

  it("keeps only the newest frames: oldest samples are dropped", () => {
    const telemetry = createTelemetry(3);
    telemetry.recordFrame(10); // dropped
    telemetry.recordFrame(20);
    telemetry.recordFrame(30);
    telemetry.recordFrame(40);
    const stats = telemetry.getStats();
    expect(stats.sampleCount).toBe(3);
    expect(stats.avgFrameMs).toBe(30); // (20 + 30 + 40) / 3
    expect(stats.currentFps).toBeCloseTo(1000 / 30, 10);
  });

  it("wraps the ring buffer correctly across multiple window cycles", () => {
    const telemetry = createTelemetry(3);
    // Two full wraps: final contents must be the LAST 3 recorded values.
    for (const ms of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      telemetry.recordFrame(ms);
    }
    expect(telemetry.getStats().avgFrameMs).toBe(8); // (7 + 8 + 9) / 3
  });

  it("treats a uniform window as steady-state fps", () => {
    const telemetry = createTelemetry(5);
    for (let i = 0; i < 5; i++) {
      telemetry.recordFrame(16);
    }
    const stats = telemetry.getStats();
    expect(stats.avgFrameMs).toBe(16);
    expect(stats.currentFps).toBeCloseTo(62.5, 10);
    expect(stats.onePercentLowFps).toBeCloseTo(62.5, 10);
  });
});

describe("1% low fps at the 99th-percentile frame time (§1)", () => {
  it("captures the worst 1% of frames, not the average", () => {
    const telemetry = createTelemetry(100);
    for (let i = 0; i < 99; i++) {
      telemetry.recordFrame(10); // steady 100 fps
    }
    telemetry.recordFrame(100); // one very slow frame
    const stats = telemetry.getStats();
    expect(stats.currentFps).toBeGreaterThan(90); // avg barely affected
    expect(stats.onePercentLowFps).toBe(10); // 1000 / 100 ms
  });

  it("ignores invalid (negative) frame times", () => {
    const telemetry = createTelemetry();
    telemetry.recordFrame(-5);
    expect(telemetry.sampleCount).toBe(0);
    telemetry.recordFrame(16);
    expect(telemetry.sampleCount).toBe(1);
    expect(telemetry.getStats().avgFrameMs).toBe(16);
  });
});

// Overlay per contracts/telemetry.md §2: toggleable (F3), shows current
// fps, 1% low fps, avg frame ms, resolution/AA, renderer backend, draw
// calls/triangles. Safe DOM rendering (ASVS 1.2.1/3.2.2).

function fakeGamepad(pressedButtons: number[]): Gamepad {
  return {
    id: "Xbox Controller (STANDARD)",
    index: 0,
    connected: true,
    mapping: "standard",
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, (_unused, i) => ({
      pressed: pressedButtons.includes(i),
      value: pressedButtons.includes(i) ? 1 : 0,
      touched: false,
    })),
    timestamp: 0,
  } as unknown as Gamepad;
}

describe("debug overlay (contracts/telemetry.md §2)", () => {
  let container: HTMLElement;
  let telemetry: Telemetry;
  const info: TelemetryOverlayInfo = {
    renderWidth: 1280,
    renderHeight: 720,
    antialias: "off",
    rendererBackend: "WebGPU",
    getRenderInfo: () => ({ drawCalls: 4, triangles: 120 }),
  };

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    telemetry = createTelemetry();
    telemetry.recordFrame(16);
  });

  it("is hidden until toggled", () => {
    createTelemetryOverlay(container, telemetry, info);
    expect(container.classList.contains("visible")).toBe(false);
  });

  it("toggles visibility with F3", () => {
    const overlay = createTelemetryOverlay(container, telemetry, info);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "F3" }));
    expect(overlay.visible).toBe(true);
    expect(container.classList.contains("visible")).toBe(true);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "F3" }));
    expect(overlay.visible).toBe(false);
    expect(container.classList.contains("visible")).toBe(false);
  });

  it("shows all required metrics", () => {
    const overlay = createTelemetryOverlay(container, telemetry, info);
    overlay.toggle();
    overlay.update();
    const text = container.textContent ?? "";
    expect(text).toContain("fps");
    expect(text).toContain("1% low");
    expect(text).toContain("avg frame");
    expect(text).toContain("1280");
    expect(text).toContain("720");
    expect(text).toContain("AA");
    expect(text).toContain("off");
    expect(text).toContain("WebGPU");
    expect(text).toContain("draw calls");
    expect(text).toContain("triangles");
  });

  it("renders safely: textContent only, no HTML injection", () => {
    const overlay = createTelemetryOverlay(container, telemetry, info);
    overlay.toggle();
    overlay.update();
    expect(container.querySelector("script")).toBeNull();
    // No HTML concatenation: the overlay is a single text-only element tree.
    for (const element of Array.from(container.querySelectorAll("div"))) {
      for (const child of Array.from(element.childNodes)) {
        expect(child.nodeType === Node.TEXT_NODE || child.nodeType === Node.ELEMENT_NODE).toBe(true);
      }
    }
  });

  it("stops listening for F3 after dispose", () => {
    const overlay = createTelemetryOverlay(container, telemetry, info);
    overlay.dispose();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "F3" }));
    expect(overlay.visible).toBe(false);
  });
});

// Gamepad side of the overlay toggle: LS+RS click together
// (contracts/telemetry.md §2) — read from the standard-mapping pad.

describe("LS+RS stick-click combo (contracts/telemetry.md §2)", () => {
  it("is true only when BOTH stick clicks are pressed", () => {
    const neither = createGamepadInput({ getGamepads: () => [fakeGamepad([])] });
    const leftOnly = createGamepadInput({ getGamepads: () => [fakeGamepad([10])] });
    const rightOnly = createGamepadInput({ getGamepads: () => [fakeGamepad([11])] });
    const both = createGamepadInput({ getGamepads: () => [fakeGamepad([10, 11])] });
    const noPad = createGamepadInput({ getGamepads: () => [] });
    expect(neither.areBothStickClicksPressed()).toBe(false);
    expect(leftOnly.areBothStickClicksPressed()).toBe(false);
    expect(rightOnly.areBothStickClicksPressed()).toBe(false);
    expect(both.areBothStickClicksPressed()).toBe(true);
    expect(noPad.areBothStickClicksPressed()).toBe(false);
  });
});
