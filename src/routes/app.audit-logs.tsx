import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORG_LIST } from "@/lib/catalog";
import { Download, Search, ScrollText, ShieldAlert, CheckCircle2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/app/audit-logs")({
  head: () => ({ meta: [{ title: "Audit Logs — SeerHR" }, { name: "description", content: "Immutable audit trail across all organizations." }] }),
  component: AuditLogs,
});

const LOGS = [
  { t:"14:32", d:"Today", org:"ORG-1042", actor:"priya@seereon.io", action:"Updated payroll structure", severity:"info", ip:"203.0.113.42" },
  { t:"13:58", d:"Today", org:"ORG-1044", actor:"admin@northpeak.health", action:"Bulk imported 240 employees", severity:"info", ip:"51.10.22.9" },
  { t:"12:11", d:"Today", org:"ORG-1047", actor:"jl@havenstone.com", action:"Suspended user account", severity:"warn", ip:"172.10.4.1" },
  { t:"11:04", d:"Today", org:"ORG-1042", actor:"system", action:"Failed login (3 attempts)", severity:"critical", ip:"88.14.9.11" },
  { t:"10:22", d:"Today", org:"ORG-1043", actor:"rahul@solvex.co", action:"Enabled WhatsApp integration", severity:"info", ip:"122.11.5.8" },
  { t:"18:45", d:"Yesterday", org:"ORG-1049", actor:"a.okafor@meridian.ng", action:"Changed subscription to Enterprise", severity:"info", ip:"41.9.4.2" },
  { t:"16:02", d:"Yesterday", org:"ORG-1045", actor:"m.santos@kestrel.co", action:"Deleted attendance policy 'Night Shift'", severity:"warn", ip:"103.9.44.2" },
  { t:"09:18", d:"Yesterday", org:"ORG-1046", actor:"elena@lumen.tv", action:"MFA enabled for all admins", severity:"info", ip:"79.10.2.4" },
];

const sevIcon = { info: CheckCircle2, warn: AlertTriangle, critical: ShieldAlert } as const;
const sevColor = { info: "text-primary bg-primary/10 border-primary/20", warn: "text-[oklch(0.55_0.14_60)] bg-gold/10 border-gold/30", critical: "text-destructive bg-destructive/10 border-destructive/20" };

function AuditLogs() {
  const [org, setOrg] = useState<string>("all");
  const [sev, setSev] = useState<string>("all");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => LOGS.filter(l =>
    (org === "all" || l.org === org) &&
    (sev === "all" || l.severity === sev) &&
    (q === "" || l.action.toLowerCase().includes(q.toLowerCase()) || l.actor.toLowerCase().includes(q.toLowerCase()))
  ), [org, sev, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
          <p className="text-sm text-muted-foreground mt-1">Immutable trail of every action across every organization.</p>
        </div>
        <Button variant="outline"><Download className="h-4 w-4 mr-2" />Export</Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search action or actor…" className="pl-9" />
          </div>
          <Select value={org} onValueChange={setOrg}>
            <SelectTrigger><SelectValue placeholder="All Organizations" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Organizations</SelectItem>
              {ORG_LIST.map(o => <SelectItem key={o.code} value={o.code}>{o.name} · {o.code}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sev} onValueChange={setSev}>
            <SelectTrigger><SelectValue placeholder="Severity" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warn">Warning</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-0 divide-y divide-border">
          {filtered.length === 0 && <div className="p-12 text-center text-sm text-muted-foreground"><ScrollText className="h-8 w-8 mx-auto mb-3 opacity-40" />No logs match the current filters.</div>}
          {filtered.map((l, i) => {
            const Icon = sevIcon[l.severity as keyof typeof sevIcon];
            const org = ORG_LIST.find(o => o.code === l.org);
            return (
              <div key={i} className="flex flex-wrap items-center gap-4 p-4 hover:bg-muted/40">
                <div className={`grid h-9 w-9 place-items-center rounded-lg border ${sevColor[l.severity as keyof typeof sevColor]}`}><Icon className="h-4 w-4" /></div>
                <div className="flex-1 min-w-64">
                  <div className="text-sm font-medium">{l.action}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{l.actor} · {org?.name ?? l.org} · IP {l.ip}</div>
                </div>
                <Badge variant="outline" className="bg-muted/50 text-xs">{l.org}</Badge>
                <div className="text-xs text-muted-foreground w-24 text-right">{l.d} · {l.t}</div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}