import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FileBadge, Plus, Upload, Download, History, Search } from "lucide-react";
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
import { EMPLOYEES } from "@/lib/employee-directory";
import {
  FINANCIAL_YEARS, TAX_FORM_TYPES, addTaxDocument, logTaxAction, taxTone, useTaxDocs,
  type TaxDocument, type TaxFormType,
} from "@/lib/tax-data";

export const Route = createFileRoute("/org/tax")({
  head: () => ({
    meta: [
      { title: "Proof of Investment — SeerHR" },
      { name: "description", content: "Generate, upload and track Form 16 and Form 12BB tax documents for every employee by financial year." },
      { property: "og:title", content: "Proof of Investment — SeerHR" },
      { property: "og:description", content: "Employee-wise Form 16 and Form 12BB records with generation, upload and version history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TaxPage,
});

function TaxPage() {
  const docs = useTaxDocs();
  const [fy, setFy] = useState("All");
  const [form, setForm] = useState("All");
  const [q, setQ] = useState("");
  const [historyOf, setHistoryOf] = useState<TaxDocument | null>(null);

  const rows = useMemo(
    () => docs.filter((d) =>
      (fy === "All" || d.fy === fy) &&
      (form === "All" || d.form === form) &&
      (d.employee.toLowerCase().includes(q.toLowerCase()) || d.empId.toLowerCase().includes(q.toLowerCase()))),
    [docs, fy, form, q],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FileBadge className="h-6 w-6 text-primary" /> Tax &amp; Compliance
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Employee-wise Form 16 and Form 12BB records — generate, upload, download and audit history.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total documents", value: docs.length },
          { label: "Form 16 issued", value: docs.filter((d) => d.form === "Form 16").length },
          { label: "Form 12BB on file", value: docs.filter((d) => d.form === "Form 12BB").length },
        ].map((s) => (
          <Card key={s.label} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className="text-2xl font-bold mt-1">{s.value}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[220px] max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee…"
            className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
        </div>
        <Select value={fy} onValueChange={setFy}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All financial years</SelectItem>
            {FINANCIAL_YEARS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={form} onValueChange={setForm}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All forms</SelectItem>
            {TAX_FORM_TYPES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
        <TaxDocDialog mode="Generated" />
        <TaxDocDialog mode="Uploaded" />
      </CardContent></Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Ref</th>
                <th className="p-3 text-left">Employee</th>
                <th className="p-3 text-left">Form</th>
                <th className="p-3 text-left">Financial Year</th>
                <th className="p-3 text-left">Gross</th>
                <th className="p-3 text-left">TDS</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Issued</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((d) => (
                <tr key={d.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-medium">{d.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{d.employee}</div>
                    <div className="text-xs text-muted-foreground">{d.empId}</div>
                  </td>
                  <td className="p-3">{d.form}</td>
                  <td className="p-3">{d.fy}</td>
                  <td className="p-3">{d.grossSalary}</td>
                  <td className="p-3">{d.taxDeducted}</td>
                  <td className="p-3"><Badge variant="outline" className={taxTone(d.status)}>{d.status}</Badge></td>
                  <td className="p-3 text-xs text-muted-foreground">{d.issuedOn}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline"
                        onClick={() => { logTaxAction(d.id, "Org Admin", "Downloaded"); toast.success(`${d.fileName} downloaded`); }}>
                        <Download className="h-3.5 w-3.5" /> Download
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setHistoryOf(d)}>
                        <History className="h-3.5 w-3.5" /> History
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">No tax documents match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!historyOf} onOpenChange={(o) => !o && setHistoryOf(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Document history</DialogTitle>
            <DialogDescription>{historyOf?.form} · {historyOf?.employee} · {historyOf?.fy}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {historyOf?.history.map((h, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="text-sm font-medium">{h.action}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{h.by} · {h.at}</div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TaxDocDialog({ mode }: { mode: "Generated" | "Uploaded" }) {
  const [open, setOpen] = useState(false);
  const [empId, setEmpId] = useState("");
  const [form, setForm] = useState<TaxFormType>("Form 16");
  const [fy, setFy] = useState(FINANCIAL_YEARS[0]);
  const [gross, setGross] = useState("");
  const [tds, setTds] = useState("");
  const [file, setFile] = useState("");

  const emp = EMPLOYEES.find((e) => e.id === empId);
  const valid = !!emp && !!fy && (mode === "Generated" || !!file);

  function submit() {
    if (!emp) return;
    addTaxDocument({
      empId: emp.id, employee: emp.name, form, fy, quarter: "Annual",
      fileName: file || `${form.toLowerCase().replace(/\s/g, "")}-${emp.id}-${fy.replace(/\s/g, "")}.pdf`,
      grossSalary: gross || "—", taxDeducted: tds || "—",
      status: mode === "Generated" ? "Generated" : "Uploaded",
      issuedOn: new Date().toISOString().slice(0, 10),
      source: mode, by: "Org Admin",
    });
    toast.success(`${form} ${mode.toLowerCase()} for ${emp.name}`);
    setOpen(false); setEmpId(""); setGross(""); setTds(""); setFile("");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className={mode === "Generated" ? "bg-gradient-emerald text-white ml-auto" : ""}
          variant={mode === "Generated" ? "default" : "outline"}>
          {mode === "Generated" ? <><Plus className="h-4 w-4" /> Generate</> : <><Upload className="h-4 w-4" /> Upload</>}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{mode === "Generated" ? "Generate tax document" : "Upload tax document"}</DialogTitle>
          <DialogDescription>
            {mode === "Generated"
              ? "Generates the form from the payroll register for the selected financial year."
              : "Attach a signed or externally issued tax document against an employee record."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs text-muted-foreground">Employee *</Label>
            <Select value={empId} onValueChange={setEmpId}>
              <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent>
                {EMPLOYEES.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Form *</Label>
            <Select value={form} onValueChange={(v) => setForm(v as TaxFormType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TAX_FORM_TYPES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Financial Year *</Label>
            <Select value={fy} onValueChange={setFy}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{FINANCIAL_YEARS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Gross salary</Label>
            <Input value={gross} onChange={(e) => setGross(e.target.value)} placeholder="₹ 24,80,000" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Tax deducted</Label>
            <Input value={tds} onChange={(e) => setTds(e.target.value)} placeholder="₹ 3,12,400" />
          </div>
          {mode === "Uploaded" && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs text-muted-foreground">Document *</Label>
              <Input type="file" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>
            {mode === "Generated" ? "Generate" : "Upload"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
