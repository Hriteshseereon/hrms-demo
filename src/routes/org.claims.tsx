import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Receipt, Check, X, Wallet, ShieldPlus, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { InsuranceTab } from "@/components/employees/InsuranceTab";
import {
  reimbursementStore, approveClaimStage, rejectClaimStage, canActionStage,
  type Reimbursement, type ClaimStage,
} from "@/lib/claims-data";
import { useCurrentUser } from "@/lib/auth-session";
import { inr } from "@/lib/store";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";

export const Route = createFileRoute("/org/claims")({
  head: () => ({ meta: [
    { title: "Claims & Reimbursements — SeerHR" },
    { name: "description", content: "Approve employee reimbursement claims and manage insurance assignments." },
    { property: "og:title", content: "Claims & Reimbursements — SeerHR" },
    { property: "og:description", content: "Track claims, settle reimbursements and manage employee insurance." },
  ]}),
  component: OrgClaims,
});

const badgeFor = (s: string) =>
  s === "Approved" || s === "Paid" ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
    : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]";

const stageBadgeFor = (stage: ClaimStage, status: string) =>
  status === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
    : stage === "Settled" ? "border-primary/30 bg-primary/10 text-primary"
    : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]";

function OrgClaims() {
  const rows = reimbursementStore.use();
  const me = useCurrentUser();
  const [status, setStatus] = useState("all");
  const [reject, setReject] = useState<Reimbursement | null>(null);
  const [reason, setReason] = useState("");

  const filtered = useMemo(() => rows.filter((r) => status === "all" || r.status === status), [rows, status]);
  const pending = rows.filter((r) => r.status === "Submitted");
  const totalPending = pending.reduce((s, r) => s + r.amount, 0);
  const settled = rows.filter((r) => r.status === "Paid").reduce((s, r) => s + r.amount, 0);

  const claimColumns = ["Claim", "Name", "Date", "Employee", "Type", "Category", "Amount", "Document", "Status", "Current Stage", "Remarks"];
  const claimRows: (string | number)[][] = filtered.map((r) => [r.id, r.name, r.date, r.employee, r.type, r.category, inr(r.amount), r.document || "—", r.status, r.currentStage, r.remarks || "—"]);

  function downloadClaimsPdf() {
    const ok = exportReportPdf({
      title: "Reimbursement Claims Register",
      subtitle: "Employee expense claims with approval and settlement status",
      filters: [{ label: "Status", value: status === "all" ? "All statuses" : status }],
      summary: [
        { label: "Claims", value: String(filtered.length) },
        { label: "Awaiting approval", value: inr(totalPending) },
        { label: "Settled", value: inr(settled) },
      ],
      columns: claimColumns, rows: claimRows,
    });
    if (ok) toast.success("Claims PDF ready in the print dialog");
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Receipt className="h-6 w-6 text-primary" /> Claims & Reimbursements</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Settle employee expense claims and manage the insurance policies assigned to your people.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Pending claims", value: String(pending.length), icon: Receipt },
          { label: "Awaiting approval", value: inr(totalPending), icon: Wallet },
          { label: "Settled this year", value: inr(settled), icon: Check },
        ].map((s) => (
          <Card key={s.label} className="shadow-card"><CardContent className="p-4 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><s.icon className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
              <div className="text-lg font-bold">{s.value}</div>
            </div>
          </CardContent></Card>
        ))}
      </div>

      <Tabs defaultValue="claims">
        <ScrollTabsList>
          <TabsTrigger value="claims"><Receipt className="h-4 w-4" /> Reimbursement Claims</TabsTrigger>
          <TabsTrigger value="insurance"><ShieldPlus className="h-4 w-4" /> Employee Insurance</TabsTrigger>
        </ScrollTabsList>

        <TabsContent value="claims" className="pt-4 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {["Submitted", "Approved", "Rejected", "Paid"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { exportCsv("reimbursement-claims", claimColumns, claimRows); toast.success("CSV exported"); }}>
                <Download className="h-4 w-4" /> CSV
              </Button>
              <Button size="sm" variant="outline" onClick={downloadClaimsPdf}>
                <FileText className="h-4 w-4" /> Export PDF
              </Button>
            </div>
          </div>

          <Card className="shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left">Claim</th><th className="p-3 text-left">Employee</th>
                    <th className="p-3 text-left">Type</th><th className="p-3 text-left">Category</th>
                    <th className="p-3 text-right">Amount</th><th className="p-3 text-left">Document</th>
                    <th className="p-3 text-left">Status</th><th className="p-3 text-left">Stage</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30 align-top">
                      <td className="p-3 font-medium">{r.name}<div className="text-xs font-normal text-muted-foreground">{r.id} · {r.date}</div></td>
                      <td className="p-3 text-muted-foreground">{r.employee}</td>
                      <td className="p-3 text-muted-foreground">{r.type}</td>
                      <td className="p-3"><Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{r.category}</Badge></td>
                      <td className="p-3 text-right font-semibold">{inr(r.amount)}</td>
                      <td className="p-3 text-xs text-muted-foreground">{r.document || "—"}</td>
                      <td className="p-3">
                        <Badge variant="outline" className={badgeFor(r.status)}>{r.status}</Badge>
                        {r.remarks && <div className="text-xs text-muted-foreground mt-1">{r.remarks}</div>}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className={stageBadgeFor(r.currentStage, r.status)}>{r.currentStage}</Badge>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        {r.currentStage !== "Settled" && r.status !== "Rejected" && canActionStage(me.role, r.currentStage) ? (
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm" variant="ghost"
                              onClick={() => {
                                approveClaimStage(r.id, me.name, r.currentStage === "Accounts" ? "Payment processed" : "Approved");
                                toast.success(r.currentStage === "Accounts" ? "Payment processed" : "Claim approved");
                              }}
                            >
                              <Check className="h-4 w-4 text-primary" /> {r.currentStage === "Accounts" ? "Process Payment" : "Approve"}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => { setReject(r); setReason(""); }}>
                              <X className="h-4 w-4 text-destructive" /> Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {r.currentStage === "Settled" ? "Settled" : r.status === "Rejected" ? "Rejected" : "Awaiting other approver"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && <tr><td colSpan={9} className="p-10 text-center text-muted-foreground">No claims here.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="insurance" className="pt-4"><InsuranceTab /></TabsContent>
      </Tabs>

      <Dialog open={!!reject} onOpenChange={(o) => !o && setReject(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject claim</DialogTitle>
            <DialogDescription>{reject?.employee} will see this reason on their claim.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Reason <span className="text-destructive">*</span></Label>
            <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReject(null)}>Cancel</Button>
            <Button disabled={!reason.trim()} variant="destructive"
              onClick={() => { rejectClaimStage(reject!.id, me.name, reason.trim()); setReject(null); toast.success("Claim rejected"); }}>
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
