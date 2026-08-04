// Universal multi-level approval engine (UI-only).
// Admins configure an ordered chain of approval levels per request type; every
// module that needs sign-off raises an ApprovalRequest against that chain.
import { createStore, nextId } from "@/lib/store";

export const APPROVAL_MODULES = [
  "Leave",
  "Timesheets",
  "Tasks",
  "Goals",
  "Performance Reviews",
  "Training Completion",
  "Expenses",
  "Loan Requests",
  "Salary Approvals",
  "Finance Requests",
  "Asset Requests",
] as const;
export type ApprovalModule = (typeof APPROVAL_MODULES)[number];

export const APPROVER_ROLES = [
  "Team Lead",
  "Reporting Manager",
  "Department Head",
  "HR",
  "Finance",
  "CEO",
  "Admin",
] as const;
export type ApproverRole = (typeof APPROVER_ROLES)[number];

export type ApprovalLevel = { level: number; role: ApproverRole; slaDays: number; optional: boolean };

export type ApprovalWorkflow = {
  id: string;
  module: ApprovalModule;
  name: string;
  description: string;
  active: boolean;
  levels: ApprovalLevel[];
};

const L = (role: ApproverRole, slaDays = 2, optional = false) => ({ role, slaDays, optional });
const chain = (...rows: Omit<ApprovalLevel, "level">[]): ApprovalLevel[] =>
  rows.map((r, i) => ({ ...r, level: i + 1 }));

export const workflowStore = createStore<ApprovalWorkflow[]>([
  {
    id: "WF-001", module: "Leave", name: "Standard Leave Approval", active: true,
    description: "Applies to all casual, sick and earned leave applications.",
    levels: chain(L("Reporting Manager", 1), L("HR", 2)),
  },
  {
    id: "WF-002", module: "Timesheets", name: "Weekly Timesheet Sign-off", active: true,
    description: "Weekly timesheets reviewed and locked by the reporting manager.",
    levels: chain(L("Team Lead", 1), L("Reporting Manager", 2)),
  },
  {
    id: "WF-003", module: "Tasks", name: "Task Completion Review", active: true,
    description: "Employee submits a task for review; manager approves or requests rework.",
    levels: chain(L("Reporting Manager", 2)),
  },
  {
    id: "WF-004", module: "Goals", name: "Goal Approval Chain", active: true,
    description: "Goal creation and closure approval.",
    levels: chain(L("Reporting Manager", 2), L("Department Head", 3), L("HR", 3)),
  },
  {
    id: "WF-005", module: "Loan Requests", name: "Employee Loan Approval", active: true,
    description: "Loan requests routed through HR, Finance and the CEO.",
    levels: chain(L("Reporting Manager", 2), L("HR", 2), L("Finance", 3), L("CEO", 5)),
  },
  {
    id: "WF-006", module: "Expenses", name: "Expense Reimbursement", active: true,
    description: "Claims above policy limits escalate to Finance.",
    levels: chain(L("Reporting Manager", 2), L("Finance", 3)),
  },
  {
    id: "WF-007", module: "Training Completion", name: "Training Completion Approval", active: true,
    description: "Trainer/manager evaluates uploaded assignments before marking complete.",
    levels: chain(L("Reporting Manager", 3), L("HR", 3)),
  },
]);

export const addWorkflow = (w: Omit<ApprovalWorkflow, "id">) =>
  workflowStore.set((p) => [{ ...w, id: nextId("WF", p.length) }, ...p]);

export const updateWorkflow = (id: string, patch: Partial<ApprovalWorkflow>) =>
  workflowStore.set((p) => p.map((w) => (w.id === id ? { ...w, ...patch } : w)));

export const deleteWorkflow = (id: string) =>
  workflowStore.set((p) => p.filter((w) => w.id !== id));

export const workflowFor = (module: ApprovalModule) =>
  workflowStore.get().find((w) => w.module === module && w.active);

/* ---------------------------------------------------------------- requests */

export type ApprovalStatus = "Pending" | "Approved" | "Rejected" | "Rework";

export type ApprovalStep = {
  level: number;
  role: ApproverRole;
  status: ApprovalStatus;
  actedBy?: string;
  actedAt?: string;
  remarks?: string;
};

export type ApprovalRequest = {
  id: string;
  module: ApprovalModule;
  reference: string;
  title: string;
  requestedBy: string; // employee id
  requestedByName: string;
  raisedOn: string;
  amount?: string;
  status: ApprovalStatus;
  currentLevel: number;
  steps: ApprovalStep[];
};

const today = () => new Date().toISOString().slice(0, 10);

const stepsFrom = (module: ApprovalModule): ApprovalStep[] =>
  (workflowFor(module)?.levels ?? [{ level: 1, role: "HR" as ApproverRole, slaDays: 2, optional: false }]).map(
    (l) => ({ level: l.level, role: l.role, status: "Pending" as ApprovalStatus }),
  );

export const approvalStore = createStore<ApprovalRequest[]>([
  {
    id: "APR-001", module: "Leave", reference: "LV-2041", title: "Earned leave · 3 days",
    requestedBy: "SRN-0142", requestedByName: "Ananya Sharma", raisedOn: "2026-07-28",
    status: "Pending", currentLevel: 1,
    steps: [
      { level: 1, role: "Reporting Manager", status: "Pending" },
      { level: 2, role: "HR", status: "Pending" },
    ],
  },
  {
    id: "APR-002", module: "Loan Requests", reference: "LN-3012", title: "Personal loan request",
    requestedBy: "SRN-0143", requestedByName: "Vikram Iyer", raisedOn: "2026-07-24", amount: "₹ 2,50,000",
    status: "Pending", currentLevel: 2,
    steps: [
      { level: 1, role: "Reporting Manager", status: "Approved", actedBy: "Kavya Menon", actedAt: "2026-07-25" },
      { level: 2, role: "HR", status: "Pending" },
      { level: 3, role: "Finance", status: "Pending" },
      { level: 4, role: "CEO", status: "Pending" },
    ],
  },
  {
    id: "APR-003", module: "Timesheets", reference: "TS-W30", title: "Week 30 timesheet · 41.5 h",
    requestedBy: "SRN-0147", requestedByName: "Arjun Kapoor", raisedOn: "2026-07-27",
    status: "Pending", currentLevel: 1,
    steps: [
      { level: 1, role: "Team Lead", status: "Pending" },
      { level: 2, role: "Reporting Manager", status: "Pending" },
    ],
  },
  {
    id: "APR-004", module: "Expenses", reference: "EXP-882", title: "Client travel — Mumbai",
    requestedBy: "SRN-0148", requestedByName: "Sneha Rao", raisedOn: "2026-07-19", amount: "₹ 18,400",
    status: "Approved", currentLevel: 3,
    steps: [
      { level: 1, role: "Reporting Manager", status: "Approved", actedBy: "Kavya Menon", actedAt: "2026-07-20" },
      { level: 2, role: "Finance", status: "Approved", actedBy: "Rohit Deshmukh", actedAt: "2026-07-21" },
    ],
  },
]);

export function raiseApproval(input: {
  module: ApprovalModule;
  reference: string;
  title: string;
  requestedBy: string;
  requestedByName: string;
  amount?: string;
}) {
  const steps = stepsFrom(input.module);
  const id = nextId("APR", approvalStore.get().length);
  approvalStore.set((p) => [
    { ...input, id, raisedOn: today(), status: "Pending" as ApprovalStatus, currentLevel: 1, steps },
    ...p,
  ]);
  return id;
}

export function actOnApproval(id: string, decision: ApprovalStatus, actedBy: string, remarks = "") {
  approvalStore.set((p) =>
    p.map((r) => {
      if (r.id !== id) return r;
      const steps = r.steps.map((s) =>
        s.level === r.currentLevel ? { ...s, status: decision, actedBy, actedAt: today(), remarks } : s,
      );
      if (decision !== "Approved") return { ...r, steps, status: decision };
      const next = r.currentLevel + 1;
      const done = next > r.steps.length;
      return { ...r, steps, currentLevel: done ? r.currentLevel : next, status: done ? "Approved" : "Pending" };
    }),
  );
}

export const approvalTone = (s: ApprovalStatus) =>
  s === "Approved"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Rejected"
      ? "border-destructive/30 bg-destructive/10 text-destructive"
      : s === "Rework"
        ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
        : "border-border bg-muted text-muted-foreground";

export const useWorkflows = () => workflowStore.use();
export const useApprovals = () => approvalStore.use();
