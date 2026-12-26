// GameState — data-model.md §4: the minimal run state for this slice.
// state: `loading | playing`; the ONLY transition is `loading → playing`
// (platform gate passed per contracts/platform-support.md §2 and the
// initial scene is ready). No other transitions exist in this slice.

export type GamePhase = "loading" | "playing";

export interface GameState {
  readonly state: GamePhase;
  /** loading → playing (the only transition in this slice). */
  transitionToPlaying(): void;
  /** Attempt the (non-existent) playing → loading transition; always rejected. */
  transitionToLoading(): void;
}

export function createGameState(): GameState {
  let state: GamePhase = "loading";

  return {
    get state() {
      return state;
    },
    transitionToPlaying() {
      if (state !== "loading") {
        throw new Error(
          `Invalid transition: ${state} → playing (only loading → playing exists in this slice)`,
        );
      }
      state = "playing";
    },
    transitionToLoading() {
      throw new Error(
        `Invalid transition: ${state} → loading (only loading → playing exists in this slice)`,
      );
    },
  };
}
