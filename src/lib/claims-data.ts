// Claims & Reimbursements + employee insurance assignments (feeds payroll deductions).
import { createStore, nextId } from "@/lib/store";
import type { AppRole } from "@/lib/auth-session";

/* ---------------- Masters ---------------- */

export type NamedMaster = { id: string; name: string; description: string; status: string };

export const insuranceTypeStore = createStore<NamedMaster[]>([
  { id: "INT-001", name: "Group Health Insurance", description: "Family floater covering employee, spouse and 2 children", status: "Active" },
  { id: "INT-002", name: "Group Term Life", description: "Life cover of 3x annual CTC", status: "Active" },
  { id: "INT-003", name: "Personal Accident", description: "Accidental disability and death cover", status: "Active" },
]);

export const insuranceCategoryStore = createStore<NamedMaster[]>([
  { id: "INC-001", name: "Employee Only", description: "Cover applies to the employee alone", status: "Active" },
  { id: "INC-002", name: "Employee + Spouse", description: "Cover extends to spouse", status: "Active" },
  { id: "INC-003", name: "Family Floater", description: "Employee, spouse, children and parents", status: "Active" },
]);

export const reimbursementCategoryStore = createStore<NamedMaster[]>([
  { id: "RBC-001", name: "Travel", description: "Cab, flight, train and mileage claims", status: "Active" },
  { id: "RBC-002", name: "Medical", description: "Out-patient and diagnostics not covered by insurance", status: "Active" },
  { id: "RBC-003", name: "Internet & Telecom", description: "Home broadband and mobile bills", status: "Active" },
  { id: "RBC-004", name: "Client Entertainment", description: "Meals and hospitality with clients", status: "Active" },
]);

export const REIMBURSEMENT_TYPES = ["Expense Claim", "Advance Settlement", "Insurance Claim", "Petty Cash"];

/* ---------------- Employee insurance ---------------- */

export type InsuranceAssignment = {
  id: string;
  empId: string;
  employee: string;
  /** Employee snapshot captured at assignment time */
  department: string;
  designation: string;
  branch: string;
  dateOfBirth: string;
  contact: string;
  /* Insurer details */
  insurer: string;
  policyNumber: string;
  tpa: string;
  insurerContact: string;
  /* Cover details */
  type: string;
  category: string;
  amount: number;
  roomRentLimit: string;
  copay: string;
  nominee: string;
  nomineeRelation: string;
  dependents: string;
  validFrom: string;
  validTo: string;
  premium: number;
  deduction: number;
  documents: string[];
  remarks: string;
  status: "Active" | "Lapsed";
};

export const INSURERS = [
  "ICICI Lombard", "HDFC ERGO", "Star Health", "Niva Bupa", "Bajaj Allianz", "New India Assurance",
];

export const insuranceStore = createStore<InsuranceAssignment[]>([
  {
    id: "INS-001", empId: "SRN-0142", employee: "Ananya Sharma",
    department: "Engineering", designation: "Senior Engineer", branch: "Whitefield",
    dateOfBirth: "1994-02-11", contact: "+91 98450 22119",
    insurer: "ICICI Lombard", policyNumber: "GHI/2026/AVN/0142", tpa: "Medi Assist",
    insurerContact: "1800 266 7766",
    type: "Group Health Insurance", category: "Family Floater", amount: 800000,
    roomRentLimit: "1% of sum insured per day", copay: "Nil", nominee: "Rohit Sharma",
    nomineeRelation: "Spouse", dependents: "Spouse, 2 children",
    validFrom: "2026-04-01", validTo: "2027-03-31", premium: 21400, deduction: 1250,
    documents: ["policy-schedule.pdf", "e-card.pdf"], remarks: "Corporate floater — parents optional top-up available",
    status: "Active",
  },
  {
    id: "INS-002", empId: "SRN-0143", employee: "Vikram Iyer",
    department: "Sales", designation: "Account Executive", branch: "BKC",
    dateOfBirth: "1990-09-04", contact: "+91 99201 44510",
    insurer: "HDFC ERGO", policyNumber: "GTL/2026/AVN/0143", tpa: "—",
    insurerContact: "1800 258 4242",
    type: "Group Term Life", category: "Employee Only", amount: 4500000,
    roomRentLimit: "—", copay: "—", nominee: "Lakshmi Iyer", nomineeRelation: "Spouse",
    dependents: "—", validFrom: "2026-04-01", validTo: "2027-03-31", premium: 7800, deduction: 650,
    documents: ["term-life-certificate.pdf"], remarks: "3x annual CTC cover",
    status: "Active",
  },
]);

export const addInsurance = (a: Omit<InsuranceAssignment, "id" | "status">) =>
  insuranceStore.set((p) => [{ ...a, id: nextId("INS", p.length), status: "Active" as const }, ...p]);


/** Monthly insurance deduction that flows into the employee's payroll. */
export const insuranceDeductionFor = (rows: InsuranceAssignment[], empId: string) =>
  rows.filter((r) => r.empId === empId && r.status === "Active").reduce((s, r) => s + r.deduction, 0);

/* ---------------- Reimbursements ---------------- */

export const CLAIM_STATUSES = ["Submitted", "Approved", "Rejected", "Paid"] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

/** Multi-stage approval pipeline every reimbursement moves through. */
export const REIMBURSEMENT_STAGES = ["Manager", "HR", "CHRO", "CEO", "CFO", "Accounts"] as const;
export type ReimbursementStage = (typeof REIMBURSEMENT_STAGES)[number];

export type ClaimStage = ReimbursementStage | "Settled";

export type TrailAction = "Submitted" | "Approved" | "Rejected" | "Processed";

export type ClaimTrailEntry = {
  stage: ClaimStage;
  actor: string;
  action: TrailAction;
  at: string;
  remarks: string;
};

export type Reimbursement = {
  id: string;
  empId: string;
  employee: string;
  name: string;
  type: string;
  category: string;
  amount: number;
  date: string;
  document: string;
  description: string;
  status: ClaimStatus;
  remarks: string;
  /** Stage the claim is currently awaiting action at, or "Settled" once fully processed. */
  currentStage: ClaimStage;
  /** Human-readable status of the current stage. */
  stageStatus: "Pending" | "Approved" | "Rejected" | "Processed";
  trail: ClaimTrailEntry[];
};

export const reimbursementStore = createStore<Reimbursement[]>([
  {
    id: "RMB-001", empId: "SRN-0142", employee: "Ananya Sharma", name: "Client visit — Chennai",
    type: "Expense Claim", category: "Travel", amount: 8450, date: "2026-07-18",
    document: "chennai-cabs.pdf", description: "Cab and airport transfers for the Zensar visit",
    status: "Submitted", remarks: "", currentStage: "CFO", stageStatus: "Pending",
    trail: [
      { stage: "Manager", actor: "Ananya Sharma", action: "Submitted", at: "2026-07-18", remarks: "" },
      { stage: "Manager", actor: "Subh Sahoo", action: "Approved", at: "2026-07-19", remarks: "Verified against travel bills" },
      { stage: "HR", actor: "Varen Mishra", action: "Approved", at: "2026-07-20", remarks: "Within travel policy limits" },
      { stage: "CHRO", actor: "Ashish Nayak", action: "Approved", at: "2026-07-21", remarks: "Approved" },
      { stage: "CEO", actor: "Santosh Panigrahi", action: "Approved", at: "2026-07-22", remarks: "Approved" },
    ],
  },
  {
    id: "RMB-002", empId: "SRN-0143", employee: "Vikram Iyer", name: "Broadband — July",
    type: "Expense Claim", category: "Internet & Telecom", amount: 1899, date: "2026-07-05",
    document: "act-july.pdf", description: "Monthly home broadband bill", status: "Submitted", remarks: "",
    currentStage: "Manager", stageStatus: "Pending",
    trail: [
      { stage: "Manager", actor: "Vikram Iyer", action: "Submitted", at: "2026-07-05", remarks: "" },
    ],
  },
  {
    id: "RMB-003", empId: "SRN-0146", employee: "Kavya Menon", name: "Diagnostics reimbursement",
    type: "Insurance Claim", category: "Medical", amount: 4200, date: "2026-06-28",
    document: "apollo-bill.pdf", description: "Annual health check not covered under the policy",
    status: "Paid", remarks: "Settled with July payroll", currentStage: "Settled", stageStatus: "Processed",
    trail: [
      { stage: "Manager", actor: "Kavya Menon", action: "Submitted", at: "2026-06-28", remarks: "" },
      { stage: "Manager", actor: "Subh Sahoo", action: "Approved", at: "2026-06-29", remarks: "Approved" },
      { stage: "HR", actor: "Varen Mishra", action: "Approved", at: "2026-06-30", remarks: "Approved" },
      { stage: "CHRO", actor: "Ashish Nayak", action: "Approved", at: "2026-07-01", remarks: "Approved" },
      { stage: "CEO", actor: "Santosh Panigrahi", action: "Approved", at: "2026-07-02", remarks: "Approved" },
      { stage: "CFO", actor: "Saras Venkatesh", action: "Approved", at: "2026-07-03", remarks: "Cleared for payment" },
      { stage: "Accounts", actor: "Saras Venkatesh", action: "Processed", at: "2026-07-05", remarks: "Settled with July payroll" },
    ],
  },
  {
    id: "RMB-004", empId: "SRN-0006", employee: "Subham Das", name: "Client dinner — Bengaluru",
    type: "Expense Claim", category: "Client Entertainment", amount: 6200, date: "2026-06-14",
    document: "dinner-bill.pdf", description: "Dinner with prospective client team",
    status: "Rejected", remarks: "Missing itemised bill", currentStage: "Manager", stageStatus: "Rejected",
    trail: [
      { stage: "Manager", actor: "Subham Das", action: "Submitted", at: "2026-06-14", remarks: "" },
      { stage: "Manager", actor: "Subh Sahoo", action: "Rejected", at: "2026-06-15", remarks: "Missing itemised bill" },
    ],
  },
]);

const nextStage = (stage: ReimbursementStage): ClaimStage => {
  const idx = REIMBURSEMENT_STAGES.indexOf(stage);
  return idx === REIMBURSEMENT_STAGES.length - 1 ? "Settled" : REIMBURSEMENT_STAGES[idx + 1];
};

export const addReimbursement = (r: Omit<Reimbursement, "id" | "status" | "remarks" | "currentStage" | "stageStatus" | "trail">) =>
  reimbursementStore.set((p) => [
    {
      ...r, id: nextId("RMB", p.length), status: "Submitted" as const, remarks: "",
      currentStage: "Manager" as const, stageStatus: "Pending" as const,
      trail: [{ stage: "Manager" as const, actor: r.employee, action: "Submitted" as const, at: r.date, remarks: "" }],
    },
    ...p,
  ]);

/** @deprecated retained for compatibility — prefer approveClaimStage/rejectClaimStage. */
export const setClaimStatus = (id: string, status: ClaimStatus, remarks = "") =>
  reimbursementStore.set((p) => p.map((r) => (r.id === id ? { ...r, status, remarks } : r)));

/** Approve the claim's current stage and advance it to the next stage in the pipeline. */
export const approveClaimStage = (id: string, actor: string, remarks = "") =>
  reimbursementStore.set((p) => p.map((r) => {
    if (r.id !== id || r.currentStage === "Settled" || r.status === "Rejected") return r;
    const stage = r.currentStage as ReimbursementStage;
    const isAccounts = stage === "Accounts";
    const action: TrailAction = isAccounts ? "Processed" : "Approved";
    const upcoming = nextStage(stage);
    const trail = [...r.trail, { stage, actor, action, at: new Date().toISOString().slice(0, 10), remarks }];
    return {
      ...r,
      currentStage: upcoming,
      stageStatus: isAccounts ? "Processed" : "Pending",
      status: isAccounts ? "Paid" : stage === "CFO" ? "Approved" : r.status,
      remarks: remarks || r.remarks,
      trail,
    };
  }));

/** Reject the claim at its current stage, halting the flow. */
export const rejectClaimStage = (id: string, actor: string, reason: string) =>
  reimbursementStore.set((p) => p.map((r) => {
    if (r.id !== id || r.currentStage === "Settled" || r.status === "Rejected") return r;
    const stage = r.currentStage as ReimbursementStage;
    const trail = [...r.trail, { stage, actor, action: "Rejected" as const, at: new Date().toISOString().slice(0, 10), remarks: reason }];
    return { ...r, status: "Rejected" as const, stageStatus: "Rejected" as const, remarks: reason, trail };
  }));

/** Maps a role to the stage it is responsible for actioning. COO stands in for the CHRO stage. */
export function stageForRole(role: AppRole): ReimbursementStage | null {
  switch (role) {
    case "Manager": return "Manager";
    case "HR": return "HR";
    case "COO": return "CHRO";
    case "CEO": return "CEO";
    case "CFO": return "CFO";
    default: return null;
  }
}

/** Whether the given role can approve/reject the claim's current stage. */
export function canActionStage(role: AppRole, stage: ClaimStage): boolean {
  if (stage === "Settled") return false;
  if (role === "Admin") return true;
  if (stage === "Accounts") return role === "CFO";
  return stageForRole(role) === stage;
}
