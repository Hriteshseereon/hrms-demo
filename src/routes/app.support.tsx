import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORG_LIST } from "@/lib/catalog";
import { Plus, Search, LifeBuoy } from "lucide-react";

export const Route = createFileRoute("/app/support")({
  head: () => ({ meta: [{ title: "Support Tickets — SeerHR" }, { name: "description", content: "Enterprise support ticket queue across all organizations." }] }),
  component: Support,
});

const TICKETS = [
  { id:"TCK-8842", org:"ORG-1042", subj:"Payroll not generating for June", requester:"Priya Menon", priority:"High", status:"Open", assignee:"Rohan K.", updated:"12m ago" },
  { id:"TCK-8841", org:"ORG-1044", subj:"SSO with Azure AD failing", requester:"Dr. Sana Ali", priority:"Critical", status:"In Progress", assignee:"Meera S.", updated:"1h ago" },
  { id:"TCK-8840", org:"ORG-1043", subj:"Bulk import CSV template", requester:"Rahul Iyer", priority:"Low", status:"Waiting", assignee:"Nitin R.", updated:"3h ago" },
  { id:"TCK-8839", org:"ORG-1046", subj:"WhatsApp OTP delay", requester:"Elena Rossi", priority:"Medium", status:"Open", assignee:"Rohan K.", updated:"5h ago" },
  { id:"TCK-8838", org:"ORG-1049", subj:"Enterprise upgrade billing question", requester:"A. Okafor", priority:"Medium", status:"Resolved", assignee:"Meera S.", updated:"1d ago" },
  { id:"TCK-8837", org:"ORG-1045", subj:"Geo-fence radius not saving", requester:"Miguel Santos", priority:"High", status:"In Progress", assignee:"Nitin R.", updated:"2d ago" },
];

const priorityColor: Record<string, string> = {
  Critical: "bg-destructive/10 text-destructive border-destructive/20",
  High: "bg-gold/15 text-[oklch(0.35_0.08_85)] border-gold/30",
  Medium: "bg-primary/10 text-primary border-primary/20",
  Low: "bg-muted text-muted-foreground border-border",
};
const statusColor: Record<string, string> = {
  Open: "bg-primary/10 text-primary border-primary/20",
  "In Progress": "bg-gold/15 text-[oklch(0.35_0.08_85)] border-gold/30",
  Waiting: "bg-muted text-muted-foreground border-border",
  Resolved: "bg-primary/10 text-primary border-primary/20",
};

function Support() {
  const [org, setOrg] = useState("all");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => TICKETS.filter(t =>
    (org==="all"||t.org===org) && (status==="all"||t.status===status) && (priority==="all"||t.priority===priority) &&
    (q===""||t.subj.toLowerCase().includes(q.toLowerCase())||t.id.toLowerCase().includes(q.toLowerCase()))
  ), [org, status, priority, q]);

  const stats = [
    { l:"Open", v: TICKETS.filter(t=>t.status==="Open").length },
    { l:"In Progress", v: TICKETS.filter(t=>t.status==="In Progress").length },
    { l:"Waiting", v: TICKETS.filter(t=>t.status==="Waiting").length },
    { l:"Resolved (30d)", v: 128 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support Tickets</h1>
          <p className="text-sm text-muted-foreground mt-1">Track and resolve enterprise support tickets across every organization.</p>
        </div>
        <Button className="bg-gradient-emerald text-white"><Plus className="h-4 w-4 mr-2" />New Ticket</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map(s => (
          <Card key={s.l} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">{s.l}</div>
            <div className="text-2xl font-bold mt-1">{s.v}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search tickets…" className="pl-9" />
          </div>
          <Select value={org} onValueChange={setOrg}>
            <SelectTrigger><SelectValue placeholder="All Organizations" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Organizations</SelectItem>
              {ORG_LIST.map(o => <SelectItem key={o.code} value={o.code}>{o.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["Open","In Progress","Waiting","Resolved"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {["Critical","High","Medium","Low"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{["Ticket","Organization","Subject","Priority","Status","Assignee","Updated"].map(h=>(
                <th key={h} className="text-left font-semibold px-4 py-3">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {filtered.map(t => {
                const org = ORG_LIST.find(o=>o.code===t.org);
                return (
                  <tr key={t.id} className="border-t border-border hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
                    <td className="px-4 py-3">{org?.name ?? t.org}</td>
                    <td className="px-4 py-3 font-medium">{t.subj}<div className="text-xs text-muted-foreground">by {t.requester}</div></td>
                    <td className="px-4 py-3"><Badge variant="outline" className={priorityColor[t.priority]}>{t.priority}</Badge></td>
                    <td className="px-4 py-3"><Badge variant="outline" className={statusColor[t.status]}>{t.status}</Badge></td>
                    <td className="px-4 py-3">{t.assignee}</td>
                    <td className="px-4 py-3 text-muted-foreground">{t.updated}</td>
                  </tr>
                );
              })}
              {filtered.length===0 && <tr><td colSpan={7} className="p-12 text-center text-sm text-muted-foreground"><LifeBuoy className="h-8 w-8 mx-auto mb-3 opacity-40" />No tickets match the filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}