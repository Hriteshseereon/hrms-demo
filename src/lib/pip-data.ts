// Performance Improvement Plans — created by managers/HR inside the admin app,
// visibility governed by RBAC + reporting hierarchy.
import { createStore, nextId } from "@/lib/store";

export const PIP_STATUSES = ["Draft", "Active", "Under Review", "Successful", "Failed", "Archived"] as const;
export type PIPStatus = (typeof PIP_STATUSES)[number];

export type PIPObjective = { id: string; objective: string; measure: string; done: boolean };
export type PIPReview = { id: string; date: string; by: string; notes: string };

export type PIP = {
  id: string;
  empId: string;
  employee: string;
  raisedBy: string;
  reason: string;
  start: string;
  end: string;
  status: PIPStatus;
  objectives: PIPObjective[];
  reviews: PIPReview[];
  managerRemarks: string;
  hrRemarks: string;
  finalEvaluation: string;
};

export const pipStore = createStore<PIP[]>([
  {
    id: "PIP-001", empId: "SRN-0147", employee: "Arjun Kapoor", raisedBy: "Manish Patel",
    reason: "Sustained delivery slippage across two consecutive sprints.",
    start: "2026-07-01", end: "2026-09-30", status: "Active",
    objectives: [
      { id: "OBJ-1", objective: "Close all committed sprint stories", measure: "≥ 90% sprint completion for 6 sprints", done: false },
      { id: "OBJ-2", objective: "Reduce review rework", measure: "< 2 rework cycles per PR", done: true },
    ],
    reviews: [{ id: "PR-1", date: "2026-07-25", by: "Manish Patel", notes: "Improvement visible in review turnaround; delivery still behind." }],
    managerRemarks: "Weekly check-ins scheduled every Monday.",
    hrRemarks: "HR to sit in on the mid-point review.",
    finalEvaluation: "",
  },
  {
    id: "PIP-002", empId: "SRN-0143", employee: "Vikram Iyer", raisedBy: "Kavya Menon",
    reason: "Quota attainment below 60% for two quarters.",
    start: "2026-03-01", end: "2026-05-31", status: "Successful",
    objectives: [{ id: "OBJ-1", objective: "Achieve 85% of quarterly quota", measure: "Closed-won revenue", done: true }],
    reviews: [{ id: "PR-1", date: "2026-05-28", by: "Kavya Menon", notes: "Exceeded the recovery target." }],
    managerRemarks: "Strong turnaround.",
    hrRemarks: "Closed with a positive outcome.",
    finalEvaluation: "Objectives met — PIP closed successfully.",
  },
]);

export const addPIP = (p: Omit<PIP, "id">) =>
  pipStore.set((prev) => [{ ...p, id: nextId("PIP", prev.length) }, ...prev]);

export const updatePIP = (id: string, patch: Partial<PIP>) =>
  pipStore.set((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));

export const addPIPReview = (id: string, by: string, notes: string, date: string) =>
  pipStore.set((p) =>
    p.map((x) =>
      x.id === id ? { ...x, reviews: [{ id: `PR-${x.reviews.length + 1}`, date, by, notes }, ...x.reviews] } : x,
    ),
  );

export const pipTone = (s: PIPStatus) =>
  s === "Successful"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Failed"
      ? "border-destructive/30 bg-destructive/10 text-destructive"
      : s === "Active" || s === "Under Review"
        ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
        : "border-border bg-muted text-muted-foreground";

export const usePIPs = () => pipStore.use();
