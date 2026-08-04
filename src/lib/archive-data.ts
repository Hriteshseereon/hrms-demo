// ---------------------------------------------------------------------------
// System-wide Archive: any module can archive a record instead of hard-deleting
// it. Archived records are auto-purged after a configurable number of days.
// UI-only — persisted in localStorage.
// ---------------------------------------------------------------------------
import { createPersistentStore } from "@/lib/persist";
import { getCurrentUser } from "@/lib/auth-session";

export const ARCHIVE_MODULES = [
  "Employees", "Leave", "Attendance", "Timesheets", "Claims & Insurance",
  "Payroll", "Tasks", "Goals", "Performance", "Support Tickets",
  "Announcements", "Recruitment", "Exit Management", "Master Data", "Reports",
] as const;
export type ArchiveModule = (typeof ARCHIVE_MODULES)[number] | string;

export type ArchivedRecord = {
  id: string;
  module: ArchiveModule;
  recordId: string;
  title: string;
  summary: string;
  archivedOn: string;
  archivedBy: string;
  reason: string;
  /** Original row, so a restore can put it back. */
  payload: unknown;
};

export type ArchiveConfig = {
  autoDeleteEnabled: boolean;
  autoDeleteDays: number;
  notifyBeforeDays: number;
};

export const archiveConfigStore = createPersistentStore<ArchiveConfig>("seereon.archive.config", {
  autoDeleteEnabled: true,
  autoDeleteDays: 30,
  notifyBeforeDays: 5,
});

export const archiveStore = createPersistentStore<ArchivedRecord[]>("seereon.archive.records", []);

export const useArchive = () => archiveStore.use();
export const useArchiveConfig = () => archiveConfigStore.use();

export const setArchiveConfig = (patch: Partial<ArchiveConfig>) =>
  archiveConfigStore.set((c) => ({ ...c, ...patch }));

const now = () => new Date().toISOString();

/** Move a record into the archive. Returns the archive entry. */
export function archiveRecord(input: {
  module: ArchiveModule;
  recordId: string;
  title: string;
  summary?: string;
  reason?: string;
  payload?: unknown;
}) {
  const entry: ArchivedRecord = {
    id: `ARC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    module: input.module,
    recordId: input.recordId,
    title: input.title,
    summary: input.summary ?? "",
    archivedOn: now(),
    archivedBy: getCurrentUser().name,
    reason: input.reason ?? "Deleted by user",
    payload: input.payload ?? null,
  };
  archiveStore.set((p) => [entry, ...p]);
  return entry;
}

/** Remove from the archive and hand the payload back to the caller. */
export function restoreRecord(id: string): ArchivedRecord | null {
  const found = archiveStore.get().find((r) => r.id === id) ?? null;
  if (found) archiveStore.set((p) => p.filter((r) => r.id !== id));
  return found;
}

export const purgeRecord = (id: string) =>
  archiveStore.set((p) => p.filter((r) => r.id !== id));

export const purgeAll = (module?: ArchiveModule) =>
  archiveStore.set((p) => (module ? p.filter((r) => r.module !== module) : []));

export function daysArchived(rec: ArchivedRecord) {
  const ms = Date.now() - new Date(rec.archivedOn).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

export function daysUntilPurge(rec: ArchivedRecord, cfg: ArchiveConfig) {
  if (!cfg.autoDeleteEnabled) return Infinity;
  return cfg.autoDeleteDays - daysArchived(rec);
}

/** Drop everything past the retention window. Called when the archive screen opens. */
export function purgeExpired() {
  const cfg = archiveConfigStore.get();
  if (!cfg.autoDeleteEnabled) return 0;
  const before = archiveStore.get().length;
  archiveStore.set((p) => p.filter((r) => daysArchived(r) < cfg.autoDeleteDays));
  return before - archiveStore.get().length;
}
