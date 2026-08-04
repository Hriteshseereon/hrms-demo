// Universal role delegation — any user can delegate selected module
// responsibilities to another employee for a bounded period.
import { createStore, nextId } from "@/lib/store";

export const DELEGATION_LEVELS = ["View Only", "Create", "Edit", "Approve", "Full Control"] as const;
export type DelegationLevel = (typeof DELEGATION_LEVELS)[number];

export const DELEGATABLE_MODULES = [
  "Leave", "Timesheets", "Tasks", "Goals", "Performance", "Training",
  "Recruitment", "Finance", "Claims", "Announcements", "Support Tickets", "Employees",
];

export const DELEGATION_STATUSES = ["Pending Approval", "Active", "Expired", "Revoked", "Rejected"] as const;
export type DelegationStatus = (typeof DELEGATION_STATUSES)[number];

export type Delegation = {
  id: string;
  fromId: string;
  from: string;
  toId: string;
  to: string;
  modules: string[];
  level: DelegationLevel;
  start: string;
  end: string;
  reason: string;
  status: DelegationStatus;
  requiresApproval: boolean;
  history: { at: string; by: string; action: string }[];
};

export const delegationStore = createStore<Delegation[]>([
  {
    id: "DEL-001", fromId: "SRN-0149", from: "Manish Patel", toId: "SRN-0142", to: "Ananya Sharma",
    modules: ["Tasks", "Timesheets", "Leave"], level: "Approve",
    start: "2026-08-01", end: "2026-08-14", reason: "Annual leave — sabbatical cover",
    status: "Active", requiresApproval: false,
    history: [{ at: "2026-07-25", by: "Manish Patel", action: "Delegation created" }],
  },
  {
    id: "DEL-002", fromId: "SRN-0144", from: "Priya Nair", toId: "SRN-0148", to: "Sneha Rao",
    modules: ["Announcements"], level: "Create",
    start: "2026-07-20", end: "2026-07-27", reason: "Internal comms coverage during offsite",
    status: "Expired", requiresApproval: false,
    history: [{ at: "2026-07-18", by: "Priya Nair", action: "Delegation created" }],
  },
  {
    id: "DEL-003", fromId: "SRN-0146", from: "Kavya Menon", toId: "SRN-0143", to: "Vikram Iyer",
    modules: ["Claims", "Finance"], level: "View Only",
    start: "2026-08-05", end: "2026-08-20", reason: "Quarter close support",
    status: "Pending Approval", requiresApproval: true,
    history: [{ at: "2026-07-29", by: "Kavya Menon", action: "Submitted for approval" }],
  },
]);

const today = () => new Date().toISOString().slice(0, 10);

export const addDelegation = (d: Omit<Delegation, "id" | "history">) =>
  delegationStore.set((p) => [
    { ...d, id: nextId("DEL", p.length), history: [{ at: today(), by: d.from, action: "Delegation created" }] },
    ...p,
  ]);

export const setDelegationStatus = (id: string, status: DelegationStatus, by: string) =>
  delegationStore.set((p) =>
    p.map((d) =>
      d.id === id
        ? { ...d, status, history: [{ at: today(), by, action: `Marked ${status}` }, ...d.history] }
        : d,
    ),
  );

/** Auto-expiry: anything whose end date has passed is no longer active. */
export const effectiveStatus = (d: Delegation): DelegationStatus =>
  d.status === "Active" && d.end < today() ? "Expired" : d.status;

export const delegationTone = (s: DelegationStatus) =>
  s === "Active"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Revoked" || s === "Rejected"
      ? "border-destructive/30 bg-destructive/10 text-destructive"
      : s === "Pending Approval"
        ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
        : "border-border bg-muted text-muted-foreground";

export const useDelegations = () => delegationStore.use();
