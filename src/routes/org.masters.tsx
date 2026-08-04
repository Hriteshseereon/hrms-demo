import { createFileRoute } from "@tanstack/react-router";
import { useSharedList } from "@/lib/shared-list";
import { useState } from "react";
import {
  Building, FileText, Trophy, UserX, AlertTriangle, MessageSquareWarning,
  Coins, CalendarDays, ShieldCheck, Plus, BookText, FileSignature,
  Layers, Wallet, GitBranch, Clock, ShieldPlus, Boxes, Receipt, MapPinned,
} from "lucide-react";
import { Download, Eye, Pencil, Trash2 } from "lucide-react";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";
import { NamedMasterTab, TimesheetFormatsTab } from "@/components/masters/MasterExtras";
import { GeofencingTab } from "@/components/masters/GeofencingTab";
import { TemplatesTab } from "@/components/masters/TemplatesTab";
import { insuranceTypeStore, insuranceCategoryStore, reimbursementCategoryStore } from "@/lib/claims-data";
import {
  PAY_GRADE_ROWS, PAY_BANDS, SALARY_STRUCTURE_ROWS, APPROVAL_WORKFLOW_ROWS, APPROVAL_ENTITIES, APPROVER_ROLES,
} from "@/lib/comp-config";

import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import {
  DOCUMENT_MASTER, AWARD_MASTER, TERMINATION_TYPE_MASTER, WARNING_TYPE_MASTER,
  COMPLAINT_TYPE_MASTER, PAY_COMPONENTS, WEEKDAYS, IP_RULES,
  type MasterItem, type PayComponent, type PayComponentKind, type IpRule,
} from "@/lib/master-data";
import { CrudSection } from "@/components/shell/CrudSection";
import { POLICY_DOCS, POLICY_CATEGORIES } from "@/lib/support-data";

export const Route = createFileRoute("/org/masters")({
  head: () => ({ meta: [{ title: "Master Data — SeerHR" }, { name: "description", content: "Configure document, award, termination, warning and complaint masters, payroll components, workdays and IP restrictions." }] }),
  component: Masters,
});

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

function SectionHead({ icon: Icon, title, desc, children }: { icon: any; title: string; desc: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><Icon className="h-5 w-5" /></div>
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-xs text-muted-foreground">{desc}</div>
        </div>
      </div>
      {children}
    </div>
  );
}

/** Generic name + description master with an optional "required" toggle. */
function MasterTable({
  icon, title, desc, prefix, seed, withRequired, addLabel,
}: {
  icon: any; title: string; desc: string; prefix: string;
  seed: MasterItem[]; withRequired?: boolean; addLabel: string;
}) {
  const [rows, setRows] = useState<MasterItem[]>(seed);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [required, setRequired] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewRow, setViewRow] = useState<MasterItem | null>(null);
  const [deleteRow, setDeleteRow] = useState<MasterItem | null>(null);

  function submit() {
    if (editingId) {
      setRows((p) => p.map((r) => (r.id === editingId
        ? { ...r, name: name.trim(), description: description.trim(), required: withRequired ? required : r.required }
        : r)));
      setOpen(false); setEditingId(null);
      setName(""); setDescription(""); setRequired(false);
      toast.success(`${title} entry updated`);
      return;
    }
    setRows((p) => [
      { id: `${prefix}-${String(p.length + 1).padStart(2, "0")}`, name: name.trim(), description: description.trim(), required: withRequired ? required : undefined },
      ...p,
    ]);
    setOpen(false);
    setName(""); setDescription(""); setRequired(false);
    toast.success(`${title} entry added`);
  }

  function startEdit(r: MasterItem) {
    setEditingId(r.id); setName(r.name); setDescription(r.description ?? "");
    setRequired(!!r.required); setOpen(true);
  }

  const exportColumns = ["Code", "Name", "Description", ...(withRequired ? ["Required"] : [])];
  const exportRows: (string | number)[][] = rows.map((r) => [
    r.id, r.name, r.description || "—", ...(withRequired ? [r.required ? "Mandatory" : "Optional"] : []),
  ]);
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
      <SectionHead icon={icon} title={title} desc={desc}>
        <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => { exportCsv(slug, exportColumns, exportRows); toast.success("CSV exported"); }}>
          <Download className="h-4 w-4" /> CSV
        </Button>
        <Button size="sm" variant="outline" onClick={downloadPdf}>
          <FileText className="h-4 w-4" /> PDF
        </Button>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditingId(null); setName(""); setDescription(""); setRequired(false); } }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white" onClick={() => { setEditingId(null); setName(""); setDescription(""); setRequired(false); }}>
              <Plus className="h-4 w-4" /> {addLabel}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? `Edit ${editingId}` : addLabel}</DialogTitle>
              <DialogDescription>
                {editingId ? `Updates this ${title.toLowerCase()} record.` : `Adds a new entry to the ${title.toLowerCase()}.`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <Field label="Name" required>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter name" />
              </Field>
              <Field label="Description">
                <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description" />
              </Field>
              {withRequired && (
                <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                  <div>
                    <div className="text-sm font-medium">Mandatory document</div>
                    <div className="text-xs text-muted-foreground">Employees must upload this during onboarding</div>
                  </div>
                  <Switch checked={required} onCheckedChange={setRequired} />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!name.trim()} className="bg-gradient-emerald text-white" onClick={submit}>
                {editingId ? "Save changes" : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </SectionHead>

      <Dialog open={!!viewRow} onOpenChange={(o) => !o && setViewRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{viewRow?.id}</DialogTitle>
            <DialogDescription>{title} record detail</DialogDescription>
          </DialogHeader>
          <dl className="divide-y divide-border text-sm">
            {([["Name", viewRow?.name ?? ""], ["Description", viewRow?.description ?? ""],
              ...(withRequired ? [["Required", viewRow?.required ? "Mandatory" : "Optional"] as [string, string]] : []),
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-3 py-2">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="col-span-2 break-words">{v || "—"}</dd>
              </div>
            ))}
          </dl>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewRow(null)}>Close</Button>
            <Button className="bg-gradient-emerald text-white" onClick={() => { const r = viewRow; setViewRow(null); if (r) startEdit(r); }}>
              <Pencil className="h-4 w-4" /> Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteRow} onOpenChange={(o) => !o && setDeleteRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {deleteRow?.id}?</DialogTitle>
            <DialogDescription>This removes the record from {title.toLowerCase()}. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteRow(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => {
              setRows((p) => p.filter((r) => r.id !== deleteRow!.id));
              toast.success(`${deleteRow!.id} deleted`);
              setDeleteRow(null);
            }}><Trash2 className="h-4 w-4" /> Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Description</th>
              {withRequired && <th className="p-3 text-left">Required</th>}
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30">
                <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                <td className="p-3 font-medium">{r.name}</td>
                <td className="p-3 text-muted-foreground">{r.description || "—"}</td>
                {withRequired && (
                  <td className="p-3">
                    <Badge variant="outline" className={r.required
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-muted text-muted-foreground"}>
                      {r.required ? "Mandatory" : "Optional"}
                    </Badge>
                  </td>
                )}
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
          </tbody>
        </table>
      </div>
    </CardContent></Card>
  );
}

const KINDS: PayComponentKind[] = ["Earning", "Allowance", "Deduction", "Statutory"];

function PayrollConfigTab() {
  const [rows, setRows] = useSharedList<PayComponent>("pay-components", PAY_COMPONENTS);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<PayComponentKind | "">("");
  const [calculation, setCalculation] = useState("");
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [show, setShow] = useState(true);

  function submit() {
    setRows((p) => [
      {
        id: `PC-${String(p.length + 1).padStart(2, "0")}`,
        name: name.trim(), code: code.trim().toUpperCase(),
        kind: kind as PayComponentKind,
        calculation: calculation || "Flat",
        value: value.trim() || "—",
        description: description.trim(),
        showInEmployeeForm: show,
      },
      ...p,
    ]);
    setOpen(false);
    setName(""); setCode(""); setKind(""); setCalculation(""); setValue(""); setDescription(""); setShow(true);
    toast.success("Payroll component added");
  }

  return (
    <Card className="shadow-card"><CardContent className="p-6">
      <SectionHead icon={Coins} title="Payroll Configuration" desc="Allowances, deductions and statutory heads rendered dynamically in employee and payroll forms">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Component</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Payroll Component</DialogTitle>
              <DialogDescription>Fields added here appear in the employee compensation form and payslips.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Field name" required><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Transport Allowance" /></Field>
                <Field label="Code" required><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="TPA" /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Type" required>
                  <Select value={kind} onValueChange={(v) => setKind(v as PayComponentKind)}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>{KINDS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Calculation">
                  <Select value={calculation} onValueChange={setCalculation}>
                    <SelectTrigger><SelectValue placeholder="Flat" /></SelectTrigger>
                    <SelectContent>
                      {["Flat", "% of Basic", "% of CTC", "Balancing", "Annual"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field label="Default value"><Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="₹ 1,600 or 40%" /></Field>
              <Field label="Description"><Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="How this component is used" /></Field>
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                <div>
                  <div className="text-sm font-medium">Show in employee form</div>
                  <div className="text-xs text-muted-foreground">Render this field in the Add Employee compensation section</div>
                </div>
                <Switch checked={show} onCheckedChange={setShow} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!name.trim() || !code.trim() || !kind} className="bg-gradient-emerald text-white" onClick={submit}>Save Component</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SectionHead>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Field</th>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Type</th>
              <th className="p-3 text-left">Calculation</th>
              <th className="p-3 text-left">Value</th>
              <th className="p-3 text-left">Description</th>
              <th className="p-3 text-left">In Employee Form</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30">
                <td className="p-3 font-medium">{r.name}</td>
                <td className="p-3 text-muted-foreground font-mono text-xs">{r.code}</td>
                <td className="p-3">
                  <Badge variant="outline" className={r.kind === "Deduction" || r.kind === "Statutory"
                    ? "border-destructive/30 bg-destructive/10 text-destructive"
                    : "border-primary/30 bg-primary/10 text-primary"}>{r.kind}</Badge>
                </td>
                <td className="p-3 text-muted-foreground">{r.calculation}</td>
                <td className="p-3 font-semibold text-primary">{r.value}</td>
                <td className="p-3 text-xs text-muted-foreground max-w-[240px]">{r.description}</td>
                <td className="p-3">{r.showInEmployeeForm ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardContent></Card>
  );
}

function WorkdayConfigTab() {
  const [days, setDays] = useState<string[]>(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
  const toggle = (d: string) => setDays((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));

  return (
    <Card className="shadow-card"><CardContent className="p-6">
      <SectionHead icon={CalendarDays} title="Workday Configuration" desc="Select the working days per week for attendance and payroll calculations">
        <Button size="sm" className="bg-gradient-emerald text-white" onClick={() => toast.success(`${days.length}-day work week saved`)}>
          Save Configuration
        </Button>
      </SectionHead>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {WEEKDAYS.map((d) => (
          <div key={d} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
            <span className="text-sm font-medium">{d}</span>
            <Switch checked={days.includes(d)} onCheckedChange={() => toggle(d)} />
          </div>
        ))}
      </div>
      <div className="mt-4 text-sm text-muted-foreground">
        Working days per week: <span className="font-semibold text-foreground">{days.length}</span>
      </div>
    </CardContent></Card>
  );
}

function IpRestrictTab() {
  const [rows, setRows] = useSharedList<IpRule>("ip-rules", IP_RULES);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [restricted, setRestricted] = useState(true);

  function submit() {
    setRows((p) => [{ id: `IP-${String(p.length + 1).padStart(2, "0")}`, name: name.trim(), address: address.trim(), restricted }, ...p]);
    setOpen(false);
    setName(""); setAddress(""); setRestricted(true);
    toast.success("IP rule added");
  }

  return (
    <Card className="shadow-card"><CardContent className="p-6">
      <SectionHead icon={ShieldCheck} title="IP Restrictions" desc="Restrict sign-in and attendance punching to approved networks">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add IP</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add IP Address</DialogTitle>
              <DialogDescription>Register a network and choose whether access is restricted to it.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <Field label="IP address name" required><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bengaluru HQ Wi-Fi" /></Field>
              <Field label="IP address / range" required><Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="103.21.244.10" /></Field>
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                <div>
                  <div className="text-sm font-medium">Restrict</div>
                  <div className="text-xs text-muted-foreground">Enforce this rule for sign-in</div>
                </div>
                <Switch checked={restricted} onCheckedChange={setRestricted} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!name.trim() || !address.trim()} className="bg-gradient-emerald text-white" onClick={submit}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SectionHead>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">IP address</th>
              <th className="p-3 text-left">Restrict</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30">
                <td className="p-3 font-medium">{r.name}</td>
                <td className="p-3 font-mono text-xs text-muted-foreground">{r.address}</td>
                <td className="p-3">
                  <Switch
                    checked={r.restricted}
                    onCheckedChange={(v) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, restricted: v } : x)))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardContent></Card>
  );
}

const GROUPS: { group: string; items: { key: string; label: string; icon: any }[] }[] = [
  {
    group: "Organisation",
    items: [
      { key: "documents", label: "Document Master", icon: FileText },
      { key: "awards", label: "Award Master", icon: Trophy },
      { key: "policies", label: "Policies & Docs", icon: BookText },
      { key: "templates", label: "Document Templates", icon: FileSignature },
    ],
  },
  {
    group: "Employee cases",
    items: [
      { key: "termination", label: "Termination Types", icon: UserX },
      { key: "warning", label: "Warning Types", icon: AlertTriangle },
      { key: "complaint", label: "Complaint Types", icon: MessageSquareWarning },
    ],
  },
  {
    group: "Compensation",
    items: [
      { key: "payroll", label: "Payroll Configuration", icon: Coins },
      { key: "paygrade", label: "Pay Grades", icon: Layers },
      { key: "salary", label: "Salary Structures", icon: Wallet },
      { key: "workflow", label: "Approval Workflows", icon: GitBranch },
    ],
  },
  {
    group: "Time & claims",
    items: [
      { key: "workday", label: "Workday Configuration", icon: CalendarDays },
      { key: "timesheet", label: "Timesheet Formats", icon: Clock },
      { key: "instype", label: "Insurance Types", icon: ShieldPlus },
      { key: "inscat", label: "Insurance Categories", icon: Boxes },
      { key: "reimcat", label: "Reimbursement Categories", icon: Receipt },
    ],
  },
  {
    group: "Security",
    items: [
      { key: "ip", label: "IP Restrict", icon: ShieldCheck },
      { key: "geofence", label: "Geofencing", icon: MapPinned },
    ],
  },
];

function Masters() {
  const [tab, setTab] = useState("documents");
  const active = GROUPS.flatMap((g) => g.items).find((i) => i.key === tab);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Building className="h-6 w-6 text-primary" /> Master Data</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure the reference data that powers forms across the product — documents, templates, case types, payroll components, workdays and IP rules.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr] items-start">
        <Card className="shadow-card lg:sticky lg:top-4"><CardContent className="p-3 space-y-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
          {GROUPS.map((g) => (
            <div key={g.group} className="space-y-1">
              <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{g.group}</div>
              {g.items.map((i) => (
                <button
                  key={i.key}
                  onClick={() => setTab(i.key)}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                    i.key === tab ? "bg-gradient-emerald text-white shadow-sm" : "hover:bg-muted"
                  }`}
                >
                  <i.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{i.label}</span>
                </button>
              ))}
            </div>
          ))}
        </CardContent></Card>

        <div className="min-w-0 space-y-4">
          <div className="lg:hidden text-sm font-semibold">{active?.label}</div>

          {tab === "documents" && (
            <MasterTable icon={FileText} title="Document Master" desc="Documents collected during onboarding" prefix="DOC"
              seed={DOCUMENT_MASTER} withRequired addLabel="Add Document" />
          )}
          {tab === "awards" && (
            <MasterTable icon={Trophy} title="Award Master" desc="Recognition programmes available to managers" prefix="AWD"
              seed={AWARD_MASTER} addLabel="Add Award" />
          )}
          {tab === "policies" && (
            <CrudSection
              icon={BookText} title="Policies & Documents" desc="Upload and maintain organization policies, handbooks and circulars"
              addLabel="Upload Document" idPrefix="PLC" seed={POLICY_DOCS}
              fields={[
                { key: "name", label: "Document name", required: true },
                { key: "category", label: "Category", type: "select", options: POLICY_CATEGORIES, required: true, badge: true },
                { key: "updated", label: "Effective date", type: "date" },
                { key: "file", label: "Document", type: "file" },
                { key: "description", label: "Description", type: "textarea" },
              ]}
            />
          )}
          {tab === "templates" && <TemplatesTab />}
          {tab === "termination" && (
            <MasterTable icon={UserX} title="Termination Types" desc="Categories used in the employee termination form" prefix="TTY"
              seed={TERMINATION_TYPE_MASTER} addLabel="Add Termination Type" />
          )}
          {tab === "warning" && (
            <MasterTable icon={AlertTriangle} title="Warning Types" desc="Categories used when issuing warnings" prefix="WTY"
              seed={WARNING_TYPE_MASTER} addLabel="Add Warning Type" />
          )}
          {tab === "complaint" && (
            <MasterTable icon={MessageSquareWarning} title="Complaint Types" desc="Categories used when logging complaints" prefix="CTY"
              seed={COMPLAINT_TYPE_MASTER} addLabel="Add Complaint Type" />
          )}
          {tab === "payroll" && <PayrollConfigTab />}
          {tab === "paygrade" && (
            <CrudSection
              icon={Layers} title="Pay Grade Definitions" desc="Grades and CTC bands used across salary structures and appraisals"
              addLabel="Add Pay Grade" idPrefix="PG" seed={PAY_GRADE_ROWS}
              fields={[
                { key: "name", label: "Grade code", required: true, placeholder: "e.g. G4" },
                { key: "band", label: "Band", type: "select", options: PAY_BANDS, required: true, badge: true },
                { key: "minCtc", label: "Minimum CTC", type: "number", required: true },
                { key: "maxCtc", label: "Maximum CTC", type: "number", required: true },
                { key: "currency", label: "Currency", type: "select", options: ["INR", "USD", "AED", "GBP"] },
                { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], badge: true },
                { key: "description", label: "Description", type: "textarea", full: true },
              ]}
            />
          )}
          {tab === "salary" && (
            <CrudSection
              icon={Wallet} title="Salary Structures" desc="Component split applied when generating payroll for a grade"
              addLabel="Add Structure" idPrefix="SS" seed={SALARY_STRUCTURE_ROWS}
              fields={[
                { key: "name", label: "Structure name", required: true },
                { key: "grade", label: "Pay grade", type: "select", options: PAY_GRADE_ROWS.map((g) => g.name), required: true, badge: true },
                { key: "basic", label: "Basic (% of CTC)", type: "number", required: true },
                { key: "hra", label: "HRA (% of Basic)", type: "number", required: true },
                { key: "allowances", label: "Allowances", placeholder: "Conveyance, Special" },
                { key: "deductions", label: "Deductions", placeholder: "PF, PT, Health Insurance" },
                { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], badge: true },
                { key: "description", label: "Description", type: "textarea", full: true },
              ]}
            />
          )}
          {tab === "workflow" && (
            <CrudSection
              icon={GitBranch} title="Approval Workflows" desc="Configure who approves each request type and in what order"
              addLabel="Add Workflow" idPrefix="AWF" seed={APPROVAL_WORKFLOW_ROWS}
              fields={[
                { key: "name", label: "Workflow name", required: true },
                { key: "entity", label: "Applies to", type: "select", options: APPROVAL_ENTITIES, required: true, badge: true },
                { key: "level1", label: "Level 1 approver", type: "select", options: APPROVER_ROLES, required: true },
                { key: "level2", label: "Level 2 approver", type: "select", options: APPROVER_ROLES },
                { key: "level3", label: "Level 3 approver", type: "select", options: APPROVER_ROLES },
                { key: "escalation", label: "Escalate after", placeholder: "48 hours" },
                { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], badge: true },
                { key: "description", label: "Description", type: "textarea", full: true },
              ]}
            />
          )}
          {tab === "workday" && <WorkdayConfigTab />}
          {tab === "timesheet" && <TimesheetFormatsTab />}
          {tab === "instype" && (
            <NamedMasterTab icon={ShieldPlus} title="Insurance Types" desc="Policy types that can be assigned to employees"
              addLabel="Add Insurance Type" prefix="INT" store={insuranceTypeStore} />
          )}
          {tab === "inscat" && (
            <NamedMasterTab icon={Boxes} title="Insurance Categories" desc="Coverage categories used when assigning policies"
              addLabel="Add Category" prefix="INC" store={insuranceCategoryStore} />
          )}
          {tab === "reimcat" && (
            <NamedMasterTab icon={Receipt} title="Reimbursement Categories" desc="Categories employees pick when raising a claim"
              addLabel="Add Category" prefix="RMC" store={reimbursementCategoryStore} />
          )}
          {tab === "ip" && <IpRestrictTab />}
          {tab === "geofence" && <GeofencingTab />}
        </div>
      </div>
    </div>
  );
}
