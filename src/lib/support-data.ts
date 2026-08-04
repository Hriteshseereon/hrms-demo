// Org-level support tickets raised by employees

export const TICKET_STATUSES = ["Unattended", "Attended", "Resolved"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const ISSUE_TYPES = ["IT / Hardware", "Software Access", "HR Query", "Payroll", "Facilities", "Other"];
export const TICKET_SEVERITIES = ["Low", "Medium", "High", "Critical"];

export type OrgTicket = {
  id: string;
  employee: string;
  department: string;
  designation: string;
  issueType: string;
  description: string;
  associate: string;
  severity: string;
  date: string;
  expected: string;
  status: TicketStatus;
};

export const ORG_TICKETS: OrgTicket[] = [
  { id: "TKT-1041", employee: "Ananya Sharma", department: "Engineering", designation: "Senior Engineer", issueType: "IT / Hardware", description: "Laptop battery drains within an hour.", associate: "Nitin Rao (IT)", severity: "High", date: "2026-07-21", expected: "2026-07-24", status: "Attended" },
  { id: "TKT-1040", employee: "Vikram Iyer", department: "Sales", designation: "Account Executive", issueType: "Software Access", description: "No access to the CRM reporting dashboard.", associate: "Meera S. (IT Ops)", severity: "Medium", date: "2026-07-20", expected: "2026-07-22", status: "Unattended" },
  { id: "TKT-1039", employee: "Rohit Deshmukh", department: "Finance", designation: "Financial Analyst", issueType: "Payroll", description: "June overtime not reflected in the payslip.", associate: "Payroll Desk", severity: "High", date: "2026-07-18", expected: "2026-07-21", status: "Resolved" },
  { id: "TKT-1038", employee: "Kavya Menon", department: "Operations", designation: "Ops Manager", issueType: "Facilities", description: "Cafeteria seating shortage during second shift.", associate: "Admin Team", severity: "Low", date: "2026-07-16", expected: "2026-07-25", status: "Unattended" },
];

export const POLICY_DOCS = [
  { id: "PLC-001", name: "Employee Handbook 2026", category: "HR Policy", description: "Complete handbook covering conduct, benefits and leave.", file: "employee-handbook-2026.pdf", updated: "2026-04-01" },
  { id: "PLC-002", name: "POSH Policy", category: "Compliance", description: "Prevention of sexual harassment policy and committee details.", file: "posh-policy.pdf", updated: "2026-01-15" },
  { id: "PLC-003", name: "Travel & Reimbursement", category: "Finance", description: "Travel classes, per-diem limits and claim process.", file: "travel-policy.pdf", updated: "2026-05-20" },
];

export const POLICY_CATEGORIES = ["HR Policy", "Compliance", "Finance", "IT & Security", "Health & Safety"];
