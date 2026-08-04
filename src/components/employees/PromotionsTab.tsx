import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, TrendingUp, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  DESIGNATIONS, SALARY_GRADES, EMPLOYEE_OPTIONS, PROMOTIONS, type Promotion,
} from "@/lib/hr-data";

export function PromotionsTab() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useSharedList<Promotion>("promotions", PROMOTIONS);

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search promotions…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> New Promotion
              </Button>
            </DialogTrigger>
            <NewPromotionDialog
              onSubmit={(p) => { setRows((r) => [p, ...r]); setOpen(false); toast.success(`Promotion recorded for ${p.employee}`); }}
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
                <th className="p-3 text-left">Previous Designation</th>
                <th className="p-3 text-left">New Designation</th>
                <th className="p-3 text-left">Salary Grade</th>
                <th className="p-3 text-left">Validity</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-medium">{p.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{p.employee}</div>
                    <div className="text-xs text-muted-foreground">{p.empId}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.from}</td>
                  <td className="p-3 font-medium flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5 text-primary" /> {p.to}</td>
                  <td className="p-3">{p.grade}</td>
                  <td className="p-3 text-muted-foreground text-xs">{p.validFrom} → {p.validTo}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={p.status === "Active"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{p.status}</Badge>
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

function NewPromotionDialog({ onSubmit }: { onSubmit: (p: Promotion) => void }) {
  const [empId, setEmpId] = useState("");
  const [designation, setDesignation] = useState("");
  const [grade, setGrade] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");

  const emp = EMPLOYEE_OPTIONS.find((e) => e.id === empId);
  const valid = emp && designation && grade && validFrom && validTo;

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>New Promotion</DialogTitle>
        <DialogDescription>Update the designation, salary grade and validity period.</DialogDescription>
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
          {emp && <p className="text-xs text-muted-foreground">Current designation: {emp.designation}</p>}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">New Designation <span className="text-destructive">*</span></Label>
            <Select value={designation} onValueChange={setDesignation}>
              <SelectTrigger><SelectValue placeholder="Select designation" /></SelectTrigger>
              <SelectContent>
                {DESIGNATIONS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Salary Grade <span className="text-destructive">*</span></Label>
            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger>
              <SelectContent>
                {SALARY_GRADES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Valid From <span className="text-destructive">*</span></Label>
            <Input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Valid To <span className="text-destructive">*</span></Label>
            <Input type="date" value={validTo} onChange={(e) => setValidTo(e.target.value)} />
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
              id: `PRM-${1000 + Math.floor(Math.random() * 8999)}`,
              employee: emp.name,
              empId: emp.id,
              from: emp.designation,
              to: designation,
              grade,
              validFrom,
              validTo,
              status: "Scheduled",
            });
          }}
        >
          Save Promotion
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
