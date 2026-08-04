// UI-only shared list state.
//
// Screens used to hold their rows in local `useState`, so anything created in a
// dialog disappeared as soon as the user switched tabs or navigated away. This
// keeps each list in a module-level registry (memory only, no backend) so newly
// created records stay visible for the whole session and stay in sync between
// the Org Admin screens and the Employee portal.
import { useSyncExternalStore } from "react";

const registry = new Map<string, unknown[]>();
const listeners = new Map<string, Set<() => void>>();

function subscribers(key: string) {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  return set;
}

export function readList<T>(key: string, seed: T[]): T[] {
  if (!registry.has(key)) registry.set(key, seed);
  return registry.get(key) as T[];
}

export function writeList<T>(key: string, next: T[]) {
  registry.set(key, next);
  subscribers(key).forEach((l) => l());
}

/** Drop-in replacement for `useState<T[]>(seed)` that survives navigation. */
export function useSharedList<T>(
  key: string,
  seed: T[],
): [T[], (next: T[] | ((prev: T[]) => T[])) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      subscribers(key).add(cb);
      return () => subscribers(key).delete(cb);
    },
    () => readList(key, seed),
    () => readList(key, seed),
  );

  const set = (next: T[] | ((prev: T[]) => T[])) => {
    const prev = readList(key, seed);
    writeList(key, typeof next === "function" ? (next as (p: T[]) => T[])(prev) : next);
  };

  return [value, set];
}
