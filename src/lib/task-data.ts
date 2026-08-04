// Task management: admin-created tasks assigned to one or more employees.
import { useSyncExternalStore } from "react";

export const TASK_PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;
export const TASK_STATUSES = ["Not Started", "In Progress", "On Hold", "Completed"] as const;

export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];

export type Task = {
  id: string;
  name: string;
  description: string;
  assignees: string[]; // employee ids
  priority: TaskPriority;
  status: TaskStatus;
  estimatedHours: number;
  loggedHours: number;
  startDate: string;
  endDate: string;
  dueDate: string;
  deadline: string;
  attachment?: string;
  createdBy: string;
  progress: number;
  updates: { at: string; by: string; note: string }[];
};

let TASKS: Task[] = [
  {
    id: "TSK-1001",
    name: "Q3 payroll data reconciliation",
    description: "Reconcile the June payroll register against the bank advice and flag any variance above ₹500.",
    assignees: ["SRN-0145", "SRN-0142"],
    priority: "High",
    status: "In Progress",
    estimatedHours: 16,
    loggedHours: 9,
    startDate: "2026-07-20",
    endDate: "2026-07-31",
    dueDate: "2026-07-31",
    deadline: "2026-07-31T18:00",
    attachment: "june-payroll-register.xlsx",
    createdBy: "Varen Mishra",
    progress: 55,
    updates: [{ at: "2026-07-24", by: "Rohit Deshmukh", note: "4 variances identified, awaiting bank statement." }],
  },
  {
    id: "TSK-1002",
    name: "Onboarding kit revamp",
    description: "Refresh the onboarding checklist, welcome deck and day-one email templates for FY27.",
    assignees: ["SRN-0144"],
    priority: "Medium",
    status: "Not Started",
    estimatedHours: 24,
    loggedHours: 0,
    startDate: "2026-08-01",
    endDate: "2026-08-20",
    dueDate: "2026-08-20",
    deadline: "2026-08-20T17:30",
    createdBy: "Varen Mishra",
    progress: 0,
    updates: [],
  },
  {
    id: "TSK-1003",
    name: "Latency fix for attendance sync",
    description: "Biometric sync from Chennai office is delayed by ~20 mins. Investigate and patch the ingest worker.",
    assignees: ["SRN-0142", "SRN-0147", "SRN-0149"],
    priority: "Critical",
    status: "In Progress",
    estimatedHours: 12,
    loggedHours: 7.5,
    startDate: "2026-07-27",
    endDate: "2026-07-30",
    dueDate: "2026-07-30",
    deadline: "2026-07-30T12:00",
    attachment: "sync-trace.log",
    createdBy: "Manish Patel",
    progress: 70,
    updates: [{ at: "2026-07-28", by: "Ananya Sharma", note: "Root caused to batch window; fix in review." }],
  },
  {
    id: "TSK-1004",
    name: "Regional holiday calendar sign-off",
    description: "Collect regional holiday inputs from all five offices and publish the FY27 calendar.",
    assignees: ["SRN-0144", "SRN-0146"],
    priority: "Low",
    status: "Completed",
    estimatedHours: 8,
    loggedHours: 8,
    startDate: "2026-06-15",
    endDate: "2026-07-10",
    dueDate: "2026-07-10",
    deadline: "2026-07-10T18:00",
    createdBy: "Varen Mishra",
    progress: 100,
    updates: [{ at: "2026-07-09", by: "Kavya Menon", note: "All offices confirmed. Published." }],
  },
];

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function subscribeTasks(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export const getTasks = () => TASKS;

export function useTasks() {
  return useSyncExternalStore(subscribeTasks, getTasks, getTasks);
}

export function addTask(t: Omit<Task, "id" | "loggedHours" | "progress" | "updates" | "status"> & { status?: TaskStatus }) {
  const id = `TSK-${1001 + TASKS.length}`;
  TASKS = [
    { ...t, id, status: t.status ?? "Not Started", loggedHours: 0, progress: 0, updates: [] },
    ...TASKS,
  ];
  emit();
  return id;
}

export function updateTask(id: string, patch: Partial<Task>) {
  TASKS = TASKS.map((t) => (t.id === id ? { ...t, ...patch } : t));
  emit();
}

export function addTaskUpdate(id: string, by: string, note: string) {
  TASKS = TASKS.map((t) =>
    t.id === id ? { ...t, updates: [{ at: new Date().toISOString().slice(0, 10), by, note }, ...t.updates] } : t,
  );
  emit();
}

export const priorityClass = (p: TaskPriority) =>
  p === "Critical"
    ? "border-destructive/40 bg-destructive/10 text-destructive"
    : p === "High"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : p === "Medium"
        ? "border-primary/30 bg-primary/10 text-primary"
        : "border-border bg-muted text-muted-foreground";

export const statusClass = (s: TaskStatus) =>
  s === "Completed"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "In Progress"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : s === "On Hold"
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

/** A task is delayed when its due date has passed and it is not completed. */
export const isDelayed = (t: Pick<Task, "dueDate" | "status">) =>
  t.status !== "Completed" && !!t.dueDate && t.dueDate < new Date().toISOString().slice(0, 10);

/**
 * Traffic-light colouring shared by the due-date cell and the status badge:
 * delayed → red, completed → green, in progress → orange.
 */
export const dueDateClass = (t: Pick<Task, "dueDate" | "status">) =>
  isDelayed(t)
    ? "text-destructive font-semibold"
    : t.status === "Completed"
      ? "text-primary font-semibold"
      : t.status === "In Progress"
        ? "text-[oklch(0.62_0.16_55)] font-semibold"
        : "text-muted-foreground";

export const statusToneClass = (t: Pick<Task, "dueDate" | "status">) =>
  isDelayed(t)
    ? "border-destructive/40 bg-destructive/10 text-destructive"
    : t.status === "Completed"
      ? "border-primary/30 bg-primary/10 text-primary"
      : t.status === "In Progress"
        ? "border-[oklch(0.62_0.16_55)]/40 bg-[oklch(0.62_0.16_55)]/12 text-[oklch(0.5_0.16_55)]"
        : "border-border bg-muted text-muted-foreground";
