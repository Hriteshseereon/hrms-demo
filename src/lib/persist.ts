// Tiny localStorage-backed reactive store (UI-only persistence, SSR-safe).
import { useSyncExternalStore } from "react";

export function createPersistentStore<T>(key: string, initial: T) {
  let state = initial;
  let hydrated = false;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const hydrate = () => {
    if (hydrated || typeof window === "undefined") return;
    hydrated = true;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) state = JSON.parse(raw) as T;
    } catch {
      /* ignore malformed cache */
    }
  };

  const write = () => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* quota — ignore */
    }
  };

  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  };

  return {
    get: () => { hydrate(); return state; },
    set: (next: T | ((prev: T) => T)) => {
      hydrate();
      state = typeof next === "function" ? (next as (p: T) => T)(state) : next;
      write();
      emit();
    },
    /** Reactive read. Server render always sees `initial` to keep hydration stable. */
    use: () =>
      useSyncExternalStore(
        subscribe,
        () => { hydrate(); return state; },
        () => initial,
      ),
  };
}
