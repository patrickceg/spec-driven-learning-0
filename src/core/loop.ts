// Game loop (src/core/loop.ts per plan.md Project Structure).
// Per frame: input is sampled ONCE, then the update step runs, then render
// (contracts/input-mapping.md §4 — no event-queue delay for movement/attack).
// Injectable sample/update/render functions keep this unit-testable without
// a GPU or DOM (plan.md Structure Decision).

export interface FrameInput {
  moveX: number;
  moveY: number;
  attackPressed: boolean;
}

export interface GameLoopOptions<TInput> {
  /** Sample the current input exactly once per frame, BEFORE the update step. */
  sampleInput: () => TInput;
  update: (input: TInput, deltaMs: number) => void;
  render: () => void;
}

export interface GameLoop<TInput> {
  /** Run one frame manually (unit tests, headless stepping). */
  step(deltaMs?: number): void;
  /** The input snapshot of the current/last frame — never re-samples. */
  lastInput(): TInput | undefined;
  /** Drive frames from requestAnimationFrame (browser bootstrap). */
  start(): void;
  stop(): void;
  isRunning(): boolean;
}

const DEFAULT_FRAME_MS = 16;

export function createGameLoop<TInput>(options: GameLoopOptions<TInput>): GameLoop<TInput> {
  const { sampleInput, update, render } = options;
  let lastFrameInput: TInput | undefined;
  let running = false;
  let rafHandle: number | undefined;

  const frame = (timestamp: number) => {
    if (!running) {
      return;
    }
    const previous = lastTimestamp ?? timestamp;
    lastTimestamp = timestamp;
    step(Math.max(timestamp - previous, DEFAULT_FRAME_MS));
    rafHandle = requestAnimationFrame(frame);
  };

  let lastTimestamp: number | undefined;

  function step(deltaMs: number = DEFAULT_FRAME_MS): void {
    lastFrameInput = sampleInput();
    update(lastFrameInput, deltaMs);
    render();
  }

  return {
    step,
    lastInput: () => lastFrameInput,
    start() {
      if (running || typeof requestAnimationFrame !== "function") {
        return;
      }
      running = true;
      lastTimestamp = undefined;
      rafHandle = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      if (rafHandle !== undefined && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafHandle);
      }
      rafHandle = undefined;
    },
    isRunning: () => running,
  };
}
