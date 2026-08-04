import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORG_LIST } from "@/lib/catalog";
import { Bell, Search, CheckCircle2, AlertTriangle, ShieldAlert, Sparkles, CreditCard } from "lucide-react";

export const Route = createFileRoute("/app/notifications")({
  head: () => ({ meta: [{ title: "Notifications — SeerHR" }, { name: "description", content: "Central notification stream with filters." }] }),
  component: Notifications,
});

const N = [
  { id:1, type:"billing", org:"ORG-1042", title:"Invoice paid", body:"Seereon Capital paid $12,400 for Enterprise renewal.", when:"2m ago", read:false },
  { id:2, type:"security", org:"ORG-1044", title:"Suspicious login blocked", body:"5 failed logins from 88.14.9.11 on NorthPeak Health.", when:"14m ago", read:false },
  { id:3, type:"system", org:null, title:"Scheduled maintenance", body:"Rolling deployment tonight at 02:00 IST.", when:"1h ago", read:false },
  { id:4, type:"ai", org:"ORG-1049", title:"AI anomaly detected", body:"Meridian Energy attendance dropped 18% this week.", when:"3h ago", read:true },
  { id:5, type:"info", org:"ORG-1045", title:"Trial ending in 3 days", body:"Kestrel Logistics trial ends on 25 Jul 2026.", when:"5h ago", read:true },
  { id:6, type:"billing", org:"ORG-1047", title:"Payment failed", body:"Havenstone Realty renewal charge declined.", when:"1d ago", read:true },
  { id:7, type:"security", org:"ORG-1043", title:"MFA enforced", body:"Solvex Manufacturing enabled mandatory MFA.", when:"1d ago", read:true },
  { id:8, type:"ai", org:null, title:"Weekly digest ready", body:"Your executive summary for the week is ready.", when:"2d ago", read:true },
];

const iconMap = { billing: CreditCard, security: ShieldAlert, system: AlertTriangle, ai: Sparkles, info: CheckCircle2 } as const;
const colorMap: Record<string,string> = {
  billing: "text-primary bg-primary/10",
  security: "text-destructive bg-destructive/10",
  system: "text-[oklch(0.55_0.14_60)] bg-gold/15",
  ai: "text-primary bg-gradient-emerald !text-white",
  info: "text-primary bg-primary/10",
};

function Notifications() {
  const [type, setType] = useState("all");
  const [org, setOrg] = useState("all");
  const [read, setRead] = useState("all");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => N.filter(n =>
    (type==="all"||n.type===type) &&
    (org==="all"||n.org===org) &&
    (read==="all"||(read==="unread"?!n.read:n.read)) &&
    (q===""||n.title.toLowerCase().includes(q.toLowerCase())||n.body.toLowerCase().includes(q.toLowerCase()))
  ), [type, org, read, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-1">Every alert across the SeerHR platform, filterable by type, organization and status.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Mark all read</Button>
          <Button className="bg-gradient-emerald text-white">Compose</Button>
        </div>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search notifications…" className="pl-9" />
          </div>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {["billing","security","system","ai","info"].map(t=><SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={org} onValueChange={setOrg}>
            <SelectTrigger><SelectValue placeholder="Organization" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All organizations</SelectItem>
              {ORG_LIST.map(o => <SelectItem key={o.code} value={o.code}>{o.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={read} onValueChange={setRead}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="unread">Unread only</SelectItem>
              <SelectItem value="read">Read only</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-0 divide-y divide-border">
          {filtered.map(n => {
            const Icon = iconMap[n.type as keyof typeof iconMap];
            const org = n.org ? ORG_LIST.find(o=>o.code===n.org) : null;
            return (
              <div key={n.id} className={`flex items-start gap-4 p-4 hover:bg-muted/40 ${!n.read ? "bg-primary/[0.02]" : ""}`}>
                <div className={`grid h-10 w-10 place-items-center rounded-xl shrink-0 ${colorMap[n.type]}`}><Icon className="h-4 w-4" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-sm">{n.title}</div>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{n.body}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-[10px] capitalize bg-muted/50">{n.type}</Badge>
                    {org && <Badge variant="outline" className="text-[10px] bg-muted/50">{org.name}</Badge>}
                    <span className="text-xs text-muted-foreground">{n.when}</span>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length===0 && <div className="p-12 text-center text-sm text-muted-foreground"><Bell className="h-8 w-8 mx-auto mb-3 opacity-40" />You're all caught up.</div>}
        </CardContent>
      </Card>
    </div>
  );
}