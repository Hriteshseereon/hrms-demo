// ---------------------------------------------------------------------------
// Self-service attendance marking: manual punches (timestamped in the browser)
// and simulated biometric / geofenced device punches. UI-only.
// ---------------------------------------------------------------------------
import { createPersistentStore } from "@/lib/persist";

export type PunchSource = "Manual" | "Biometric" | "Geofence";

export type Punch = {
  id: string;
  empId: string;
  employee: string;
  date: string;
  inAt: string;
  outAt: string;
  source: PunchSource;
  location: string;
  note: string;
};

export const SHIFT_HOURS = 8;
export const HALF_DAY_HOURS = 4;

export const punchStore = createPersistentStore<Punch[]>("seereon.attendance.punches", []);
export const usePunches = () => punchStore.use();

const stamp = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export const todayIso = () => new Date().toISOString().slice(0, 10);

export const punchesOf = (rows: Punch[], empId: string) =>
  rows.filter((r) => r.empId === empId).sort((a, b) => b.date.localeCompare(a.date));

export const openPunch = (rows: Punch[], empId: string) =>
  rows.find((r) => r.empId === empId && !r.outAt) ?? null;

export function markIn(input: {
  empId: string; employee: string; source: PunchSource; location: string; note?: string;
}): Punch | null {
  if (openPunch(punchStore.get(), input.empId)) return null;
  const rec: Punch = {
    id: `PCH-${Date.now().toString(36).toUpperCase()}`,
    empId: input.empId,
    employee: input.employee,
    date: todayIso(),
    inAt: stamp(),
    outAt: "",
    source: input.source,
    location: input.location,
    note: input.note ?? "",
  };
  punchStore.set((p) => [rec, ...p]);
  return rec;
}

export function markOut(empId: string): Punch | null {
  const open = openPunch(punchStore.get(), empId);
  if (!open) return null;
  const closed = { ...open, outAt: stamp() };
  punchStore.set((p) => p.map((r) => (r.id === open.id ? closed : r)));
  return closed;
}

export const deletePunch = (id: string) =>
  punchStore.set((p) => p.filter((r) => r.id !== id));

export function punchHours(p: Punch) {
  if (!p.inAt || !p.outAt) return 0;
  const [ih, im] = p.inAt.split(":").map(Number);
  const [oh, om] = p.outAt.split(":").map(Number);
  let mins = oh * 60 + om - (ih * 60 + im);
  if (mins < 0) mins += 24 * 60;
  return Math.round((mins / 60) * 100) / 100;
}

export type PunchVerdict = "In progress" | "Overtime" | "Full Day" | "Short Hours" | "Half Day";

export function punchVerdict(p: Punch): PunchVerdict {
  if (!p.outAt) return "In progress";
  const h = punchHours(p);
  if (h >= SHIFT_HOURS + 0.5) return "Overtime";
  if (h >= SHIFT_HOURS - 0.5) return "Full Day";
  if (h >= HALF_DAY_HOURS) return "Short Hours";
  return "Half Day";
}

/** Totals for a set of punches — worked, overtime and short hours. */
export function punchTotals(rows: Punch[]) {
  const done = rows.filter((r) => r.outAt);
  const worked = done.reduce((s, r) => s + punchHours(r), 0);
  const overtime = done.reduce((s, r) => s + Math.max(0, punchHours(r) - SHIFT_HOURS), 0);
  const short = done.reduce((s, r) => s + Math.max(0, SHIFT_HOURS - punchHours(r)), 0);
  return {
    days: done.length,
    worked: Math.round(worked * 100) / 100,
    overtime: Math.round(overtime * 100) / 100,
    short: Math.round(short * 100) / 100,
    avg: done.length ? Math.round((worked / done.length) * 100) / 100 : 0,
  };
}

export const BIOMETRIC_DEVICES = [
  { id: "BIO-BLR-01", name: "Bengaluru HQ — Main Turnstile", location: "Bengaluru HQ · Lobby" },
  { id: "BIO-BLR-02", name: "Bengaluru HQ — 4th Floor", location: "Bengaluru HQ · Engineering Bay" },
  { id: "BIO-MUM-01", name: "Mumbai BKC — Reception", location: "Mumbai BKC" },
  { id: "BIO-PUN-01", name: "Pune Delivery Centre", location: "Pune" },
];
