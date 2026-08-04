import { createFileRoute } from "@tanstack/react-router";
import { useSharedList } from "@/lib/shared-list";
import { useState } from "react";
import { MessageSquareWarning, Plus, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { COMPLAINTS, COMPLAINT_TYPES, type Complaint } from "@/lib/employee-cases";
import { EMPLOYEES } from "@/lib/employee-directory";
import { useCurrentEmployee } from "@/lib/emp-session";

export const Route = createFileRoute("/emp/complaints")({
  head: () => ({ meta: [
    { title: "Raise a Complaint — SeerHR Employee Portal" },
    { name: "description", content: "Raise a workplace complaint with your HR team and track its investigation status." },
    { property: "og:title", content: "Raise a Complaint — SeerHR Employee Portal" },
    { property: "og:description", content: "Submit and track workplace complaints confidentially." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpComplaints,
});

const tone: Record<string, string> = {
  Open: "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  Investigating: "border-primary/30 bg-primary/10 text-primary",
  Resolved: "border-primary/30 bg-primary/10 text-primary",
};

function EmpComplaints() {
  const me = useCurrentEmployee();
  const [allRows, setRows] = useSharedList<Complaint>("complaints", COMPLAINTS);
  // The employee only ever sees the complaints they raised, but they are stored
  // in the same shared list the Org Admin Complaints tab reads from.
  const rows = allRows.filter((c) => c.complaintBy === me.name);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const valid = f.against && f.type && f.subject && f.date;

  function submit() {
    setRows((r) => [{
      id: `CMP-${6100 + r.length}`,
      complaintBy: me.name,
      against: f.against,
      type: f.type,
      subject: f.subject,
      date: f.date,
      description: f.description,
      document: f.document || undefined,
      status: "Open",
    }, ...r]);
    setF({});
    setOpen(false);
    toast.success("Complaint submitted to HR");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <MessageSquareWarning className="h-6 w-6 text-primary" /> Complaints
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Raise a workplace complaint and follow its status. Complaints are visible to your HR team only.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> New complaint</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Raise a complaint</DialogTitle>
              <DialogDescription>Filed as {me.name} ({me.id}).</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="space-y-1.5">
                <Label>Against *</Label>
                <Select value={f.against} onValueChange={(v) => set("against", v)}>
                  <SelectTrigger><SelectValue placeholder="Select person or team" /></SelectTrigger>
                  <SelectContent>
                    {EMPLOYEES.filter((e) => e.id !== me.id).map((e) => (
                      <SelectItem key={e.id} value={e.name}>{e.name} · {e.dept}</SelectItem>
                    ))}
                    {["Facilities Team", "Payroll Admin", "IT Helpdesk"].map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Complaint type *</Label>
                <Select value={f.type} onValueChange={(v) => set("type", v)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {COMPLAINT_TYPES.map((t: any) => {
                      const name = typeof t === "string" ? t : t.name;
                      return <SelectItem key={name} value={name}>{name}</SelectItem>;
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Subject *</Label>
                <Input value={f.subject ?? ""} onChange={(e) => set("subject", e.target.value)} placeholder="Short summary" />
              </div>
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input type="date" value={f.date ?? ""} onChange={(e) => set("date", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea rows={3} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="Describe what happened" />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-2"><Paperclip className="h-3.5 w-3.5" /> Supporting document</Label>
                <Input type="file" onChange={(e) => set("document", e.target.files?.[0]?.name ?? "")} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button className="bg-gradient-emerald text-white" disabled={!valid} onClick={submit}>Submit complaint</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">ID</th>
                <th className="p-3 text-left">Against</th>
                <th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Subject</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="p-3 font-medium">{c.id}</td>
                  <td className="p-3">{c.against}</td>
                  <td className="p-3">{c.type}</td>
                  <td className="p-3 max-w-[280px]">
                    <div className="truncate">{c.subject}</div>
                    {c.description && <div className="text-xs text-muted-foreground truncate">{c.description}</div>}
                  </td>
                  <td className="p-3 whitespace-nowrap">{c.date}</td>
                  <td className="p-3"><Badge variant="outline" className={tone[c.status]}>{c.status}</Badge></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">You have not raised any complaints.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
