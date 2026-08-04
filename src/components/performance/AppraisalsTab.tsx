import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, BadgeIndianRupee, ArrowRight } from "lucide-react";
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
import { PAYROLL_EMPLOYEES } from "@/lib/finance-data";
import {
  APPRAISALS, APPRAISAL_METHODS, REVIEW_CYCLE_ROWS, EMPLOYEE_REVIEW_ROWS, type Appraisal,
} from "@/lib/performance-data";

const inr = (n: number) => `₹ ${n.toLocaleString("en-IN")}`;

export function AppraisalsTab() {
  const [rows, setRows] = useSharedList<Appraisal>("appraisals", APPRAISALS);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-semibold">Appraisals</div>
            <div className="text-xs text-muted-foreground">
              Increments derived from review cycles and employee reviews, with payroll auto-calculated.
            </div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> New Appraisal</Button>
            </DialogTrigger>
            <NewAppraisalDialog
              onSubmit={(a) => { setRows((r) => [a, ...r]); setOpen(false); toast.success(`Appraisal created for ${a.employee}`); }}
              onCancel={() => setOpen(false)}
              nextIndex={rows.length + 1}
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
                <th className="p-3 text-left">Review Cycle</th>
                <th className="p-3 text-left">Rating</th>
                <th className="p-3 text-left">Method</th>
                <th className="p-3 text-left">Hike</th>
                <th className="p-3 text-left">Payroll (Annual CTC)</th>
                <th className="p-3 text-left">Effective</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{a.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{a.employee}</div>
                    <div className="text-xs text-muted-foreground">{a.empId}</div>
                  </td>
                  <td className="p-3">{a.cycle}</td>
                  <td className="p-3 text-muted-foreground">{a.rating || "—"}</td>
                  <td className="p-3">{a.method}</td>
                  <td className="p-3 font-medium text-primary">+{a.percentage}%</td>
                  <td className="p-3">
                    <span className="text-muted-foreground">{inr(a.currentCtc)}</span>
                    <ArrowRight className="mx-1.5 inline h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-semibold">{inr(a.newCtc)}</span>
                  </td>
                  <td className="p-3 text-muted-foreground">{a.effectiveFrom}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={a.status === "Approved"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{a.status}</Badge>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={9} className="p-10 text-center text-sm text-muted-foreground">No appraisals yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function NewAppraisalDialog({
  onSubmit, onCancel, nextIndex,
}: { onSubmit: (a: Appraisal) => void; onCancel: () => void; nextIndex: number }) {
  const [empId, setEmpId] = useState("");
  const [cycle, setCycle] = useState("");
  const [method, setMethod] = useState("");
  const [pct, setPct] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [remarks, setRemarks] = useState("");

  const emp = PAYROLL_EMPLOYEES.find((e) => e.empId === empId);
  const review = EMPLOYEE_REVIEW_ROWS.find((r) => r.employee === emp?.name && r.cycle === cycle);
  const percentage = Number(pct) || 0;
  const currentCtc = emp?.ctc ?? 0;
  const newCtc = Math.round(currentCtc * (1 + percentage / 100));
  const valid = !!emp && !!cycle && !!method && percentage > 0 && !!effectiveFrom;

  return (
    <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>New Appraisal</DialogTitle>
        <DialogDescription>New payroll is auto-calculated from the current CTC and the appraisal percentage.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Employee *</Label>
          <Select value={empId} onValueChange={setEmpId}>
            <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
            <SelectContent>
              {PAYROLL_EMPLOYEES.map((e) => <SelectItem key={e.empId} value={e.empId}>{e.name} · {e.empId}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Review Cycle *</Label>
          <Select value={cycle} onValueChange={setCycle}>
            <SelectTrigger><SelectValue placeholder="Select review cycle" /></SelectTrigger>
            <SelectContent>
              {REVIEW_CYCLE_ROWS.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Appraisal Method *</Label>
          <Select value={method} onValueChange={setMethod}>
            <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
            <SelectContent>
              {APPRAISAL_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Appraisal Percentage (%) *</Label>
          <Input type="number" min="0" step="0.5" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="e.g. 12" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Effective From *</Label>
          <Input type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Review Rating</Label>
          <Input readOnly value={review?.rating || (emp && cycle ? "No review recorded" : "—")} className="bg-muted/40" />
        </div>

        <div className="sm:col-span-2 rounded-xl border border-border bg-muted/30 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold mb-3">
            <BadgeIndianRupee className="h-4 w-4 text-primary" /> Auto-calculated Payroll
          </div>
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">Current Annual CTC</div>
              <div className="font-medium">{emp ? inr(currentCtc) : "—"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Increment</div>
              <div className="font-medium text-primary">{emp && percentage ? `+${inr(newCtc - currentCtc)} (${percentage}%)` : "—"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">New Annual CTC</div>
              <div className="font-semibold">{emp && percentage ? inr(newCtc) : "—"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Current Monthly Gross</div>
              <div className="font-medium">{emp ? inr(emp.gross) : "—"}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs text-muted-foreground">Revised Monthly Gross</div>
              <div className="font-semibold">{emp && percentage ? inr(Math.round(emp.gross * (1 + percentage / 100))) : "—"}</div>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs font-medium text-muted-foreground">Remarks</Label>
          <Textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button
          disabled={!valid}
          className="bg-gradient-emerald text-white"
          onClick={() => {
            if (!emp) return;
            onSubmit({
              id: `APR-${String(nextIndex).padStart(3, "0")}`,
              empId: emp.empId,
              employee: emp.name,
              cycle,
              review: review?.id ?? "—",
              rating: review?.rating ?? "",
              method,
              percentage,
              currentCtc,
              newCtc,
              effectiveFrom,
              remarks,
              status: "Draft",
            });
          }}
        >
          Save Appraisal
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
