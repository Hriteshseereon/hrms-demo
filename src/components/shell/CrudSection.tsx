import { useState } from "react";
import { Plus, Eye, Pencil, Trash2, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";

export type CrudField = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "select" | "date" | "number" | "file";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  /** Keep out of the list table (still captured by the form). */
  hideInTable?: boolean;
  /** Render as a badge in the table. */
  badge?: boolean;
  full?: boolean;
};

export type CrudRow = Record<string, string> & { id: string };

export function CrudSection({
  icon: Icon, title, desc, addLabel, idPrefix, fields, seed, emptyText,
}: {
  icon: any;
  title: string;
  desc: string;
  addLabel: string;
  idPrefix: string;
  fields: CrudField[];
  seed: CrudRow[];
  emptyText?: string;
}) {
  const [rows, setRows] = useState<CrudRow[]>(seed);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  /** id of the row being edited, or null when adding a new one. */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewRow, setViewRow] = useState<CrudRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<CrudRow | null>(null);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const valid = fields.filter((f) => f.required).every((f) => (form[f.key] ?? "").trim() !== "");

  function submit() {
    if (editingId) {
      setRows((p) => p.map((r) => {
        if (r.id !== editingId) return r;
        const next = { ...r };
        fields.forEach((f) => { next[f.key] = (form[f.key] ?? "").trim(); });
        return next;
      }));
      setForm({});
      setEditingId(null);
      setOpen(false);
      toast.success(`${title} entry updated`);
      return;
    }
    const row = { id: `${idPrefix}-${String(rows.length + 1).padStart(3, "0")}` } as CrudRow;
    fields.forEach((f) => { row[f.key] = (form[f.key] ?? "").trim(); });
    setRows((p) => [row, ...p]);
    setForm({});
    setOpen(false);
    toast.success(`${title} entry added`);
  }

  function startAdd() {
    setEditingId(null);
    setForm({});
    setOpen(true);
  }

  function startEdit(row: CrudRow) {
    setEditingId(row.id);
    setForm(Object.fromEntries(fields.map((f) => [f.key, row[f.key] ?? ""])));
    setOpen(true);
  }

  function confirmDelete() {
    if (!deleteRow) return;
    setRows((p) => p.filter((r) => r.id !== deleteRow.id));
    toast.success(`${deleteRow.id} deleted`);
    setDeleteRow(null);
  }

  const cols = fields.filter((f) => !f.hideInTable);

  const exportColumns = ["Code", ...cols.map((c) => c.label)];
  const exportRows: (string | number)[][] = rows.map((r) => [r.id, ...cols.map((c) => r[c.key] || "—")]);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  function downloadPdf() {
    const ok = exportReportPdf({
      title, subtitle: desc,
      summary: [{ label: "Records", value: String(rows.length) }],
      columns: exportColumns, rows: exportRows,
    });
    if (ok) toast.success(`${title} PDF ready in the print dialog`);
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <Card className="shadow-card"><CardContent className="p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><Icon className="h-5 w-5" /></div>
          <div>
            <div className="font-semibold">{title}</div>
            <div className="text-xs text-muted-foreground">{desc}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => { exportCsv(slug, exportColumns, exportRows); toast.success("CSV exported"); }}>
          <Download className="h-4 w-4" /> CSV
        </Button>
        <Button size="sm" variant="outline" onClick={downloadPdf}>
          <FileText className="h-4 w-4" /> PDF
        </Button>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditingId(null); setForm({}); } }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white" onClick={startAdd}><Plus className="h-4 w-4" /> {addLabel}</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? `Edit ${editingId}` : addLabel}</DialogTitle>
              <DialogDescription>
                {editingId ? `Updates this ${title.toLowerCase()} record.` : `Adds a new entry to ${title.toLowerCase()}.`}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.key} className={`space-y-1.5 ${f.type === "textarea" || f.full ? "sm:col-span-2" : ""}`}>
                  <Label className="text-xs font-medium text-muted-foreground">
                    {f.label} {f.required && <span className="text-destructive">*</span>}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea rows={3} value={form[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
                  ) : f.type === "select" ? (
                    <Select value={form[f.key] ?? ""} onValueChange={(v) => set(f.key, v)}>
                      <SelectTrigger><SelectValue placeholder={f.placeholder ?? `Select ${f.label.toLowerCase()}`} /></SelectTrigger>
                      <SelectContent>
                        {(f.options ?? []).map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  ) : f.type === "file" ? (
                    <Input type="file" onChange={(e) => set(f.key, e.target.files?.[0]?.name ?? "")} />
                  ) : (
                    <Input
                      type={f.type === "date" ? "date" : f.type === "number" ? "number" : "text"}
                      value={form[f.key] ?? ""}
                      onChange={(e) => set(f.key, e.target.value)}
                      placeholder={f.placeholder}
                    />
                  )}
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>
                {editingId ? "Save changes" : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* View record */}
      <Dialog open={!!viewRow} onOpenChange={(o) => !o && setViewRow(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewRow?.id}</DialogTitle>
            <DialogDescription>{title} record detail</DialogDescription>
          </DialogHeader>
          <dl className="divide-y divide-border text-sm">
            {fields.map((f) => (
              <div key={f.key} className="grid grid-cols-3 gap-3 py-2">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{f.label}</dt>
                <dd className="col-span-2 break-words">{viewRow?.[f.key] || "—"}</dd>
              </div>
            ))}
          </dl>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewRow(null)}>Close</Button>
            <Button
              className="bg-gradient-emerald text-white"
              onClick={() => { const r = viewRow; setViewRow(null); if (r) startEdit(r); }}
            >
              <Pencil className="h-4 w-4" /> Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={!!deleteRow} onOpenChange={(o) => !o && setDeleteRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {deleteRow?.id}?</DialogTitle>
            <DialogDescription>
              This removes the record from {title.toLowerCase()}. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteRow(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}><Trash2 className="h-4 w-4" /> Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Code</th>
              {cols.map((c) => <th key={c.key} className="p-3 text-left">{c.label}</th>)}
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30">
                <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                {cols.map((c) => (
                  <td key={c.key} className="p-3">
                    {c.badge && r[c.key] ? (
                      <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{r[c.key]}</Badge>
                    ) : (
                      <span className={c.key === "name" || c.key === "title" ? "font-medium" : "text-muted-foreground"}>
                        {r[c.key] || "—"}
                      </span>
                    )}
                  </td>
                ))}
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8" title="View" onClick={() => setViewRow(r)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" title="Edit" onClick={() => startEdit(r)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete" onClick={() => setDeleteRow(r)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={cols.length + 2} className="p-10 text-center text-sm text-muted-foreground">{emptyText ?? "Nothing here yet."}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </CardContent></Card>
  );
}
