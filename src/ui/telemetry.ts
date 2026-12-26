// Frame-time sampling and the debug overlay (src/ui/telemetry.ts per
// plan.md Project Structure; contracts/telemetry.md §1–§2). Observational
// only — must not alter game behavior. Fixed-size ring buffer: no
// allocation per frame beyond the two preallocated Float64Arrays.

/** Rolling window size — the last 300 frames (~5–7 s) (contracts §1). */
export const ROLLING_WINDOW_FRAMES = 300;

export interface FrameTimeStats {
  sampleCount: number;
  avgFrameMs: number;
  /** current fps = 1000 / avg frame ms over the rolling window (§1). */
  currentFps: number;
  /** Fps at the 99th-percentile frame time — the worst 1% (§1). */
  onePercentLowFps: number;
}

export interface Telemetry {
  /** Record one frame time; call once per frame, only while playing (§1). */
  recordFrame(frameMs: number): void;
  /** Compute stats over the rolling window (no per-frame allocation). */
  getStats(): FrameTimeStats;
  readonly sampleCount: number;
}

/**
 * Fixed-size ring buffer of frame times (contracts/telemetry.md §1).
 * `getStats` sorts a preallocated scratch copy for the percentile —
 * nothing is allocated per frame beyond the two initial buffers.
 */
export function createTelemetry(windowSize: number = ROLLING_WINDOW_FRAMES): Telemetry {
  if (windowSize <= 0) {
    throw new Error(`Telemetry window size must be > 0 (got ${windowSize})`);
  }
  const samples = new Float64Array(windowSize);
  const scratch = new Float64Array(windowSize);
  let cursor = 0;
  let count = 0;

  return {
    get sampleCount() {
      return count;
    },
    recordFrame(frameMs: number) {
      if (frameMs < 0) {
        return; // ignore invalid samples
      }
      samples[cursor] = frameMs;
      cursor = (cursor + 1) % windowSize;
      count = Math.min(count + 1, windowSize);
    },
    getStats() {
      if (count === 0) {
        return { sampleCount: 0, avgFrameMs: 0, currentFps: 0, onePercentLowFps: 0 };
      }
      // Oldest valid entry: index 0 while the buffer is still filling,
      // `cursor` once it has wrapped (cursor points at the oldest).
      const start = count === windowSize ? cursor : 0;
      let sum = 0;
      for (let i = 0; i < count; i++) {
        const value = samples[(start + i) % windowSize] ?? 0;
        scratch[i] = value;
        sum += value;
      }
      const avgFrameMs = sum / count;

      // 99th-percentile frame time via nearest-rank on the sorted scratch
      // copy: indices ≥ floor(0.99·count) are the worst ~1% of frames.
      scratch.subarray(0, count).sort();
      const p99Index = Math.min(Math.floor(0.99 * count), count - 1);
      const p99FrameMs = scratch[p99Index] ?? 0;

      return {
        sampleCount: count,
        avgFrameMs,
        currentFps: 1000 / avgFrameMs,
        onePercentLowFps: 1000 / p99FrameMs,
      };
    },
  };
}

/** Static renderer facts shown on the overlay (spec FR-005; research.md R1). */
export interface TelemetryOverlayInfo {
  renderWidth: number;
  renderHeight: number;
  /** Anti-aliasing setting as displayed, e.g. "off" (spec FR-005). */
  antialias: string;
  /** Renderer backend confirmation, e.g. "WebGPU" (never a fallback). */
  rendererBackend: string;
  /** Optional live draw-call/triangle counts from `renderer.info` (§2). */
  getRenderInfo?: () => { drawCalls: number; triangles: number };
}

export interface TelemetryOverlay {
  /** Toggle the overlay (F3 or LS+RS click together, contracts §2). */
  toggle(): void;
  readonly visible: boolean;
  /** Refresh the displayed text; cheap — call each frame while visible. */
  update(): void;
  /** Remove the F3 key listener. */
  dispose(): void;
}

/**
 * Debug overlay (contracts/telemetry.md §2). All text is rendered with
 * `textContent` only — safe DOM rendering per plan.md ASVS checkpoint
 * 1.2.1/3.2.2. The overlay is observational: it never touches game state.
 */
export function createTelemetryOverlay(
  container: HTMLElement,
  telemetry: Telemetry,
  info: TelemetryOverlayInfo,
): TelemetryOverlay {
  const lines = document.createElement("div");
  lines.className = "telemetry-lines";
  container.replaceChildren(lines);

  let visible = false;

  function renderText(): void {
    const stats = telemetry.getStats();
    const draw = info.getRenderInfo?.();
    const text = [
      `current fps: ${stats.currentFps.toFixed(1)}`,
      `1% low fps: ${stats.onePercentLowFps.toFixed(1)}`,
      `avg frame: ${stats.avgFrameMs.toFixed(2)} ms (window ${stats.sampleCount} frames)`,
      `resolution: ${info.renderWidth}x${info.renderHeight} / AA ${info.antialias}`,
      `renderer backend: ${info.rendererBackend}`,
      draw ? `draw calls: ${draw.drawCalls} / triangles: ${draw.triangles}` : "",
    ]
      .filter((line) => line !== "")
      .join("\n");
    lines.textContent = text; // ASVS 1.2.1/3.2.2 — textContent only
  }

  function setVisible(value: boolean): void {
    visible = value;
    container.classList.toggle("visible", value);
    if (visible) {
      renderText();
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === "F3") {
      setVisible(!visible);
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("keydown", handleKeyDown);
  }

  return {
    toggle() {
      setVisible(!visible);
    },
    get visible() {
      return visible;
    },
    update() {
      if (visible) {
        renderText();
      }
    },
    dispose() {
      if (typeof window !== "undefined") {
        window.removeEventListener("keydown", handleKeyDown);
      }
    },
  };
}
