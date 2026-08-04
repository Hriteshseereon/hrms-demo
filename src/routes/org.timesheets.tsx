import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Clock3, Check, X, Plus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { TimesheetFormatsTab } from "@/components/masters/MasterExtras";
import {
  timesheetStore, setTimesheetStatus, type TimesheetEntry, type TimesheetStatus,
} from "@/lib/timesheet-data";
import { EMPLOYEES } from "@/lib/employee-directory";

export const Route = createFileRoute("/org/timesheets")({
  head: () => ({ meta: [
    { title: "Timesheets — SeerHR" },
    { name: "description", content: "Review, approve and configure employee timesheets across the organization." },
    { property: "og:title", content: "Timesheets — SeerHR" },
    { property: "og:description", content: "Track logged hours by employee and approve submitted timesheets." },
  ]}),
  component: OrgTimesheets,
});

const badgeFor = (s: TimesheetStatus) =>
  s === "Approved" ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
    : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]";

function OrgTimesheets() {
  const rows = timesheetStore.use();
  const [emp, setEmp] = useState("all");
  const [status, setStatus] = useState("all");
  const [reject, setReject] = useState<TimesheetEntry | null>(null);
  const [reason, setReason] = useState("");

  const filtered = useMemo(
    () => rows.filter((r) => (emp === "all" || r.empId === emp) && (status === "all" || r.status === status)),
    [rows, emp, status],
  );

  const totals = filtered.reduce((s, r) => s + r.hours, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Clock3 className="h-6 w-6 text-primary" /> Timesheets</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everything employees logged against tasks — approve, reject or reconfigure the format they fill.
        </p>
      </div>

      <Tabs defaultValue="entries">
        <ScrollTabsList>
          <TabsTrigger value="entries"><Clock3 className="h-4 w-4" /> Submitted Timesheets</TabsTrigger>
          <TabsTrigger value="formats"><Plus className="h-4 w-4" /> Timesheet Formats</TabsTrigger>
        </ScrollTabsList>

        <TabsContent value="entries" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Employee</Label>
              <Select value={emp} onValueChange={setEmp}>
                <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All employees</SelectItem>
                  {EMPLOYEES.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {["Draft", "Submitted", "Approved", "Rejected"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="ml-auto rounded-lg border border-border bg-muted/40 px-4 py-2 text-sm">
              <span className="text-muted-foreground">Total hours</span> <span className="font-semibold">{totals.toFixed(2)}</span>
            </div>
          </CardContent></Card>

          <Card className="shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left">Employee</th><th className="p-3 text-left">Date</th>
                    <th className="p-3 text-left">Task</th><th className="p-3 text-left">Time</th>
                    <th className="p-3 text-right">Hours</th><th className="p-3 text-left">Task status</th>
                    <th className="p-3 text-left">Status</th><th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30 align-top">
                      <td className="p-3 font-medium">{r.employee}<div className="text-xs font-normal text-muted-foreground">{r.format}</div></td>
                      <td className="p-3 text-muted-foreground">{r.date}</td>
                      <td className="p-3">{r.task}<div className="text-xs text-muted-foreground">{r.description}</div></td>
                      <td className="p-3 text-muted-foreground">{r.start && r.end ? `${r.start} – ${r.end}` : "—"}</td>
                      <td className="p-3 text-right font-semibold">{r.hours}</td>
                      <td className="p-3 text-muted-foreground">{r.taskStatus}</td>
                      <td className="p-3">
                        <Badge variant="outline" className={badgeFor(r.status)}>{r.status}</Badge>
                        {r.remarks && <div className="text-xs text-muted-foreground mt-1">{r.remarks}</div>}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        {r.status === "Submitted" ? (
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => { setTimesheetStatus(r.id, "Approved"); toast.success("Timesheet approved"); }}>
                              <Check className="h-4 w-4 text-primary" /> Approve
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => { setReject(r); setReason(""); }}>
                              <X className="h-4 w-4 text-destructive" /> Reject
                            </Button>
                          </div>
                        ) : <span className="text-xs text-muted-foreground">—</span>}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-muted-foreground">No timesheets match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="formats" className="pt-4"><TimesheetFormatsTab /></TabsContent>
      </Tabs>

      <Dialog open={!!reject} onOpenChange={(o) => !o && setReject(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject timesheet</DialogTitle>
            <DialogDescription>A reason is required and will be visible to {reject?.employee}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Reason <span className="text-destructive">*</span></Label>
            <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReject(null)}>Cancel</Button>
            <Button
              disabled={!reason.trim()}
              variant="destructive"
              onClick={() => { setTimesheetStatus(reject!.id, "Rejected", reason.trim()); setReject(null); toast.success("Timesheet rejected"); }}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Input type="hidden" />
    </div>
  );
}
