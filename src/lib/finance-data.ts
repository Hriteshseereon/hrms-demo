// Finance & Accounts: payroll runs, payslips and employee loans

export const DEPARTMENT_NAMES = [
  "Engineering",
  "Sales",
  "Human Resources",
  "Finance",
  "Operations",
  "Marketing",
];

export const BANK_ACCOUNTS = [
  "HDFC Bank — Payroll ••4821",
  "ICICI Bank — Operations ••9034",
  "Axis Bank — Reimbursements ••1177",
];

export const PAY_FREQUENCIES = ["Monthly", "Bi-weekly", "Weekly", "Quarterly"];

export type PayrollEmployee = {
  empId: string;
  name: string;
  department: string;
  designation: string;
  ctc: number;
  gross: number;
  deductions: number;
};

export const PAYROLL_EMPLOYEES: PayrollEmployee[] = [
  { empId: "SRN-0142", name: "Ananya Sharma", department: "Engineering", designation: "Senior Engineer", ctc: 2400000, gross: 200000, deductions: 28400 },
  { empId: "SRN-0143", name: "Vikram Iyer", department: "Sales", designation: "Account Executive", ctc: 1500000, gross: 125000, deductions: 18600 },
  { empId: "SRN-0144", name: "Priya Nair", department: "Human Resources", designation: "HR Business Partner", ctc: 1680000, gross: 140000, deductions: 20100 },
  { empId: "SRN-0145", name: "Rohit Deshmukh", department: "Finance", designation: "Financial Analyst", ctc: 1320000, gross: 110000, deductions: 16400 },
  { empId: "SRN-0146", name: "Kavya Menon", department: "Operations", designation: "Ops Manager", ctc: 1800000, gross: 150000, deductions: 22300 },
  { empId: "SRN-0147", name: "Arjun Kapoor", department: "Engineering", designation: "Staff Engineer", ctc: 2760000, gross: 230000, deductions: 32800 },
];

export type PayrollRun = {
  id: string;
  title: string;
  frequency: string;
  periodStart: string;
  periodEnd: string;
  payDate: string;
  bankAccount: string;
  employees: number;
  gross: number;
  deductions: number;
  status: "Draft" | "Processed";
};

export const PAYROLL_RUNS: PayrollRun[] = [
  { id: "PR-2607", title: "June 2026 Salary", frequency: "Monthly", periodStart: "2026-06-01", periodEnd: "2026-06-30", payDate: "2026-07-01", bankAccount: BANK_ACCOUNTS[0], employees: 6, gross: 955000, deductions: 138600, status: "Processed" },
  { id: "PR-2606", title: "May 2026 Salary", frequency: "Monthly", periodStart: "2026-05-01", periodEnd: "2026-05-31", payDate: "2026-06-01", bankAccount: BANK_ACCOUNTS[0], employees: 6, gross: 955000, deductions: 138600, status: "Processed" },
];

export type PayslipConfig = {
  title: string;
  brandName: string;
  brandLogo: string;
  fields: { key: string; label: string; enabled: boolean }[];
};

export const DEFAULT_PAYSLIP_CONFIG: PayslipConfig = {
  title: "Salary Slip",
  brandName: "Seereon Consulting & IT Services",
  brandLogo: "avanti-logo.png",
  fields: [
    { key: "ctc", label: "Annual CTC", enabled: true },
    { key: "basic", label: "Basic", enabled: true },
    { key: "hra", label: "HRA", enabled: true },
    { key: "allowances", label: "Other Allowances", enabled: true },
    { key: "pf", label: "Provident Fund", enabled: true },
    { key: "pt", label: "Professional Tax", enabled: true },
    { key: "tds", label: "TDS", enabled: false },
    { key: "loan", label: "Loan EMI", enabled: true },
    { key: "net", label: "Net Pay", enabled: true },
  ],
};

export type Loan = {
  id: string;
  employee: string;
  empId: string;
  branch: string;
  department: string;
  designation: string;
  amount: number;
  takenOn: string;
  returnBy: string;
  interest: number;
  status: "Active" | "Closed" | "Pending";
};

export const netLoanAmount = (amount: number, interest: number) =>
  Math.round(amount * (1 + interest / 100));

export const LOANS: Loan[] = [
  { id: "LN-9001", employee: "Vikram Iyer", empId: "SRN-0143", branch: "BKC", department: "Sales", designation: "Account Executive", amount: 200000, takenOn: "2026-02-10", returnBy: "2027-02-10", interest: 6, status: "Active" },
  { id: "LN-9002", employee: "Kavya Menon", empId: "SRN-0146", branch: "OMR", department: "Operations", designation: "Ops Manager", amount: 350000, takenOn: "2025-11-01", returnBy: "2027-05-01", interest: 7.5, status: "Active" },
  { id: "LN-9003", employee: "Rohit Deshmukh", empId: "SRN-0145", branch: "Hinjewadi", department: "Finance", designation: "Financial Analyst", amount: 120000, takenOn: "2025-06-15", returnBy: "2026-06-15", interest: 5, status: "Closed" },
  { id: "LN-9004", employee: "Ananya Sharma", empId: "SRN-0142", branch: "Whitefield", department: "Engineering", designation: "Senior Engineer", amount: 500000, takenOn: "2026-07-05", returnBy: "2028-07-05", interest: 8, status: "Pending" },
];

export const inr = (n: number) => `₹ ${n.toLocaleString("en-IN")}`;
