// Timesheets — formats configured by the Org Admin in Masters, filled by employees.
import { createStore, nextId } from "@/lib/store";

export const TIMESHEET_STATUSES = ["Draft", "Submitted", "Approved", "Rejected"] as const;
export type TimesheetStatus = (typeof TIMESHEET_STATUSES)[number];

export const TASK_STATUSES = ["Not Started", "In Progress", "Completed", "Blocked"];

export type TimesheetFormat = {
  id: string;
  name: string;
  frequency: "Daily" | "Weekly" | "Monthly";
  department: string;
  fields: string[];
  description: string;
  active: boolean;
};

export const TIMESHEET_FIELDS = [
  "Task Name", "Description", "Start Time", "End Time", "Hours", "Status", "Project", "Billable",
];

export const timesheetFormatStore = createStore<TimesheetFormat[]>([
  {
    id: "TSF-001", name: "Daily Engineering Timesheet", frequency: "Daily", department: "Engineering",
    fields: ["Task Name", "Description", "Start Time", "End Time", "Hours", "Status"],
    description: "Task-level daily logging for delivery teams.", active: true,
  },
  {
    id: "TSF-002", name: "Weekly Ops Timesheet", frequency: "Weekly", department: "Operations",
    fields: ["Task Name", "Description", "Hours", "Status"],
    description: "Consolidated weekly effort capture.", active: true,
  },
]);

export const addTimesheetFormat = (f: Omit<TimesheetFormat, "id">) =>
  timesheetFormatStore.set((p) => [{ ...f, id: nextId("TSF", p.length) }, ...p]);

export const toggleTimesheetFormat = (id: string, active: boolean) =>
  timesheetFormatStore.set((p) => p.map((f) => (f.id === id ? { ...f, active } : f)));

export type TimesheetEntry = {
  id: string;
  empId: string;
  employee: string;
  format: string;
  date: string;
  task: string;
  description: string;
  start: string;
  end: string;
  hours: number;
  taskStatus: string;
  status: TimesheetStatus;
  remarks: string;
};

export const hoursBetween = (start: string, end: string) => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const mins = eh * 60 + em - (sh * 60 + sm);
  return mins > 0 ? Math.round((mins / 60) * 100) / 100 : 0;
};

export const timesheetStore = createStore<TimesheetEntry[]>([
  {
    id: "TSE-001", empId: "SRN-0142", employee: "Ananya Sharma", format: "Daily Engineering Timesheet",
    date: "2026-07-27", task: "Billing revamp — API layer", description: "Implemented invoice aggregation endpoints",
    start: "09:30", end: "13:00", hours: 3.5, taskStatus: "In Progress", status: "Approved", remarks: "",
  },
  {
    id: "TSE-002", empId: "SRN-0142", employee: "Ananya Sharma", format: "Daily Engineering Timesheet",
    date: "2026-07-27", task: "Code review", description: "Reviewed 4 PRs for the payments squad",
    start: "14:00", end: "16:30", hours: 2.5, taskStatus: "Completed", status: "Submitted", remarks: "",
  },
  {
    id: "TSE-003", empId: "SRN-0147", employee: "Arjun Kapoor", format: "Daily Engineering Timesheet",
    date: "2026-07-28", task: "Platform migration spike", description: "Evaluated queue options",
    start: "10:00", end: "17:00", hours: 7, taskStatus: "In Progress", status: "Submitted", remarks: "",
  },
]);

export const addTimesheetEntry = (e: Omit<TimesheetEntry, "id">) =>
  timesheetStore.set((p) => [{ ...e, id: nextId("TSE", p.length) }, ...p]);

export const setTimesheetStatus = (id: string, status: TimesheetStatus, remarks = "") =>
  timesheetStore.set((p) => p.map((e) => (e.id === id ? { ...e, status, remarks } : e)));
