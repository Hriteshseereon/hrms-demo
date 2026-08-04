export const DESIGNATIONS = [
  "Senior Engineer",
  "Staff Engineer",
  "Engineering Manager",
  "Account Executive",
  "HR Business Partner",
  "Financial Analyst",
  "Ops Manager",
  "Content Lead",
];

export const OFFICES = ["Bengaluru HQ", "Mumbai", "Pune", "Chennai", "Hyderabad"];

export const BRANCHES: Record<string, string[]> = {
  "Bengaluru HQ": ["Whitefield", "Koramangala", "Electronic City"],
  Mumbai: ["Andheri East", "BKC"],
  Pune: ["Hinjewadi", "Kharadi"],
  Chennai: ["OMR", "Guindy"],
  Hyderabad: ["Gachibowli", "Madhapur"],
};

export const SALARY_GRADES = ["G1", "G2", "G3", "G4", "G5", "M1", "M2", "M3"];

export const ADDITIONAL_ROLES = [
  "HR Manager",
  "Payroll Admin",
  "Recruiter",
  "Manager",
  "Approver",
  "Asset Custodian",
];

export const EMPLOYEE_OPTIONS = [
  { id: "SRN-0142", name: "Ananya Sharma", designation: "Senior Engineer", office: "Bengaluru HQ" },
  { id: "SRN-0143", name: "Vikram Iyer", designation: "Account Executive", office: "Mumbai" },
  { id: "SRN-0144", name: "Priya Nair", designation: "HR Business Partner", office: "Bengaluru HQ" },
  { id: "SRN-0145", name: "Rohit Deshmukh", designation: "Financial Analyst", office: "Pune" },
  { id: "SRN-0146", name: "Kavya Menon", designation: "Ops Manager", office: "Chennai" },
  { id: "SRN-0147", name: "Arjun Kapoor", designation: "Staff Engineer", office: "Bengaluru HQ" },
];

export type Promotion = {
  id: string;
  employee: string;
  empId: string;
  from: string;
  to: string;
  grade: string;
  validFrom: string;
  validTo: string;
  status: "Active" | "Scheduled";
};

export const PROMOTIONS: Promotion[] = [
  { id: "PRM-1001", employee: "Ananya Sharma", empId: "SRN-0142", from: "Engineer", to: "Senior Engineer", grade: "G4", validFrom: "2026-04-01", validTo: "2027-03-31", status: "Active" },
  { id: "PRM-1002", employee: "Kavya Menon", empId: "SRN-0146", from: "Ops Lead", to: "Ops Manager", grade: "M1", validFrom: "2026-07-01", validTo: "2027-06-30", status: "Active" },
  { id: "PRM-1003", employee: "Vikram Iyer", empId: "SRN-0143", from: "Sales Associate", to: "Account Executive", grade: "G3", validFrom: "2026-09-01", validTo: "2027-08-31", status: "Scheduled" },
];

export type Transfer = {
  id: string;
  employee: string;
  empId: string;
  fromOffice: string;
  toOffice: string;
  branch: string;
  roles: string[];
  effective: string;
  status: "Completed" | "In Transit" | "Scheduled";
};

export const TRANSFERS: Transfer[] = [
  { id: "TRF-2001", employee: "Rohit Deshmukh", empId: "SRN-0145", fromOffice: "Pune", toOffice: "Mumbai", branch: "BKC", roles: ["Approver"], effective: "2026-08-01", status: "Scheduled" },
  { id: "TRF-2002", employee: "Sneha Rao", empId: "SRN-0148", fromOffice: "Mumbai", toOffice: "Bengaluru HQ", branch: "Whitefield", roles: ["Manager"], effective: "2026-06-15", status: "Completed" },
  { id: "TRF-2003", employee: "Arjun Kapoor", empId: "SRN-0147", fromOffice: "Bengaluru HQ", toOffice: "Hyderabad", branch: "Gachibowli", roles: [], effective: "2026-07-20", status: "In Transit" },
];

export type Resignation = {
  id: string;
  employee: string;
  empId: string;
  designation: string;
  office: string;
  appliedOn: string;
  lastWorkingDay: string;
  reason: string;
  description?: string;
  document?: string;
  status: "Pending" | "Approved" | "Rejected";
  decisionReason?: string;
};




export const RESIGNATIONS: Resignation[] = [
  { id: "RSG-3001", employee: "Arjun Kapoor", empId: "SRN-0147", designation: "Staff Engineer", office: "Bengaluru HQ", appliedOn: "2026-07-02", lastWorkingDay: "2026-08-31", reason: "Higher studies", status: "Pending" },
  { id: "RSG-3002", employee: "Manish Patel", empId: "SRN-0149", designation: "Engineering Manager", office: "Bengaluru HQ", appliedOn: "2026-06-28", lastWorkingDay: "2026-09-27", reason: "Relocation abroad", status: "Pending" },
  { id: "RSG-3003", employee: "Neha Verma", empId: "SRN-0151", designation: "Recruiter", office: "Mumbai", appliedOn: "2026-05-10", lastWorkingDay: "2026-06-09", reason: "Better opportunity", status: "Approved", decisionReason: "Cleared by HR and reporting manager." },
  { id: "RSG-3004", employee: "Karan Bhatia", empId: "SRN-0152", designation: "Manager", office: "Pune", appliedOn: "2026-04-18", lastWorkingDay: "2026-07-17", reason: "Personal reasons", status: "Rejected", decisionReason: "Critical project handover pending; retained after discussion." },
];
