// ---------------------------------------------------------------------------
// Seereon — UI-only organization, roles, users and permission model.
// Everything lives in memory/localStorage. No backend.
// ---------------------------------------------------------------------------
import { useSyncExternalStore } from "react";

export const ORGANIZATION = {
  id: "ORG-SEEREON",
  name: "Seereon",
  legalName: "Seereon Technologies Pvt. Ltd.",
  code: "SRN-001",
  hq: "Bengaluru HQ",
  domain: "seereon.com",
};

export type AppRole =
  | "Admin" | "CEO" | "COO" | "CFO" | "CTO" | "CHRO" | "HR" | "Manager" | "Employee";

export const ROLE_ORDER: AppRole[] = [
  "Admin", "CEO", "COO", "CFO", "CTO", "CHRO", "HR", "Manager", "Employee",
];

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  designation: string;
  dept: string;
  branch: string;
  phone: string;
  managerId: string | null;
  /** HR Business Partner who owns this employee's HR approvals. */
  hrPartnerId?: string | null;
  doj: string;
  /** Landing portal after sign-in. */
  portal: "org" | "emp";
  /** UI-only demo password. */
  password: string;
};

export const SEEREON_USERS: AppUser[] = [
  { id: "SRN-ADMIN", name: "Seereon Administrator", email: "admin@seereon.com", role: "Admin", designation: "Organization Administrator", dept: "IT & Systems", branch: "Bengaluru HQ", phone: "+91 98450 10000", managerId: null, hrPartnerId: null, doj: "2019-04-01", portal: "org", password: "Admin@123" },
  { id: "SRN-0001", name: "Santosh Panigrahi", email: "santosh@seereon.com", role: "CEO", designation: "Chief Executive Officer", dept: "Executive", branch: "Bengaluru HQ", phone: "+91 98450 10001", managerId: null, hrPartnerId: "SRN-0010", doj: "2019-04-01", portal: "org", password: "Ceo@123" },
  { id: "SRN-0002", name: "Saras Venkatesh", email: "saras@seereon.com", role: "CFO", designation: "Chief Financial Officer", dept: "Finance", branch: "Bengaluru HQ", phone: "+91 98450 10002", managerId: "SRN-0001", hrPartnerId: "SRN-0010", doj: "2020-01-13", portal: "org", password: "Cfo@123" },
  { id: "SRN-0003", name: "Ashish Nayak", email: "ashish@seereon.com", role: "COO", designation: "Chief Operating Officer", dept: "Operations", branch: "Bengaluru HQ", phone: "+91 98450 10003", managerId: "SRN-0001", hrPartnerId: "SRN-0010", doj: "2020-06-01", portal: "org", password: "Coo@123" },
  { id: "SRN-0009", name: "Vivek Raman", email: "vivek@seereon.com", role: "CTO", designation: "Chief Technology Officer", dept: "Technology", branch: "Bengaluru HQ", phone: "+91 98450 10009", managerId: "SRN-0001", hrPartnerId: "SRN-0010", doj: "2019-09-02", portal: "org", password: "Cto@123" },
  { id: "SRN-0010", name: "Farah Khan", email: "farah@seereon.com", role: "CHRO", designation: "Chief Human Resources Officer", dept: "Human Resources", branch: "Bengaluru HQ", phone: "+91 98450 10010", managerId: "SRN-0001", hrPartnerId: "SRN-0011", doj: "2020-02-17", portal: "org", password: "Chro@123" },
  { id: "SRN-0011", name: "Meera Iyer", email: "meera@seereon.com", role: "HR", designation: "Vice President — People Operations", dept: "Human Resources", branch: "Bengaluru HQ", phone: "+91 98450 10011", managerId: "SRN-0010", hrPartnerId: "SRN-0011", doj: "2020-07-06", portal: "org", password: "Hrvp@123" },
  { id: "SRN-0004", name: "Varen Mishra", email: "varen@seereon.com", role: "HR", designation: "Head of Human Resources", dept: "Human Resources", branch: "Bengaluru HQ", phone: "+91 98450 10004", managerId: "SRN-0011", hrPartnerId: "SRN-0011", doj: "2021-02-15", portal: "org", password: "Hr@123" },
  { id: "SRN-0012", name: "Ritu Bansal", email: "ritu@seereon.com", role: "HR", designation: "HR Business Partner — Engineering", dept: "Human Resources", branch: "Bengaluru HQ", phone: "+91 98450 10012", managerId: "SRN-0004", hrPartnerId: "SRN-0004", doj: "2021-11-22", portal: "org", password: "Ritu@123" },
  { id: "SRN-0013", name: "Aditya Verma", email: "aditya@seereon.com", role: "HR", designation: "HR Business Partner — Operations & Sales", dept: "Human Resources", branch: "Bengaluru HQ", phone: "+91 98450 10013", managerId: "SRN-0004", hrPartnerId: "SRN-0004", doj: "2022-01-10", portal: "org", password: "Aditya@123" },
  { id: "SRN-0005", name: "Subh Sahoo", email: "subh@seereon.com", role: "Manager", designation: "Engineering Manager", dept: "Engineering", branch: "Bengaluru HQ", phone: "+91 98450 10005", managerId: "SRN-0009", hrPartnerId: "SRN-0012", doj: "2021-08-09", portal: "org", password: "Manager@123" },
  { id: "SRN-0006", name: "Subham Das", email: "subham@seereon.com", role: "Employee", designation: "Senior Software Engineer", dept: "Engineering", branch: "Bengaluru HQ", phone: "+91 98450 10006", managerId: "SRN-0005", hrPartnerId: "SRN-0012", doj: "2022-03-21", portal: "emp", password: "Employee@123" },
  { id: "SRN-0007", name: "Neha Kulkarni", email: "neha@seereon.com", role: "Employee", designation: "QA Engineer", dept: "Engineering", branch: "Bengaluru HQ", phone: "+91 98450 10007", managerId: "SRN-0005", hrPartnerId: "SRN-0012", doj: "2022-11-07", portal: "emp", password: "Neha@123" },
  { id: "SRN-0008", name: "Rakesh Menon", email: "rakesh@seereon.com", role: "Employee", designation: "Data Engineer", dept: "Engineering", branch: "Bengaluru HQ", phone: "+91 98450 10008", managerId: "SRN-0005", hrPartnerId: "SRN-0012", doj: "2023-05-02", portal: "emp", password: "Rakesh@123" },
  { id: "SRN-0014", name: "Ishita Bose", email: "ishita@seereon.com", role: "Employee", designation: "Software Engineer", dept: "Engineering", branch: "Bengaluru HQ", phone: "+91 98450 10014", managerId: "SRN-0005", hrPartnerId: "SRN-0012", doj: "2024-06-17", portal: "emp", password: "Ishita@123" },
  { id: "SRN-0015", name: "Aravind Krishnan", email: "aravind@seereon.com", role: "Employee", designation: "DevOps Engineer", dept: "Engineering", branch: "Bengaluru HQ", phone: "+91 98450 10015", managerId: "SRN-0005", hrPartnerId: "SRN-0013", doj: "2024-09-09", portal: "emp", password: "Aravind@123" },
  { id: "SRN-0016", name: "Tanvi Joshi", email: "tanvi@seereon.com", role: "Employee", designation: "Frontend Engineer", dept: "Engineering", branch: "Bengaluru HQ", phone: "+91 98450 10016", managerId: "SRN-0005", hrPartnerId: "SRN-0012", doj: "2025-02-03", portal: "emp", password: "Tanvi@123" },
];

/** HR Business Partners selectable when creating an employee. */
export const HR_PARTNERS = SEEREON_USERS.filter(
  (u) => u.role === "HR" || u.role === "CHRO",
);

/** Organization ID typed on both login screens. */
export const ORG_ID = ORGANIZATION.code;

export const ADMIN_USER = SEEREON_USERS[0];

/** Everyone except the org administrator signs in through the employee login. */
export const PORTAL_USERS = SEEREON_USERS.filter((u) => u.role !== "Admin");

export const userByLogin = (identifier: string) => {
  const key = identifier.trim().toLowerCase();
  return (
    SEEREON_USERS.find(
      (u) => u.email.toLowerCase() === key || u.id.toLowerCase() === key,
    ) ?? null
  );
};

export const userById = (id: string | null | undefined) =>
  SEEREON_USERS.find((u) => u.id === id) ?? null;

export const userByEmail = (email: string) =>
  SEEREON_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? null;

/** Direct reports of a user. */
export const reportsOf = (id: string) => SEEREON_USERS.filter((u) => u.managerId === id);

/** Everyone whose HR approvals this HR partner owns. */
export const partnerOf = (id: string) => SEEREON_USERS.filter((u) => u.hrPartnerId === id);

/** Reporting chain from a user up to the CEO. */
export function chainUp(id: string): AppUser[] {
  const out: AppUser[] = [];
  let cur = userById(id);
  let guard = 0;
  while (cur && guard++ < 12) {
    out.push(cur);
    cur = userById(cur.managerId);
  }
  return out;
}

export const roleInitials = (name: string) =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

/* ------------------------------------------------------------------ */
/* Navigation permissions — route path is the permission key           */
/* ------------------------------------------------------------------ */

const COMMON_ORG = [
  "/org/dashboard",
  "/org/announcements",
  "/org/support",
  "/org/holidays",
  "/org/exits",
];

const RECRUITMENT = [
  "/org/recruitment",
  "/org/recruitment/masters",
  "/org/recruitment/locations",
  "/org/recruitment/postings",
  "/org/recruitment/candidates",
  "/org/recruitment/assessments",
  "/org/recruitment/rounds",
  "/org/recruitment/interviews",
  "/org/recruitment/offers",
];

const FINANCE = ["/org/finance", "/org/tax", "/org/claims", "/org/reports"];

const HR_FULL = [
  "/org/approvals", "/org/infrastructure", "/org/masters", "/org/settings",
  "/org/employees", "/org/team", "/org/roles", "/org/tasks", "/org/projects", "/org/delegation",
  "/org/attendance", "/org/leave", "/org/timesheets",
  "/org/performance", "/org/goals", "/org/training", "/org/archive",
];

const PAYROLL_REPORTS = ["/org/payroll-reports"];

/** `"*"` grants every screen. */
export const ROLE_NAV: Record<AppRole, string[] | "*"> = {
  Admin: "*",
  CEO: "*",
  // Operations command centre — no finance, payroll, recruitment or platform config.
  COO: [
    ...COMMON_ORG,
    "/org/infrastructure", "/org/masters",
    "/org/employees", "/org/tasks", "/org/projects", "/org/delegation",
    "/org/attendance", "/org/leave", "/org/timesheets",
    "/org/performance", "/org/goals", "/org/training", "/org/reports",
    "/org/archive",
  ],
  // Finance office — money, compliance and finance clearance on exits only.
  CFO: [
    ...COMMON_ORG,
    ...FINANCE,
    ...PAYROLL_REPORTS,
    "/org/archive",
  ],
  // Technology office — delivery, projects and engineering people operations.
  CTO: [
    ...COMMON_ORG,
    "/org/employees", "/org/team", "/org/tasks", "/org/projects",
    "/org/attendance", "/org/leave", "/org/timesheets", "/org/infrastructure",
    "/org/performance", "/org/goals", "/org/training", "/org/reports",
  ],
  // People office — everything HR can do, plus reports and archive oversight.
  CHRO: [
    ...COMMON_ORG,
    ...RECRUITMENT,
    ...FINANCE,
    ...PAYROLL_REPORTS,
    ...HR_FULL,
  ],
  HR: [
    ...COMMON_ORG,
    ...RECRUITMENT,
    ...FINANCE,
    ...PAYROLL_REPORTS,
    ...HR_FULL,
  ],
  // Managers work through "My Team" and their own projects. No platform
  // administration: no masters, settings, infrastructure or approval engine.
  Manager: [
    "/org/dashboard", "/org/announcements", "/org/support", "/org/holidays", "/org/exits",
    "/org/team", "/org/tasks", "/org/projects", "/org/attendance", "/org/leave",
    "/org/timesheets", "/org/performance", "/org/goals", "/org/training",
    "/org/reports",
  ],
  Employee: [],
};

/** Employee-portal screens each role can open. */
const EMP_COMMON = [
  "/emp/dashboard", "/emp/profile", "/emp/attendance", "/emp/leave",
  "/emp/payroll", "/emp/payslips", "/emp/ytd", "/emp/it-statement",
  "/emp/it-declaration",
  "/emp/timesheets", "/emp/reimbursements", "/emp/tax",
  "/emp/tasks", "/emp/projects", "/emp/goals", "/emp/training", "/emp/support",
  "/emp/notices", "/emp/holidays", "/emp/movements", "/emp/referrals",
  "/emp/complaints", "/emp/resignation",
];

export const ROLE_EMP_NAV: Record<AppRole, string[]> = {
  Admin: [...EMP_COMMON, "/emp/reviews"],
  CEO: [...EMP_COMMON, "/emp/reviews"],
  COO: [...EMP_COMMON, "/emp/reviews"],
  CFO: [...EMP_COMMON, "/emp/reviews"],
  CTO: [...EMP_COMMON, "/emp/reviews"],
  CHRO: [...EMP_COMMON, "/emp/reviews"],
  HR: [...EMP_COMMON, "/emp/reviews"],
  Manager: [...EMP_COMMON, "/emp/reviews"],
  Employee: EMP_COMMON,
};

export function canOpen(role: AppRole, path: string): boolean {
  if (path.startsWith("/emp")) return ROLE_EMP_NAV[role].includes(path);
  const nav = ROLE_NAV[role];
  return nav === "*" ? true : nav.includes(path);
}

/* ------------------------------------------------------------------ */
/* Action permissions                                                  */
/* ------------------------------------------------------------------ */

export const ACTIONS = [
  "exit.submit",
  "exit.manager.decide",
  "exit.hr.clearance",
  "exit.hr.approve",
  "exit.notice.configure",
  "exit.complete",
  "exit.viewAll",
  "finance.manage",
  "payroll.manage",
  "employee.manage",
  "role.manage",
  "recruitment.manage",
  "performance.manage",
  "task.assign",
  "goal.create",
] as const;
export type ActionKey = (typeof ACTIONS)[number];

export const ROLE_ACTIONS: Record<AppRole, ActionKey[] | "*"> = {
  Admin: "*",
  CEO: "*",
  COO: [
    "exit.submit", "exit.manager.decide", "exit.viewAll", "employee.manage",
    "performance.manage", "task.assign", "goal.create", "role.manage",
  ],
  CFO: ["exit.submit", "exit.hr.clearance", "exit.viewAll", "finance.manage", "payroll.manage"],
  CTO: [
    "exit.submit", "exit.manager.decide", "exit.viewAll", "employee.manage",
    "performance.manage", "task.assign", "goal.create",
  ],
  CHRO: [
    "exit.submit", "exit.hr.clearance", "exit.hr.approve", "exit.notice.configure",
    "exit.complete", "exit.viewAll", "employee.manage", "recruitment.manage",
    "performance.manage", "payroll.manage", "finance.manage", "task.assign",
    "goal.create", "role.manage",
  ],
  HR: [
    "exit.submit", "exit.hr.clearance", "exit.hr.approve", "exit.notice.configure",
    "exit.complete", "exit.viewAll", "employee.manage", "recruitment.manage",
    "performance.manage", "payroll.manage", "finance.manage", "task.assign", "goal.create",
  ],
  Manager: ["exit.submit", "exit.manager.decide", "task.assign", "goal.create", "performance.manage"],
  Employee: ["exit.submit", "goal.create"],
};

export function can(role: AppRole, action: ActionKey): boolean {
  const list = ROLE_ACTIONS[role];
  return list === "*" ? true : list.includes(action);
}

/** Module-level CRUD matrix shown on the Roles & Permissions screen. */
export const ROLE_SUMMARY: Record<AppRole, { description: string; scope: string }> = {
  Admin: { description: "Organization administrator — full platform control, user provisioning and configuration.", scope: "All modules · Administration" },
  CEO: { description: "Unrestricted access to every module, screen and action across Seereon.", scope: "All modules · All permissions" },
  COO: { description: "Operations command — master data, people operations, resignations and approvals.", scope: "Operations · HR · Exits · Approvals" },
  CFO: { description: "Full control of finance, payroll, tax, claims and exit finance clearance.", scope: "Finance · Payroll · Tax · Claims" },
  CTO: { description: "Technology office — delivery, projects, engineering people operations and technical reviews.", scope: "Projects · Engineering · Performance" },
  CHRO: { description: "People office — owns the full HR charter, policy, hiring and the exit process.", scope: "All HR modules · Recruitment · Exits" },
  HR: { description: "End-to-end HR ownership from org setup to exit, payroll, appraisals and hiring.", scope: "All HR modules · Exit process · Recruitment" },
  Manager: { description: "Team oversight — reviews, goals, tasks, approvals and team resignations.", scope: "My team · Reviews · Tasks · Resignations" },
  Employee: { description: "Self-service — profile, tasks, goals, appraisal requests and resignation.", scope: "Self-service only" },
};

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */

const KEY = "seereon.session.user";
const DEFAULT_ID = "SRN-0004";

let currentId: string = DEFAULT_ID;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem(KEY);
  if (stored && SEEREON_USERS.some((u) => u.id === stored)) currentId = stored;
}

export function signIn(identifier: string, password?: string): AppUser | null {
  const match = userByLogin(identifier);
  if (!match) return null;
  if (password !== undefined && password !== "" && password !== match.password) return null;
  currentId = match.id;
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, match.id);
  emit();
  return match;
}

export function signInAs(id: string): AppUser | null {
  const match = userById(id);
  if (!match) return null;
  currentId = match.id;
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, match.id);
  emit();
  return match;
}

export function signOut() {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
  currentId = DEFAULT_ID;
  emit();
}

const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };

export function useCurrentUser(): AppUser {
  const id = useSyncExternalStore(subscribe, () => currentId, () => DEFAULT_ID);
  return userById(id) ?? SEEREON_USERS[3];
}

/** Non-reactive read, for stores and event handlers. */
export const getCurrentUser = (): AppUser => userById(currentId) ?? SEEREON_USERS[3];

/** Prefix-aware permission check for the current pathname (handles child routes). */
export function canOpenPath(role: AppRole, pathname: string): boolean {
  const match = (list: string[]) =>
    list.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (pathname.startsWith("/emp")) return match(ROLE_EMP_NAV[role]);
  const nav = ROLE_NAV[role];
  return nav === "*" ? true : match(nav);
}
