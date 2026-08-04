// Projects & assignments: managers create projects, staff project tasks, and
// employees post progress updates that require manager approval. UI-only.
import { useSyncExternalStore } from "react";

export const PROJECT_PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;
export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];

export const PROJECT_STATUSES = ["Planning", "Active", "On Hold", "Completed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_TASK_STATUSES = ["Not Started", "In Progress", "On Hold", "Completed"] as const;
export type ProjectTaskStatus = (typeof PROJECT_TASK_STATUSES)[number];

export type ApprovalState = "Pending" | "Approved" | "Rejected" | "Not Submitted";

export type ProjectMember = { empId: string; name: string; role: string };

export type Project = {
  id: string;
  name: string;
  code: string;
  client: string;
  description: string;
  manager: string;
  managerId: string;
  members: ProjectMember[];
  startDate: string;
  endDate: string;
  priority: ProjectPriority;
  status: ProjectStatus;
  progress: number;
};

export type TaskUpdate = {
  at: string;
  by: string;
  note: string;
  hours?: number;
  progress?: number;
  status?: ProjectTaskStatus;
};

export type ProjectTask = {
  id: string;
  projectId: string | null; // null => Miscellaneous
  name: string;
  description: string;
  assignees: string[];
  priority: ProjectPriority;
  status: ProjectTaskStatus;
  estimatedHours: number;
  loggedHours: number;
  startDate: string;
  dueDate: string;
  progress: number;
  createdBy: string;
  approval: ApprovalState;
  updates: TaskUpdate[];
};

const nowIso = () => new Date().toISOString().slice(0, 10);

let PROJECTS: Project[] = [
  {
    id: "PRJ-001",
    name: "NorthBridge Bank — Core Ledger Migration",
    code: "NBB-CLM",
    client: "NorthBridge Bank Ltd.",
    description: "Migrate the legacy COBOL ledger to a cloud-native microservices platform with zero downtime cutover.",
    manager: "Subh Sahoo",
    managerId: "SRN-0005",
    members: [
      { empId: "SRN-0005", name: "Subh Sahoo", role: "Engagement Manager" },
      { empId: "SRN-0006", name: "Subham Das", role: "Backend Lead" },
      { empId: "SRN-0008", name: "Rakesh Menon", role: "Data Engineer" },
    ],
    startDate: "2026-03-01",
    endDate: "2026-12-15",
    priority: "Critical",
    status: "Active",
    progress: 46,
  },
  {
    id: "PRJ-002",
    name: "Aravali Retail — Omnichannel POS Rollout",
    code: "ARV-POS",
    client: "Aravali Retail Pvt. Ltd.",
    description: "Roll out a unified POS and inventory platform across 120 stores, integrating with the existing ERP.",
    manager: "Subh Sahoo",
    managerId: "SRN-0005",
    members: [
      { empId: "SRN-0005", name: "Subh Sahoo", role: "Delivery Manager" },
      { empId: "SRN-0007", name: "Neha Kulkarni", role: "QA Lead" },
      { empId: "SRN-0006", name: "Subham Das", role: "Integration Engineer" },
    ],
    startDate: "2026-05-10",
    endDate: "2026-09-30",
    priority: "High",
    status: "Active",
    progress: 62,
  },
  {
    id: "PRJ-003",
    name: "Vantara Health — Patient Portal Revamp",
    code: "VNT-PHP",
    client: "Vantara Health Systems",
    description: "Redesign and rebuild the patient self-service portal with appointment booking and e-prescriptions.",
    manager: "Subh Sahoo",
    managerId: "SRN-0005",
    members: [
      { empId: "SRN-0005", name: "Subh Sahoo", role: "Program Manager" },
      { empId: "SRN-0007", name: "Neha Kulkarni", role: "QA Engineer" },
    ],
    startDate: "2026-01-15",
    endDate: "2026-06-30",
    priority: "Medium",
    status: "Completed",
    progress: 100,
  },
];

let TASKS: ProjectTask[] = [
  {
    id: "PTK-001",
    projectId: "PRJ-001",
    name: "Design ledger event-sourcing schema",
    description: "Finalise the append-only event schema for the double-entry ledger microservice.",
    assignees: ["SRN-0006"],
    priority: "Critical",
    status: "Completed",
    estimatedHours: 40,
    loggedHours: 42,
    startDate: "2026-03-05",
    dueDate: "2026-03-25",
    progress: 100,
    createdBy: "Subh Sahoo",
    approval: "Approved",
    updates: [
      { at: "2026-03-24", by: "Subham Das", note: "Schema reviewed with the client architecture board and signed off.", hours: 42, progress: 100, status: "Completed" },
    ],
  },
  {
    id: "PTK-002",
    projectId: "PRJ-001",
    name: "Build account-balance reconciliation service",
    description: "Implement the nightly reconciliation batch that compares new ledger balances against the legacy mainframe extract.",
    assignees: ["SRN-0006", "SRN-0008"],
    priority: "High",
    status: "In Progress",
    estimatedHours: 60,
    loggedHours: 34,
    startDate: "2026-04-01",
    dueDate: "2026-07-20",
    progress: 55,
    createdBy: "Subh Sahoo",
    approval: "Approved",
    updates: [
      { at: "2026-07-10", by: "Rakesh Menon", note: "Batch job processes 2M records/night; tuning the diff algorithm next.", hours: 30, progress: 50, status: "In Progress" },
    ],
  },
  {
    id: "PTK-003",
    projectId: "PRJ-001",
    name: "Cutover rehearsal — dry run 2",
    description: "Execute the second dry-run cutover in the UAT environment and log timing gaps.",
    assignees: ["SRN-0008"],
    priority: "Critical",
    status: "Not Started",
    estimatedHours: 20,
    loggedHours: 0,
    startDate: "2026-07-15",
    dueDate: "2026-07-28",
    progress: 0,
    createdBy: "Subh Sahoo",
    approval: "Not Submitted",
    updates: [],
  },
  {
    id: "PTK-004",
    projectId: "PRJ-002",
    name: "Store inventory sync service",
    description: "Build the near-real-time inventory sync between store POS terminals and the central ERP.",
    assignees: ["SRN-0006"],
    priority: "High",
    status: "In Progress",
    estimatedHours: 50,
    loggedHours: 38,
    startDate: "2026-05-15",
    dueDate: "2026-08-01",
    progress: 70,
    createdBy: "Subh Sahoo",
    approval: "Approved",
    updates: [
      { at: "2026-07-20", by: "Subham Das", note: "Sync latency down to 4s; load-testing across 30 concurrent stores.", hours: 12, progress: 70, status: "In Progress" },
    ],
  },
  {
    id: "PTK-005",
    projectId: "PRJ-002",
    name: "UAT sign-off for pilot stores",
    description: "Run UAT scripts across the 5 pilot stores and capture defects for triage.",
    assignees: ["SRN-0007"],
    priority: "Medium",
    status: "In Progress",
    estimatedHours: 30,
    loggedHours: 14,
    startDate: "2026-06-20",
    dueDate: "2026-07-30",
    progress: 40,
    createdBy: "Subh Sahoo",
    approval: "Pending",
    updates: [
      { at: "2026-07-27", by: "Neha Kulkarni", note: "3 pilot stores UAT complete, 2 remaining with minor barcode-scan defects.", hours: 6, progress: 45, status: "In Progress" },
    ],
  },
  {
    id: "PTK-006",
    projectId: "PRJ-002",
    name: "Store manager training rollout",
    description: "Conduct POS training sessions for store managers ahead of go-live.",
    assignees: ["SRN-0007", "SRN-0006"],
    priority: "Low",
    status: "Not Started",
    estimatedHours: 24,
    loggedHours: 0,
    startDate: "2026-07-05",
    dueDate: "2026-07-18",
    progress: 0,
    createdBy: "Subh Sahoo",
    approval: "Not Submitted",
    updates: [],
  },
  {
    id: "PTK-007",
    projectId: "PRJ-003",
    name: "Appointment booking module QA",
    description: "Full regression pass on the appointment booking and reminder-notification flows.",
    assignees: ["SRN-0007"],
    priority: "Medium",
    status: "Completed",
    estimatedHours: 26,
    loggedHours: 27,
    startDate: "2026-05-20",
    dueDate: "2026-06-15",
    progress: 100,
    createdBy: "Subh Sahoo",
    approval: "Approved",
    updates: [
      { at: "2026-06-14", by: "Neha Kulkarni", note: "All 48 test cases passed; signed off for release.", hours: 27, progress: 100, status: "Completed" },
    ],
  },
  {
    id: "PTK-008",
    projectId: null,
    name: "Internal — refresh onboarding tech stack wiki",
    description: "Update the internal engineering wiki with the current tech stack and setup guide for new joiners.",
    assignees: ["SRN-0006"],
    priority: "Low",
    status: "In Progress",
    estimatedHours: 8,
    loggedHours: 3,
    startDate: "2026-07-01",
    dueDate: "2026-07-10",
    progress: 30,
    createdBy: "Subh Sahoo",
    approval: "Not Submitted",
    updates: [],
  },
  {
    id: "PTK-009",
    projectId: null,
    name: "Internal — client demo environment refresh",
    description: "Reset and refresh the shared client-demo sandbox environment with the latest release build.",
    assignees: ["SRN-0008"],
    priority: "Medium",
    status: "Not Started",
    estimatedHours: 6,
    loggedHours: 0,
    startDate: "2026-07-18",
    dueDate: "2026-07-22",
    progress: 0,
    createdBy: "Subh Sahoo",
    approval: "Not Submitted",
    updates: [],
  },
  {
    id: "PTK-010",
    projectId: null,
    name: "Internal — annual security awareness training",
    description: "Complete the mandatory annual security-awareness training module and quiz.",
    assignees: ["SRN-0007", "SRN-0006", "SRN-0008"],
    priority: "Low",
    status: "On Hold",
    estimatedHours: 4,
    loggedHours: 1,
    startDate: "2026-06-01",
    dueDate: "2026-06-25",
    progress: 15,
    createdBy: "Subh Sahoo",
    approval: "Rejected",
    updates: [
      { at: "2026-06-24", by: "Rakesh Menon", note: "Marked complete but quiz score below passing threshold.", hours: 1, progress: 100, status: "Completed" },
    ],
  },
];

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

export const getProjects = () => PROJECTS;
export const getProjectTasks = () => TASKS;

export function useProjects() {
  return useSyncExternalStore(subscribe, getProjects, getProjects);
}
export function useProjectTasks() {
  return useSyncExternalStore(subscribe, getProjectTasks, getProjectTasks);
}

const nextProjectId = () => `PRJ-${String(PROJECTS.length + 1).padStart(3, "0")}`;
const nextTaskId = () => `PTK-${String(TASKS.length + 1).padStart(3, "0")}`;

export function addProject(p: Omit<Project, "id" | "members" | "progress" | "status"> & { status?: ProjectStatus }) {
  const id = nextProjectId();
  PROJECTS = [{ ...p, id, members: [{ empId: p.managerId, name: p.manager, role: "Manager" }], progress: 0, status: p.status ?? "Planning" }, ...PROJECTS];
  emit();
  return id;
}

export function updateProject(id: string, patch: Partial<Project>) {
  PROJECTS = PROJECTS.map((p) => (p.id === id ? { ...p, ...patch } : p));
  emit();
}

export function deleteProject(id: string) {
  PROJECTS = PROJECTS.filter((p) => p.id !== id);
  TASKS = TASKS.map((t) => (t.projectId === id ? { ...t, projectId: null } : t));
  emit();
}

export function addProjectMember(id: string, member: ProjectMember) {
  PROJECTS = PROJECTS.map((p) =>
    p.id === id && !p.members.some((m) => m.empId === member.empId) ? { ...p, members: [...p.members, member] } : p,
  );
  emit();
}

export function removeProjectMember(id: string, empId: string) {
  PROJECTS = PROJECTS.map((p) => (p.id === id ? { ...p, members: p.members.filter((m) => m.empId !== empId) } : p));
  emit();
}

export function addProjectTask(
  t: Omit<ProjectTask, "id" | "loggedHours" | "progress" | "updates" | "status" | "approval"> & {
    status?: ProjectTaskStatus;
  },
) {
  const id = nextTaskId();
  TASKS = [
    { ...t, id, status: t.status ?? "Not Started", loggedHours: 0, progress: 0, updates: [], approval: "Not Submitted" },
    ...TASKS,
  ];
  emit();
  return id;
}

export function updateProjectTask(id: string, patch: Partial<ProjectTask>) {
  TASKS = TASKS.map((t) => (t.id === id ? { ...t, ...patch } : t));
  emit();
}

export function deleteProjectTask(id: string) {
  TASKS = TASKS.filter((t) => t.id !== id);
  emit();
}

export function postTaskUpdate(
  id: string,
  by: string,
  note: string,
  patch: { hours?: number; progress?: number; status?: ProjectTaskStatus },
) {
  TASKS = TASKS.map((t) =>
    t.id === id
      ? {
          ...t,
          approval: "Pending",
          updates: [{ at: nowIso(), by, note, ...patch }, ...t.updates],
        }
      : t,
  );
  emit();
}

export function approveTaskUpdate(id: string, by: string) {
  TASKS = TASKS.map((t) => {
    if (t.id !== id) return t;
    const latest = t.updates[0];
    return {
      ...t,
      approval: "Approved",
      loggedHours: latest?.hours !== undefined ? latest.hours : t.loggedHours,
      progress: latest?.progress !== undefined ? latest.progress : t.progress,
      status: latest?.status ?? t.status,
      updates: [{ at: nowIso(), by, note: "Update approved." }, ...t.updates],
    };
  });
  emit();
}

export function rejectTaskUpdate(id: string, by: string, reason: string) {
  TASKS = TASKS.map((t) =>
    t.id === id
      ? { ...t, approval: "Rejected", updates: [{ at: nowIso(), by, note: `Rejected: ${reason}` }, ...t.updates] }
      : t,
  );
  emit();
}

export const projectStatusClass = (s: ProjectStatus) =>
  s === "Completed"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Active"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : s === "On Hold"
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

export const projectPriorityClass = (p: ProjectPriority) =>
  p === "Critical"
    ? "border-destructive/40 bg-destructive/10 text-destructive"
    : p === "High"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : p === "Medium"
        ? "border-primary/30 bg-primary/10 text-primary"
        : "border-border bg-muted text-muted-foreground";

export const taskStatusClass = (s: ProjectTaskStatus) =>
  s === "Completed"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "In Progress"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : s === "On Hold"
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

export const approvalClass = (a: ApprovalState) =>
  a === "Approved"
    ? "border-primary/30 bg-primary/10 text-primary"
    : a === "Pending"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : a === "Rejected"
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

const TODAY = "2026-08-04";

export const taskDueClass = (task: ProjectTask) => {
  const overdue = task.status !== "Completed" && task.dueDate < TODAY;
  if (overdue) return "border-destructive/40 bg-destructive/10 text-destructive";
  if (task.status === "Completed") return "border-primary/30 bg-primary/10 text-primary";
  if (task.status === "In Progress") return "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]";
  return "border-border bg-muted text-muted-foreground";
};

export const isOverdue = (task: ProjectTask) => task.status !== "Completed" && task.dueDate < TODAY;
