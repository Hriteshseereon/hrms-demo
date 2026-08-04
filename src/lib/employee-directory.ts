// Central employee directory + the enterprise-grade 360° profile used by the
// Employee detail view (org admin) and the Employee portal.

export type Employee = {
  id: string;
  name: string;
  email: string;
  phone: string;
  dept: string;
  role: string;
  branch: string;
  status: "Active" | "On Leave" | "Notice";
};

export const EMPLOYEES: Employee[] = [
  // ----- Seereon (active organization) -----
  { id: "SRN-0001", name: "Santosh Panigrahi", email: "santosh@seereon.com", phone: "+91 98450 10001", dept: "Executive", role: "Chief Executive Officer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0002", name: "Saras Venkatesh", email: "saras@seereon.com", phone: "+91 98450 10002", dept: "Finance", role: "Chief Financial Officer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0003", name: "Ashish Nayak", email: "ashish@seereon.com", phone: "+91 98450 10003", dept: "Operations", role: "Chief Operating Officer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0004", name: "Varen Mishra", email: "varen@seereon.com", phone: "+91 98450 10004", dept: "Human Resources", role: "Head of Human Resources", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0005", name: "Subh Sahoo", email: "subh@seereon.com", phone: "+91 98450 10005", dept: "Engineering", role: "Engineering Manager", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0006", name: "Subham Das", email: "subham@seereon.com", phone: "+91 98450 10006", dept: "Engineering", role: "Senior Software Engineer", branch: "Bengaluru HQ", status: "Notice" },
  { id: "SRN-0007", name: "Neha Kulkarni", email: "neha@seereon.com", phone: "+91 98450 10007", dept: "Engineering", role: "QA Engineer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0008", name: "Rakesh Menon", email: "rakesh@seereon.com", phone: "+91 98450 10008", dept: "Engineering", role: "Data Engineer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0009", name: "Vivek Raman", email: "vivek@seereon.com", phone: "+91 98450 10009", dept: "Technology", role: "Chief Technology Officer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0010", name: "Farah Khan", email: "farah@seereon.com", phone: "+91 98450 10010", dept: "Human Resources", role: "Chief Human Resources Officer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0011", name: "Meera Iyer", email: "meera@seereon.com", phone: "+91 98450 10011", dept: "Human Resources", role: "Vice President — People Operations", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0012", name: "Ritu Bansal", email: "ritu@seereon.com", phone: "+91 98450 10012", dept: "Human Resources", role: "HR Business Partner — Engineering", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0013", name: "Aditya Verma", email: "aditya@seereon.com", phone: "+91 98450 10013", dept: "Human Resources", role: "HR Business Partner — Operations & Sales", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0014", name: "Ishita Bose", email: "ishita@seereon.com", phone: "+91 98450 10014", dept: "Engineering", role: "Software Engineer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0015", name: "Aravind Krishnan", email: "aravind@seereon.com", phone: "+91 98450 10015", dept: "Engineering", role: "DevOps Engineer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0016", name: "Tanvi Joshi", email: "tanvi@seereon.com", phone: "+91 98450 10016", dept: "Engineering", role: "Frontend Engineer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0142", name: "Ananya Sharma", email: "ananya.s@seereon.com", phone: "+91 98450 12345", dept: "Engineering", role: "Senior Engineer", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0143", name: "Vikram Iyer", email: "vikram.i@seereon.com", phone: "+91 98450 12346", dept: "Sales", role: "Account Executive", branch: "Mumbai", status: "Active" },
  { id: "SRN-0144", name: "Priya Nair", email: "priya.n@seereon.com", phone: "+91 98450 12347", dept: "HR", role: "HR Business Partner", branch: "Bengaluru HQ", status: "Active" },
  { id: "SRN-0145", name: "Rohit Deshmukh", email: "rohit.d@seereon.com", phone: "+91 98450 12348", dept: "Finance", role: "Financial Analyst", branch: "Pune", status: "On Leave" },
  { id: "SRN-0146", name: "Kavya Menon", email: "kavya.m@seereon.com", phone: "+91 98450 12349", dept: "Operations", role: "Ops Manager", branch: "Chennai", status: "Active" },
  { id: "SRN-0147", name: "Arjun Kapoor", email: "arjun.k@seereon.com", phone: "+91 98450 12350", dept: "Engineering", role: "Staff Engineer", branch: "Bengaluru HQ", status: "Notice" },
  { id: "SRN-0148", name: "Sneha Rao", email: "sneha.r@seereon.com", phone: "+91 98450 12351", dept: "Marketing", role: "Content Lead", branch: "Mumbai", status: "Active" },
  { id: "SRN-0149", name: "Manish Patel", email: "manish.p@seereon.com", phone: "+91 98450 12352", dept: "Engineering", role: "Engineering Manager", branch: "Bengaluru HQ", status: "Active" },
];

export const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

export type PayrollBreakup = {
  ctc: number;
  monthlyGross: number;
  earnings: { label: string; amount: number }[];
  deductions: { label: string; amount: number }[];
  bank: { bankName: string; accountNo: string; ifsc: string; mode: string };
  statutory: { pan: string; uan: string; pfNo: string; esiNo: string };
  payslips: { period: string; gross: number; deductions: number; net: number; status: "Paid" | "Processing" }[];
};

export type EmployeeProfile = {
  personal: {
    dob: string;
    gender: string;
    bloodGroup: string;
    maritalStatus: string;
    nationality: string;
    personalEmail: string;
    emergencyContact: string;
    currentAddress: string;
    permanentAddress: string;
  };
  job: {
    dateOfJoining: string;
    confirmationDate: string;
    employmentType: string;
    workMode: string;
    grade: string;
    shift: string;
    reportingManager: string;
    probationMonths: number;
    noticePeriodDays: number;
    location: string;
  };
  education: { degree: string; institute: string; year: string; score: string }[];
  experience: { company: string; role: string; from: string; to: string }[];
  documents: { name: string; type: string; uploaded: string; status: "Verified" | "Pending" }[];
  payroll: PayrollBreakup;
  attendance: {
    present: number;
    absent: number;
    leave: number;
    halfDays: number;
    lateMarks: number;
    avgHours: number;
    overtimeHours: number;
    shortHours: number;
    monthly: { month: string; present: number; absent: number; leave: number; overtime: number }[];
  };
  leave: { type: string; used: number; total: number }[];
  performance: {
    overallRating: string;
    lastReview: string;
    nextReview: string;
    indicators: { name: string; category: string; target: string; actual: string; attainment: number }[];
    reviews: { cycle: string; reviewer: string; date: string; rating: string; status: string; remarks: string }[];
    goals: { title: string; type: string; due: string; progress: number; status: string }[];
  };
  training: {
    title: string;
    type: string;
    trainer: string;
    from: string;
    to: string;
    status: string;
    score: string;
  }[];
  timeline: { date: string; title: string; detail: string; kind: "promotion" | "transfer" | "award" | "join" | "warning" }[];
  assets: { tag: string; item: string; issued: string; condition: string }[];
};

function money(n: number) {
  return Math.round(n);
}

function buildProfile(e: Employee, ctc: number, seed: number): EmployeeProfile {
  const gross = money(ctc / 12);
  const basic = money(gross * 0.4);
  const hra = money(basic * 0.4);
  const conveyance = 1600;
  const special = money(gross - basic - hra - conveyance);
  const pf = money(basic * 0.12);
  const pt = 200;
  const medins = 850;
  const tds = money(gross * 0.08);
  const totalDed = pf + pt + medins + tds;

  return {
    personal: {
      dob: `199${(seed % 5) + 0}-0${(seed % 8) + 1}-1${seed % 9}`,
      gender: seed % 2 === 0 ? "Female" : "Male",
      bloodGroup: ["O+", "B+", "A+", "AB+"][seed % 4],
      maritalStatus: seed % 3 === 0 ? "Married" : "Single",
      nationality: "Indian",
      personalEmail: e.email.replace("@seereon.com", "@gmail.com"),
      emergencyContact: `${e.name.split(" ")[1]} (Spouse) · +91 90${seed}0 4${seed}231`,
      currentAddress: `${100 + seed}, Palm Meadows, ${e.branch}`,
      permanentAddress: `${20 + seed}, Lake View Residency, ${e.branch}`,
    },
    job: {
      dateOfJoining: `202${(seed % 4) + 1}-0${(seed % 9) + 1}-0${(seed % 8) + 1}`,
      confirmationDate: `202${(seed % 4) + 1}-1${seed % 2}-01`,
      employmentType: "Full-time · Permanent",
      workMode: seed % 3 === 0 ? "Hybrid" : "Work from Office",
      grade: ["G3", "G4", "G5", "M1"][seed % 4],
      shift: seed % 4 === 0 ? "Morning Shift" : "General Shift",
      reportingManager: e.name === "Manish Patel" ? "Subh Sahoo" : "Manish Patel",
      probationMonths: 6,
      noticePeriodDays: 90,
      location: e.branch,
    },
    education: [
      { degree: "B.Tech, Computer Science", institute: "NIT Surathkal", year: "2016", score: "8.6 CGPA" },
      { degree: "Class XII (CBSE)", institute: "Delhi Public School", year: "2012", score: "92%" },
    ],
    experience: [
      { company: "Zenith Systems", role: "Software Engineer", from: "2016-07", to: "2019-11" },
      { company: "Northwind Labs", role: "Senior Engineer", from: "2019-12", to: "2022-05" },
    ],
    documents: [
      { name: "Aadhaar Card", type: "Identity", uploaded: "2024-01-12", status: "Verified" },
      { name: "PAN Card", type: "Identity", uploaded: "2024-01-12", status: "Verified" },
      { name: "Offer Letter", type: "Employment", uploaded: "2024-01-05", status: "Verified" },
      { name: "Relieving Letter (Prev.)", type: "Employment", uploaded: "2024-02-02", status: "Pending" },
      { name: "Degree Certificate", type: "Education", uploaded: "2024-01-20", status: "Verified" },
    ],
    payroll: {
      ctc,
      monthlyGross: gross,
      earnings: [
        { label: "Basic", amount: basic },
        { label: "House Rent Allowance", amount: hra },
        { label: "Conveyance", amount: conveyance },
        { label: "Special Allowance", amount: special },
      ],
      deductions: [
        { label: "Provident Fund", amount: pf },
        { label: "Professional Tax", amount: pt },
        { label: "Health Insurance", amount: medins },
        { label: "TDS", amount: tds },
      ],
      bank: {
        bankName: "HDFC Bank",
        accountNo: `XXXX XXXX ${4000 + seed}`,
        ifsc: "HDFC0001234",
        mode: "NEFT — Salary Account",
      },
      statutory: {
        pan: `ABCDE${1000 + seed}F`,
        uan: `10123456${700 + seed}`,
        pfNo: `KN/BNG/${20000 + seed}`,
        esiNo: "Not applicable",
      },
      payslips: [
        { period: "July 2026", gross, deductions: totalDed, net: gross - totalDed, status: "Processing" },
        { period: "June 2026", gross, deductions: totalDed, net: gross - totalDed, status: "Paid" },
        { period: "May 2026", gross, deductions: totalDed, net: gross - totalDed, status: "Paid" },
        { period: "April 2026", gross, deductions: totalDed, net: gross - totalDed, status: "Paid" },
        { period: "March 2026", gross, deductions: totalDed, net: gross - totalDed, status: "Paid" },
        { period: "February 2026", gross, deductions: totalDed, net: gross - totalDed, status: "Paid" },
      ],
    },
    attendance: {
      present: 18 + (seed % 4),
      absent: seed % 3,
      leave: 2 + (seed % 3),
      halfDays: seed % 3,
      lateMarks: seed % 5,
      avgHours: 8.4 - (seed % 5) * 0.15,
      overtimeHours: 6 + (seed % 9),
      shortHours: (seed % 4) * 1.5,
      monthly: [
        { month: "Mar 2026", present: 21, absent: 1, leave: 1, overtime: 5 },
        { month: "Apr 2026", present: 20, absent: 0, leave: 2, overtime: 8 },
        { month: "May 2026", present: 19, absent: 2, leave: 1, overtime: 4 },
        { month: "Jun 2026", present: 21, absent: 0, leave: 1, overtime: 11 },
        { month: "Jul 2026", present: 18 + (seed % 4), absent: seed % 3, leave: 2 + (seed % 3), overtime: 6 + (seed % 9) },
      ],
    },
    leave: [
      { type: "Casual Leave", used: (seed % 6) + 1, total: 12 },
      { type: "Sick Leave", used: seed % 5, total: 10 },
      { type: "Earned Leave", used: (seed % 9) + 2, total: 18 },
      { type: "Comp Off", used: seed % 3, total: 6 },
    ],
    performance: {
      overallRating: ["3 — Meets", "4 — Exceeds", "5 — Outstanding"][seed % 3],
      lastReview: "2026-04-12",
      nextReview: "2026-10-14",
      indicators: [
        { name: "Sprint Velocity", category: "Productivity", target: "38", actual: String(34 + (seed % 8)), attainment: 88 + (seed % 12) },
        { name: "Defect Escape Rate", category: "Quality", target: "2%", actual: `${1 + (seed % 2)}%`, attainment: 95 - (seed % 10) },
        { name: "CSAT Score", category: "Customer", target: "4.5", actual: (4.1 + (seed % 5) / 10).toFixed(1), attainment: 92 + (seed % 8) },
        { name: "Peer Collaboration", category: "Collaboration", target: "4.0", actual: (3.8 + (seed % 4) / 10).toFixed(1), attainment: 90 + (seed % 9) },
      ],
      reviews: [
        { cycle: "Q3 FY26 Review", reviewer: "Priya Nair", date: "2026-07-12", rating: "4 — Exceeds", status: "Completed", remarks: "Consistently strong delivery; ready for larger scope." },
        { cycle: "Q2 FY26 Review", reviewer: "Manish Patel", date: "2026-04-12", rating: "3 — Meets", status: "Completed", remarks: "Solid quarter; improve stakeholder communication." },
        { cycle: "Annual FY26", reviewer: "Priya Nair", date: "2026-10-14", rating: "—", status: "Scheduled", remarks: "Calibration pending." },
      ],
      goals: [
        { title: "Reduce p95 API latency by 30%", type: "Individual", due: "2026-09-30", progress: 65 + (seed % 20), status: "On Track" },
        { title: "Mentor 2 junior engineers", type: "Developmental", due: "2026-12-31", progress: 40 + (seed % 25), status: "On Track" },
        { title: "Ship billing revamp", type: "Team", due: "2026-08-31", progress: 80 + (seed % 15), status: "At Risk" },
      ],
    },
    training: [
      { title: "Advanced React Patterns", type: "Technical Upskilling", trainer: "Sanjay Rao", from: "2026-08-03", to: "2026-08-05", status: "Planned", score: "—" },
      { title: "POSH Awareness FY26", type: "POSH & Compliance", trainer: "Meera Suresh", from: "2026-07-15", to: "2026-07-15", status: "Completed", score: "Pass" },
      { title: "Enterprise Negotiation Lab", type: "Sales Enablement", trainer: "Aditya Menon", from: "2026-07-27", to: "2026-07-29", status: "Ongoing", score: "—" },
      { title: "Cloud Security Essentials", type: "Technical Upskilling", trainer: "Sanjay Rao", from: "2026-02-10", to: "2026-02-12", status: "Completed", score: "88%" },
    ],
    timeline: [
      { date: "2026-04-01", title: "Promotion", detail: `Promoted to ${e.role} (Grade ${["G3", "G4", "G5", "M1"][seed % 4]})`, kind: "promotion" },
      { date: "2025-10-12", title: "Spot Award", detail: "Recognised for the payments migration", kind: "award" },
      { date: "2025-03-20", title: "Transfer", detail: `Moved to ${e.branch}`, kind: "transfer" },
      { date: `202${(seed % 4) + 1}-0${(seed % 9) + 1}-0${(seed % 8) + 1}`, title: "Joined Seereon", detail: `Onboarded into ${e.dept}`, kind: "join" },
    ],
    assets: [
      { tag: `LAP-${3000 + seed}`, item: "MacBook Pro 14 M3", issued: "2024-01-08", condition: "Good" },
      { tag: `ACC-${900 + seed}`, item: "Access Card", issued: "2024-01-08", condition: "Active" },
      { tag: `MON-${500 + seed}`, item: "Dell 27\" Monitor", issued: "2024-02-14", condition: "Good" },
    ],
  };
}

const CTC: Record<string, number> = {
  "SRN-0001": 9600000,
  "SRN-0002": 7200000,
  "SRN-0003": 7000000,
  "SRN-0004": 4200000,
  "SRN-0005": 3600000,
  "SRN-0006": 2600000,
  "SRN-0007": 1500000,
  "SRN-0008": 1650000,
  "SRN-0142": 2400000,
  "SRN-0143": 1500000,
  "SRN-0144": 1680000,
  "SRN-0145": 1320000,
  "SRN-0146": 1800000,
  "SRN-0147": 2760000,
  "SRN-0148": 1440000,
  "SRN-0149": 3200000,
};

const CACHE = new Map<string, EmployeeProfile>();

export function getEmployeeProfile(empId: string): EmployeeProfile {
  const cached = CACHE.get(empId);
  if (cached) return cached;
  const e = EMPLOYEES.find((x) => x.id === empId) ?? EMPLOYEES[0];
  const seed = EMPLOYEES.indexOf(e) + 3;
  const p = buildProfile(e, CTC[e.id] ?? 1200000, seed);
  CACHE.set(empId, p);
  return p;
}

export const CURRENT_EMPLOYEE_ID = "SRN-0006";
export const getCurrentEmployee = () =>
  EMPLOYEES.find((e) => e.id === CURRENT_EMPLOYEE_ID) ?? EMPLOYEES[0];
