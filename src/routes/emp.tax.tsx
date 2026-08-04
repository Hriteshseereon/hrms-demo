import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FileBadge, Download, Upload, History, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCurrentEmployee } from "@/lib/emp-session";
import {
  FINANCIAL_YEARS, TAX_FORM_TYPES, addTaxDocument, logTaxAction, taxTone, useTaxDocs,
  type TaxDocument, type TaxFormType,
} from "@/lib/tax-data";
import { downloadForm12B } from "@/lib/form12b";

export const Route = createFileRoute("/emp/tax")({
  head: () => ({ meta: [
    { title: "Proof of Investment — SeerHR Employee Portal" },
    { name: "description", content: "Download your Form 16, upload your Form 12BB investment declaration and view the full history by financial year." },
    { property: "og:title", content: "Proof of Investment — SeerHR Employee Portal" },
    { property: "og:description", content: "Your Form 16 and Form 12BB records, filtered by financial year." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpTax,
});

function EmpTax() {
  const me = useCurrentEmployee();
  const docs = useTaxDocs().filter((d) => d.empId === me.id);
  const [fy, setFy] = useState("All");
  const [history, setHistory] = useState<TaxDocument | null>(null);

  const rows = docs.filter((d) => fy === "All" || d.fy === fy);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FileBadge className="h-6 w-6 text-primary" /> Proof of Investment
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your Form 16 issued by payroll and the Form 12BB investment declarations you submit.
        </p>
      </div>

      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Financial year</Label>
          <Select value={fy} onValueChange={setFy}>
            <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All financial years</SelectItem>
              {FINANCIAL_YEARS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <UploadDialog empId={me.id} empName={me.name} />
      </CardContent></Card>

      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((d) => (
          <Card key={d.id} className="shadow-card"><CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{d.form}</Badge>
              <Badge variant="outline" className={taxTone(d.status)}>{d.status}</Badge>
              <span className="text-xs text-muted-foreground ml-auto">{d.fy}</span>
            </div>
            <div className="text-sm font-semibold">{d.fileName}</div>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <div>Gross: <span className="text-foreground">{d.grossSalary}</span></div>
              <div>TDS: <span className="text-foreground">{d.taxDeducted}</span></div>
              <div>Issued: <span className="text-foreground">{d.issuedOn}</span></div>
              <div>Source: <span className="text-foreground">{d.source}</span></div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1"
                onClick={() => { logTaxAction(d.id, me.name, "Downloaded by employee"); toast.success(`${d.fileName} downloaded`); }}>
                <Download className="h-3.5 w-3.5" /> Download
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setHistory(d)}>
                <History className="h-3.5 w-3.5" /> History
              </Button>
            </div>
          </CardContent></Card>
        ))}
        {rows.length === 0 && (
          <Card className="shadow-card md:col-span-2"><CardContent className="p-10 text-center text-muted-foreground">
            No tax documents for this financial year yet.
          </CardContent></Card>
        )}
      </div>

      <Card className="shadow-card"><CardContent className="p-5 space-y-4">
        <div>
          <div className="text-sm font-semibold flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-primary" /> Other Documents
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Statutory forms you can download, complete and submit back to payroll.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-muted/20 p-4 flex flex-wrap items-center gap-3">
          <div className="min-w-[240px]">
            <div className="text-sm font-semibold">Form 12B</div>
            <div className="text-xs text-muted-foreground">
              Details of income from previous employment (Rule 26A) — submit on joining mid-year.
            </div>
          </div>
          <Button size="sm" variant="outline" className="ml-auto" onClick={() => {
            const ok = downloadForm12B(
              { id: me.id, name: me.name, dept: me.dept, role: me.role },
              fy === "All" ? FINANCIAL_YEARS[0] : fy,
            );
            toast[ok ? "success" : "error"](ok ? "Form 12B ready — save as PDF" : "Allow pop-ups to download");
          }}>
            <Download className="h-3.5 w-3.5" /> Download Form 12B
          </Button>
        </div>
      </CardContent></Card>

      <Dialog open={!!history} onOpenChange={(o) => !o && setHistory(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Document history</DialogTitle>
            <DialogDescription>{history?.form} · {history?.fy}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {history?.history.map((h, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="text-sm font-medium">{h.action}</div>
                <div className="text-xs text-muted-foreground">{h.by} · {h.at}</div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function UploadDialog({ empId, empName }: { empId: string; empName: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<TaxFormType>("Form 12BB");
  const [fy, setFy] = useState(FINANCIAL_YEARS[0]);
  const [file, setFile] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
          <Upload className="h-4 w-4" /> Upload document
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload a tax document</DialogTitle>
          <DialogDescription>Submit your investment declaration or a supporting tax document to payroll.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Form *</Label>
            <Select value={form} onValueChange={(v) => setForm(v as TaxFormType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TAX_FORM_TYPES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Financial year *</Label>
            <Select value={fy} onValueChange={setFy}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{FINANCIAL_YEARS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Document *</Label>
            <Input type="file" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!file} className="bg-gradient-emerald text-white"
            onClick={() => {
              addTaxDocument({
                empId, employee: empName, form, fy, quarter: "Annual", fileName: file,
                grossSalary: "—", taxDeducted: "—", status: "Uploaded",
                issuedOn: new Date().toISOString().slice(0, 10), source: "Uploaded", by: empName,
              });
              toast.success("Document uploaded and sent to payroll");
              setOpen(false); setFile("");
            }}>
            Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
