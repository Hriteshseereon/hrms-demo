// -----------------------------------------------------------------------------
// Payroll reporting (UI-only): YTD statement, PF YTD statement, IT statement
// and Form 12BB IT declarations. Everything is derived from the employee's
// salary structure in the directory — no backend.
// -----------------------------------------------------------------------------
import { createStore } from "@/lib/store";
import { getEmployeeProfile, EMPLOYEES } from "@/lib/employee-directory";

export const REPORT_FYS = ["FY 2026-27", "FY 2025-26", "FY 2024-25"] as const;
export type ReportFY = (typeof REPORT_FYS)[number];

/** Financial year runs April → March. */
const MONTH_LABELS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
const DAYS = [30, 31, 30, 31, 31, 30, 31, 30, 31, 31, 28, 31];

export const fyStartYear = (fy: string) => Number(fy.slice(3, 7));

export function fyMonths(fy: string): string[] {
  const y = fyStartYear(fy);
  return MONTH_LABELS.map((m, i) => `${m} ${i <= 8 ? y : y + 1}`);
}

/** Months already processed by payroll (demo "today" is August 2026). */
export function processedMonths(fy: string): number {
  const start = fyStartYear(fy);
  if (start > 2026) return 0;
  if (start < 2026) return 12;
  return 4; // Apr–Jul 2026 paid, Aug onwards pending
}

export const money = (n: number) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export type YtdRow = { label: string; monthly: number[]; total: number; strong?: boolean };
export type YtdGroup = { name: string; rows: YtdRow[] };

const row = (label: string, amount: number, paid: number, strong = false): YtdRow => {
  const monthly = Array.from({ length: 12 }, (_, i) => (i < paid ? amount : 0));
  return { label, monthly, total: monthly.reduce((s, v) => s + v, 0), strong };
};

const sumRows = (label: string, rows: YtdRow[]): YtdRow => {
  const monthly = Array.from({ length: 12 }, (_, i) => rows.reduce((s, r) => s + r.monthly[i], 0));
  return { label, monthly, total: monthly.reduce((s, v) => s + v, 0), strong: true };
};

export function buildYtd(empId: string, fy: string) {
  const p = getEmployeeProfile(empId).payroll;
  const paid = processedMonths(fy);

  const income = p.earnings.map((e) => row(e.label, e.amount, paid));
  const gross = sumRows("Gross", income);

  const deductions = p.deductions.map((d) => row(d.label, d.amount, paid));
  deductions.push({
    label: "Labour Welfare Fund",
    monthly: Array.from({ length: 12 }, (_, i) => (i === 2 && paid > 2 ? 10 : 0)),
    total: paid > 2 ? 10 : 0,
  });
  const totalDed = sumRows("Total Deductions", deductions);

  const workdays: YtdRow = {
    label: "Emp Effective Workdays",
    monthly: DAYS.map((d, i) => (i < paid ? d : 0)),
    total: DAYS.slice(0, paid).reduce((s, v) => s + v, 0),
  };
  const daysInMonth: YtdRow = { ...workdays, label: "Days In Month" };

  const netPay: YtdRow = {
    label: "Net Pay",
    monthly: gross.monthly.map((g, i) => g - totalDed.monthly[i]),
    total: gross.total - totalDed.total,
    strong: true,
  };

  const groups: YtdGroup[] = [
    { name: "Income", rows: [...income, gross] },
    { name: "Deduction", rows: [...deductions, totalDed] },
    { name: "Days", rows: [workdays, daysInMonth] },
    { name: "(Blanks)", rows: [netPay] },
  ];

  return { months: fyMonths(fy), groups, gross, totalDed, netPay, paid };
}

export type PfRow = {
  month: string;
  earnings: number;
  employeePf: number;
  vpf: number;
  employerPf: number;
  pensionFund: number;
};

export function buildPfYtd(empId: string, fy: string) {
  const p = getEmployeeProfile(empId).payroll;
  const basic = p.earnings.find((e) => /basic/i.test(e.label))?.amount ?? p.monthlyGross * 0.5;
  const employeePf = Math.round(basic * 0.12);
  const pensionFund = 1250;
  const employerPf = Math.max(employeePf - pensionFund, 0);
  const paid = processedMonths(fy);

  const rows: PfRow[] = fyMonths(fy)
    .slice(0, paid)
    .map((month) => ({ month, earnings: basic, employeePf, vpf: 0, employerPf, pensionFund }));

  const total = rows.reduce(
    (t, r) => ({
      earnings: t.earnings + r.earnings,
      employeePf: t.employeePf + r.employeePf,
      vpf: t.vpf + r.vpf,
      employerPf: t.employerPf + r.employerPf,
      pensionFund: t.pensionFund + r.pensionFund,
    }),
    { earnings: 0, employeePf: 0, vpf: 0, employerPf: 0, pensionFund: 0 },
  );

  return { rows, total, statutory: p.statutory };
}

export type ItSection = {
  code: string;
  label: string;
  value: number;
  children?: { label: string; value: number }[];
  computed?: boolean;
};

export function buildItStatement(empId: string, fy: string): ItSection[] {
  const p = getEmployeeProfile(empId).payroll;
  const annualEarnings = p.earnings.map((e) => ({ label: e.label, value: e.amount * 12 }));
  const income = annualEarnings.reduce((s, e) => s + e.value, 0);

  const annualDeductions = p.deductions.map((d) => ({ label: d.label, value: d.amount * 12 }));
  const deductions = annualDeductions.reduce((s, d) => s + d.value, 0);

  const perquisites = Math.round(p.monthlyGross * 0.8);
  const excluded = 0;
  const grossSalary = income + perquisites - excluded;
  const exemption11 = 0;
  const previousEmployer = 0;
  const afterExemption = grossSalary - exemption11 + previousEmployer;
  const standardDeduction = 75000;
  const chargeable = afterExemption - standardDeduction;
  const otherSources = 0;
  const grossTotal = chargeable + otherSources;
  const chapterVia = 0;
  const taxable = grossTotal - chapterVia;

  // Simple progressive estimate (new regime style) — UI-only.
  const slabTax = Math.max(Math.round(taxable * 0.2 - 150000), 0);
  const cess = Math.round(slabTax * 0.04);
  const annualTax = slabTax + cess;
  const tdsMonthly = p.deductions.find((d) => /tds|income tax/i.test(d.label))?.amount ?? 0;
  const paidTillDate = tdsMonthly * processedMonths(fy);
  const balance = Math.max(annualTax - paidTillDate, 0);

  return [
    { code: "A", label: "Income", value: income, children: annualEarnings },
    { code: "B", label: "Deductions", value: deductions, children: annualDeductions },
    { code: "C", label: "Perquisites", value: perquisites, children: [{ label: "RSU Stock Perquisite", value: perquisites }] },
    { code: "D", label: "Income Excluded From Tax", value: excluded },
    { code: "E", label: "Gross Salary (A + C - D)", value: grossSalary, computed: true },
    { code: "F", label: "Exemption Under Section 11", value: exemption11 },
    { code: "G", label: "Income From Previous Employer", value: previousEmployer },
    { code: "H", label: "Income After Exemption (E - F + G)", value: afterExemption, computed: true },
    { code: "I", label: "Less Deduction under Section 16", value: standardDeduction, children: [{ label: "Standard Deduction", value: standardDeduction }] },
    { code: "J", label: "Income Chargeable Under The Head Salaries (H - I)", value: chargeable, computed: true },
    { code: "K", label: "Income From Other Sources (Including House Properties)", value: otherSources },
    { code: "L", label: "Gross Total Income (J + K)", value: grossTotal, computed: true },
    { code: "M", label: "Deduction Under Chapter VI-A", value: chapterVia },
    { code: "N", label: "Taxable Income (L - M)", value: taxable, computed: true },
    { code: "O", label: "Annual Tax", value: annualTax, children: [{ label: "Tax on taxable income", value: slabTax }, { label: "Health & Education Cess (4%)", value: cess }] },
    { code: "P", label: "Tax Paid Till Date", value: paidTillDate },
    { code: "Q", label: "Balance Payable", value: balance, computed: true },
    { code: "R", label: "TDS Recovered in Current Month", value: tdsMonthly },
  ];
}

/* ------------------------------------------------------------------ */
/* Form 12BB — IT declaration                                          */
/* ------------------------------------------------------------------ */

export type DeclarationField = { key: string; label: string; amount: number };
export type DeclarationSection = { title: string; note?: string; fields: DeclarationField[] };

/** Component catalogue an employee can add to their declaration. */
export const DECLARATION_COMPONENTS: { section: string; label: string }[] = [
  { section: "Section 80C (max limit ₹1.5 lakh)", label: "80C - Sukanya Samriddhi Yojana" },
  { section: "Section 80C (max limit ₹1.5 lakh)", label: "80C - ELSS / Tax Saver Mutual Fund" },
  { section: "Section 80C (max limit ₹1.5 lakh)", label: "80C - National Savings Certificate" },
  { section: "Section 80C (max limit ₹1.5 lakh)", label: "80C - 5 Year Tax Saver Fixed Deposit" },
  { section: "Medical (Sec 80D)", label: "80D - Mediclaim Premium - Self & Family" },
  { section: "Medical (Sec 80D)", label: "80D - Mediclaim Premium - Parents" },
  { section: "Other Chapter VI-A", label: "80G - Donations to approved funds" },
  { section: "Other Chapter VI-A", label: "80DD - Maintenance of a disabled dependant" },
  { section: "Other Chapter VI-A", label: "80U - Self disability" },
  { section: "House Rent Allowance", label: "HRA - Rent paid (additional premises)" },
  { section: "Interest on Housing Loan (Self occupied)", label: "Interest - Let out property" },
];

export const DECLARATION_TEMPLATE: DeclarationSection[] = [
  {
    title: "House Rent Allowance",
    note: "PAN of the landlord is mandatory when annual rent exceeds ₹1,00,000.",
    fields: [
      { key: "hra.rent", label: "Rent paid to the landlord (annual)", amount: 0 },
      { key: "hra.landlord", label: "Landlord PAN on record — declared amount", amount: 0 },
    ],
  },
  {
    title: "Leave Travel Concession",
    fields: [{ key: "ltc.amount", label: "Leave travel concession or assistance", amount: 0 }],
  },
  {
    title: "Interest on Housing Loan (Self occupied)",
    fields: [{ key: "house.interest", label: "Interest payable / paid to the lender", amount: 200000 }],
  },
  {
    title: "Section 80C (max limit ₹1.5 lakh)",
    fields: [
      { key: "80c.tuition", label: "80C - Children Tuition Fees", amount: 96000 },
      { key: "80c.housing", label: "80C - Repayment of Housing loan (Principal amount)", amount: 1500000 },
      { key: "80c.lic", label: "80C - Life Insurance Premium", amount: 0 },
      { key: "80c.ppf", label: "80C - Public Provident Fund", amount: 0 },
    ],
  },
  {
    title: "Medical (Sec 80D)",
    fields: [
      { key: "80d.parents", label: "80D - Preventive Health Checkup - Dependant Parents", amount: 5000 },
      { key: "80d.self", label: "80D - Preventive Health Check-up", amount: 5000 },
      { key: "80d.senior", label: "80D - Medical Bills - Senior Citizen", amount: 50000 },
    ],
  },
  {
    title: "Other Chapter VI-A",
    fields: [
      { key: "80ccd.nps", label: "80CCD(1B) - National Pension Scheme", amount: 0 },
      { key: "80e.education", label: "80E - Interest on Education Loan", amount: 0 },
      { key: "80tta.savings", label: "80TTA - Interest on Savings Account", amount: 0 },
    ],
  },
];

export type DeclarationStatus = "Draft" | "Submitted" | "Locked";

export type Declaration = {
  empId: string;
  fy: string;
  regime: "Old Regime" | "New Regime";
  sections: DeclarationSection[];
  status: DeclarationStatus;
  updatedOn: string;
  history: { at: string; action: string }[];
};

const clone = (s: DeclarationSection[]) => s.map((sec) => ({ ...sec, fields: sec.fields.map((f) => ({ ...f })) }));

export const declarationStore = createStore<Declaration[]>([
  {
    empId: EMPLOYEES[0]?.id ?? "SRN-0006",
    fy: "FY 2025-26",
    regime: "Old Regime",
    sections: clone(DECLARATION_TEMPLATE),
    status: "Locked",
    updatedOn: "2025-04-14",
    history: [{ at: "2025-04-14", action: "Declared and locked for FY 2025-26" }],
  },
]);

export const useDeclarations = () => declarationStore.use();

export function getDeclaration(empId: string, fy: string): Declaration {
  return (
    declarationStore.get().find((d) => d.empId === empId && d.fy === fy) ?? {
      empId,
      fy,
      regime: "New Regime",
      sections: clone(DECLARATION_TEMPLATE),
      status: "Draft",
      updatedOn: "—",
      history: [],
    }
  );
}

export function saveDeclaration(d: Declaration, status: DeclarationStatus) {
  const today = new Date().toISOString().slice(0, 10);
  const next: Declaration = {
    ...d,
    status,
    updatedOn: today,
    history: [{ at: today, action: status === "Submitted" ? `Declaration submitted for ${d.fy}` : `Draft saved for ${d.fy}` }, ...d.history],
  };
  declarationStore.set((list) => {
    const idx = list.findIndex((x) => x.empId === d.empId && x.fy === d.fy);
    if (idx === -1) return [next, ...list];
    const copy = [...list];
    copy[idx] = next;
    return copy;
  });
  return next;
}

export const declarationTotal = (sections: DeclarationSection[]) =>
  sections.reduce((s, sec) => s + sec.fields.reduce((t, f) => t + (Number(f.amount) || 0), 0), 0);

/** Add a component (custom or catalogue) to a declaration draft. */
export function withAddedField(
  d: Declaration,
  sectionTitle: string,
  label: string,
  amount: number,
  note?: string,
): Declaration {
  const key = `custom.${Date.now()}.${Math.round(Math.random() * 1e4)}`;
  const field: DeclarationField = { key, label: note ? `${label} — ${note}` : label, amount };
  const exists = d.sections.some((s) => s.title === sectionTitle);
  const sections = exists
    ? d.sections.map((s) => (s.title === sectionTitle ? { ...s, fields: [...s.fields, field] } : s))
    : [...d.sections, { title: sectionTitle, fields: [field] }];
  return { ...d, sections };
}

export function withRemovedField(d: Declaration, sectionTitle: string, key: string): Declaration {
  return {
    ...d,
    sections: d.sections
      .map((s) => (s.title === sectionTitle ? { ...s, fields: s.fields.filter((f) => f.key !== key) } : s))
      .filter((s) => s.fields.length > 0),
  };
}

/** Slice a built YTD grid down to a month window (inclusive indices). */
export function sliceYtd(
  built: ReturnType<typeof buildYtd>,
  fromIdx: number,
  toIdx: number,
) {
  const cut = <T,>(a: T[]) => a.slice(fromIdx, toIdx + 1);
  const groups = built.groups.map((g) => ({
    name: g.name,
    rows: g.rows.map((r) => {
      const monthly = cut(r.monthly);
      return { ...r, monthly, total: monthly.reduce((s, v) => s + v, 0) };
    }),
  }));
  const netRow = groups.at(-1)?.rows.at(-1);
  return { months: cut(built.months), groups, netTotal: netRow?.total ?? 0 };
}
