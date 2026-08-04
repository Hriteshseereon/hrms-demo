import { useSyncExternalStore } from "react";
import { BRANCHES } from "@/lib/hr-data";

export type ManagedBranch = { id: string; name: string; office: string };

/** Every branch in the organization, flattened from the office → branch map. */
export const ALL_MANAGED_BRANCHES: ManagedBranch[] = Object.entries(BRANCHES).flatMap(
  ([office, list]) => list.map((name) => ({ id: `${office}::${name}`, name, office })),
);

/** Branches the signed-in admin is permitted to manage (demo scope). */
export const MY_BRANCH_IDS = [
  "Bengaluru HQ::Whitefield",
  "Bengaluru HQ::Koramangala",
  "Mumbai::BKC",
  "Pune::Hinjewadi",
  "Chennai::OMR",
];

export const MY_BRANCHES = ALL_MANAGED_BRANCHES.filter((b) => MY_BRANCH_IDS.includes(b.id));

const KEY = "seerhr.org.branch";
let current = MY_BRANCHES[0]?.id ?? ALL_MANAGED_BRANCHES[0].id;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem(KEY);
  if (stored && MY_BRANCHES.some((b) => b.id === stored)) current = stored;
}

export function setActiveBranch(id: string) {
  current = id;
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, id);
  emit();
}

function subscribe(cb: () => void) {
  subs.add(cb);
  return () => subs.delete(cb);
}

export function useActiveBranch(): ManagedBranch {
  const id = useSyncExternalStore(subscribe, () => current, () => MY_BRANCHES[0].id);
  return MY_BRANCHES.find((b) => b.id === id) ?? MY_BRANCHES[0];
}
