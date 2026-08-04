import { createFileRoute } from "@tanstack/react-router";
import { useSharedList } from "@/lib/shared-list";
import { useMemo, useState } from "react";
import { LifeBuoy, Plus, Search, Eye, Trash2, Download, FileText } from "lucide-react";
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
import { EMPLOYEE_OPTIONS, DESIGNATIONS } from "@/lib/hr-data";
import { DEPARTMENT_NAMES } from "@/lib/finance-data";
import {
  ORG_TICKETS, ISSUE_TYPES, TICKET_SEVERITIES, TICKET_STATUSES, type OrgTicket, type TicketStatus,
} from "@/lib/support-data";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";

export const Route = createFileRoute("/org/support")({
  head: () => ({
    meta: [
      { title: "Support Tickets — SeerHR" },
      { name: "description", content: "Tickets raised by employees with unattended, attended and resolved status tracking." },
      { property: "og:title", content: "Support Tickets — SeerHR" },
      { property: "og:description", content: "Tickets raised by employees with unattended, attended and resolved status tracking." },
    ],
  }),
  component: SupportPage,
});

const statusClass: Record<string, string> = {
  Unattended: "border-destructive/30 bg-destructive/10 text-destructive",
  Attended: "border-gold/30 bg-gold/15 text-[oklch(0.35_0.08_85)]",
  Resolved: "border-primary/30 bg-primary/10 text-primary",
};

const severityClass: Record<string, string> = {
  Critical: "border-destructive/30 bg-destructive/10 text-destructive",
  High: "border-gold/30 bg-gold/15 text-[oklch(0.35_0.08_85)]",
  Medium: "border-primary/30 bg-primary/10 text-primary",
  Low: "border-border bg-muted text-muted-foreground",
};

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}

const nextId = (n: number) => `TKT-${1041 + n + 1}`;

function SupportPage() {
  const [rows, setRows] = useSharedList<OrgTicket>("org-tickets", ORG_TICKETS);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [open, setOpen] = useState(false);
  const [viewTicket, setViewTicket] = useState<OrgTicket | null>(null);
  const [deleteTicket, setDeleteTicket] = useState<OrgTicket | null>(null);

  const [employee, setEmployee] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const [associate, setAssociate] = useState("");
  const [sev, setSev] = useState("Medium");
  const [date, setDate] = useState("");
  const [expected, setExpected] = useState("");

  const ticketId = useMemo(() => nextId(rows.length), [rows.length]);

  const filtered = rows.filter((t) =>
    (status === "all" || t.status === status) &&
    (severity === "all" || t.severity === severity) &&
    (q === "" || t.employee.toLowerCase().includes(q.toLowerCase()) || t.id.toLowerCase().includes(q.toLowerCase()) || t.description.toLowerCase().includes(q.toLowerCase())));

  function submit() {
    setRows((p) => [{
      id: ticketId, employee, department, designation, issueType, description,
      associate, severity: sev, date, expected, status: "Unattended",
    }, ...p]);
    setOpen(false);
    setEmployee(""); setDepartment(""); setDesignation(""); setIssueType(""); setDescription("");
    setAssociate(""); setSev("Medium"); setDate(""); setExpected("");
    toast.success(`Ticket ${ticketId} created`);
  }

  function setTicketStatus(id: string, s: TicketStatus) {
    setRows((p) => p.map((t) => (t.id === id ? { ...t, status: s } : t)));
    toast.success(`${id} marked ${s.toLowerCase()}`);
  }

  const stats = TICKET_STATUSES.map((s) => ({ l: s, v: rows.filter((t) => t.status === s).length }));

  const REPORT_COLUMNS = ["Ticket", "Employee", "Designation", "Department", "Issue", "Description", "Associate", "Severity", "Raised", "Expected", "Status"];
  const reportRows = filtered.map((t) => [t.id, t.employee, t.designation, t.department, t.issueType, t.description, t.associate || "—", t.severity, t.date, t.expected || "—", t.status]);

  function downloadPdf() {
    const ok = exportReportPdf({
      title: "Support Ticket Register",
      subtitle: "Employee-raised tickets with severity and resolution status",
      filters: [
        { label: "Status", value: status === "all" ? "All statuses" : status },
        { label: "Severity", value: severity === "all" ? "All severities" : severity },
        { label: "Search", value: q.trim() || "—" },
      ],
      summary: stats.map((s) => ({ label: s.l, value: String(s.v) })),
      columns: REPORT_COLUMNS,
      rows: reportRows,
    });
    if (ok) toast.success("Ticket register PDF ready in the print dialog");
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <LifeBuoy className="h-6 w-6 text-primary" /> Support Tickets
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tickets raised by employees. Update the status as they are attended and resolved.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => { exportCsv("support-tickets", REPORT_COLUMNS, reportRows); toast.success("CSV exported"); }}>
          <Download className="h-4 w-4" /> CSV
        </Button>
        <Button size="sm" variant="outline" onClick={downloadPdf}>
          <FileText className="h-4 w-4" /> Export PDF
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-emerald text-white"><Plus className="h-4 w-4 mr-2" /> New Ticket</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Support Ticket</DialogTitle>
              <DialogDescription>Ticket ID <span className="font-mono">{ticketId}</span> is generated automatically.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <Field label="Employee name" required>
                <Select value={employee} onValueChange={(v) => {
                  setEmployee(v);
                  const e = EMPLOYEE_OPTIONS.find((x) => x.name === v);
                  if (e) setDesignation(e.designation);
                }}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{EMPLOYEE_OPTIONS.map((e) => <SelectItem key={e.id} value={e.name}>{e.name} · {e.id}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Ticket ID"><Input value={ticketId} readOnly className="font-mono bg-muted/50" /></Field>
              <Field label="Department" required>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>{DEPARTMENT_NAMES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Designation">
                <Select value={designation} onValueChange={setDesignation}>
                  <SelectTrigger><SelectValue placeholder="Select designation" /></SelectTrigger>
                  <SelectContent>{DESIGNATIONS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Issue type" required>
                <Select value={issueType} onValueChange={setIssueType}>
                  <SelectTrigger><SelectValue placeholder="Select issue type" /></SelectTrigger>
                  <SelectContent>{ISSUE_TYPES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Severity" required>
                <Select value={sev} onValueChange={setSev}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TICKET_SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Concerned person / associate">
                <Input value={associate} onChange={(e) => setAssociate(e.target.value)} placeholder="e.g. Nitin Rao (IT)" />
              </Field>
              <Field label="Date" required><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              <Field label="Expected resolution date"><Input type="date" value={expected} onChange={(e) => setExpected(e.target.value)} /></Field>
              <div className="sm:col-span-2">
                <Field label="Description" required>
                  <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the issue" />
                </Field>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!employee || !department || !issueType || !description.trim() || !date} className="bg-gradient-emerald text-white" onClick={submit}>
                Create Ticket
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.l} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
            <div className="text-2xl font-bold mt-1">{s.v}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-4 grid gap-3 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tickets…" className="pl-9" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {TICKET_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={severity} onValueChange={setSeverity}>
          <SelectTrigger><SelectValue placeholder="Severity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All severities</SelectItem>
            {TICKET_SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </CardContent></Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{["Ticket", "Employee", "Department", "Issue", "Associate", "Severity", "Raised", "Expected", "Status", "Actions"].map((h) => (
                <th key={h} className="p-3 text-left font-semibold">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-muted/30 align-top">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{t.id}</td>
                  <td className="p-3 font-medium">{t.employee}<div className="text-xs text-muted-foreground">{t.designation}</div></td>
                  <td className="p-3 text-muted-foreground">{t.department}</td>
                  <td className="p-3">{t.issueType}<div className="text-xs text-muted-foreground max-w-[260px]">{t.description}</div></td>
                  <td className="p-3 text-muted-foreground">{t.associate || "—"}</td>
                  <td className="p-3"><Badge variant="outline" className={severityClass[t.severity]}>{t.severity}</Badge></td>
                  <td className="p-3 text-muted-foreground">{t.date}</td>
                  <td className="p-3 text-muted-foreground">{t.expected || "—"}</td>
                  <td className="p-3">
                    <Select value={t.status} onValueChange={(v) => setTicketStatus(t.id, v as TicketStatus)}>
                      <SelectTrigger className="w-[150px] h-8">
                        <Badge variant="outline" className={statusClass[t.status]}>{t.status}</Badge>
                      </SelectTrigger>
                      <SelectContent>{TICKET_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8" title="View" onClick={() => setViewTicket(t)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete" onClick={() => setDeleteTicket(t)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={10} className="p-12 text-center text-sm text-muted-foreground">
                  <LifeBuoy className="h-8 w-8 mx-auto mb-3 opacity-40" />No tickets match the filters.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!viewTicket} onOpenChange={(o) => !o && setViewTicket(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewTicket?.id}</DialogTitle>
            <DialogDescription>Support ticket detail</DialogDescription>
          </DialogHeader>
          <dl className="divide-y divide-border text-sm">
            {viewTicket && ([
              ["Employee", viewTicket.employee], ["Designation", viewTicket.designation],
              ["Department", viewTicket.department], ["Issue type", viewTicket.issueType],
              ["Severity", viewTicket.severity], ["Associate", viewTicket.associate || "—"],
              ["Raised on", viewTicket.date], ["Expected resolution", viewTicket.expected || "—"],
              ["Status", viewTicket.status], ["Description", viewTicket.description],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-3 py-2">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="col-span-2 break-words">{v || "—"}</dd>
              </div>
            ))}
          </dl>
          <DialogFooter><Button variant="outline" onClick={() => setViewTicket(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTicket} onOpenChange={(o) => !o && setDeleteTicket(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {deleteTicket?.id}?</DialogTitle>
            <DialogDescription>The ticket is removed from the register. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTicket(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                setRows((p) => p.filter((t) => t.id !== deleteTicket!.id));
                toast.success(`${deleteTicket!.id} deleted`);
                setDeleteTicket(null);
              }}
            ><Trash2 className="h-4 w-4" /> Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
