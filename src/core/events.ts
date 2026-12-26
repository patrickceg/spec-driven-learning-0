// Internal event bus (src/core/events.ts per plan.md Project Structure).
// Slice-1 events: `hitLanded`, `enemyDefeated` (the complete hit/defeat
// feedback path per data-model.md §2).

export interface HitLandedEvent {
  /** Damage applied by the landed hit (data-model.md §1 damage-per-hit). */
  damage: number;
  /** Optional target identifier — present when the hit names a specific enemy. */
  enemyId?: string;
}

export interface EnemyDefeatedEvent {
  enemyId: string;
}

export interface GameEvents {
  hitLanded: HitLandedEvent;
  enemyDefeated: EnemyDefeatedEvent;
}

export type EventHandler<K extends keyof GameEvents> = (payload: GameEvents[K]) => void;

export interface EventBus {
  on<K extends keyof GameEvents>(event: K, handler: EventHandler<K>): void;
  off<K extends keyof GameEvents>(event: K, handler: EventHandler<K>): void;
  emit<K extends keyof GameEvents>(event: K, payload: GameEvents[K]): void;
}

export function createEventBus(): EventBus {
  const handlers: { [K in keyof GameEvents]: Set<EventHandler<K>> } = {
    hitLanded: new Set(),
    enemyDefeated: new Set(),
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
