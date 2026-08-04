import { createFileRoute } from "@tanstack/react-router";
import { Building2, Users, TrendingUp, AlertCircle, Database, Crown, Clock, RefreshCw, ArrowUpRight, MoreVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SeerHR" }, { name: "description", content: "SeerHR super admin dashboard overview." }] }),
  component: Dashboard,
});

const stats = [
  { label: "Total Organizations", value: "1,284", delta: "+12.4%", icon: Building2, tone: "emerald" as const },
  { label: "Active", value: "1,156", delta: "+3.2%", icon: TrendingUp, tone: "emerald" as const },
  { label: "Trial", value: "84", delta: "+18%", icon: Clock, tone: "gold" as const },
  { label: "Enterprise", value: "312", delta: "+6.1%", icon: Crown, tone: "gold" as const },
  { label: "Employees Managed", value: "428,912", delta: "+2.8%", icon: Users, tone: "emerald" as const },
  { label: "Storage Used", value: "12.4 TB", delta: "of 20 TB", icon: Database, tone: "neutral" as const },
  { label: "Expiring Soon", value: "27", delta: "next 30 days", icon: AlertCircle, tone: "danger" as const },
  { label: "Pending Renewals", value: "14", delta: "action needed", icon: RefreshCw, tone: "gold" as const },
];

function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, Aditi</h1>
          <p className="text-sm text-muted-foreground mt-1">Here is what's happening across SeerHR today.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Export report</Button>
          <Button size="sm" className="bg-gradient-emerald text-white shadow-premium">New Organization</Button>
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
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Organization Growth</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Onboarded organizations by month</p>
            </div>
            <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-56">
              {[42, 55, 48, 68, 74, 62, 88, 96, 84, 108, 122, 128].map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full rounded-t-lg bg-gradient-to-t from-primary to-primary/60 hover:from-gold hover:to-gold/60 transition-all" style={{ height: `${v}%` }} />
                  <span className="text-[10px] text-muted-foreground">{["J","F","M","A","M","J","J","A","S","O","N","D"][i]}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-base">Subscription Mix</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { name: "Enterprise", pct: 42, color: "bg-primary" },
              { name: "Business", pct: 28, color: "bg-gold" },
              { name: "Growth", pct: 18, color: "bg-primary/60" },
              { name: "Trial", pct: 12, color: "bg-muted-foreground/40" },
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
              <div className="text-xs text-muted-foreground mb-2">License Utilization</div>
              <Progress value={72} className="h-2" />
              <div className="mt-1.5 text-xs">72% of 12,000 licenses used</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-base">Recent Organizations</CardTitle></CardHeader>
          <CardContent className="divide-y divide-border">
            {[
              { n: "Seereon Capital", i: "Financial Services", p: "Enterprise" },
              { n: "Solvex Manufacturing", i: "Manufacturing", p: "Business" },
              { n: "NorthPeak Health", i: "Healthcare", p: "Enterprise" },
              { n: "Kestrel Logistics", i: "Logistics", p: "Growth" },
            ].map((o) => (
              <div key={o.n} className="flex items-center gap-3 py-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-emerald text-white text-sm font-bold">{o.n[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{o.n}</div>
                  <div className="text-xs text-muted-foreground">{o.i}</div>
                </div>
                <Badge variant="outline" className="border border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">{o.p}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-base">System Alerts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { t: "27 subscriptions expiring in 30 days", s: "Renewal follow-up required", tone: "gold" },
              { t: "Storage above 80% for 4 organizations", s: "Consider upgrading plan", tone: "danger" },
              { t: "3 pending admin impersonation requests", s: "Awaiting security approval", tone: "emerald" },
              { t: "System backup completed", s: "Nightly backup at 02:00 UTC", tone: "emerald" },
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