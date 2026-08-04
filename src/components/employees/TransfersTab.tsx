import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, ArrowRightLeft, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  OFFICES, BRANCHES, ADDITIONAL_ROLES, EMPLOYEE_OPTIONS, TRANSFERS, type Transfer,
} from "@/lib/hr-data";

export function TransfersTab() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useSharedList<Transfer>("transfers", TRANSFERS);

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search transfers…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> New Transfer
              </Button>
            </DialogTrigger>
            <NewTransferDialog
              onSubmit={(t) => { setRows((r) => [t, ...r]); setOpen(false); toast.success(`Transfer created for ${t.employee}`); }}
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
                <th className="p-3 text-left">From Office</th>
                <th className="p-3 text-left">To Office</th>
                <th className="p-3 text-left">Branch</th>
                <th className="p-3 text-left">Additional Roles</th>
                <th className="p-3 text-left">Effective</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-medium">{t.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{t.employee}</div>
                    <div className="text-xs text-muted-foreground">{t.empId}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{t.fromOffice}</td>
                  <td className="p-3 font-medium flex items-center gap-1.5"><ArrowRightLeft className="h-3.5 w-3.5 text-primary" /> {t.toOffice}</td>
                  <td className="p-3">{t.branch}</td>
                  <td className="p-3">
                    {t.roles.length ? (
                      <div className="flex flex-wrap gap-1">
                        {t.roles.map((r) => <Badge key={r} variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">{r}</Badge>)}
                      </div>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{t.effective}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={t.status === "Completed"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{t.status}</Badge>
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

function NewTransferDialog({ onSubmit }: { onSubmit: (t: Transfer) => void }) {
  const [empId, setEmpId] = useState("");
  const [office, setOffice] = useState("");
  const [branch, setBranch] = useState("");
  const [roles, setRoles] = useState<string[]>([]);
  const [effective, setEffective] = useState("");

  const emp = EMPLOYEE_OPTIONS.find((e) => e.id === empId);
  const valid = emp && office && branch && effective;

  const toggleRole = (role: string) =>
    setRoles((r) => (r.includes(role) ? r.filter((x) => x !== role) : [...r, role]));

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>New Transfer</DialogTitle>
        <DialogDescription>Choose the destination office, branch and any additional roles.</DialogDescription>
      </DialogHeader>

      <div className="space-y-4 py-2">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Employee <span className="text-destructive">*</span></Label>
          <Select value={empId} onValueChange={setEmpId}>
            <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
            <SelectContent>
              {EMPLOYEE_OPTIONS.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>)}
            </SelectContent>
          </Select>
          {emp && <p className="text-xs text-muted-foreground">Current office: {emp.office}</p>}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Office <span className="text-destructive">*</span></Label>
            <Select value={office} onValueChange={(v) => { setOffice(v); setBranch(""); }}>
              <SelectTrigger><SelectValue placeholder="Select office" /></SelectTrigger>
              <SelectContent>
                {OFFICES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Branch <span className="text-destructive">*</span></Label>
            <Select value={branch} onValueChange={setBranch} disabled={!office}>
              <SelectTrigger><SelectValue placeholder={office ? "Select branch" : "Select office first"} /></SelectTrigger>
              <SelectContent>
                {(BRANCHES[office] ?? []).map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Effective Date <span className="text-destructive">*</span></Label>
          <Input type="date" value={effective} onChange={(e) => setEffective(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Additional Roles (optional)</Label>
          <div className="grid gap-2 sm:grid-cols-2 rounded-lg border border-border bg-muted/30 p-3">
            {ADDITIONAL_ROLES.map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={roles.includes(r)} onCheckedChange={() => toggleRole(r)} />
                {r}
              </label>
            ))}
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button
          disabled={!valid}
          className="bg-gradient-emerald text-white shadow-premium"
          onClick={() => {
            if (!emp) return;
            onSubmit({
              id: `TRF-${2000 + Math.floor(Math.random() * 8999)}`,
              employee: emp.name,
              empId: emp.id,
              fromOffice: emp.office,
              toOffice: office,
              branch,
              roles,
              effective,
              status: "Scheduled",
            });
          }}
        >
          Save Transfer
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
