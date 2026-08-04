import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, UserX } from "lucide-react";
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
import { TERMINATIONS, TERMINATION_TYPES, type Termination } from "@/lib/employee-cases";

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

export function TerminationsTab() {
  const [rows, setRows] = useSharedList<Termination>("terminations", TERMINATIONS);
  const [open, setOpen] = useState(false);

  const [type, setType] = useState("");
  const [emp, setEmp] = useState("");
  const [noticeDate, setNoticeDate] = useState("");
  const [terminationDate, setTerminationDate] = useState("");
  const [description, setDescription] = useState("");
  const [document, setDocument] = useState("");

  const valid = type && emp && noticeDate && terminationDate;

  function submit() {
    const e = EMPLOYEE_OPTIONS.find((x) => x.id === emp);
    const row: Termination = {
      id: `TRM-${Math.floor(Math.random() * 9000) + 1000}`,
      employee: e?.name ?? emp,
      empId: emp,
      type,
      noticeDate,
      terminationDate,
      description: description.trim() || undefined,
      document: document || undefined,
    };
    setRows((p) => [row, ...p]);
    setOpen(false);
    setType(""); setEmp(""); setNoticeDate(""); setTerminationDate(""); setDescription(""); setDocument("");
    toast.success(`Termination recorded for ${row.employee}`);
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <UserX className="h-3.5 w-3.5" /> {rows.length} termination records
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> New Termination
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>New Termination</DialogTitle>
                <DialogDescription>Record a termination against an employee record.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <Field label="Termination type" required>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {TERMINATION_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Employee" required>
                  <Select value={emp} onValueChange={setEmp}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>
                      {EMPLOYEE_OPTIONS.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Notice date" required>
                    <Input type="date" value={noticeDate} onChange={(e) => setNoticeDate(e.target.value)} />
                  </Field>
                  <Field label="Termination date" required>
                    <Input type="date" value={terminationDate} onChange={(e) => setTerminationDate(e.target.value)} />
                  </Field>
                </div>
                <Field label="Description">
                  <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
                    placeholder="Background, handover, settlement notes…" />
                </Field>
                <Field label="Document attachment">
                  <Input type="file" onChange={(e) => setDocument(e.target.files?.[0]?.name ?? "")} />
                  {document && <p className="text-xs text-muted-foreground">{document}</p>}
                </Field>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!valid} className="bg-gradient-emerald text-white shadow-premium" onClick={submit}>
                  Save Termination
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
                <th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Notice date</th>
                <th className="p-3 text-left">Termination date</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Document</th>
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
                  <td className="p-3">
                    <Badge variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">{r.type}</Badge>
                  </td>
                  <td className="p-3 text-muted-foreground">{r.noticeDate}</td>
                  <td className="p-3 font-medium">{r.terminationDate}</td>
                  <td className="p-3 text-xs text-muted-foreground max-w-[260px]">{r.description ?? "—"}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.document ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
