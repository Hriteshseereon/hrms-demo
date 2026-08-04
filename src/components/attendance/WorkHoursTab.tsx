import { useMemo, useState } from "react";
import { Search, Clock, TrendingUp, TrendingDown, CalendarClock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OFFICES } from "@/lib/hr-data";
import { WORK_RECORDS, type WorkDayRecord } from "@/lib/attendance-data";
import { cn } from "@/lib/utils";

const OT_THRESHOLD = 8.5;
const SHORT_THRESHOLD = 7.5;

function Kpi({ label, value, sub, icon: Icon, tone }: { label: string; value: string; sub: string; icon: any; tone?: "good" | "bad" }) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Icon className="h-3.5 w-3.5" /> {label}
        </div>
        <div className={cn("mt-1.5 text-2xl font-bold tracking-tight",
          tone === "good" && "text-primary", tone === "bad" && "text-destructive")}>{value}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
      </CardContent>
    </Card>
  );
}

const dayTypeClass = (t: WorkDayRecord["dayType"]) =>
  t === "Full Day" ? "border-primary/30 bg-primary/10 text-primary"
    : t === "Half Day" ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
      : t === "Absent" ? "border-destructive/30 bg-destructive/10 text-destructive"
        : "border-border bg-muted text-muted-foreground";

export function WorkHoursTab() {
  const [query, setQuery] = useState("");
  const [office, setOffice] = useState("all");
  const [filter, setFilter] = useState("all");

  const rows = useMemo(() => WORK_RECORDS.filter((r) => {
    if (office !== "all" && r.office !== office) return false;
    if (query && !(`${r.name} ${r.empId}`.toLowerCase().includes(query.toLowerCase()))) return false;
    if (filter === "overtime") return r.worked > OT_THRESHOLD;
    if (filter === "short") return r.dayType === "Full Day" && r.worked > 0 && r.worked < SHORT_THRESHOLD;
    if (filter === "half") return r.dayType === "Half Day";
    if (filter === "late") return r.lateMins > 0;
    return true;
  }), [query, office, filter]);

  const totals = useMemo(() => {
    let ot = 0, short = 0, half = 0, late = 0;
    rows.forEach((r) => {
      if (r.worked > OT_THRESHOLD) ot += r.worked - OT_THRESHOLD;
      if (r.dayType === "Full Day" && r.worked > 0 && r.worked < SHORT_THRESHOLD) short += SHORT_THRESHOLD - r.worked;
      if (r.dayType === "Half Day") half += 1;
      if (r.lateMins > 0) late += 1;
    });
    return { ot: ot.toFixed(1), short: short.toFixed(1), half, late };
  }, [rows]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Overtime Hours" value={`${totals.ot} h`} sub={`Beyond ${OT_THRESHOLD} h / day`} icon={TrendingUp} tone="good" />
        <Kpi label="Short Hours" value={`${totals.short} h`} sub={`Below ${SHORT_THRESHOLD} h / day`} icon={TrendingDown} tone="bad" />
        <Kpi label="Half Days" value={String(totals.half)} sub="Auto-converted from short hours" icon={CalendarClock} />
        <Kpi label="Late Arrivals" value={String(totals.late)} sub="After shift start + grace" icon={Clock} />
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search employee…"
              className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <Select value={office} onValueChange={setOffice}>
            <SelectTrigger className="w-[170px]"><SelectValue placeholder="Office" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All offices</SelectItem>
              {OFFICES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[190px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All records</SelectItem>
              <SelectItem value="overtime">Overtime only</SelectItem>
              <SelectItem value="short">Short hours only</SelectItem>
              <SelectItem value="half">Half days only</SelectItem>
              <SelectItem value="late">Late arrivals</SelectItem>
            </SelectContent>
          </Select>
          <div className="ml-auto text-xs text-muted-foreground">{rows.length} records</div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Employee</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Shift</th>
                <th className="p-3 text-left">In</th>
                <th className="p-3 text-left">Out</th>
                <th className="p-3 text-left">Break</th>
                <th className="p-3 text-left">Worked</th>
                <th className="p-3 text-left">Overtime</th>
                <th className="p-3 text-left">Short</th>
                <th className="p-3 text-left">Late</th>
                <th className="p-3 text-left">Day Type</th>
                <th className="p-3 text-left">OT Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r, i) => {
                const ot = r.worked > OT_THRESHOLD ? r.worked - OT_THRESHOLD : 0;
                const short = r.dayType === "Full Day" && r.worked > 0 && r.worked < SHORT_THRESHOLD ? SHORT_THRESHOLD - r.worked : 0;
                return (
                  <tr key={`${r.empId}-${r.date}-${i}`} className="hover:bg-muted/30 transition">
                    <td className="p-3">
                      <div className="font-medium">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{r.empId} · {r.office}</div>
                    </td>
                    <td className="p-3 whitespace-nowrap">{r.date}</td>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">{r.shift}</td>
                    <td className="p-3">{r.checkIn}</td>
                    <td className="p-3">{r.checkOut}</td>
                    <td className="p-3 text-muted-foreground">{r.breakMins ? `${r.breakMins}m` : "—"}</td>
                    <td className="p-3 font-semibold">{r.worked ? `${r.worked.toFixed(2)} h` : "—"}</td>
                    <td className="p-3">{ot ? <span className="font-semibold text-primary">+{ot.toFixed(2)} h</span> : <span className="text-muted-foreground">—</span>}</td>
                    <td className="p-3">{short ? <span className="font-semibold text-destructive">−{short.toFixed(2)} h</span> : <span className="text-muted-foreground">—</span>}</td>
                    <td className="p-3">{r.lateMins ? <span className="text-destructive">{r.lateMins}m</span> : <span className="text-muted-foreground">—</span>}</td>
                    <td className="p-3"><Badge variant="outline" className={dayTypeClass(r.dayType)}>{r.dayType}</Badge></td>
                    <td className="p-3 text-xs text-muted-foreground">{ot ? (r.approvedOt ? "Approved" : "Pending") : "—"}</td>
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
