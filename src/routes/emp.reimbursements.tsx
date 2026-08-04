import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Receipt, Plus, ShieldPlus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { useCurrentEmployee } from "@/lib/emp-session";
import { inr } from "@/lib/store";
import {
  reimbursementStore, reimbursementCategoryStore, insuranceStore, addReimbursement, REIMBURSEMENT_TYPES,
  REIMBURSEMENT_STAGES, type Reimbursement, type ClaimStage,
} from "@/lib/claims-data";
import { Eye } from "lucide-react";

export const Route = createFileRoute("/emp/reimbursements")({
  head: () => ({ meta: [
    { title: "Claims & Reimbursements — SeerHR" },
    { name: "description", content: "Raise reimbursement claims, attach bills and track your insurance cover." },
    { property: "og:title", content: "Claims & Reimbursements — SeerHR" },
    { property: "og:description", content: "Submit expense claims and follow their approval status." },
  ]}),
  component: EmpReimbursements,
});

const badgeFor = (s: string) =>
  s === "Approved" || s === "Paid" ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
    : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]";

function stageDotClass(stage: ClaimStage, current: ClaimStage, rejected: boolean, idx: number, currentIdx: number) {
  if (rejected && idx === currentIdx) return "bg-destructive border-destructive text-destructive-foreground";
  if (idx < currentIdx || current === "Settled") return "bg-primary border-primary text-primary-foreground";
  if (idx === currentIdx) return "bg-gold border-gold text-[oklch(0.35_0.08_85)]";
  return "bg-muted border-border text-muted-foreground";
}

function ApprovalStepper({ claim }: { claim: Reimbursement }) {
  const rejected = claim.status === "Rejected";
  const currentIdx = claim.currentStage === "Settled" ? REIMBURSEMENT_STAGES.length : REIMBURSEMENT_STAGES.indexOf(claim.currentStage);
  return (
    <div className="flex items-center gap-1">
      {REIMBURSEMENT_STAGES.map((stage, idx) => (
        <div key={stage} className="flex items-center gap-1">
          <div
            title={stage}
            className={`grid h-5 w-5 place-items-center rounded-full border text-[9px] font-bold ${stageDotClass(stage, claim.currentStage, rejected, idx, currentIdx)}`}
          >
            {idx + 1}
          </div>
          {idx < REIMBURSEMENT_STAGES.length - 1 && (
            <div className={`h-px w-3 ${idx < currentIdx || claim.currentStage === "Settled" ? "bg-primary" : "bg-border"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function TrailDialog({ claim }: { claim: Reimbursement }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs"><Eye className="h-3.5 w-3.5" /> View trail</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Approval trail — {claim.name}</DialogTitle>
          <DialogDescription>{claim.id} · Current stage: {claim.currentStage}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
          {claim.trail.map((t, i) => (
            <div key={i} className="rounded-lg border border-border p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{t.stage} — {t.action}</span>
                <span className="text-xs text-muted-foreground">{t.at}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">by {t.actor}</div>
              {t.remarks && <div className="text-xs mt-1">{t.remarks}</div>}
            </div>
          ))}
          {claim.trail.length === 0 && <div className="text-sm text-muted-foreground text-center py-6">No activity yet.</div>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EmpReimbursements() {
  const me = useCurrentEmployee();
  const all = reimbursementStore.use();
  const categories = reimbursementCategoryStore.use();
  const insurance = insuranceStore.use().filter((i) => i.empId === me.id);
  const mine = useMemo(() => all.filter((r) => r.empId === me.id), [all, me.id]);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("Expense Claim");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [document, setDocument] = useState("");
  const [description, setDescription] = useState("");

  const valid = name.trim() && category && Number(amount) > 0 && date;

  function submit() {
    addReimbursement({
      empId: me.id, employee: me.name, name: name.trim(), type, category,
      amount: Number(amount), date, document, description: description.trim(),
    });
    toast.success("Reimbursement ticket raised");
    setOpen(false); setName(""); setCategory(""); setAmount(""); setDate(""); setDocument(""); setDescription("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Receipt className="h-6 w-6 text-primary" /> Claims & Reimbursements</h1>
          <p className="text-sm text-muted-foreground mt-1">Raise a claim with your bill attached and track it until it is settled.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> New Reimbursement</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Raise a reimbursement ticket</DialogTitle>
              <DialogDescription>Categories are maintained by HR in the Masters module.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-muted-foreground">Name <span className="text-destructive">*</span></Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Client visit — Chennai" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{REIMBURSEMENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Category <span className="text-destructive">*</span></Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Amount <span className="text-destructive">*</span></Label>
                <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="8450" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Expense date <span className="text-destructive">*</span></Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-muted-foreground">Attach document</Label>
                <Input type="file" onChange={(e) => setDocument(e.target.files?.[0]?.name ?? "")} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-muted-foreground">Description</Label>
                <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>Submit claim</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card overflow-hidden">
        <CardContent className="p-4 border-b border-border font-semibold">My claims</CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Claim</th><th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Category</th><th className="p-3 text-right">Amount</th>
                <th className="p-3 text-left">Document</th><th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Approval trail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {mine.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 align-top">
                  <td className="p-3 font-medium">{r.name}<div className="text-xs font-normal text-muted-foreground">{r.id} · {r.date}</div></td>
                  <td className="p-3 text-muted-foreground">{r.type}</td>
                  <td className="p-3 text-muted-foreground">{r.category}</td>
                  <td className="p-3 text-right font-semibold">{inr(r.amount)}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.document || "—"}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={badgeFor(r.status)}>{r.status}</Badge>
                    {r.remarks && <div className="text-xs text-muted-foreground mt-1">{r.remarks}</div>}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-col gap-1.5">
                      <ApprovalStepper claim={r} />
                      <TrailDialog claim={r} />
                    </div>
                  </td>
                </tr>
              ))}
              {mine.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-muted-foreground">You haven't raised any claims yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <CardContent className="p-4 border-b border-border font-semibold flex items-center gap-2">
          <ShieldPlus className="h-4 w-4 text-primary" /> My insurance cover
        </CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Policy</th><th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Category</th><th className="p-3 text-right">Cover</th>
                <th className="p-3 text-right">Monthly deduction</th><th className="p-3 text-left">Validity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {insurance.map((i) => (
                <tr key={i.id} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{i.id}</td>
                  <td className="p-3 font-medium">{i.type}</td>
                  <td className="p-3 text-muted-foreground">{i.category}</td>
                  <td className="p-3 text-right">{inr(i.amount)}</td>
                  <td className="p-3 text-right font-semibold">{inr(i.deduction)}</td>
                  <td className="p-3 text-muted-foreground">{i.validFrom} → {i.validTo}</td>
                </tr>
              ))}
              {insurance.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">No insurance assigned to you yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
