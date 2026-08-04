import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, Wallet } from "lucide-react";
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
import { EMPLOYEE_OPTIONS, DESIGNATIONS, BRANCHES } from "@/lib/hr-data";
import { DEPARTMENT_NAMES, LOANS, inr, netLoanAmount, type Loan } from "@/lib/finance-data";

const ALL_BRANCHES = Object.values(BRANCHES).flat();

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

const statusClass: Record<string, string> = {
  Active: "border-primary/30 bg-primary/10 text-primary",
  Pending: "border-gold/30 bg-gold/15 text-[oklch(0.35_0.08_85)]",
  Closed: "border-border bg-muted text-muted-foreground",
};

export function LoansTab() {
  const [rows, setRows] = useSharedList<Loan>("loans", LOANS);
  const [open, setOpen] = useState(false);
  const [emp, setEmp] = useState("");
  const [branch, setBranch] = useState("");
  const [department, setDepartment] = useState("");
  const [designation, setDesignation] = useState("");
  const [amount, setAmount] = useState("");
  const [takenOn, setTakenOn] = useState("");
  const [returnBy, setReturnBy] = useState("");
  const [interest, setInterest] = useState("");

  const amt = Number(amount) || 0;
  const rate = Number(interest) || 0;

  function submit() {
    const e = EMPLOYEE_OPTIONS.find((x) => x.id === emp);
    setRows((p) => [{
      id: `LN-${9000 + p.length + 1}`,
      employee: e?.name ?? emp, empId: emp, branch, department,
      designation: designation || e?.designation || "—",
      amount: amt, takenOn, returnBy, interest: rate, status: "Pending",
    }, ...p]);
    setOpen(false);
    setEmp(""); setBranch(""); setDepartment(""); setDesignation(""); setAmount(""); setTakenOn(""); setReturnBy(""); setInterest("");
    toast.success("Loan request recorded");
  }

  const outstanding = rows.filter((r) => r.status !== "Closed").reduce((s, r) => s + netLoanAmount(r.amount, r.interest), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { l: "Active loans", v: String(rows.filter((r) => r.status === "Active").length) },
          { l: "Pending approval", v: String(rows.filter((r) => r.status === "Pending").length) },
          { l: "Outstanding (with interest)", v: inr(outstanding) },
        ].map((s) => (
          <Card key={s.l} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
            <div className="text-xl font-bold mt-1">{s.v}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><Wallet className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold">Employee Loans</div>
              <div className="text-xs text-muted-foreground">Advances, EMI schedules and repayment tracking</div>
            </div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> New Loan</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>New Employee Loan</DialogTitle>
                <DialogDescription>Net amount is calculated from the principal and interest rate.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2 sm:grid-cols-2">
                <Field label="Employee" required>
                  <Select value={emp} onValueChange={(v) => {
                    setEmp(v);
                    const e = EMPLOYEE_OPTIONS.find((x) => x.id === v);
                    if (e) setDesignation(e.designation);
                  }}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>{EMPLOYEE_OPTIONS.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Branch" required>
                  <Select value={branch} onValueChange={setBranch}>
                    <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                    <SelectContent>{ALL_BRANCHES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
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
                <Field label="Loan amount (₹)" required><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="200000" /></Field>
                <Field label="Interest (%)" required><Input type="number" step="0.1" value={interest} onChange={(e) => setInterest(e.target.value)} placeholder="6" /></Field>
                <Field label="Loan taken date" required><Input type="date" value={takenOn} onChange={(e) => setTakenOn(e.target.value)} /></Field>
                <Field label="Loan return date" required><Input type="date" value={returnBy} onChange={(e) => setReturnBy(e.target.value)} /></Field>
                <div className="sm:col-span-2 rounded-lg border border-border bg-muted/40 px-4 py-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Net repayable amount</span>
                  <span className="text-lg font-bold text-primary">{inr(netLoanAmount(amt, rate))}</span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!emp || !branch || !department || !amt || !takenOn || !returnBy} className="bg-gradient-emerald text-white" onClick={submit}>
                  Save Loan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{["Loan", "Employee", "Branch", "Department", "Designation", "Amount", "Taken", "Return by", "Interest", "Net amount", "Status"].map((h) => (
                <th key={h} className="p-3 text-left">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="p-3 font-medium">{r.employee}<div className="font-mono text-xs text-muted-foreground">{r.empId}</div></td>
                  <td className="p-3 text-muted-foreground">{r.branch}</td>
                  <td className="p-3 text-muted-foreground">{r.department}</td>
                  <td className="p-3 text-muted-foreground">{r.designation}</td>
                  <td className="p-3">{inr(r.amount)}</td>
                  <td className="p-3 text-muted-foreground">{r.takenOn}</td>
                  <td className="p-3 text-muted-foreground">{r.returnBy}</td>
                  <td className="p-3">{r.interest}%</td>
                  <td className="p-3 font-semibold text-primary">{inr(netLoanAmount(r.amount, r.interest))}</td>
                  <td className="p-3"><Badge variant="outline" className={statusClass[r.status]}>{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </div>
  );
}
