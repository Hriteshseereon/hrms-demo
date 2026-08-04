import { useState } from "react";
import { Play, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import {
  BANK_ACCOUNTS, PAY_FREQUENCIES, PAYROLL_EMPLOYEES, inr, type PayrollRun,
} from "@/lib/finance-data";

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

export function PayrollTab({ runs, onRun }: { runs: PayrollRun[]; onRun: (r: PayrollRun) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [frequency, setFrequency] = useState("Monthly");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [payDate, setPayDate] = useState("");
  const [bank, setBank] = useState(BANK_ACCOUNTS[0]);

  const gross = PAYROLL_EMPLOYEES.reduce((s, e) => s + e.gross, 0);
  const deductions = PAYROLL_EMPLOYEES.reduce((s, e) => s + e.deductions, 0);

  function submit() {
    onRun({
      id: `PR-${Math.floor(1000 + Math.random() * 8999)}`,
      title: title.trim(), frequency, periodStart: start, periodEnd: end, payDate,
      bankAccount: bank, employees: PAYROLL_EMPLOYEES.length, gross, deductions, status: "Processed",
    });
    setOpen(false);
    setTitle(""); setStart(""); setEnd(""); setPayDate("");
    toast.success("Payroll processed — payslips generated");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { l: "Employees on payroll", v: String(PAYROLL_EMPLOYEES.length) },
          { l: "Gross (monthly)", v: inr(gross) },
          { l: "Deductions", v: inr(deductions) },
          { l: "Net payable", v: inr(gross - deductions) },
        ].map((s) => (
          <Card key={s.l} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
            <div className="text-xl font-bold mt-1">{s.v}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <div className="font-semibold">Employee Salary Register</div>
            <div className="text-xs text-muted-foreground">Salary, deductions and net pay for the current period</div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-emerald text-white"><Play className="h-4 w-4" /> Run Payroll</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Payroll Run</DialogTitle>
                <DialogDescription>Payslips are generated automatically once the run is processed.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Title" required><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. July 2026 Salary" /></Field>
                </div>
                <Field label="Frequency" required>
                  <Select value={frequency} onValueChange={setFrequency}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{PAY_FREQUENCIES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Pay date" required><Input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} /></Field>
                <Field label="Pay period start" required><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
                <Field label="Pay period end" required><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
                <div className="sm:col-span-2">
                  <Field label="Bank account" required>
                    <Select value={bank} onValueChange={setBank}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{BANK_ACCOUNTS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!title.trim() || !start || !end || !payDate} className="bg-gradient-emerald text-white" onClick={submit}>
                  Run Payroll
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{["Employee", "Department", "Designation", "Annual CTC", "Gross", "Deductions", "Net Pay"].map((h) => (
                <th key={h} className="p-3 text-left">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {PAYROLL_EMPLOYEES.map((e) => (
                <tr key={e.empId} className="hover:bg-muted/30">
                  <td className="p-3 font-medium">{e.name}<div className="font-mono text-xs text-muted-foreground">{e.empId}</div></td>
                  <td className="p-3 text-muted-foreground">{e.department}</td>
                  <td className="p-3 text-muted-foreground">{e.designation}</td>
                  <td className="p-3">{inr(e.ctc)}</td>
                  <td className="p-3">{inr(e.gross)}</td>
                  <td className="p-3 text-destructive">- {inr(e.deductions)}</td>
                  <td className="p-3 font-semibold text-primary">{inr(e.gross - e.deductions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>

      <Card className="shadow-card"><CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Wallet className="h-4 w-4 text-primary" />
          <div className="font-semibold">Payroll Runs</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{["Run", "Title", "Frequency", "Period", "Pay date", "Bank", "Net", "Status"].map((h) => (
                <th key={h} className="p-3 text-left">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {runs.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="p-3 font-medium">{r.title}</td>
                  <td className="p-3 text-muted-foreground">{r.frequency}</td>
                  <td className="p-3 text-muted-foreground">{r.periodStart} → {r.periodEnd}</td>
                  <td className="p-3 text-muted-foreground">{r.payDate}</td>
                  <td className="p-3 text-muted-foreground">{r.bankAccount}</td>
                  <td className="p-3 font-semibold text-primary">{inr(r.gross - r.deductions)}</td>
                  <td className="p-3">
                    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </div>
  );
}
