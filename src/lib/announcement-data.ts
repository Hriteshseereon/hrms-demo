export const ANNOUNCEMENT_TYPES = ["Announcement", "Notice", "Event", "Circular"] as const;
export type AnnType = (typeof ANNOUNCEMENT_TYPES)[number];

export type Announcement = {
  id: string;
  type: AnnType;
  subject: string;
  description: string;
  from: string;
  to: string;
  document?: string;
};

export const ANNOUNCEMENTS: Announcement[] = [
  { id: "ANN-7001", type: "Announcement", subject: "Q3 All-Hands on 5th August", description: "Company-wide all-hands covering results, roadmap and awards. Attendance is mandatory for all Bengaluru staff.", from: "2026-07-25", to: "2026-08-05" },
  { id: "ANN-7002", type: "Notice", subject: "Revised office access timings", description: "Badge access is restricted between 22:00 and 06:00 starting this month.", from: "2026-07-20", to: "2026-08-20", document: "access-policy.pdf" },
  { id: "ANN-7003", type: "Event", subject: "Independence Day celebration", description: "Flag hoisting at 08:30 followed by cultural programmes in the atrium.", from: "2026-08-15", to: "2026-08-15" },
  { id: "ANN-7004", type: "Circular", subject: "Updated travel reimbursement limits", description: "New per-diem and hotel limits applicable to all domestic travel.", from: "2026-07-01", to: "2026-12-31", document: "travel-circular.pdf" },
];

export const ANNOUNCEMENT_TONE: Record<AnnType, string> = {
  Announcement: "border-primary/30 bg-primary/10 text-primary",
  Notice: "border-destructive/30 bg-destructive/10 text-destructive",
  Event: "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  Circular: "border-border bg-muted text-muted-foreground",
};
