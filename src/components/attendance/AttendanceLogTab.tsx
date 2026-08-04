import { useMemo, useState } from "react";
import { Search, CalendarRange, Download } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { OFFICES } from "@/lib/hr-data";
import { ATTENDANCE, ATTENDANCE_MONTH, type PalStatus } from "@/lib/attendance-data";
import { useCurrentUser } from "@/lib/auth-session";
import { useManagerMap } from "@/lib/manager-data";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";

type Range = "day" | "week" | "month";

const PAL_STYLES: Record<PalStatus, string> = {
  P: "bg-primary/10 text-primary border-primary/30",
  A: "bg-destructive/10 text-destructive border-destructive/30",
  L: "bg-gold/15 text-[oklch(0.35_0.08_85)] border-gold/40",
};

const LABELS: Record<PalStatus, string> = { P: "Present", A: "Absent", L: "Leave" };

function isoFor(day: number) {
  return `${ATTENDANCE_MONTH}-${String(day).padStart(2, "0")}`;
}

export function AttendanceLogTab() {
  const user = useCurrentUser();
  const managerMap = useManagerMap();
  const [range, setRange] = useState<Range>("week");
  const [anchor, setAnchor] = useState(15);
  const [office, setOffice] = useState("all");
  const [query, setQuery] = useState("");

  const days = useMemo(() => {
    if (range === "day") return [anchor];
    if (range === "week") {
      const start = Math.max(1, anchor - 3);
      return Array.from({ length: 7 }, (_, i) => start + i).filter((d) => d <= 31);
    }
    return Array.from({ length: 31 }, (_, i) => i + 1);
  }, [range, anchor]);

  /**
   * A Manager only ever sees their own reporting line — everyone under them in
   * the manager map, plus themselves. HR, Admin and the CXOs see the company.
   */
  const teamScope = useMemo(() => {
    if (user.role !== "Manager") return null;
    const ids = new Set<string>([user.id]);
    let grew = true;
    while (grew) {
      grew = false;
      Object.entries(managerMap).forEach(([emp, mgr]) => {
        if (ids.has(mgr) && !ids.has(emp)) { ids.add(emp); grew = true; }
      });
    }
    return ids;
  }, [user.role, user.id, managerMap]);

  const rows = useMemo(
    () =>
      ATTENDANCE.filter(
        (r) =>
          (!teamScope || teamScope.has(r.empId)) &&
          (office === "all" || r.office === office) &&
          (r.name.toLowerCase().includes(query.toLowerCase()) ||
            r.empId.toLowerCase().includes(query.toLowerCase())),
      ),
    [office, query, teamScope],
  );

  const exportCols = ["Employee", "Emp ID", "Office", "Shift", ...days.map((d) => String(d).padStart(2, "0")), "P", "A", "L"];
  const exportRows = rows.map((r) => {
    const c = { P: 0, A: 0, L: 0 };
    days.forEach((d) => { c[r.days[isoFor(d)]] += 1; });
    return [
      r.name, r.empId, r.office, r.shift,
      ...days.map((d) => r.days[isoFor(d)]),
      String(c.P), String(c.A), String(c.L),
    ];
  });

  const totals = useMemo(() => {
    const t = { P: 0, A: 0, L: 0 };
    rows.forEach((r) => days.forEach((d) => { t[r.days[isoFor(d)]] += 1; }));
    return t;
  }, [rows, days]);

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search employee…"
              className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0"
            />
          </div>

          <Tabs value={range} onValueChange={(v) => setRange(v as Range)}>
            <TabsList>
              <TabsTrigger value="day">Day</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
            </TabsList>
          </Tabs>

          {range !== "month" && (
            <div className="flex items-center gap-2">
              <CalendarRange className="h-4 w-4 text-muted-foreground" />
              <Input
                type="date"
                className="h-9 w-[160px]"
                value={isoFor(anchor)}
                onChange={(e) => {
                  const d = Number(e.target.value.slice(-2));
                  if (d >= 1 && d <= 31) setAnchor(d);
                }}
                aria-label="Reference date"
              />
            </div>
          )}

          <Select value={office} onValueChange={setOffice}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Office" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All offices</SelectItem>
              {OFFICES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>

          <div className="ml-auto flex items-center gap-2 text-xs">
            {(["P", "A", "L"] as PalStatus[]).map((k) => (
              <Badge key={k} variant="outline" className={cn("font-medium", PAL_STYLES[k])}>
                {LABELS[k]} · {totals[k]}
              </Badge>
            ))}
            <Button size="sm" variant="outline" disabled={!rows.length} onClick={() => {
              exportCsv("attendance-register", exportCols, exportRows);
              toast.success("Attendance register exported as CSV");
            }}>
              <Download className="h-4 w-4" /> CSV
            </Button>
            <Button size="sm" variant="outline" disabled={!rows.length} onClick={() => {
              const ok = exportReportPdf({
                title: "Attendance Register",
                subtitle: teamScope ? `${user.name}'s team · ${ATTENDANCE_MONTH}` : `All employees · ${ATTENDANCE_MONTH}`,
                summary: [
                  { label: "Employees", value: String(rows.length) },
                  { label: "Present", value: String(totals.P) },
                  { label: "Absent", value: String(totals.A) },
                  { label: "Leave", value: String(totals.L) },
                ],
                columns: exportCols,
                rows: exportRows,
              });
              toast[ok ? "success" : "error"](ok ? "Attendance register ready — save as PDF" : "Allow pop-ups to download");
            }}>
              <Download className="h-4 w-4" /> PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        {teamScope && (
          <div className="border-b border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
            Showing attendance for your reporting line only ({rows.length} team member{rows.length === 1 ? "" : "s"}).
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left sticky left-0 bg-muted/40">Employee</th>
                <th className="p-3 text-left">Office</th>
                <th className="p-3 text-left">Shift</th>
                {days.map((d) => (
                  <th key={d} className="p-2 text-center font-semibold">{String(d).padStart(2, "0")}</th>
                ))}
                <th className="p-3 text-center">P / A / L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => {
                const counts = { P: 0, A: 0, L: 0 };
                days.forEach((d) => { counts[r.days[isoFor(d)]] += 1; });
                return (
                  <tr key={r.empId} className="hover:bg-muted/30 transition">
                    <td className="p-3 sticky left-0 bg-card">
                      <div className="font-semibold whitespace-nowrap">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{r.empId} · {r.designation}</div>
                    </td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">{r.office}</td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">{r.shift}</td>
                    {days.map((d) => {
                      const s = r.days[isoFor(d)];
                      return (
                        <td key={d} className="p-1.5 text-center">
                          <span
                            title={`${LABELS[s]} · ${isoFor(d)}`}
                            className={cn(
                              "inline-grid h-7 w-7 place-items-center rounded-md border text-xs font-bold",
                              PAL_STYLES[s],
                            )}
                          >
                            {s}
                          </span>
                        </td>
                      );
                    })}
                    <td className="p-3 text-center text-xs font-medium whitespace-nowrap">
                      <span className="text-primary">{counts.P}</span> /{" "}
                      <span className="text-destructive">{counts.A}</span> /{" "}
                      <span className="text-[oklch(0.45_0.08_85)]">{counts.L}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
