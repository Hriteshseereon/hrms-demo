import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Search, Check, X, UserMinus, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { RESIGNATIONS, type Resignation } from "@/lib/hr-data";
import { ResignationFormDialog } from "@/components/employees/ResignationFormDialog";

type Decision = { row: Resignation; action: "Approved" | "Rejected" } | null;

export function ResignationsTab() {
  const [rows, setRows] = useSharedList<Resignation>("resignations", RESIGNATIONS);
  const [decision, setDecision] = useState<Decision>(null);
  const [reason, setReason] = useState("");
  const [openNew, setOpenNew] = useState(false);


  const commit = () => {
    if (!decision) return;
    setRows((r) =>
      r.map((x) =>
        x.id === decision.row.id ? { ...x, status: decision.action, decisionReason: reason } : x,
      ),
    );
    toast.success(`${decision.row.employee}'s resignation ${decision.action.toLowerCase()}`);
    setDecision(null);
    setReason("");
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search resignations…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <UserMinus className="h-3.5 w-3.5" />
            {rows.filter((r) => r.status === "Pending").length} pending approval
          </div>
          <Dialog open={openNew} onOpenChange={setOpenNew}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> New Resignation
              </Button>
            </DialogTrigger>
            <ResignationFormDialog
              onSubmit={(r) => { setRows((p) => [r, ...p]); setOpenNew(false); toast.success(`Resignation recorded for ${r.employee}`); }}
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
                <th className="p-3 text-left">Designation</th>
                <th className="p-3 text-left">Office</th>
                <th className="p-3 text-left">Applied On</th>
                <th className="p-3 text-left">Last Working Day</th>
                <th className="p-3 text-left">Reason</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition align-top">
                  <td className="p-3 font-medium">{r.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{r.employee}</div>
                    <div className="text-xs text-muted-foreground">{r.empId}</div>
                  </td>
                  <td className="p-3">{r.designation}</td>
                  <td className="p-3 text-muted-foreground">{r.office}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.appliedOn}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.lastWorkingDay}</td>
                  <td className="p-3 max-w-[200px]">
                    <div>{r.reason}</div>
                    {r.description && <div className="text-xs text-muted-foreground mt-1">{r.description}</div>}
                    {r.document && <div className="text-xs text-primary mt-1">{r.document}</div>}

                    {r.decisionReason && (
                      <div className="text-xs text-muted-foreground mt-1">Note: {r.decisionReason}</div>
                    )}
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className={
                      r.status === "Approved" ? "border-primary/30 bg-primary/10 text-primary"
                      : r.status === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
                      : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"
                    }>{r.status}</Badge>
                  </td>
                  <td className="p-3 text-right">
                    {r.status === "Pending" ? (
                      <div className="flex justify-end gap-2">
                        <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"
                          onClick={() => { setReason(""); setDecision({ row: r, action: "Approved" }); }}>
                          <Check className="h-4 w-4" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => { setReason(""); setDecision({ row: r, action: "Rejected" }); }}>
                          <X className="h-4 w-4" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Closed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!decision} onOpenChange={(o) => !o && setDecision(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{decision?.action === "Rejected" ? "Reject" : "Approve"} Resignation</DialogTitle>
            <DialogDescription>
              {decision?.row.employee} · {decision?.row.id} · last working day {decision?.row.lastWorkingDay}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Reason <span className="text-destructive">*</span>
            </Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              placeholder={decision?.action === "Rejected"
                ? "Why is this resignation being rejected?"
                : "Add an approval note for the exit record."}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDecision(null)}>Cancel</Button>
            <Button
              disabled={!reason.trim()}
              className={decision?.action === "Rejected"
                ? "bg-destructive text-destructive-foreground"
                : "bg-gradient-emerald text-white shadow-premium"}
              onClick={commit}
            >
              Confirm {decision?.action === "Rejected" ? "Rejection" : "Approval"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
