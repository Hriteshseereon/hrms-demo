// HR Business Partner assignment: every employee has an HR partner who owns
// their HR-side approvals (leave escalations, reimbursements, exits, cases).
import { createStore } from "@/lib/store";
import { EMPLOYEES } from "@/lib/employee-directory";
import { SEEREON_USERS, HR_PARTNERS } from "@/lib/auth-session";

/** empId -> HR partner empId */
const SEED: Record<string, string> = Object.fromEntries(
  SEEREON_USERS.filter((u) => u.hrPartnerId).map((u) => [u.id, u.hrPartnerId as string]),
);

// Legacy directory records default to the Engineering / Ops HR partners.
const LEGACY_DEFAULT: Record<string, string> = Object.fromEntries(
  EMPLOYEES.filter((e) => !SEED[e.id]).map((e) => [
    e.id,
    e.dept === "Engineering" || e.dept === "Technology" ? "SRN-0012" : "SRN-0013",
  ]),
);

export const hrPartnerStore = createStore<Record<string, string>>({ ...LEGACY_DEFAULT, ...SEED });

export const useHrPartnerMap = () => hrPartnerStore.use();

export const setHrPartner = (empId: string, partnerId: string) =>
  hrPartnerStore.set((p) => ({ ...p, [empId]: partnerId }));

/** Selectable HR partners for the Add / Edit Employee form. */
export const hrPartnerOptions = () =>
  HR_PARTNERS.map((u) => ({ id: u.id, name: u.name, designation: u.designation }));

export const hrPartnerIdOf = (empId: string) => hrPartnerStore.get()[empId] ?? null;

export const hrPartnerNameOf = (map: Record<string, string>, empId: string) =>
  EMPLOYEES.find((e) => e.id === map[empId])?.name ??
  SEEREON_USERS.find((u) => u.id === map[empId])?.name ??
  "—";

/** Everyone this HR partner is responsible for. */
export const employeesOfPartner = (map: Record<string, string>, partnerId: string) =>
  EMPLOYEES.filter((e) => map[e.id] === partnerId);
