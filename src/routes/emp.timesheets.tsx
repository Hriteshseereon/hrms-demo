import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Clock3, Plus, Trash2, CalendarDays, Download, TrendingUp, AlarmClock, Zap, Copy } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { useCurrentEmployee } from "@/lib/emp-session";
import {
  timesheetStore, timesheetFormatStore, addTimesheetEntry, hoursBetween, TASK_STATUSES,
} from "@/lib/timesheet-data";
import { exportReportPdf, exportCsv } from "@/lib/export-utils";

export const Route = createFileRoute("/emp/timesheets")({
  head: () => ({ meta: [
    { title: "My Timesheets — SeerHR" },
    { name: "description", content: "Log multiple tasks a day, or pick the days of the week and fill them in one go." },
    { property: "og:title", content: "My Timesheets — SeerHR" },
    { property: "og:description", content: "Fill and submit your timesheet entries for approval." },
  ]}),
  component: EmpTimesheets,
});

const badgeFor = (s: string) =>
  s === "Approved" ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
    : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]";

type TaskRow = {
  key: string;
  task: string;
  description: string;
  start: string;
  end: string;
  manualHours: string;
  taskStatus: string;
};

const newTask = (): TaskRow => ({
  key: Math.random().toString(36).slice(2),
  task: "", description: "", start: "", end: "", manualHours: "", taskStatus: "In Progress",
});

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Contracted hours a day — anything above is overtime, anything below is short hours. */
const CONTRACTED_HOURS = 8;

const dayVerdict = (hours: number) =>
  hours >= CONTRACTED_HOURS + 0.5 ? "Overtime"
    : hours >= CONTRACTED_HOURS - 0.5 ? "Full day"
    : hours > 0 ? "Short hours" : "Not logged";

const verdictTone = (v: string) =>
  v === "Overtime" ? "border-primary/30 bg-primary/10 text-primary"
    : v === "Full day" ? "border-primary/30 bg-primary/10 text-primary"
    : v === "Short hours" ? "border-destructive/30 bg-destructive/10 text-destructive"
    : "border-border bg-muted text-muted-foreground";

/** Monday-based week containing `iso`. */
function weekDays(iso: string) {
  if (!iso) return [];
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return [];
  const shift = (d.getDay() + 6) % 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - shift);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return { iso: day.toISOString().slice(0, 10), label: DAY_LABELS[i] };
  });
}

function EmpTimesheets() {
  const me = useCurrentEmployee();
  const all = timesheetStore.use();
  const formats = timesheetFormatStore.use().filter((f) => f.active);
  const mine = useMemo(() => all.filter((t) => t.empId === me.id), [all, me.id]);

  const [open, setOpen] = useState(false);
  const [formatName, setFormatName] = useState(formats[0]?.name ?? "");
  const format = formats.find((f) => f.name === formatName) ?? formats[0];
  const isWeekly = format?.frequency !== "Daily";

  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [weekOf, setWeekOf] = useState(today);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [tasksByDay, setTasksByDay] = useState<Record<string, TaskRow[]>>({ [today]: [newTask()] });

  const days = weekDays(weekOf);
  const activeDays = isWeekly ? selectedDays : date ? [date] : [];

  const shows = (f: string) => !format || format.fields.includes(f);
  const hoursOf = (t: TaskRow) =>
    shows("Start Time") && shows("End Time") ? hoursBetween(t.start, t.end) : Number(t.manualHours || 0);

  const rowsFor = (day: string) => tasksByDay[day] ?? [];
  const setRows = (day: string, fn: (p: TaskRow[]) => TaskRow[]) =>
    setTasksByDay((p) => ({ ...p, [day]: fn(p[day] ?? [newTask()]) }));
  const patchRow = (day: string, key: string, patch: Partial<TaskRow>) =>
    setRows(day, (rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const toggleDay = (iso: string, on: boolean) => {
    setSelectedDays((p) => (on ? [...p, iso].sort() : p.filter((d) => d !== iso)));
    if (on) setTasksByDay((p) => (p[iso]?.length ? p : { ...p, [iso]: [newTask()] }));
  };

  const filledTasks = activeDays.flatMap((day) =>
    rowsFor(day).filter((t) => t.task.trim() && hoursOf(t) > 0).map((t) => ({ day, t })),
  );

  /* ---------------- Quick fill & copy helpers ---------------- */

  /** Fills every selected day with a standard 09:30 – 18:30 working day. */
  function quickFill() {
    if (!activeDays.length) return;
    setTasksByDay((p) => {
      const next = { ...p };
      activeDays.forEach((day) => {
        next[day] = [{
          ...newTask(),
          task: "General delivery work",
          description: "Standard working day — project delivery and reviews.",
          start: "09:30", end: "18:30", manualHours: "8", taskStatus: "In Progress",
        }];
      });
      return next;
    });
    toast.success(`Quick filled ${activeDays.length} day(s) with a standard ${CONTRACTED_HOURS} h day`);
  }

  /** Copies the tasks from the most recent submitted timesheet into every selected day. */
  function copyLast() {
    const latestDate = mine.map((t) => t.date).sort().at(-1);
    const source = mine.filter((t) => t.date === latestDate);
    if (!source.length || !activeDays.length) {
      toast.error("No previous timesheet to copy from");
      return;
    }
    setTasksByDay((p) => {
      const next = { ...p };
      activeDays.forEach((day) => {
        next[day] = source.map((s) => ({
          ...newTask(),
          task: s.task, description: s.description,
          start: s.start, end: s.end,
          manualHours: String(s.hours), taskStatus: s.taskStatus,
        }));
      });
      return next;
    });
    toast.success(`Copied ${source.length} task(s) from ${latestDate} into ${activeDays.length} day(s)`);
  }

  const totalNewHours = filledTasks.reduce((s, x) => s + hoursOf(x.t), 0);
  const valid = activeDays.length > 0 && filledTasks.length > 0;

  function submit() {
    filledTasks.forEach(({ day, t }) => {
      addTimesheetEntry({
        empId: me.id, employee: me.name, format: format?.name ?? "Default",
        date: day, task: t.task.trim(), description: t.description.trim(),
        start: shows("Start Time") ? t.start : "", end: shows("End Time") ? t.end : "",
        hours: hoursOf(t), taskStatus: t.taskStatus, status: "Submitted", remarks: "",
      });
    });
    toast.success(`${filledTasks.length} task${filledTasks.length > 1 ? "s" : ""} submitted across ${activeDays.length} day${activeDays.length > 1 ? "s" : ""}`);
    setOpen(false);
    setSelectedDays([]);
    setTasksByDay({ [today]: [newTask()] });
  }

  const totalHours = mine.reduce((s, t) => s + t.hours, 0);
  const hoursByDay = useMemo(() => {
    const m = new Map<string, number>();
    mine.forEach((t) => m.set(t.date, (m.get(t.date) ?? 0) + t.hours));
    return m;
  }, [mine]);
  const overtimeHours = [...hoursByDay.values()].reduce((s, h) => s + Math.max(0, h - CONTRACTED_HOURS), 0);
  const shortHours = [...hoursByDay.values()].reduce((s, h) => s + Math.max(0, CONTRACTED_HOURS - h), 0);

  const historyCols = ["Date", "Day hours", "Verdict", "Task", "Time", "Hours", "Task status", "Approval"];
  const historyRows = mine
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) => {
      const dh = hoursByDay.get(t.date) ?? 0;
      return [
        t.date, dh.toFixed(2), dayVerdict(dh), t.task,
        t.start && t.end ? `${t.start} - ${t.end}` : "-",
        String(t.hours), t.taskStatus, t.status,
      ];
    });
  const grouped = useMemo(() => {
    const map = new Map<string, typeof mine>();
    mine.forEach((t) => map.set(t.date, [...(map.get(t.date) ?? []), t]));
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [mine]);

  function DayEditor({ day, label }: { day: string; label?: string }) {
    const rows = rowsFor(day);
    const dayHours = rows.reduce((s, t) => s + hoursOf(t), 0);
    return (
      <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" /> {label ? `${label} · ` : ""}{day}
          </div>
          <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{dayHours.toFixed(2)} hrs</Badge>
        </div>
        {rows.map((t, i) => (
          <div key={t.key} className="rounded-lg border border-border bg-background p-3 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium text-muted-foreground">Task {i + 1}</div>
              {rows.length > 1 && (
                <Button variant="ghost" size="sm" onClick={() => setRows(day, (p) => p.filter((r) => r.key !== t.key))}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-muted-foreground">Task name <span className="text-destructive">*</span></Label>
                <Input value={t.task} onChange={(e) => patchRow(day, t.key, { task: e.target.value })} placeholder="e.g. Billing revamp — API layer" />
              </div>
              {shows("Description") && (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground">Description</Label>
                  <Textarea rows={2} value={t.description} onChange={(e) => patchRow(day, t.key, { description: e.target.value })} />
                </div>
              )}
              {shows("Start Time") && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Start time</Label>
                  <Input type="time" value={t.start} onChange={(e) => patchRow(day, t.key, { start: e.target.value })} />
                </div>
              )}
              {shows("End Time") && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">End time</Label>
                  <Input type="time" value={t.end} onChange={(e) => patchRow(day, t.key, { end: e.target.value })} />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Hours</Label>
                {shows("Start Time") && shows("End Time") ? (
                  <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm">
                    <span className="font-semibold">{hoursOf(t)}</span> hours (auto)
                  </div>
                ) : (
                  <Input type="number" step="0.25" value={t.manualHours}
                    onChange={(e) => patchRow(day, t.key, { manualHours: e.target.value })} placeholder="8" />
                )}
              </div>
              {shows("Status") && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Task status</Label>
                  <Select value={t.taskStatus} onValueChange={(v) => patchRow(day, t.key, { taskStatus: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setRows(day, (p) => [...p, newTask()])}>
          <Plus className="h-4 w-4" /> Add another task
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Clock3 className="h-6 w-6 text-primary" /> My Timesheets</h1>
          <p className="text-sm text-muted-foreground mt-1">Log as many tasks as you need per day. Weekly formats let you pick the days first, then fill each one.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> Fill Timesheet</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-3xl max-h-[88vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Fill timesheet</DialogTitle>
              <DialogDescription>Fields follow the {format?.name ?? "default"} format configured by HR.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Timesheet format</Label>
                  <Select value={formatName} onValueChange={setFormatName}>
                    <SelectTrigger><SelectValue placeholder="Select format" /></SelectTrigger>
                    <SelectContent>{formats.map((f) => <SelectItem key={f.id} value={f.name}>{f.name} · {f.frequency}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                {isWeekly ? (
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Week of</Label>
                    <Input type="date" value={weekOf} onChange={(e) => { setWeekOf(e.target.value); setSelectedDays([]); }} />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Date <span className="text-destructive">*</span></Label>
                    <Input type="date" value={date} onChange={(e) => {
                      setDate(e.target.value);
                      setTasksByDay((p) => (p[e.target.value] ? p : { ...p, [e.target.value]: [newTask()] }));
                    }} />
                  </div>
                )}
              </div>

              {isWeekly && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Select the days you are filling</Label>
                  <div className="grid gap-2 sm:grid-cols-4 rounded-lg border border-border bg-muted/30 p-3">
                    {days.map((d) => (
                      <label key={d.iso} className="flex items-center gap-2 text-sm cursor-pointer">
                        <Checkbox checked={selectedDays.includes(d.iso)} onCheckedChange={(v) => toggleDay(d.iso, !!v)} />
                        <span>{d.label} <span className="text-xs text-muted-foreground">{d.iso.slice(5)}</span></span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 p-3">
                <span className="text-xs font-medium text-muted-foreground">Shortcuts</span>
                <Button variant="outline" size="sm" disabled={!activeDays.length} onClick={quickFill}>
                  <Zap className="h-4 w-4" /> Quick Fill ({CONTRACTED_HOURS} h/day)
                </Button>
                <Button variant="outline" size="sm" disabled={!activeDays.length || !mine.length} onClick={copyLast}>
                  <Copy className="h-4 w-4" /> Copy Last Timesheet
                </Button>
                <span className="text-xs text-muted-foreground">
                  Applies to every selected day — edit any row afterwards.
                </span>
              </div>

              {activeDays.length === 0 && (
                <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  Select at least one day of the week to start adding tasks.
                </div>
              )}

              <div className="space-y-4">
                {activeDays.map((d) => (
                  <DayEditor key={d} day={d} label={days.find((x) => x.iso === d)?.label} />
                ))}
              </div>

              {filledTasks.length > 0 && (
                <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                  Submitting <span className="font-semibold">{filledTasks.length}</span> task(s) across{" "}
                  <span className="font-semibold">{activeDays.length}</span> day(s) ·{" "}
                  <span className="font-semibold">{totalNewHours.toFixed(2)}</span> hours total
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>Submit timesheet</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Entries logged", value: String(mine.length) },
          { label: "Total hours", value: totalHours.toFixed(2) },
          { label: "Overtime", value: `${overtimeHours.toFixed(2)} h` },
          { label: "Short hours", value: `${shortHours.toFixed(2)} h` },
          { label: "Awaiting approval", value: String(mine.filter((t) => t.status === "Submitted").length) },
        ].map((s) => (
          <Card key={s.label} className="shadow-card"><CardContent className="p-4">
            <div className="text-xs text-muted-foreground">{s.label}</div>
            <div className="text-xl font-bold">{s.value}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-center gap-2">
        <div className="text-sm font-semibold">Timesheet history</div>
        <span className="text-xs text-muted-foreground">
          Contracted {CONTRACTED_HOURS} h/day · overtime and short hours are flagged per day
        </span>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" disabled={!mine.length} onClick={() => {
            exportCsv(`${me.id}-timesheets`, historyCols, historyRows);
            toast.success("Timesheet history exported as CSV");
          }}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button size="sm" variant="outline" disabled={!mine.length} onClick={() => {
            const ok = exportReportPdf({
              title: "My Timesheet History",
              subtitle: `${me.name} · ${me.id}`,
              summary: [
                { label: "Entries", value: String(mine.length) },
                { label: "Total hours", value: totalHours.toFixed(2) },
                { label: "Overtime", value: `${overtimeHours.toFixed(2)} h` },
                { label: "Short hours", value: `${shortHours.toFixed(2)} h` },
              ],
              columns: historyCols,
              rows: historyRows,
            });
            toast[ok ? "success" : "error"](ok ? "Timesheet history ready — save as PDF" : "Allow pop-ups to download");
          }}>
            <Download className="h-4 w-4" /> PDF
          </Button>
        </div>
      </CardContent></Card>

      <div className="space-y-4">
        {grouped.map(([day, entries]) => (
          <Card key={day} className="shadow-card overflow-hidden">
            <CardContent className="p-4 border-b border-border flex items-center justify-between">
              <div className="font-semibold flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" /> {day}</div>
              {(() => {
                const dh = entries.reduce((s, t) => s + t.hours, 0);
                const v = dayVerdict(dh);
                return (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                      {entries.length} task(s) · {dh.toFixed(2)} hrs
                    </Badge>
                    <Badge variant="outline" className={verdictTone(v)}>
                      {v === "Overtime" ? <TrendingUp className="mr-1 h-3 w-3" /> : v === "Short hours" ? <AlarmClock className="mr-1 h-3 w-3" /> : null}
                      {v}
                      {v === "Overtime" && ` +${(dh - CONTRACTED_HOURS).toFixed(2)} h`}
                      {v === "Short hours" && ` -${(CONTRACTED_HOURS - dh).toFixed(2)} h`}
                    </Badge>
                  </div>
                );
              })()}
            </CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left">Task</th><th className="p-3 text-left">Time</th>
                    <th className="p-3 text-right">Hours</th><th className="p-3 text-left">Task status</th>
                    <th className="p-3 text-left">Approval</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {entries.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/30 align-top">
                      <td className="p-3 font-medium">{t.task}<div className="text-xs font-normal text-muted-foreground">{t.description}</div></td>
                      <td className="p-3 text-muted-foreground">{t.start && t.end ? `${t.start} – ${t.end}` : "—"}</td>
                      <td className="p-3 text-right font-semibold">{t.hours}</td>
                      <td className="p-3 text-muted-foreground">{t.taskStatus}</td>
                      <td className="p-3">
                        <Badge variant="outline" className={badgeFor(t.status)}>{t.status}</Badge>
                        {t.remarks && <div className="text-xs text-muted-foreground mt-1">{t.remarks}</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
        {grouped.length === 0 && (
          <Card className="shadow-card"><CardContent className="p-10 text-center text-muted-foreground">
            No timesheet entries yet — use “Fill Timesheet” to log your day.
          </CardContent></Card>
        )}
      </div>
    </div>
  );
}
