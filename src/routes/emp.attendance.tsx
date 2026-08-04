import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Clock, TrendingUp, AlarmClock, CalendarCheck2, LogIn, LogOut, Fingerprint, MapPin, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getEmployeeProfile } from "@/lib/employee-directory";
import { useCurrentEmployee } from "@/lib/emp-session";
import { ATTENDANCE, ATTENDANCE_MONTH, type PalStatus } from "@/lib/attendance-data";
import {
  BIOMETRIC_DEVICES, deletePunch, markIn, markOut, openPunch, punchHours,
  punchTotals, punchVerdict, punchesOf, usePunches, type PunchSource,
} from "@/lib/attendance-self";
import { exportReportPdf, exportCsv } from "@/lib/export-utils";

export const Route = createFileRoute("/emp/attendance")({
  head: () => ({ meta: [
    { title: "My Attendance — SeerHR Employee Portal" },
    { name: "description", content: "Your daily present/absent/leave register with work hours, overtime and short-hour summaries." },
    { property: "og:title", content: "My Attendance — SeerHR Employee Portal" },
    { property: "og:description", content: "Daily attendance register, work hours and overtime for employees." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpAttendance,
});

const palTone: Record<PalStatus, string> = {
  P: "bg-primary/10 text-primary border-primary/30",
  A: "bg-destructive/10 text-destructive border-destructive/30",
  L: "bg-gold/15 text-[oklch(0.35_0.08_85)] border-gold/40",
};
const palLabel: Record<PalStatus, string> = { P: "Present", A: "Absent", L: "Leave" };

const verdictTone = (v: string) =>
  v === "Overtime" ? "border-primary/30 bg-primary/10 text-primary"
    : v === "Full Day" ? "border-primary/30 bg-primary/10 text-primary"
    : v === "In progress" ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
    : "border-destructive/30 bg-destructive/10 text-destructive";

function MarkAttendanceCard() {
  const me = useCurrentEmployee();
  const rows = usePunches();
  const mine = punchesOf(rows, me.id);
  const open = openPunch(rows, me.id);
  const totals = punchTotals(mine);

  const [source, setSource] = useState<PunchSource>("Manual");
  const [device, setDevice] = useState(BIOMETRIC_DEVICES[0].id);
  const [note, setNote] = useState("");

  const dev = BIOMETRIC_DEVICES.find((d) => d.id === device) ?? BIOMETRIC_DEVICES[0];
  const location = source === "Manual" ? "Self-marked · Web portal" : dev.location;

  const punchRows = mine.map((p) => [
    p.date, p.inAt, p.outAt || "—", `${punchHours(p)}`, p.source, p.location, punchVerdict(p), p.note || "—",
  ]);
  const punchCols = ["Date", "In", "Out", "Hours", "Source", "Location", "Verdict", "Note"];

  return (
    <>
      <Card className="shadow-card border-primary/20">
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold flex items-center gap-2"><Fingerprint className="h-4 w-4 text-primary" /> Mark attendance</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Punch in manually from the portal, or record a biometric / geofenced device punch. Hours, overtime and
                short hours are computed the moment you punch out.
              </p>
            </div>
            <Badge variant="outline" className={open ? "border-primary/30 bg-primary/10 text-primary" : ""}>
              {open ? `Punched in at ${open.inAt}` : "Not punched in"}
            </Badge>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Marking mode</Label>
              <Select value={source} onValueChange={(v) => setSource(v as PunchSource)}>
                <SelectTrigger className="w-[210px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manual">Manual — timestamp now</SelectItem>
                  <SelectItem value="Biometric">Biometric device</SelectItem>
                  <SelectItem value="Geofence">Geofenced check-in</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {source !== "Manual" && (
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Device / location</Label>
                <Select value={device} onValueChange={setDevice}>
                  <SelectTrigger className="w-[280px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {BIOMETRIC_DEVICES.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Note (optional)</Label>
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Client visit, WFH…" className="h-9 w-[220px]" />
            </div>
            <Button
              className="bg-gradient-emerald text-white"
              disabled={!!open}
              onClick={() => {
                const rec = markIn({ empId: me.id, employee: me.name, source, location, note });
                toast[rec ? "success" : "error"](rec ? `Punched in at ${rec.inAt} · ${rec.source}` : "You already have an open punch");
                setNote("");
              }}
            >
              <LogIn className="h-4 w-4" /> Punch in
            </Button>
            <Button
              variant="outline"
              disabled={!open}
              onClick={() => {
                const rec = markOut(me.id);
                if (!rec) return toast.error("Nothing to punch out of");
                toast.success(`Punched out at ${rec.outAt} · ${punchHours(rec)} h · ${punchVerdict(rec)}`);
              }}
            >
              <LogOut className="h-4 w-4" /> Punch out
            </Button>
            <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> {location}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ["Days marked", String(totals.days)],
              ["Hours worked", `${totals.worked} h`],
              ["Overtime", `${totals.overtime} h`],
              ["Short hours", `${totals.short} h`],
            ].map(([l, v]) => (
              <div key={l} className="rounded-lg border border-border bg-muted/40 px-3 py-2">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{l}</div>
                <div className="text-lg font-bold">{v}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="p-4 flex flex-wrap items-center gap-2 border-b border-border">
          <div className="font-semibold text-sm">My marked attendance</div>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="outline" disabled={!mine.length} onClick={() => {
              exportCsv(`${me.id}-marked-attendance`, punchCols, punchRows);
              toast.success("Punch log exported as CSV");
            }}>
              <Download className="h-4 w-4" /> CSV
            </Button>
            <Button size="sm" variant="outline" disabled={!mine.length} onClick={() => {
              const ok = exportReportPdf({
                title: "Self-marked Attendance Log",
                subtitle: `${me.name} · ${me.id}`,
                summary: [
                  { label: "Days marked", value: String(totals.days) },
                  { label: "Hours worked", value: `${totals.worked} h` },
                  { label: "Overtime", value: `${totals.overtime} h` },
                  { label: "Short hours", value: `${totals.short} h` },
                ],
                columns: punchCols,
                rows: punchRows,
              });
              toast[ok ? "success" : "error"](ok ? "Punch log ready — save as PDF" : "Allow pop-ups to download");
            }}>
              <Download className="h-4 w-4" /> PDF
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Date</th><th className="p-3 text-left">In</th>
                <th className="p-3 text-left">Out</th><th className="p-3 text-right">Hours</th>
                <th className="p-3 text-left">Source</th><th className="p-3 text-left">Verdict</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {mine.map((p) => (
                <tr key={p.id} className="hover:bg-muted/30">
                  <td className="p-3 font-medium">{p.date}</td>
                  <td className="p-3">{p.inAt}</td>
                  <td className="p-3">{p.outAt || <span className="text-muted-foreground">—</span>}</td>
                  <td className="p-3 text-right font-semibold">{p.outAt ? punchHours(p) : "—"}</td>
                  <td className="p-3 text-muted-foreground">{p.source}<div className="text-xs">{p.location}</div></td>
                  <td className="p-3"><Badge variant="outline" className={verdictTone(punchVerdict(p))}>{punchVerdict(p)}</Badge></td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => {
                      deletePunch(p.id); toast.success("Punch removed");
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {mine.length === 0 && (
                <tr><td colSpan={7} className="p-10 text-center text-muted-foreground">
                  No punches yet — use “Punch in” above to mark today’s attendance.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

function Kpi({ label, value, sub, icon: Icon }: { label: string; value: string; sub?: string; icon: any }) {
  return (
    <Card className="shadow-card"><CardContent className="p-4">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-1.5 text-2xl font-bold tracking-tight">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </CardContent></Card>
  );
}

function EmpAttendance() {
  const me = useCurrentEmployee();
  const p = getEmployeeProfile(me.id);
  const row = ATTENDANCE.find((r) => r.empId === me.id) ?? ATTENDANCE[0];
  const [view, setView] = useState("month");
  const [week, setWeek] = useState("1");

  const days = useMemo(() => {
    const all = Object.entries(row.days).sort(([a], [b]) => a.localeCompare(b));
    if (view === "day") return all.slice(0, 1);
    if (view === "week") {
      const i = (Number(week) - 1) * 7;
      return all.slice(i, i + 7);
    }
    return all;
  }, [row, view, week]);

  const counts = days.reduce(
    (acc, [, s]) => ({ ...acc, [s]: (acc as any)[s] + 1 }),
    { P: 0, A: 0, L: 0 } as Record<PalStatus, number>,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Clock className="h-6 w-6 text-primary" /> My Attendance
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Day, week and month view of your attendance along with work hours and overtime.
        </p>
      </div>

      <MarkAttendanceCard />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Present (period)" value={String(counts.P)} sub={`${counts.A} absent · ${counts.L} leave`} icon={CalendarCheck2} />
        <Kpi label="Avg. work hours" value={`${p.attendance.avgHours} h`} sub={`${p.attendance.halfDays} half days`} icon={Clock} />
        <Kpi label="Overtime" value={`${p.attendance.overtimeHours} h`} sub="Eligible for overtime reward" icon={TrendingUp} />
        <Kpi label="Short hours" value={`${p.attendance.shortHours} h`} sub={`${p.attendance.lateMarks} late marks`} icon={AlarmClock} />
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <Select value={view} onValueChange={setView}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Day wise</SelectItem>
              <SelectItem value="week">Week wise</SelectItem>
              <SelectItem value="month">Month wise</SelectItem>
            </SelectContent>
          </Select>
          {view === "week" && (
            <Select value={week} onValueChange={setWeek}>
              <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["1", "2", "3", "4", "5"].map((w) => <SelectItem key={w} value={w}>Week {w}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <Badge variant="outline" className="ml-auto">Period: {ATTENDANCE_MONTH} · Shift {p.job.shift}</Badge>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-5">
          <div className="grid gap-2 grid-cols-[repeat(auto-fill,minmax(92px,1fr))]">
            {days.map(([iso, s]) => (
              <div key={iso} className={`rounded-lg border p-2.5 text-center ${palTone[s]}`}>
                <div className="text-xs opacity-70">{iso.slice(8)} {new Date(iso).toLocaleDateString("en-IN", { weekday: "short" })}</div>
                <div className="text-sm font-bold mt-0.5">{palLabel[s]}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="p-4 font-semibold text-sm border-b border-border">Monthly attendance history</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Month</th>
                <th className="p-3 text-left">Present</th>
                <th className="p-3 text-left">Absent</th>
                <th className="p-3 text-left">Leave</th>
                <th className="p-3 text-left">Overtime (h)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {p.attendance.monthly.map((m) => (
                <tr key={m.month} className="hover:bg-muted/30">
                  <td className="p-3 font-medium">{m.month}</td>
                  <td className="p-3">{m.present}</td>
                  <td className="p-3">{m.absent}</td>
                  <td className="p-3">{m.leave}</td>
                  <td className="p-3">{m.overtime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
