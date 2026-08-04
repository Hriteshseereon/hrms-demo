// Tiny UI-only reactive store helper (no backend — everything lives in memory).
import { useSyncExternalStore } from "react";

export function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  };
  return {
    get: () => state,
    set: (next: T | ((prev: T) => T)) => {
      state = typeof next === "function" ? (next as (p: T) => T)(state) : next;
      emit();
    },
    use: () => useSyncExternalStore(subscribe, () => state, () => initial),
  };
}

export const nextId = (prefix: string, count: number) =>
  `${prefix}-${String(count + 1).padStart(3, "0")}`;

export const inr = (n: number) => `₹ ${Math.round(n).toLocaleString("en-IN")}`;
