import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "seerhr.theme";

let theme: Theme = "light";
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function apply(t: Theme) {
  if (typeof document === "undefined") return;
  document.body.style.colorScheme = t;
}

let hydrated = false;

/** Call once after hydration so the stored theme is applied without an SSR mismatch. */
export function initTheme() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const stored = window.localStorage.getItem(KEY) as Theme | null;
  theme = stored === "dark" || stored === "light" ? stored : "light";
  apply(theme);
  emit();
}

export function setTheme(t: Theme) {
  theme = t;
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, t);
  apply(t);
  emit();
}

export function toggleTheme() {
  setTheme(theme === "dark" ? "light" : "dark");
}

function subscribe(cb: () => void) {
  subs.add(cb);
  return () => subs.delete(cb);
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, () => theme, () => "light" as Theme);
}
