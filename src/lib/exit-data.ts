// ---------------------------------------------------------------------------
// Exit Management — UI-only resignation → manager → HR clearance → notice
// period workflow. Persisted in localStorage so every portal sees the same
// state across reloads.
// ---------------------------------------------------------------------------
import { useSyncExternalStore } from "react";
import { SEEREON_USERS, userById, type AppUser } from "@/lib/auth-session";

export type ExitStage =
  | "Manager Review"
  | "Manager Rejected"
  | "HR Clearance"
  | "HR Rejected"
  | "Notice Period"
  | "Exit Completed"
  | "Withdrawn";

export const ACTIVE_STAGES: ExitStage[] = ["Manager Review", "HR Clearance", "Notice Period"];

export type ClearanceArea = "finance" | "documents" | "projects" | "assets";

export const CLEARANCE_AREAS: { key: ClearanceArea; label: string; owner: string; hint: string }[] = [
  { key: "finance", label: "Finance Clearance", owner: "Finance / CFO", hint: "Salary advances, loans, reimbursements and final settlement dues." },
  { key: "documents", label: "Document Clearance", owner: "HR Operations", hint: "ID card, NDA, signed policies, education & KYC records." },
  { key: "projects", label: "Project Handover", owner: "Reporting Manager", hint: "Active project handover, repo access, client transitions." },
  { key: "assets", label: "Asset Recovery", owner: "IT / Asset Custodian", hint: "Laptop, access card, peripherals and licensed software." },
];

export type ClearanceStatus = "Pending" | "Cleared" | "Blocked";

export type ClearanceItem = {
  status: ClearanceStatus;
  note: string;
  by: string | null;
  on: string | null;
  /** Outstanding money (finance only). */
  amount?: number;
};

export type TimelineEntry = {
  stage: string;
  by: string;
  role: string;
  on: string;
  note: string;
};

export type ExitRequest = {
  id: string;
  empId: string;
  empName: string;
  email: string;
  designation: string;
  dept: string;
  branch: string;
  managerId: string;
  managerName: string;
  appliedOn: string;
  reason: string;
  description: string;
  /** Date the employee requested as their last working day. */
  requestedLwd: string;
  document: string;
  stage: ExitStage;
  managerDecision: { action: "Approved" | "Rejected"; by: string; on: string; note: string } | null;
  hrDecision: { action: "Approved" | "Rejected"; by: string; on: string; note: string } | null;
  clearances: Record<ClearanceArea, ClearanceItem>;
  noticeDays: number | null;
  noticeStart: string | null;
  noticeEnd: string | null;
  exitInterviewDone: boolean;
  fnfSettled: boolean;
  timeline: TimelineEntry[];
};

/* ------------------------------ date helpers ------------------------------ */

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const addDays = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const daysBetween = (fromISO: string, toISO: string) =>
  Math.round(
    (new Date(toISO + "T00:00:00").getTime() - new Date(fromISO + "T00:00:00").getTime()) / 86400000,
  );

export const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

/** Remaining notice days (never negative) and completion %. */
export function noticeProgress(r: ExitRequest) {
  if (!r.noticeStart || !r.noticeEnd || !r.noticeDays) return { served: 0, remaining: 0, pct: 0 };
  const served = Math.max(0, Math.min(r.noticeDays, daysBetween(r.noticeStart, todayISO())));
  const remaining = Math.max(0, r.noticeDays - served);
  return { served, remaining, pct: Math.round((served / r.noticeDays) * 100) };
}

export const RESIGNATION_REASONS = [
  "Better career opportunity",
  "Higher studies",
  "Relocation",
  "Compensation",
  "Work-life balance",
  "Health reasons",
  "Personal reasons",
  "Career change",
];

export const NOTICE_PRESETS = [15, 30, 45, 60, 90];

const emptyClearances = (): Record<ClearanceArea, ClearanceItem> => ({
  finance: { status: "Pending", note: "", by: null, on: null, amount: 0 },
  documents: { status: "Pending", note: "", by: null, on: null },
  projects: { status: "Pending", note: "", by: null, on: null },
  assets: { status: "Pending", note: "", by: null, on: null },
});

/* ------------------------------ seed data ------------------------------ */

function seed(): ExitRequest[] {
  return [
    {
      id: "EXT-1001",
      empId: "SRN-0007", empName: "Neha Kulkarni", email: "neha@seereon.com",
      designation: "QA Engineer", dept: "Engineering", branch: "Bengaluru HQ",
      managerId: "SRN-0005", managerName: "Subh Sahoo",
      appliedOn: addDays(todayISO(), -3), reason: "Better career opportunity",
      description: "I have accepted an offer with a product company closer to my hometown. Happy to ensure a clean handover of the automation suite.",
      requestedLwd: addDays(todayISO(), 30), document: "resignation-letter-neha.pdf",
      stage: "Manager Review",
      managerDecision: null, hrDecision: null,
      clearances: emptyClearances(),
      noticeDays: null, noticeStart: null, noticeEnd: null,
      exitInterviewDone: false, fnfSettled: false,
      timeline: [
        { stage: "Resignation Submitted", by: "Neha Kulkarni", role: "Employee", on: addDays(todayISO(), -3), note: "Resignation submitted for manager review." },
      ],
    },
    {
      id: "EXT-1002",
      empId: "SRN-0008", empName: "Rakesh Menon", email: "rakesh@seereon.com",
      designation: "Data Engineer", dept: "Engineering", branch: "Bengaluru HQ",
      managerId: "SRN-0005", managerName: "Subh Sahoo",
      appliedOn: addDays(todayISO(), -9), reason: "Higher studies",
      description: "Admitted to an MS programme starting next term.",
      requestedLwd: addDays(todayISO(), 21), document: "resignation-letter-rakesh.pdf",
      stage: "HR Clearance",
      managerDecision: { action: "Approved", by: "Subh Sahoo", on: addDays(todayISO(), -7), note: "Approved. Pipeline ownership moved to Subham." },
      hrDecision: null,
      clearances: {
        finance: { status: "Blocked", note: "Salary advance of ₹40,000 pending recovery.", by: "Saras Venkatesh", on: addDays(todayISO(), -5), amount: 40000 },
        documents: { status: "Cleared", note: "All statutory documents on file.", by: "Varen Mishra", on: addDays(todayISO(), -5) },
        projects: { status: "Cleared", note: "Handover signed off by manager.", by: "Subh Sahoo", on: addDays(todayISO(), -6) },
        assets: { status: "Pending", note: "", by: null, on: null },
      },
      noticeDays: null, noticeStart: null, noticeEnd: null,
      exitInterviewDone: false, fnfSettled: false,
      timeline: [
        { stage: "Resignation Submitted", by: "Rakesh Menon", role: "Employee", on: addDays(todayISO(), -9), note: "Resignation submitted for manager review." },
        { stage: "Manager Approved", by: "Subh Sahoo", role: "Manager", on: addDays(todayISO(), -7), note: "Approved. Pipeline ownership moved to Subham." },
        { stage: "Project Handover Cleared", by: "Subh Sahoo", role: "Manager", on: addDays(todayISO(), -6), note: "Handover signed off by manager." },
        { stage: "Document Clearance Cleared", by: "Varen Mishra", role: "HR", on: addDays(todayISO(), -5), note: "All statutory documents on file." },
        { stage: "Finance Clearance Blocked", by: "Saras Venkatesh", role: "CFO", on: addDays(todayISO(), -5), note: "Salary advance of ₹40,000 pending recovery." },
      ],
    },
    {
      id: "EXT-1003",
      empId: "SRN-0006", empName: "Subham Das", email: "subham@seereon.com",
      designation: "Senior Software Engineer", dept: "Engineering", branch: "Bengaluru HQ",
      managerId: "SRN-0005", managerName: "Subh Sahoo",
      appliedOn: addDays(todayISO(), -24), reason: "Relocation",
      description: "Relocating to Pune for family reasons. Will complete the platform migration before my last day.",
      requestedLwd: addDays(todayISO(), 36), document: "resignation-letter-subham.pdf",
      stage: "Notice Period",
      managerDecision: { action: "Approved", by: "Subh Sahoo", on: addDays(todayISO(), -22), note: "Approved with a clean handover plan." },
      hrDecision: { action: "Approved", by: "Varen Mishra", on: addDays(todayISO(), -18), note: "All clearances complete. 60 day notice period applied as per grade G4." },
      clearances: {
        finance: { status: "Cleared", note: "No outstanding dues. Final settlement scheduled with the exit payroll run.", by: "Saras Venkatesh", on: addDays(todayISO(), -19), amount: 0 },
        documents: { status: "Cleared", note: "NDA, KYC and education records verified.", by: "Varen Mishra", on: addDays(todayISO(), -19) },
        projects: { status: "Cleared", note: "Platform migration handover to Neha in progress, tracked as EXIT-TASK-14.", by: "Subh Sahoo", on: addDays(todayISO(), -20) },
        assets: { status: "Cleared", note: "Laptop and access card to be returned on the last working day.", by: "Varen Mishra", on: addDays(todayISO(), -19) },
      },
      noticeDays: 60,
      noticeStart: addDays(todayISO(), -18),
      noticeEnd: addDays(todayISO(), 42),
      exitInterviewDone: false, fnfSettled: false,
      timeline: [
        { stage: "Resignation Submitted", by: "Subham Das", role: "Employee", on: addDays(todayISO(), -24), note: "Resignation submitted for manager review." },
        { stage: "Manager Approved", by: "Subh Sahoo", role: "Manager", on: addDays(todayISO(), -22), note: "Approved with a clean handover plan." },
        { stage: "Project Handover Cleared", by: "Subh Sahoo", role: "Manager", on: addDays(todayISO(), -20), note: "Platform migration handover to Neha in progress." },
        { stage: "Finance Clearance Cleared", by: "Saras Venkatesh", role: "CFO", on: addDays(todayISO(), -19), note: "No outstanding dues." },
        { stage: "Document Clearance Cleared", by: "Varen Mishra", role: "HR", on: addDays(todayISO(), -19), note: "NDA, KYC and education records verified." },
        { stage: "Asset Recovery Cleared", by: "Varen Mishra", role: "HR", on: addDays(todayISO(), -19), note: "Laptop and access card to be returned on the last working day." },
        { stage: "HR Approved · Notice Period Started", by: "Varen Mishra", role: "HR", on: addDays(todayISO(), -18), note: "60 day notice period applied. Last working day " + fmtDate(addDays(todayISO(), 42)) + "." },
      ],
    },
  ];
}

/* ------------------------------ store ------------------------------ */

const KEY = "seereon.exit.requests.v1";

function load(): ExitRequest[] {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as ExitRequest[];
    return Array.isArray(parsed) && parsed.length ? parsed : seed();
  } catch {
    return seed();
  }
}

let state: ExitRequest[] = load();
const subs = new Set<() => void>();

function commit(next: ExitRequest[]) {
  state = next;
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* quota */ }
  }
  subs.forEach((f) => f());
}

const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };

export const useExitRequests = () =>
  useSyncExternalStore(subscribe, () => state, () => state);

export const getExitRequests = () => state;

export function resetExitData() {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
  commit(seed());
}

const patch = (id: string, fn: (r: ExitRequest) => ExitRequest) =>
  commit(state.map((r) => (r.id === id ? fn(r) : r)));

const log = (r: ExitRequest, entry: TimelineEntry): ExitRequest => ({
  ...r,
  timeline: [...r.timeline, entry],
});

/* ------------------------------ actions ------------------------------ */

export function submitResignation(input: {
  employee: AppUser;
  reason: string;
  description: string;
  requestedLwd: string;
  document: string;
}): ExitRequest {
  const manager = userById(input.employee.managerId) ?? SEEREON_USERS[0];
  const req: ExitRequest = {
    id: `EXT-${1001 + state.length}`,
    empId: input.employee.id,
    empName: input.employee.name,
    email: input.employee.email,
    designation: input.employee.designation,
    dept: input.employee.dept,
    branch: input.employee.branch,
    managerId: manager.id,
    managerName: manager.name,
    appliedOn: todayISO(),
    reason: input.reason,
    description: input.description,
    requestedLwd: input.requestedLwd,
    document: input.document,
    stage: "Manager Review",
    managerDecision: null,
    hrDecision: null,
    clearances: emptyClearances(),
    noticeDays: null, noticeStart: null, noticeEnd: null,
    exitInterviewDone: false, fnfSettled: false,
    timeline: [{
      stage: "Resignation Submitted",
      by: input.employee.name,
      role: input.employee.role,
      on: todayISO(),
      note: `Submitted to ${manager.name} for review. Requested last working day ${fmtDate(input.requestedLwd)}.`,
    }],
  };
  commit([req, ...state]);
  return req;
}

export function managerDecide(
  id: string,
  action: "Approved" | "Rejected",
  by: AppUser,
  note: string,
) {
  patch(id, (r) =>
    log(
      {
        ...r,
        stage: action === "Approved" ? "HR Clearance" : "Manager Rejected",
        managerDecision: { action, by: by.name, on: todayISO(), note },
      },
      {
        stage: action === "Approved" ? "Manager Approved" : "Manager Rejected",
        by: by.name, role: by.role, on: todayISO(), note,
      },
    ),
  );
}

export function setClearance(
  id: string,
  area: ClearanceArea,
  status: ClearanceStatus,
  by: AppUser,
  note: string,
  amount?: number,
) {
  const label = CLEARANCE_AREAS.find((a) => a.key === area)?.label ?? area;
  patch(id, (r) =>
    log(
      {
        ...r,
        clearances: {
          ...r.clearances,
          [area]: { status, note, by: by.name, on: todayISO(), amount },
        },
      },
      { stage: `${label} ${status}`, by: by.name, role: by.role, on: todayISO(), note },
    ),
  );
}

export const allCleared = (r: ExitRequest) =>
  CLEARANCE_AREAS.every((a) => r.clearances[a.key].status === "Cleared");

export const blockedAreas = (r: ExitRequest) =>
  CLEARANCE_AREAS.filter((a) => r.clearances[a.key].status === "Blocked");

export function hrApprove(id: string, by: AppUser, noticeDays: number, note: string) {
  const start = todayISO();
  const end = addDays(start, noticeDays);
  patch(id, (r) =>
    log(
      {
        ...r,
        stage: "Notice Period",
        hrDecision: { action: "Approved", by: by.name, on: start, note },
        noticeDays, noticeStart: start, noticeEnd: end,
      },
      {
        stage: "HR Approved · Notice Period Started",
        by: by.name, role: by.role, on: start,
        note: `${noticeDays} day notice period applied. Last working day ${fmtDate(end)}. ${note}`.trim(),
      },
    ),
  );
}

export function hrReject(id: string, by: AppUser, note: string) {
  patch(id, (r) =>
    log(
      { ...r, stage: "HR Rejected", hrDecision: { action: "Rejected", by: by.name, on: todayISO(), note } },
      { stage: "HR Rejected", by: by.name, role: by.role, on: todayISO(), note },
    ),
  );
}

export function updateNoticePeriod(id: string, by: AppUser, noticeDays: number, note: string) {
  patch(id, (r) => {
    const start = r.noticeStart ?? todayISO();
    return log(
      { ...r, noticeDays, noticeStart: start, noticeEnd: addDays(start, noticeDays) },
      {
        stage: "Notice Period Revised",
        by: by.name, role: by.role, on: todayISO(),
        note: `Notice period set to ${noticeDays} days. Last working day ${fmtDate(addDays(start, noticeDays))}. ${note}`.trim(),
      },
    );
  });
}

export function completeExit(id: string, by: AppUser, note: string) {
  patch(id, (r) =>
    log(
      { ...r, stage: "Exit Completed", exitInterviewDone: true, fnfSettled: true },
      { stage: "Exit Completed · F&F Settled", by: by.name, role: by.role, on: todayISO(), note },
    ),
  );
}

export function toggleExitChecklist(id: string, field: "exitInterviewDone" | "fnfSettled", by: AppUser) {
  patch(id, (r) => {
    const value = !r[field];
    const label = field === "exitInterviewDone" ? "Exit Interview" : "Full & Final Settlement";
    return log({ ...r, [field]: value }, {
      stage: `${label} ${value ? "Completed" : "Reopened"}`,
      by: by.name, role: by.role, on: todayISO(), note: "",
    });
  });
}

export function withdrawResignation(id: string, by: AppUser, note: string) {
  patch(id, (r) =>
    log({ ...r, stage: "Withdrawn" }, {
      stage: "Resignation Withdrawn", by: by.name, role: by.role, on: todayISO(), note,
    }),
  );
}

/* ------------------------------ selectors ------------------------------ */

export const myExit = (list: ExitRequest[], empId: string) =>
  list.find((r) => r.empId === empId && r.stage !== "Withdrawn" && r.stage !== "Manager Rejected" && r.stage !== "HR Rejected") ??
  list.find((r) => r.empId === empId) ?? null;

export const myExitHistory = (list: ExitRequest[], empId: string) =>
  list.filter((r) => r.empId === empId);

export const teamExits = (list: ExitRequest[], managerId: string) =>
  list.filter((r) => r.managerId === managerId);

export const stageTone = (stage: ExitStage) => {
  switch (stage) {
    case "Manager Review": return "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]";
    case "HR Clearance": return "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "Notice Period": return "border-primary/30 bg-primary/10 text-primary";
    case "Exit Completed": return "border-border bg-muted text-muted-foreground";
    case "Withdrawn": return "border-border bg-muted text-muted-foreground";
    default: return "border-destructive/30 bg-destructive/10 text-destructive";
  }
};

export const clearanceTone = (s: ClearanceStatus) =>
  s === "Cleared"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Blocked"
      ? "border-destructive/30 bg-destructive/10 text-destructive"
      : "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]";

/** The 4 workflow steps, for the stepper UI. */
export const EXIT_STEPS = ["Submitted", "Manager Approval", "HR Clearance", "Notice Period", "Exit Complete"] as const;

export function stepIndex(stage: ExitStage): number {
  switch (stage) {
    case "Manager Review": return 1;
    case "HR Clearance": return 2;
    case "Notice Period": return 3;
    case "Exit Completed": return 4;
    default: return 1;
  }
}
