// Internal event bus (src/core/events.ts per plan.md Project Structure).
// Slice events per data-model.md §7: `valveActivated`, `liftArrived`,
// `landed` — each carrying a `{ position: Vec3 }` payload. The 001 events
// `hitLanded` / `enemyDefeated` are removed with the combat modules
// (research.md R1; spec FR-024).

import type { Vec3 } from "../world/terrain";

export interface PositionPayload {
  position: Vec3;
}

export interface GameEvents {
  valveActivated: PositionPayload;
  liftArrived: PositionPayload;
  landed: PositionPayload;
}

export type EventHandler<K extends keyof GameEvents> = (payload: GameEvents[K]) => void;

export interface EventBus {
  on<K extends keyof GameEvents>(event: K, handler: EventHandler<K>): void;
  off<K extends keyof GameEvents>(event: K, handler: EventHandler<K>): void;
  emit<K extends keyof GameEvents>(event: K, payload: GameEvents[K]): void;
}

export function createEventBus(): EventBus {
  const handlers: { [K in keyof GameEvents]: Set<EventHandler<K>> } = {
    valveActivated: new Set(),
    liftArrived: new Set(),
    landed: new Set(),
  };

  return {
    on(event, handler) {
      handlers[event].add(handler);
    },
    off(event, handler) {
      handlers[event].delete(handler);
    },
    emit(event, payload) {
      for (const handler of handlers[event]) {
        handler(payload);
      }
    },
  };
}
