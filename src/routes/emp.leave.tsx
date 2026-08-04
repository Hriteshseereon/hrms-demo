import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plane, Plus, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { LEAVE_TYPES, LEAVE_APPLICATIONS, type LeaveApplication } from "@/lib/leave-data";
import { getEmployeeProfile } from "@/lib/employee-directory";
import { useCurrentEmployee } from "@/lib/emp-session";
import { useSharedList } from "@/lib/shared-list";

export const Route = createFileRoute("/emp/leave")({
  head: () => ({ meta: [
    { title: "My Leave — SeerHR Employee Portal" },
    { name: "description", content: "Apply for leave, attach supporting documents and track the status of your leave requests." },
    { property: "og:title", content: "My Leave — SeerHR Employee Portal" },
    { property: "og:description", content: "Apply for leave and track approvals and balances." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpLeave,
});

const tone: Record<string, string> = {
  Pending: "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  Approved: "border-primary/30 bg-primary/10 text-primary",
  Rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

const daysBetween = (a: string, b: string) =>
  a && b ? Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 86400000) + 1) : 0;

function EmpLeave() {
  const me = useCurrentEmployee();
  const p = getEmployeeProfile(me.id);
  // Shared with the Org Admin Leave module so admin approvals and employee
  // applications always reflect the same list.
  const [allRows, setRows] = useSharedList<LeaveApplication>("leave-applications", LEAVE_APPLICATIONS);
  const rows = allRows.filter((a) => a.empId === me.id);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const set = (k: string, v: string) => setF((prev) => ({ ...prev, [k]: v }));

  const valid = f.leaveType && f.from && f.to;

  function submit() {
    const app: LeaveApplication = {
      id: `LVA-${5100 + rows.length}`,
      employee: me.name,
      empId: me.id,
      leaveType: f.leaveType,
      from: f.from,
      to: f.to,
      days: daysBetween(f.from, f.to),
      description: f.description ?? "",
      attachment: f.attachment || undefined,
      status: "Pending",
    };
    setRows((r) => [app, ...r]);
    setF({});
    setOpen(false);
    toast.success("Leave request submitted for approval");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Plane className="h-6 w-6 text-primary" /> My Leave
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Apply for leave, attach documents and track approvals and remaining balance.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> Apply for leave</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Apply for leave</DialogTitle>
              <DialogDescription>Submitted as {me.name} ({me.id}) to your reporting manager.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="space-y-1.5">
                <Label>Leave type *</Label>
                <Select value={f.leaveType} onValueChange={(v) => set("leaveType", v)}>
                  <SelectTrigger><SelectValue placeholder="Select leave type" /></SelectTrigger>
                  <SelectContent>
                    {LEAVE_TYPES.filter((t) => t.status === "Active").map((t) => (
                      <SelectItem key={t.id} value={t.name}>{t.name} · max {t.maxDays} days</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>From *</Label>
                  <Input type="date" value={f.from ?? ""} onChange={(e) => set("from", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>To *</Label>
                  <Input type="date" value={f.to ?? ""} onChange={(e) => set("to", e.target.value)} />
                </div>
              </div>
              {f.from && f.to && (
                <div className="text-xs text-muted-foreground">Duration: {daysBetween(f.from, f.to)} day(s)</div>
              )}
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea rows={3} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="Reason for leave" />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-2"><Paperclip className="h-3.5 w-3.5" /> Attachment</Label>
                <Input type="file" onChange={(e) => set("attachment", e.target.files?.[0]?.name ?? "")} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button className="bg-gradient-emerald text-white" disabled={!valid} onClick={submit}>Submit request</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {p.leave.map((l) => (
          <Card key={l.type} className="shadow-card"><CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{l.type}</span>
              <Badge variant="outline">{l.total - l.used} left</Badge>
            </div>
            <Progress value={(l.used / l.total) * 100} className="h-2" />
            <div className="text-xs text-muted-foreground">{l.used} used of {l.total} entitled</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card overflow-hidden">
        <div className="p-4 font-semibold text-sm border-b border-border">My leave requests</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Request</th>
                <th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Dates</th>
                <th className="p-3 text-left">Days</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30">
                  <td className="p-3 font-medium">{r.id}</td>
                  <td className="p-3">{r.leaveType}</td>
                  <td className="p-3 whitespace-nowrap">{r.from} → {r.to}</td>
                  <td className="p-3">{r.days}</td>
                  <td className="p-3 max-w-[280px]">
                    <div className="truncate">{r.description}</div>
                    {r.attachment && <div className="text-xs text-muted-foreground flex items-center gap-1"><Paperclip className="h-3 w-3" />{r.attachment}</div>}
                    {r.decisionReason && <div className="text-xs text-muted-foreground mt-0.5">Reason: {r.decisionReason}</div>}
                  </td>
                  <td className="p-3"><Badge variant="outline" className={tone[r.status]}>{r.status}</Badge></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">You have no leave requests yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
