// Manager hierarchy, substitute (delegated) managers and manager-run performance reviews.
import { createStore, nextId } from "@/lib/store";
import { EMPLOYEES } from "@/lib/employee-directory";

/** empId -> manager empId */
const SEED_MANAGERS: Record<string, string> = {
  // Seereon reporting lines — CEO → CXO → VP/Head → Manager/HRBP → Employee
  "SRN-0002": "SRN-0001", // CFO → CEO
  "SRN-0003": "SRN-0001", // COO → CEO
  "SRN-0009": "SRN-0001", // CTO → CEO
  "SRN-0010": "SRN-0001", // CHRO → CEO
  "SRN-0011": "SRN-0010", // VP People Ops → CHRO
  "SRN-0004": "SRN-0011", // Head of HR → VP People Ops
  "SRN-0012": "SRN-0004", // HRBP Engineering → Head of HR
  "SRN-0013": "SRN-0004", // HRBP Ops & Sales → Head of HR
  "SRN-0005": "SRN-0009", // Engineering Manager → CTO
  "SRN-0006": "SRN-0005",
  "SRN-0007": "SRN-0005",
  "SRN-0008": "SRN-0005",
  "SRN-0014": "SRN-0005",
  "SRN-0015": "SRN-0005",
  "SRN-0016": "SRN-0005",
  "SRN-0142": "SRN-0149",
  "SRN-0147": "SRN-0149",
  "SRN-0143": "SRN-0146",
  "SRN-0148": "SRN-0146",
  "SRN-0145": "SRN-0146",
  "SRN-0144": "SRN-0149",
  "SRN-0149": "SRN-0009",
  "SRN-0146": "SRN-0003",
};

export const managerStore = createStore<Record<string, string>>({ ...SEED_MANAGERS });

export const setManager = (empId: string, managerId: string) =>
  managerStore.set((p) => ({ ...p, [empId]: managerId }));

export const useManagerMap = () => managerStore.use();

export function directReports(map: Record<string, string>, managerId: string) {
  return EMPLOYEES.filter((e) => map[e.id] === managerId);
}

export const managerName = (map: Record<string, string>, empId: string) =>
  EMPLOYEES.find((e) => e.id === map[empId])?.name ?? "—";

/* ---------------- Substitute assignments ---------------- */

export type Substitute = {
  id: string;
  managerId: string;
  manager: string;
  substituteId: string;
  substitute: string;
  scope: string;
  from: string;
  to: string;
  reason: string;
  status: "Active" | "Expired";
};

export const SUBSTITUTE_SCOPES = [
  "Leave Approvals",
  "Attendance Approvals",
  "Timesheet Approvals",
  "Performance Reviews",
  "Reimbursement Approvals",
  "All Manager Duties",
];

export const substituteStore = createStore<Substitute[]>([
  {
    id: "SUB-001", managerId: "SRN-0149", manager: "Manish Patel",
    substituteId: "SRN-0147", substitute: "Arjun Kapoor", scope: "Leave Approvals",
    from: "2026-08-01", to: "2026-08-14", reason: "Manager on annual leave", status: "Active",
  },
]);

export const addSubstitute = (s: Omit<Substitute, "id" | "status">) =>
  substituteStore.set((p) => [{ ...s, id: nextId("SUB", p.length), status: "Active" as const }, ...p]);

export const endSubstitute = (id: string) =>
  substituteStore.set((p) => p.map((s) => (s.id === id ? { ...s, status: "Expired" as const } : s)));

/* ---------------- Manager-run reviews ---------------- */

export type TeamReview = {
  id: string;
  empId: string;
  employee: string;
  managerId: string;
  manager: string;
  cycle: string;
  date: string;
  rating: string;
  status: "Scheduled" | "In Progress" | "Completed";
  strengths: string;
  improvements: string;
  remarks: string;
};

export const teamReviewStore = createStore<TeamReview[]>([
  {
    id: "TRV-001", empId: "SRN-0142", employee: "Ananya Sharma",
    managerId: "SRN-0149", manager: "Manish Patel", cycle: "Q3 FY26 Review",
    date: "2026-07-12", rating: "4 — Exceeds", status: "Completed",
    strengths: "Delivery predictability, mentoring", improvements: "Stakeholder comms",
    remarks: "Ready for larger scope next quarter.",
  },
  {
    id: "TRV-002", empId: "SRN-0147", employee: "Arjun Kapoor",
    managerId: "SRN-0149", manager: "Manish Patel", cycle: "Q3 FY26 Review",
    date: "2026-08-05", rating: "", status: "Scheduled",
    strengths: "", improvements: "", remarks: "",
  },
]);

export const addTeamReview = (r: Omit<TeamReview, "id">) =>
  teamReviewStore.set((p) => [{ ...r, id: nextId("TRV", p.length) }, ...p]);

export const updateTeamReview = (id: string, patch: Partial<TeamReview>) =>
  teamReviewStore.set((p) => p.map((r) => (r.id === id ? { ...r, ...patch } : r)));
