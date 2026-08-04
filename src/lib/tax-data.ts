// Tax & compliance — Form 16 / Form 12BB document records (UI-only).
import { createStore, nextId } from "@/lib/store";

export const FINANCIAL_YEARS = ["FY 2026-27", "FY 2025-26", "FY 2024-25", "FY 2023-24"];
export const TAX_FORM_TYPES = ["Form 16", "Form 12BB"] as const;
export type TaxFormType = (typeof TAX_FORM_TYPES)[number];
export const TAX_DOC_STATUSES = ["Generated", "Uploaded", "Pending", "Verified"] as const;
export type TaxDocStatus = (typeof TAX_DOC_STATUSES)[number];

export type TaxDocument = {
  id: string;
  empId: string;
  employee: string;
  form: TaxFormType;
  fy: string;
  quarter: string;
  fileName: string;
  grossSalary: string;
  taxDeducted: string;
  status: TaxDocStatus;
  issuedOn: string;
  source: "Generated" | "Uploaded";
  history: { at: string; by: string; action: string }[];
};

export const taxDocStore = createStore<TaxDocument[]>([
  {
    id: "TAX-001", empId: "SRN-0142", employee: "Ananya Sharma", form: "Form 16", fy: "FY 2025-26",
    quarter: "Annual", fileName: "form16-ananya-fy2526.pdf", grossSalary: "₹ 24,80,000", taxDeducted: "₹ 3,12,400",
    status: "Generated", issuedOn: "2026-06-15", source: "Generated",
    history: [{ at: "2026-06-15", by: "Payroll Bot", action: "Generated from payroll register" }],
  },
  {
    id: "TAX-002", empId: "SRN-0142", employee: "Ananya Sharma", form: "Form 12BB", fy: "FY 2026-27",
    quarter: "Annual", fileName: "form12bb-ananya-fy2627.pdf", grossSalary: "—", taxDeducted: "—",
    status: "Uploaded", issuedOn: "2026-05-04", source: "Uploaded",
    history: [{ at: "2026-05-04", by: "Ananya Sharma", action: "Investment declaration uploaded" }],
  },
  {
    id: "TAX-003", empId: "SRN-0143", employee: "Vikram Iyer", form: "Form 16", fy: "FY 2025-26",
    quarter: "Annual", fileName: "form16-vikram-fy2526.pdf", grossSalary: "₹ 18,20,000", taxDeducted: "₹ 1,94,600",
    status: "Verified", issuedOn: "2026-06-15", source: "Generated",
    history: [
      { at: "2026-06-15", by: "Payroll Bot", action: "Generated from payroll register" },
      { at: "2026-06-18", by: "Rohit Deshmukh", action: "Verified against TDS challan" },
    ],
  },
  {
    id: "TAX-004", empId: "SRN-0145", employee: "Rohit Deshmukh", form: "Form 16", fy: "FY 2024-25",
    quarter: "Annual", fileName: "form16-rohit-fy2425.pdf", grossSalary: "₹ 15,60,000", taxDeducted: "₹ 1,40,200",
    status: "Generated", issuedOn: "2025-06-20", source: "Generated",
    history: [{ at: "2025-06-20", by: "Payroll Bot", action: "Generated from payroll register" }],
  },
]);

const today = () => new Date().toISOString().slice(0, 10);

export function addTaxDocument(d: Omit<TaxDocument, "id" | "history"> & { by: string }) {
  const { by, ...rest } = d;
  taxDocStore.set((p) => [
    {
      ...rest,
      id: nextId("TAX", p.length),
      history: [{ at: today(), by, action: `${rest.source} · ${rest.form} for ${rest.fy}` }],
    },
    ...p,
  ]);
}

export function logTaxAction(id: string, by: string, action: string) {
  taxDocStore.set((p) =>
    p.map((d) => (d.id === id ? { ...d, history: [{ at: today(), by, action }, ...d.history] } : d)),
  );
}

export const taxTone = (s: TaxDocStatus) =>
  s === "Verified" || s === "Generated"
    ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Uploaded"
      ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : "border-border bg-muted text-muted-foreground";

export const useTaxDocs = () => taxDocStore.use();
