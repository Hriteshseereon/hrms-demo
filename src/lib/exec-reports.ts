// Executive & finance reporting data (UI-only seed).
// Powers the CEO / CFO revenue, P&L, expense and salary-cost reports.

export const FINANCIAL_YEARS = ["FY 2024-25", "FY 2025-26", "FY 2026-27"] as const;
export type FinancialYear = (typeof FINANCIAL_YEARS)[number];

/** Apr → Mar, the Indian financial year. */
export const FY_MONTHS = [
  "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar",
] as const;

/** ISO first-of-month for a FY month index, so date filters work. */
export function fyMonthIso(fy: string, monthIndex: number) {
  const startYear = Number(fy.replace(/\D+/g, "").slice(0, 4));
  const month = monthIndex + 4; // Apr = 4
  const year = month > 12 ? startYear + 1 : startYear;
  const m = month > 12 ? month - 12 : month;
  return `${year}-${String(m).padStart(2, "0")}-01`;
}

export type RevenueRow = {
  fy: string;
  monthIndex: number;
  client: string;
  serviceLine: string;
  region: string;
  invoiced: number;
  collected: number;
};

const CLIENTS = [
  { client: "Northwind Retail", serviceLine: "Application Development", region: "India" },
  { client: "Helios Bank", serviceLine: "Managed Services", region: "Middle East" },
  { client: "Verta Logistics", serviceLine: "Data & Analytics", region: "India" },
  { client: "Kaizen Health", serviceLine: "Cloud & DevOps", region: "APAC" },
  { client: "Orbit Media", serviceLine: "QA & Automation", region: "Europe" },
  { client: "Solstice Energy", serviceLine: "Consulting", region: "North America" },
];

const seededRandom = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
};

function buildRevenue(): RevenueRow[] {
  const rows: RevenueRow[] = [];
  FINANCIAL_YEARS.forEach((fy, fyIdx) => {
    const rand = seededRandom(97 + fyIdx * 31);
    CLIENTS.forEach((c, ci) => {
      for (let m = 0; m < 12; m++) {
        const base = 1_800_000 + ci * 420_000 + fyIdx * 650_000;
        const invoiced = Math.round((base * (0.85 + rand() * 0.4)) / 1000) * 1000;
        const collected = Math.round((invoiced * (0.78 + rand() * 0.22)) / 1000) * 1000;
        rows.push({ fy, monthIndex: m, client: c.client, serviceLine: c.serviceLine, region: c.region, invoiced, collected });
      }
    });
  });
  return rows;
}

export const REVENUE_ROWS: RevenueRow[] = buildRevenue();

export const EXPENSE_HEADS = [
  "Salaries & Wages", "Statutory Contributions", "Facility & Rent", "Cloud & Licences",
  "Travel & Conveyance", "Recruitment & Training", "Marketing", "Professional Fees",
] as const;

export type ExpenseRow = {
  fy: string;
  monthIndex: number;
  head: string;
  costCentre: string;
  amount: number;
  budget: number;
};

const COST_CENTRES: Record<string, string> = {
  "Salaries & Wages": "People",
  "Statutory Contributions": "People",
  "Facility & Rent": "Administration",
  "Cloud & Licences": "Technology",
  "Travel & Conveyance": "Operations",
  "Recruitment & Training": "Human Resources",
  Marketing: "Growth",
  "Professional Fees": "Finance",
};

function buildExpenses(): ExpenseRow[] {
  const rows: ExpenseRow[] = [];
  FINANCIAL_YEARS.forEach((fy, fyIdx) => {
    const rand = seededRandom(541 + fyIdx * 17);
    EXPENSE_HEADS.forEach((head, hi) => {
      for (let m = 0; m < 12; m++) {
        const base = hi === 0 ? 5_600_000 : 380_000 + hi * 145_000;
        const budget = Math.round((base * (1 + fyIdx * 0.09)) / 1000) * 1000;
        const amount = Math.round((budget * (0.82 + rand() * 0.3)) / 1000) * 1000;
        rows.push({ fy, monthIndex: m, head, costCentre: COST_CENTRES[head] ?? "General", amount, budget });
      }
    });
  });
  return rows;
}

export const EXPENSE_ROWS: ExpenseRow[] = buildExpenses();

export const revenueFor = (fy: string) => REVENUE_ROWS.filter((r) => r.fy === fy);
export const expensesFor = (fy: string) => EXPENSE_ROWS.filter((r) => r.fy === fy);

export const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);