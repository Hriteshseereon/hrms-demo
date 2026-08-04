// Training delivery — assignments, content modules, progress, assignments upload
// and completion approval. Plus the "Getting Started" resource library.
import { createStore, nextId } from "@/lib/store";

export const ASSIGN_STATUSES = [
  "Not Started", "In Progress", "Submitted", "Under Review", "Completed", "Reassigned",
] as const;
export type AssignStatus = (typeof ASSIGN_STATUSES)[number];

export type TrainingModuleItem = {
  id: string;
  title: string;
  kind: "Video" | "Document" | "Quiz" | "Assignment";
  duration: string;
  url: string;
  done: boolean;
};

export type TrainingAssignment = {
  id: string;
  trainingId: string;
  training: string;
  empId: string;
  employee: string;
  assignedBy: string;
  assignedOn: string;
  dueDate: string;
  mandatory: boolean;
  status: AssignStatus;
  progress: number;
  score: string;
  evaluation: string;
  submission: string;
  modules: TrainingModuleItem[];
};

const mod = (id: string, title: string, kind: TrainingModuleItem["kind"], duration: string, done = false): TrainingModuleItem =>
  ({ id, title, kind, duration, url: "#", done });

export const trainingAssignmentStore = createStore<TrainingAssignment[]>([
  {
    id: "TA-001", trainingId: "TRG-001", training: "Advanced React Patterns",
    empId: "SRN-0142", employee: "Ananya Sharma", assignedBy: "Manish Patel",
    assignedOn: "2026-07-20", dueDate: "2026-08-15", mandatory: true,
    status: "In Progress", progress: 50, score: "", evaluation: "", submission: "",
    modules: [
      mod("M1", "Composition & compound components", "Video", "42 min", true),
      mod("M2", "State machines in React", "Video", "38 min", true),
      mod("M3", "Performance patterns handbook", "Document", "20 pages"),
      mod("M4", "Build a data-grid — assignment", "Assignment", "3 h"),
    ],
  },
  {
    id: "TA-002", trainingId: "TRG-002", training: "POSH Awareness FY26",
    empId: "SRN-0142", employee: "Ananya Sharma", assignedBy: "Priya Nair",
    assignedOn: "2026-07-01", dueDate: "2026-07-15", mandatory: true,
    status: "Completed", progress: 100, score: "94%", evaluation: "Passed with distinction.", submission: "posh-quiz.pdf",
    modules: [
      mod("M1", "Policy overview", "Video", "18 min", true),
      mod("M2", "Case studies", "Document", "12 pages", true),
      mod("M3", "Compliance quiz", "Quiz", "15 min", true),
    ],
  },
  {
    id: "TA-003", trainingId: "TRG-003", training: "Enterprise Negotiation Lab",
    empId: "SRN-0143", employee: "Vikram Iyer", assignedBy: "Kavya Menon",
    assignedOn: "2026-07-18", dueDate: "2026-08-05", mandatory: false,
    status: "Submitted", progress: 90, score: "", evaluation: "", submission: "negotiation-roleplay.mp4",
    modules: [
      mod("M1", "Anchoring & framing", "Video", "34 min", true),
      mod("M2", "Objection handling playbook", "Document", "16 pages", true),
      mod("M3", "Role-play submission", "Assignment", "1 h", true),
    ],
  },
  {
    id: "TA-004", trainingId: "TRG-001", training: "Advanced React Patterns",
    empId: "SRN-0147", employee: "Arjun Kapoor", assignedBy: "Manish Patel",
    assignedOn: "2026-07-22", dueDate: "2026-08-20", mandatory: true,
    status: "Not Started", progress: 0, score: "", evaluation: "", submission: "",
    modules: [
      mod("M1", "Composition & compound components", "Video", "42 min"),
      mod("M2", "State machines in React", "Video", "38 min"),
      mod("M3", "Performance patterns handbook", "Document", "20 pages"),
    ],
  },
]);

export const addAssignment = (a: Omit<TrainingAssignment, "id">) =>
  trainingAssignmentStore.set((p) => [{ ...a, id: nextId("TA", p.length) }, ...p]);

export const updateAssignment = (id: string, patch: Partial<TrainingAssignment>) =>
  trainingAssignmentStore.set((p) => p.map((a) => (a.id === id ? { ...a, ...patch } : a)));

export function toggleAssignmentModule(id: string, moduleId: string) {
  trainingAssignmentStore.set((p) =>
    p.map((a) => {
      if (a.id !== id) return a;
      const modules = a.modules.map((m) => (m.id === moduleId ? { ...m, done: !m.done } : m));
      const progress = Math.round((modules.filter((m) => m.done).length / modules.length) * 100);
      const status: AssignStatus =
        a.status === "Completed" ? "Completed" : progress === 0 ? "Not Started" : progress === 100 ? "Submitted" : "In Progress";
      return { ...a, modules, progress, status };
    }),
  );
}

export const assignTone = (s: AssignStatus) =>
  s === "Completed"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Submitted" || s === "Under Review"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : s === "Reassigned"
        ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

export const useAssignments = () => trainingAssignmentStore.use();

/* ------------------------------------------------ Getting Started resources */

export const RESOURCE_CATEGORIES = ["Product Videos", "Documentation", "SOPs", "FAQs", "User Guides"] as const;
export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export type Resource = {
  id: string;
  title: string;
  category: ResourceCategory;
  description: string;
  format: string;
  duration: string;
  audience: string;
  url: string;
};

export const resourceStore = createStore<Resource[]>([
  { id: "RES-001", title: "SeerHR in 10 minutes", category: "Product Videos", description: "A guided walkthrough of the dashboard, people and payroll modules.", format: "MP4", duration: "10 min", audience: "All employees", url: "#" },
  { id: "RES-002", title: "Applying for leave", category: "Product Videos", description: "How to raise, track and cancel a leave application from the employee portal.", format: "MP4", duration: "4 min", audience: "All employees", url: "#" },
  { id: "RES-003", title: "Admin configuration handbook", category: "Documentation", description: "Masters, infrastructure, payroll configuration and approval workflows explained.", format: "PDF", duration: "68 pages", audience: "Org admins", url: "#" },
  { id: "RES-004", title: "Monthly payroll run SOP", category: "SOPs", description: "Step-by-step standard operating procedure for closing payroll each cycle.", format: "PDF", duration: "9 pages", audience: "Finance / HR", url: "#" },
  { id: "RES-005", title: "Onboarding a new employee SOP", category: "SOPs", description: "From offer acceptance to day-one asset handover.", format: "PDF", duration: "6 pages", audience: "HR", url: "#" },
  { id: "RES-006", title: "Frequently asked questions", category: "FAQs", description: "Answers to the 40 most common questions raised with the HR helpdesk.", format: "Web", duration: "—", audience: "All employees", url: "#" },
  { id: "RES-007", title: "Manager user guide", category: "User Guides", description: "Approvals, team analytics, goals, PIPs and timesheet review for managers.", format: "PDF", duration: "34 pages", audience: "Managers", url: "#" },
  { id: "RES-008", title: "Employee portal user guide", category: "User Guides", description: "Everything an employee can do in the portal, screen by screen.", format: "PDF", duration: "22 pages", audience: "All employees", url: "#" },
]);

export const addResource = (r: Omit<Resource, "id">) =>
  resourceStore.set((p) => [{ ...r, id: nextId("RES", p.length) }, ...p]);

export const useResources = () => resourceStore.use();
