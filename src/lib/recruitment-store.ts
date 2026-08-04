import { useSyncExternalStore } from "react";
import { SEED_CANDIDATES, type Candidate, type PipelineStage } from "@/lib/recruitment-data";

export type ConvertedEmployee = { empId: string; name: string; position: string; joinedFrom: string };

let candidates: Candidate[] = [...SEED_CANDIDATES];
let hires: ConvertedEmployee[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useCandidates() {
  return useSyncExternalStore(
    subscribe,
    () => candidates,
    () => candidates,
  );
}

export function useHires() {
  return useSyncExternalStore(
    subscribe,
    () => hires,
    () => hires,
  );
}

export function addCandidate(c: Omit<Candidate, "id" | "stage"> & { stage?: PipelineStage }) {
  const id = `CND-${String(candidates.length + 1).padStart(3, "0")}`;
  candidates = [{ ...c, id, stage: c.stage ?? "Applied" }, ...candidates];
  emit();
  return id;
}

/** Moves a candidate along the pipeline. Reaching "Onboarding" converts them into an employee. */
export function moveCandidate(id: string, stage: PipelineStage) {
  candidates = candidates.map((c) => (c.id === id ? { ...c, stage } : c));
  const candidate = candidates.find((c) => c.id === id);
  if (candidate && stage === "Onboarding" && !hires.some((h) => h.name === candidate.name)) {
    hires = [
      ...hires,
      {
        empId: `SRN-${String(200 + hires.length + 1)}`,
        name: candidate.name,
        position: candidate.position,
        joinedFrom: candidate.id,
      },
    ];
  }
  emit();
  return candidate;
}
