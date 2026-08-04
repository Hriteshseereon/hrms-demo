// Goals management — individual / team / department / organizational goals with
// milestones, progress and multi-level approval.
import { createStore, nextId } from "@/lib/store";

export const GOAL_LEVELS = ["Individual", "Team", "Department", "Organizational"] as const;
export type GoalLevel = (typeof GOAL_LEVELS)[number];

export const GOAL_STATUSES = ["Draft", "Pending Approval", "Approved", "Rejected", "In Progress", "Completed"] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];

export const GOAL_RATINGS = ["Not Rated", "Below", "Meets", "Exceeds", "Outstanding"];

export type Milestone = { id: string; title: string; due: string; done: boolean };

export type Goal = {
  id: string;
  title: string;
  description: string;
  level: GoalLevel;
  ownerId: string;
  owner: string;
  createdBy: string;
  createdByRole: "Employee" | "Manager" | "HR" | "Admin";
  start: string;
  due: string;
  weight: number;
  target: string;
  progress: number;
  status: GoalStatus;
  rating: string;
  managerRemarks: string;
  documents: string[];
  milestones: Milestone[];
};

export const goalStore = createStore<Goal[]>([
  {
    id: "GOL-001", title: "Reduce API p95 latency to 250 ms", level: "Individual",
    description: "Profile the billing service and cut p95 latency by 40% before the FY close.",
    ownerId: "SRN-0142", owner: "Ananya Sharma", createdBy: "Manish Patel", createdByRole: "Manager",
    start: "2026-07-01", due: "2026-09-30", weight: 30, target: "250 ms", progress: 55,
    status: "In Progress", rating: "Not Rated", managerRemarks: "Good traction on the caching layer.",
    documents: ["latency-baseline.pdf"],
    milestones: [
      { id: "MS-1", title: "Baseline profiling complete", due: "2026-07-15", done: true },
      { id: "MS-2", title: "Cache layer rollout", due: "2026-08-20", done: true },
      { id: "MS-3", title: "Load test sign-off", due: "2026-09-25", done: false },
    ],
  },
  {
    id: "GOL-002", title: "Close FY27 hiring plan for Engineering", level: "Department",
    description: "Fill 18 open engineering roles across Bengaluru and Pune.",
    ownerId: "SRN-0144", owner: "Priya Nair", createdBy: "Priya Nair", createdByRole: "HR",
    start: "2026-04-01", due: "2027-03-31", weight: 40, target: "18 hires", progress: 35,
    status: "Approved", rating: "Not Rated", managerRemarks: "",
    documents: [],
    milestones: [{ id: "MS-1", title: "6 hires by Q2", due: "2026-09-30", done: false }],
  },
  {
    id: "GOL-003", title: "Grow enterprise ARR by 25%", level: "Organizational",
    description: "Organization-wide revenue goal cascaded to all sales pods.",
    ownerId: "SRN-0146", owner: "Kavya Menon", createdBy: "Admin", createdByRole: "Admin",
    start: "2026-04-01", due: "2027-03-31", weight: 50, target: "₹ 42 Cr", progress: 20,
    status: "Approved", rating: "Not Rated", managerRemarks: "",
    documents: ["arr-plan.xlsx"],
    milestones: [],
  },
  {
    id: "GOL-004", title: "Complete AWS Solutions Architect certification", level: "Individual",
    description: "Developmental goal for the FY26 growth plan.",
    ownerId: "SRN-0147", owner: "Arjun Kapoor", createdBy: "Arjun Kapoor", createdByRole: "Employee",
    start: "2026-07-10", due: "2026-12-15", weight: 15, target: "Certified", progress: 10,
    status: "Pending Approval", rating: "Not Rated", managerRemarks: "",
    documents: [],
    milestones: [],
  },
]);

export const addGoal = (g: Omit<Goal, "id">) =>
  goalStore.set((p) => [{ ...g, id: nextId("GOL", p.length) }, ...p]);

export const updateGoal = (id: string, patch: Partial<Goal>) =>
  goalStore.set((p) => p.map((g) => (g.id === id ? { ...g, ...patch } : g)));

export const addMilestone = (goalId: string, title: string, due: string) =>
  goalStore.set((p) =>
    p.map((g) =>
      g.id === goalId
        ? { ...g, milestones: [...g.milestones, { id: `MS-${g.milestones.length + 1}`, title, due, done: false }] }
        : g,
    ),
  );

export const toggleMilestone = (goalId: string, msId: string) =>
  goalStore.set((p) =>
    p.map((g) =>
      g.id === goalId
        ? { ...g, milestones: g.milestones.map((m) => (m.id === msId ? { ...m, done: !m.done } : m)) }
        : g,
    ),
  );

export const goalTone = (s: GoalStatus) =>
  s === "Completed" || s === "Approved"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Rejected"
      ? "border-destructive/30 bg-destructive/10 text-destructive"
      : s === "Pending Approval" || s === "In Progress"
        ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
        : "border-border bg-muted text-muted-foreground";

export const useGoals = () => goalStore.use();
