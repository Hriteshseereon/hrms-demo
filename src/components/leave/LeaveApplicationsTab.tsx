import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, Search, Check, X, Paperclip, Download, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { EMPLOYEE_OPTIONS } from "@/lib/hr-data";
import { LEAVE_APPLICATIONS, LEAVE_TYPES, type LeaveApplication } from "@/lib/leave-data";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";

type Decision = { row: LeaveApplication; action: "Approved" | "Rejected" } | null;

const dayCount = (from: string, to: string) => {
  const a = new Date(from).getTime();
  const b = new Date(to).getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return 1;
  return Math.round((b - a) / 86400000) + 1;
};

export function LeaveApplicationsTab() {
  const [rows, setRows] = useSharedList<LeaveApplication>("leave-applications", LEAVE_APPLICATIONS);
  const [open, setOpen] = useState(false);
  const [decision, setDecision] = useState<Decision>(null);
  const [reason, setReason] = useState("");
  const [q, setQ] = useState("");

  const commit = () => {
    if (!decision) return;
    setRows((r) => r.map((x) => (x.id === decision.row.id
      ? { ...x, status: decision.action, decisionReason: reason.trim() } : x)));
    toast.success(`${decision.row.employee}'s leave ${decision.action.toLowerCase()}`);
    setDecision(null);
    setReason("");
  };

  const term = q.trim().toLowerCase();
  const filtered = term
    ? rows.filter((a) => [a.id, a.employee, a.empId, a.leaveType, a.status, a.description]
        .some((v) => String(v ?? "").toLowerCase().includes(term)))
    : rows;

  const columns = ["Reference", "Employee", "Emp ID", "Leave Type", "From", "To", "Days", "Description", "Attachment", "Status", "Note"];
  const reportRows: (string | number)[][] = filtered.map((a) => [
    a.id, a.employee, a.empId, a.leaveType, a.from, a.to, a.days,
    a.description, a.attachment || "—", a.status, a.decisionReason || "—",
  ]);

  function downloadPdf() {
    const ok = exportReportPdf({
      title: "Leave Applications Register",
      subtitle: "Leave requests with approval decisions and notes",
      filters: [{ label: "Search", value: q.trim() || "—" }],
      summary: [
        { label: "Applications", value: String(filtered.length) },
        { label: "Pending", value: String(filtered.filter((a) => a.status === "Pending").length) },
        { label: "Approved", value: String(filtered.filter((a) => a.status === "Approved").length) },
        { label: "Rejected", value: String(filtered.filter((a) => a.status === "Rejected").length) },
      ],
      columns, rows: reportRows,
    });
    if (ok) toast.success("Leave register PDF ready in the print dialog");
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search leave applications…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <div className="text-xs text-muted-foreground">
            {rows.filter((r) => r.status === "Pending").length} pending approval
          </div>
          <Button size="sm" variant="outline" className="ml-auto" onClick={() => { exportCsv("leave-applications", columns, reportRows); toast.success("CSV exported"); }}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button size="sm" variant="outline" onClick={downloadPdf}>
            <FileText className="h-4 w-4" /> PDF
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> Apply Leave
              </Button>
            </DialogTrigger>
            <NewLeaveApplicationDialog
              onSubmit={(a) => { setRows((r) => [a, ...r]); setOpen(false); toast.success(`Leave application raised for ${a.employee}`); }}
            />
          </Dialog>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Reference</th>
                <th className="p-3 text-left">Employee</th>
                <th className="p-3 text-left">Leave Type</th>
                <th className="p-3 text-left">Date Range</th>
                <th className="p-3 text-left">Days</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Attachment</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30 transition align-top">
                  <td className="p-3 font-medium">{a.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{a.employee}</div>
                    <div className="text-xs text-muted-foreground">{a.empId}</div>
                  </td>
                  <td className="p-3">{a.leaveType}</td>
                  <td className="p-3 text-xs text-muted-foreground">{a.from} → {a.to}</td>
                  <td className="p-3">{a.days}</td>
                  <td className="p-3 max-w-[220px]">
                    <div>{a.description}</div>
                    {a.decisionReason && (
                      <div className="text-xs text-muted-foreground mt-1">Note: {a.decisionReason}</div>
                    )}
                  </td>
                  <td className="p-3 text-xs">
                    {a.attachment ? (
                      <span className="inline-flex items-center gap-1 text-primary"><Paperclip className="h-3.5 w-3.5" />{a.attachment}</span>
                    ) : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className={
                      a.status === "Approved" ? "border-primary/30 bg-primary/10 text-primary"
                      : a.status === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
                      : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"
                    }>{a.status}</Badge>
                  </td>
                  <td className="p-3 text-right">
                    {a.status === "Pending" ? (
                      <div className="flex justify-end gap-2">
                        <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"
                          onClick={() => { setReason(""); setDecision({ row: a, action: "Approved" }); }}>
                          <Check className="h-4 w-4" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => { setReason(""); setDecision({ row: a, action: "Rejected" }); }}>
                          <X className="h-4 w-4" /> Reject
                        </Button>
                      </div>
                    ) : <span className="text-xs text-muted-foreground">Closed</span>}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="p-10 text-center text-sm text-muted-foreground">No leave applications match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!decision} onOpenChange={(o) => !o && setDecision(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{decision?.action === "Rejected" ? "Reject" : "Approve"} Leave</DialogTitle>
            <DialogDescription>
              {decision?.row.employee} · {decision?.row.leaveType} · {decision?.row.from} → {decision?.row.to}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Reason {decision?.action === "Rejected" && <span className="text-destructive">*</span>}
            </Label>
            <Textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={decision?.action === "Rejected"
                ? "Why is this leave request being rejected?"
                : "Optional note for the approval record."}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDecision(null)}>Cancel</Button>
            <Button
              disabled={decision?.action === "Rejected" && !reason.trim()}
              className={decision?.action === "Rejected"
                ? "bg-destructive text-destructive-foreground"
                : "bg-gradient-emerald text-white shadow-premium"}
              onClick={commit}
            >
              Confirm {decision?.action === "Rejected" ? "Rejection" : "Approval"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NewLeaveApplicationDialog({ onSubmit }: { onSubmit: (a: LeaveApplication) => void }) {
  const [emp, setEmp] = useState("");
  const [type, setType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState("");

  const valid = emp && type && from && to && description.trim();

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Apply for Leave</DialogTitle>
        <DialogDescription>Raise a leave request on behalf of an employee.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Employee *</Label>
          <Select value={emp} onValueChange={setEmp}>
            <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
            <SelectContent>
              {EMPLOYEE_OPTIONS.map((e) => (
                <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Leave type *</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue placeholder="Select leave type" /></SelectTrigger>
            <SelectContent>
              {LEAVE_TYPES.map((t) => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">From *</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">To *</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Attachment</Label>
          <Input type="file" onChange={(e) => setAttachment(e.target.files?.[0]?.name ?? "")} />
          {attachment && <p className="text-xs text-muted-foreground">{attachment}</p>}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Description *</Label>
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Reason for the leave…" />
        </div>
      </div>
      <DialogFooter>
        <Button
          disabled={!valid}
          className="bg-gradient-emerald text-white shadow-premium"
          onClick={() => {
            const e = EMPLOYEE_OPTIONS.find((x) => x.id === emp)!;
            onSubmit({
              id: `LVA-${Math.floor(Math.random() * 9000) + 1000}`,
              employee: e.name, empId: e.id, leaveType: type, from, to,
              days: dayCount(from, to), description: description.trim(),
              attachment: attachment || undefined, status: "Pending",
            });
          }}
        >
          Submit Application
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
