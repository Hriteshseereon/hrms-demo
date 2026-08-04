// Acknowledgement tracking for circulars, notices, announcements and events.
import { createStore } from "@/lib/store";
import { EMPLOYEES } from "@/lib/employee-directory";

export type Acknowledgement = {
  id: string;
  announcementId: string;
  empId: string;
  employee: string;
  acknowledgedAt: string;
  notifiedHr: boolean;
};

export const ackStore = createStore<Acknowledgement[]>([
  { id: "ACK-001", announcementId: "ANN-7002", empId: "SRN-0143", employee: "Vikram Iyer", acknowledgedAt: "2026-07-21 09:14", notifiedHr: true },
  { id: "ACK-002", announcementId: "ANN-7002", empId: "SRN-0144", employee: "Priya Nair", acknowledgedAt: "2026-07-21 10:02", notifiedHr: true },
  { id: "ACK-003", announcementId: "ANN-7004", empId: "SRN-0142", employee: "Ananya Sharma", acknowledgedAt: "2026-07-02 16:41", notifiedHr: true },
]);

const stamp = () => new Date().toISOString().slice(0, 16).replace("T", " ");

export function acknowledge(announcementId: string, empId: string, employee: string) {
  const existing = ackStore.get().find((a) => a.announcementId === announcementId && a.empId === empId);
  if (existing) return existing;
  const rec: Acknowledgement = {
    id: `ACK-${String(ackStore.get().length + 1).padStart(3, "0")}`,
    announcementId, empId, employee, acknowledgedAt: stamp(),
    // UI-only prototype: the email to HR/Admin is recorded as dispatched.
    notifiedHr: true,
  };
  ackStore.set((p) => [rec, ...p]);
  return rec;
}

export const hasAcknowledged = (announcementId: string, empId: string, acks: Acknowledgement[]) =>
  acks.some((a) => a.announcementId === announcementId && a.empId === empId);

export type AckRollup = {
  acknowledged: Acknowledgement[];
  pending: { empId: string; employee: string }[];
  overdue: { empId: string; employee: string }[];
};

export function rollup(announcementId: string, dueDate: string, acks: Acknowledgement[]): AckRollup {
  const done = acks.filter((a) => a.announcementId === announcementId);
  const pendingEmps = EMPLOYEES.filter((e) => !done.some((a) => a.empId === e.id))
    .map((e) => ({ empId: e.id, employee: e.name }));
  const isOverdue = dueDate < new Date().toISOString().slice(0, 10);
  return {
    acknowledged: done,
    pending: isOverdue ? [] : pendingEmps,
    overdue: isOverdue ? pendingEmps : [],
  };
}

export const useAcks = () => ackStore.use();
