import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, MessageSquareWarning } from "lucide-react";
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
import { COMPLAINTS, COMPLAINT_TYPES, type Complaint } from "@/lib/employee-cases";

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

const statusTone: Record<Complaint["status"], string> = {
  Open: "border-destructive/30 bg-destructive/10 text-destructive",
  Investigating: "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  Resolved: "border-primary/30 bg-primary/10 text-primary",
};

export function ComplaintsTab() {
  const [rows, setRows] = useSharedList<Complaint>("complaints", COMPLAINTS);
  const [open, setOpen] = useState(false);

  const [complaintBy, setComplaintBy] = useState("");
  const [against, setAgainst] = useState("");
  const [type, setType] = useState("");
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [document, setDocument] = useState("");

  const valid = complaintBy.trim() && against.trim() && type && subject.trim() && date;

  function submit() {
    const row: Complaint = {
      id: `CMP-${Math.floor(Math.random() * 9000) + 1000}`,
      complaintBy: complaintBy.trim(),
      against: against.trim(),
      type,
      subject: subject.trim(),
      date,
      description: description.trim() || undefined,
      document: document || undefined,
      status: "Open",
    };
    setRows((p) => [row, ...p]);
    setOpen(false);
    setComplaintBy(""); setAgainst(""); setType(""); setSubject(""); setDate(""); setDescription(""); setDocument("");
    toast.success("Complaint logged");
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <MessageSquareWarning className="h-3.5 w-3.5" />
            {rows.filter((r) => r.status !== "Resolved").length} open · {rows.length} total
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> New Complaint
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>New Complaint</DialogTitle>
                <DialogDescription>Log a complaint raised by or against an employee.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Complaint by" required>
                    <Input value={complaintBy} onChange={(e) => setComplaintBy(e.target.value)} placeholder="Employee name" />
                  </Field>
                  <Field label="Against" required>
                    <Input value={against} onChange={(e) => setAgainst(e.target.value)} placeholder="Person or team" />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Type" required>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        {COMPLAINT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Date" required>
                    <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </Field>
                </div>
                <Field label="Subject" required>
                  <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Short summary" />
                </Field>
                <Field label="Description">
                  <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
                    placeholder="What happened, when and who was involved…" />
                </Field>
                <Field label="Document upload">
                  <Input type="file" onChange={(e) => setDocument(e.target.files?.[0]?.name ?? "")} />
                  {document && <p className="text-xs text-muted-foreground">{document}</p>}
                </Field>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!valid} className="bg-gradient-emerald text-white shadow-premium" onClick={submit}>
                  Log Complaint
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
                <th className="p-3 text-left">Complaint by</th>
                <th className="p-3 text-left">Against</th>
                <th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Subject</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Document</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="p-3 font-semibold">{r.complaintBy}</td>
                  <td className="p-3">{r.against}</td>
                  <td className="p-3">
                    <Badge variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">{r.type}</Badge>
                  </td>
                  <td className="p-3">
                    <div className="font-medium">{r.subject}</div>
                    {r.description && <div className="text-xs text-muted-foreground max-w-[280px]">{r.description}</div>}
                  </td>
                  <td className="p-3 text-muted-foreground">{r.date}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.document ?? "—"}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={statusTone[r.status]}>{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
