import { useState } from "react";
import { FileText, Settings2, Download } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import {
  DEFAULT_PAYSLIP_CONFIG, PAYROLL_EMPLOYEES, inr, type PayrollRun, type PayslipConfig,
} from "@/lib/finance-data";

export function PayslipsTab({ runs }: { runs: PayrollRun[] }) {
  const [config, setConfig] = useState<PayslipConfig>(DEFAULT_PAYSLIP_CONFIG);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PayslipConfig>(DEFAULT_PAYSLIP_CONFIG);
  const [runId, setRunId] = useState(runs[0]?.id ?? "");

  const run = runs.find((r) => r.id === runId) ?? runs[0];

  return (
    <div className="space-y-6">
      <Card className="shadow-card"><CardContent className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><FileText className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold">{config.title} — {config.brandName}</div>
              <div className="text-xs text-muted-foreground">
                Payslips are generated automatically after each processed payroll run · Logo: {config.brandLogo || "—"}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={runId} onValueChange={setRunId}>
              <SelectTrigger className="w-[220px]"><SelectValue placeholder="Select payroll run" /></SelectTrigger>
              <SelectContent>{runs.map((r) => <SelectItem key={r.id} value={r.id}>{r.title}</SelectItem>)}</SelectContent>
            </Select>
            <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (v) setDraft(config); }}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline"><Settings2 className="h-4 w-4" /> Payslip Configuration</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Payslip Configuration</DialogTitle>
                  <DialogDescription>Branding and the fields printed on every generated payslip.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Title</Label>
                    <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Brand name</Label>
                    <Input value={draft.brandName} onChange={(e) => setDraft({ ...draft, brandName: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Brand logo</Label>
                    <Input type="file" accept="image/*" onChange={(e) => setDraft({ ...draft, brandLogo: e.target.files?.[0]?.name ?? draft.brandLogo })} />
                    <div className="text-xs text-muted-foreground">Current: {draft.brandLogo || "—"}</div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Fields on the payslip</Label>
                    {draft.fields.map((f) => (
                      <div key={f.key} className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2">
                        <span className="text-sm">{f.label}</span>
                        <Switch
                          checked={f.enabled}
                          onCheckedChange={(v) => setDraft({ ...draft, fields: draft.fields.map((x) => (x.key === f.key ? { ...x, enabled: v } : x)) })}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button className="bg-gradient-emerald text-white" onClick={() => { setConfig(draft); setOpen(false); toast.success("Payslip configuration saved"); }}>
                    Save
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent></Card>

      <Card className="shadow-card"><CardContent className="p-6">
        <div className="mb-4">
          <div className="font-semibold">Generated Payslips</div>
          <div className="text-xs text-muted-foreground">
            {run ? `${run.title} · ${run.periodStart} → ${run.periodEnd} · paid ${run.payDate}` : "No payroll run yet"}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{["Payslip", "Employee", "Department", "Gross", "Deductions", "Net Pay", "Status", ""].map((h) => (
                <th key={h} className="p-3 text-left">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {run && PAYROLL_EMPLOYEES.map((e) => (
                <tr key={e.empId} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{run.id}/{e.empId}</td>
                  <td className="p-3 font-medium">{e.name}</td>
                  <td className="p-3 text-muted-foreground">{e.department}</td>
                  <td className="p-3">{inr(e.gross)}</td>
                  <td className="p-3 text-destructive">- {inr(e.deductions)}</td>
                  <td className="p-3 font-semibold text-primary">{inr(e.gross - e.deductions)}</td>
                  <td className="p-3"><Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">Generated</Badge></td>
                  <td className="p-3">
                    <Button size="sm" variant="ghost" onClick={() => toast.success(`Payslip downloaded for ${e.name}`)}>
                      <Download className="h-4 w-4" /> PDF
                    </Button>
                  </td>
                </tr>
              ))}
              {!run && <tr><td colSpan={8} className="p-10 text-center text-sm text-muted-foreground">Run payroll to generate payslips.</td></tr>}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </div>
  );
}
