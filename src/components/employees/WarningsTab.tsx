import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEE_OPTIONS } from "@/lib/hr-data";
import { WARNINGS, WARNING_TYPES, SEVERITIES, type Severity, type Warning } from "@/lib/employee-cases";
import { cn } from "@/lib/utils";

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

const severityTone: Record<Severity, string> = {
  Low: "border-primary/30 bg-primary/10 text-primary",
  Medium: "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  High: "border-destructive/30 bg-destructive/10 text-destructive",
  Critical: "border-destructive bg-destructive text-destructive-foreground",
};

export function WarningsTab() {
  const [rows, setRows] = useSharedList<Warning>("warnings", WARNINGS);
  const [open, setOpen] = useState(false);

  const [emp, setEmp] = useState("");
  const [warningBy, setWarningBy] = useState("");
  const [type, setType] = useState("");
  const [subject, setSubject] = useState("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");

  const valid = emp && warningBy.trim() && type && subject.trim() && severity && date;

  function submit() {
    const e = EMPLOYEE_OPTIONS.find((x) => x.id === emp);
    const row: Warning = {
      id: `WRN-${Math.floor(Math.random() * 9000) + 1000}`,
      employee: e?.name ?? emp,
      empId: emp,
      warningBy: warningBy.trim(),
      type,
      subject: subject.trim(),
      severity: severity as Severity,
      date,
      description: description.trim() || undefined,
    };
    setRows((p) => [row, ...p]);
    setOpen(false);
    setEmp(""); setWarningBy(""); setType(""); setSubject(""); setSeverity(""); setDate(""); setDescription("");
    toast.success(`Warning issued to ${row.employee}`);
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" /> {rows.length} warnings on record
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> New Warning
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Issue Warning</DialogTitle>
                <DialogDescription>Record a formal warning against an employee.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <Field label="Employee" required>
                  <Select value={emp} onValueChange={setEmp}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>
                      {EMPLOYEE_OPTIONS.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Warning by" required>
                    <Input value={warningBy} onChange={(e) => setWarningBy(e.target.value)} placeholder="e.g. Priya Nair" />
                  </Field>
                  <Field label="Warning type" required>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        {WARNING_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <Field label="Subject" required>
                  <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Short summary of the issue" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Severity" required>
                    <Select value={severity} onValueChange={(v) => setSeverity(v as Severity)}>
                      <SelectTrigger><SelectValue placeholder="Select severity" /></SelectTrigger>
                      <SelectContent>
                        {SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Date" required>
                    <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </Field>
                </div>
                <Field label="Description">
                  <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
                    placeholder="Details of the incident and expected corrective action…" />
                </Field>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!valid} className="bg-gradient-emerald text-white shadow-premium" onClick={submit}>
                  Issue Warning
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">ID</th>
                <th className="p-3 text-left">Employee</th>
                <th className="p-3 text-left">Warning by</th>
                <th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Subject</th>
                <th className="p-3 text-left">Severity</th>
                <th className="p-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{r.employee}</div>
                    <div className="text-xs text-muted-foreground">{r.empId}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{r.warningBy}</td>
                  <td className="p-3">{r.type}</td>
                  <td className="p-3">
                    <div className="font-medium">{r.subject}</div>
                    {r.description && <div className="text-xs text-muted-foreground max-w-[280px]">{r.description}</div>}
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className={cn(severityTone[r.severity])}>{r.severity}</Badge>
                  </td>
                  <td className="p-3 text-muted-foreground">{r.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
