import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LifeBuoy, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useSharedList } from "@/lib/shared-list";
import { useCurrentEmployee } from "@/lib/emp-session";
import { getEmployeeProfile } from "@/lib/employee-directory";
import { ORG_TICKETS, ISSUE_TYPES, TICKET_SEVERITIES, type OrgTicket } from "@/lib/support-data";

export const Route = createFileRoute("/emp/support")({
  head: () => ({ meta: [
    { title: "My Support Tickets — SeerHR Employee Portal" },
    { name: "description", content: "Raise IT, HR, payroll or facilities tickets and follow their resolution status." },
    { property: "og:title", content: "My Support Tickets — SeerHR Employee Portal" },
    { property: "og:description", content: "Raise and track workplace support tickets from the employee portal." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpSupport,
});

const tone: Record<string, string> = {
  Resolved: "border-primary/30 bg-primary/10 text-primary",
  Attended: "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  Unattended: "border-destructive/30 bg-destructive/10 text-destructive",
};

function EmpSupport() {
  const me = useCurrentEmployee();
  const profile = getEmployeeProfile(me.id);
  const [all, setAll] = useSharedList<OrgTicket>("org-tickets", ORG_TICKETS);
  const rows = all.filter((t) => t.employee === me.name);

  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = Boolean(f.issueType && f.description);

  function submit() {
    const ticket: OrgTicket = {
      id: `TKT-${1042 + all.length}`,
      employee: me.name,
      department: me.dept,
      designation: me.role,
      issueType: f.issueType,
      description: f.description,
      associate: f.associate || "Support Desk",
      severity: f.severity || "Medium",
      date: f.date || new Date().toISOString().slice(0, 10),
      expected: f.expected || "",
      status: "Unattended",
    };
    setAll([ticket, ...all]);
    setF({});
    setOpen(false);
    toast.success(`Ticket ${ticket.id} raised`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <LifeBuoy className="h-6 w-6 text-primary" /> My Support Tickets
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Raise a request to IT, HR, payroll or facilities and track its status.
            {profile ? ` Logged in as ${me.name} · ${me.dept}.` : ""}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> Raise Ticket
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Raise a support ticket</DialogTitle>
              <DialogDescription>Your ticket ID is generated automatically.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Issue type</Label>
                <Select value={f.issueType ?? ""} onValueChange={(v) => set("issueType", v)}>
                  <SelectTrigger><SelectValue placeholder="Select issue type" /></SelectTrigger>
                  <SelectContent>
                    {ISSUE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Severity</Label>
                <Select value={f.severity ?? ""} onValueChange={(v) => set("severity", v)}>
                  <SelectTrigger><SelectValue placeholder="Select severity" /></SelectTrigger>
                  <SelectContent>
                    {TICKET_SEVERITIES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input type="date" value={f.date ?? ""} onChange={(e) => set("date", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Expected resolution</Label>
                <Input type="date" value={f.expected ?? ""} onChange={(e) => set("expected", e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Concerned person / team</Label>
                <Input value={f.associate ?? ""} onChange={(e) => set("associate", e.target.value)} placeholder="e.g. IT Helpdesk" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Description</Label>
                <Textarea rows={3} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="Describe the issue" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} onClick={submit} className="bg-gradient-emerald text-white">Submit ticket</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Ticket</th>
                <th className="p-3 text-left">Issue</th>
                <th className="p-3 text-left">Severity</th>
                <th className="p-3 text-left">Raised</th>
                <th className="p-3 text-left">Expected</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-medium">{t.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{t.issueType}</div>
                    <div className="text-xs text-muted-foreground">{t.description}</div>
                  </td>
                  <td className="p-3">{t.severity}</td>
                  <td className="p-3 text-xs text-muted-foreground">{t.date}</td>
                  <td className="p-3 text-xs text-muted-foreground">{t.expected || "—"}</td>
                  <td className="p-3"><Badge variant="outline" className={tone[t.status]}>{t.status}</Badge></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">You have not raised any tickets.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
