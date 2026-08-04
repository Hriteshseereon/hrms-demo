import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, Clock, Plane, DollarSign, TrendingUp, UserMinus, Megaphone, ArrowUpRight, CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ORGANIZATION, useCurrentUser } from "@/lib/auth-session";

export const Route = createFileRoute("/org/dashboard")({
  head: () => ({ meta: [{ title: "Workspace Dashboard — SeerHR" }, { name: "description", content: "Your organization's HR command center." }] }),
  component: OrgDashboard,
});

const stats = [
  { label: "Total Employees", value: "482", delta: "+12 this month", icon: Users, tone: "emerald" as const },
  { label: "Present Today", value: "421", delta: "87.3% attendance", icon: Clock, tone: "emerald" as const },
  { label: "On Leave", value: "38", delta: "12 sick · 26 planned", icon: Plane, tone: "gold" as const },
  { label: "Payroll (this cycle)", value: "₹ 2.14 Cr", delta: "Runs 28 Jul", icon: DollarSign, tone: "emerald" as const },
  { label: "Open Promotions", value: "14", delta: "Cycle Q3", icon: TrendingUp, tone: "gold" as const },
  { label: "Resignations", value: "6", delta: "In notice period", icon: UserMinus, tone: "danger" as const },
  { label: "Announcements", value: "3", delta: "Published this week", icon: Megaphone, tone: "neutral" as const },
];

function OrgDashboard() {
  const me = useCurrentUser();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {me.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {me.designation} · {me.dept} — here is what's happening across {ORGANIZATION.legalName} today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild><Link to="/org/announcements">New announcement</Link></Button>
          <Button size="sm" className="bg-gradient-emerald text-white shadow-premium" asChild><Link to="/org/employees">Add Employee</Link></Button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          const tone = s.tone === "gold" ? "bg-gold/15 text-gold"
            : s.tone === "danger" ? "bg-destructive/10 text-destructive"
            : s.tone === "neutral" ? "bg-muted text-muted-foreground"
            : "bg-primary/10 text-primary";
          return (
            <Card key={s.label} className="shadow-card border-border/60 hover:shadow-premium transition">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="mt-4">
                  <div className="text-2xl font-bold tracking-tight">{s.value}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
                  <div className="mt-2 text-[11px] font-semibold text-primary">{s.delta}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-card">
          <CardHeader><CardTitle className="text-base">Headcount Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-56">
              {[52, 58, 66, 72, 78, 84, 90, 96, 102, 110, 118, 128].map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full rounded-t-lg bg-gradient-to-t from-primary to-primary/60 hover:from-gold hover:to-gold/60 transition-all" style={{ height: `${v}%` }} />
                  <span className="text-[10px] text-muted-foreground">{["J","F","M","A","M","J","J","A","S","O","N","D"][i]}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-base">Department Split</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { name: "Engineering", pct: 38, color: "bg-primary" },
              { name: "Sales", pct: 22, color: "bg-gold" },
              { name: "Operations", pct: 18, color: "bg-primary/60" },
              { name: "HR & Admin", pct: 12, color: "bg-muted-foreground/50" },
              { name: "Finance", pct: 10, color: "bg-muted-foreground/30" },
            ].map((p) => (
              <div key={p.name}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-muted-foreground">{p.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full ${p.color}`} style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
            <div className="pt-3 border-t">
              <div className="text-xs text-muted-foreground mb-2">Payroll utilization</div>
              <Progress value={68} className="h-2" />
              <div className="mt-1.5 text-xs">68% of monthly budget consumed</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-base">Upcoming Holidays & Events</CardTitle></CardHeader>
          <CardContent className="divide-y divide-border">
            {[
              { d: "15 Aug", t: "Independence Day", k: "Holiday" },
              { d: "26 Aug", t: "Janmashtami", k: "Optional" },
              { d: "02 Sep", t: "Quarterly Town Hall", k: "Event" },
              { d: "18 Sep", t: "Ganesh Chaturthi", k: "Holiday" },
            ].map((o) => (
              <div key={o.t} className="flex items-center gap-3 py-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-emerald text-white text-[10px] font-bold text-center leading-tight">{o.d}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{o.t}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {o.k}</div>
                </div>
                <Badge variant="outline" className="border border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">{o.k}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-base">Pending Approvals</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { t: "12 leave requests", s: "Awaiting your approval", tone: "gold" },
              { t: "4 expense claims", s: "Above ₹25,000 threshold", tone: "danger" },
              { t: "2 promotion recommendations", s: "From department heads", tone: "emerald" },
              { t: "1 resignation review", s: "Notice period exit form", tone: "emerald" },
            ].map((a, i) => (
              <div key={i} className="flex gap-3 rounded-lg border border-border/70 p-3 hover:bg-muted/40 transition">
                <div className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${
                  a.tone === "danger" ? "bg-destructive" : a.tone === "gold" ? "bg-gold" : "bg-primary"
                }`} />
                <div>
                  <div className="text-sm font-medium">{a.t}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{a.s}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}