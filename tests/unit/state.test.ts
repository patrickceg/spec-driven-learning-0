import { describe, expect, it } from "vitest";
import { createGameState } from "../../src/core/state";

// data-model.md §4 — GameState.state: enum `loading | playing`;
// only transition: `loading → playing` (no other transitions in this slice).

describe("GameState (data-model.md §4)", () => {
  it("starts in the loading state", () => {
    const game = createGameState();
    expect(game.state).toBe("loading");
  });

  it("transitions loading → playing when the platform gate passed and the scene is ready", () => {
    const game = createGameState();
    game.transitionToPlaying();
    expect(game.state).toBe("playing");
  });

  it("has no other transitions: playing → loading is rejected", () => {
    const game = createGameState();
    game.transitionToPlaying();
    expect(() => game.transitionToLoading()).toThrowError(/invalid transition/i);
    expect(game.state).toBe("playing");
  });

  it("transitioning to playing twice is rejected (playing is terminal in this slice)", () => {
    const game = createGameState();
    game.transitionToPlaying();
    expect(() => game.transitionToPlaying()).toThrowError(/invalid transition/i);
    expect(game.state).toBe("playing");
  });
});
