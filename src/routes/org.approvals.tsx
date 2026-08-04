import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Workflow, Plus, Check, X, RotateCcw, Trash2, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  APPROVAL_MODULES, APPROVER_ROLES, addWorkflow, updateWorkflow, deleteWorkflow,
  workflowStore, approvalStore, actOnApproval,
  type ApprovalLevel, type ApprovalModule, type ApproverRole, type ApprovalStatus, type ApprovalRequest,
} from "@/lib/approval-data";

export const Route = createFileRoute("/org/approvals")({
  head: () => ({
    meta: [
      { title: "Approval Engine — SeerHR" },
      { name: "description", content: "Configure multi-level approval hierarchies for leave, timesheets, goals, expenses, loans and every other request type." },
      { property: "og:title", content: "Approval Engine — SeerHR" },
      { property: "og:description", content: "A configurable multi-level approval chain for every request type in the organization." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ApprovalsPage,
});

const tone = (s: ApprovalStatus) =>
  s === "Approved" ? "border-primary/30 bg-primary/10 text-primary"
    : s === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
    : s === "Rework" ? "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
    : "border-border bg-muted text-muted-foreground";

function ApprovalsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Workflow className="h-6 w-6 text-primary" /> Approval Engine
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure the approval hierarchy for every request type, then track requests as they move level by level.
        </p>
      </div>

      <Tabs defaultValue="inbox">
        <ScrollTabsList>
          <TabsTrigger value="inbox"><Check className="h-4 w-4" /> Approval Inbox</TabsTrigger>
          <TabsTrigger value="workflows"><Workflow className="h-4 w-4" /> Workflow Configuration</TabsTrigger>
        </ScrollTabsList>

        <TabsContent value="inbox" className="pt-4"><Inbox /></TabsContent>
        <TabsContent value="workflows" className="pt-4"><Workflows /></TabsContent>
      </Tabs>
    </div>
  );
}

/* ------------------------------------------------------------------ inbox */

function Inbox() {
  const rows = approvalStore.use();
  const [mod, setMod] = useState("all");
  const [status, setStatus] = useState("all");
  const [act, setAct] = useState<{ req: ApprovalRequest; decision: ApprovalStatus } | null>(null);
  const [remarks, setRemarks] = useState("");

  const filtered = useMemo(
    () => rows.filter((r) => (mod === "all" || r.module === mod) && (status === "all" || r.status === status)),
    [rows, mod, status],
  );

  return (
    <div className="space-y-4">
      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Module</Label>
          <Select value={mod} onValueChange={setMod}>
            <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All modules</SelectItem>
              {APPROVAL_MODULES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["Pending", "Approved", "Rejected", "Rework"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="ml-auto rounded-lg border border-border bg-muted/40 px-4 py-2 text-sm">
          <span className="text-muted-foreground">Awaiting action</span>{" "}
          <span className="font-semibold">{rows.filter((r) => r.status === "Pending").length}</span>
        </div>
      </CardContent></Card>

      <div className="grid gap-4">
        {filtered.map((r) => (
          <Card key={r.id} className="shadow-card"><CardContent className="p-5 space-y-4">
            <div className="flex flex-wrap items-start gap-3">
              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{r.module}</Badge>
                  <Badge variant="outline" className={tone(r.status)}>{r.status}</Badge>
                  <span className="text-xs text-muted-foreground">{r.id} · {r.reference}</span>
                </div>
                <h3 className="font-semibold mt-2">{r.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Raised by {r.requestedByName} on {r.raisedOn}{r.amount ? ` · ${r.amount}` : ""}
                </p>
              </div>
              {r.status === "Pending" && (
                <div className="flex gap-2">
                  <Button size="sm" className="bg-gradient-emerald text-white"
                    onClick={() => { setAct({ req: r, decision: "Approved" }); setRemarks(""); }}>
                    <Check className="h-4 w-4" /> Approve
                  </Button>
                  <Button size="sm" variant="outline"
                    onClick={() => { setAct({ req: r, decision: "Rework" }); setRemarks(""); }}>
                    <RotateCcw className="h-4 w-4" /> Rework
                  </Button>
                  <Button size="sm" variant="outline" className="text-destructive"
                    onClick={() => { setAct({ req: r, decision: "Rejected" }); setRemarks(""); }}>
                    <X className="h-4 w-4" /> Reject
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {r.steps.map((s, i) => (
                <div key={s.level} className="flex items-center gap-2">
                  <div className={
                    "rounded-lg border px-3 py-2 text-xs " +
                    (s.status === "Approved" ? "border-primary/30 bg-primary/10 text-primary"
                      : s.status === "Rejected" ? "border-destructive/30 bg-destructive/10 text-destructive"
                      : s.level === r.currentLevel && r.status === "Pending" ? "border-gold/50 bg-gold/15 text-[oklch(0.35_0.08_85)]"
                      : "border-border bg-muted/40 text-muted-foreground")
                  }>
                    <div className="font-semibold">L{s.level} · {s.role}</div>
                    <div>{s.actedBy ? `${s.status} by ${s.actedBy} · ${s.actedAt}` : s.status}</div>
                    {s.remarks && <div className="italic mt-0.5">“{s.remarks}”</div>}
                  </div>
                  {i < r.steps.length - 1 && <span className="text-muted-foreground">→</span>}
                </div>
              ))}
            </div>
          </CardContent></Card>
        ))}
        {filtered.length === 0 && (
          <Card className="shadow-card"><CardContent className="p-10 text-center text-muted-foreground">
            No approval requests match these filters.
          </CardContent></Card>
        )}
      </div>

      <Dialog open={!!act} onOpenChange={(o) => !o && setAct(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{act?.decision === "Approved" ? "Approve request" : act?.decision === "Rework" ? "Request rework" : "Reject request"}</DialogTitle>
            <DialogDescription>{act?.req.title} · level {act?.req.currentLevel}</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Remarks {act?.decision !== "Approved" && <span className="text-destructive">*</span>}
            </Label>
            <Textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAct(null)}>Cancel</Button>
            <Button
              disabled={act?.decision !== "Approved" && !remarks.trim()}
              className={act?.decision === "Approved" ? "bg-gradient-emerald text-white" : ""}
              variant={act?.decision === "Rejected" ? "destructive" : "default"}
              onClick={() => {
                actOnApproval(act!.req.id, act!.decision, "Org Admin", remarks.trim());
                toast.success(`Request ${act!.decision.toLowerCase()}`);
                setAct(null);
              }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* -------------------------------------------------------------- workflows */

function Workflows() {
  const rows = workflowStore.use();
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-4">
      <Card className="shadow-card"><CardContent className="p-4 flex items-center gap-3">
        <p className="text-sm text-muted-foreground">
          Each request type routes through the ordered chain below. Add or remove levels to match your organization policy.
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> New Workflow
            </Button>
          </DialogTrigger>
          <WorkflowDialog onDone={() => setOpen(false)} />
        </Dialog>
      </CardContent></Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((w) => (
          <Card key={w.id} className="shadow-card"><CardContent className="p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{w.module}</Badge>
                  <span className="text-xs text-muted-foreground">{w.id}</span>
                </div>
                <h3 className="font-semibold mt-2">{w.name}</h3>
                <p className="text-xs text-muted-foreground">{w.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={w.active} onCheckedChange={(v) => updateWorkflow(w.id, { active: v })} />
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive"
                  onClick={() => { deleteWorkflow(w.id); toast.success("Workflow removed"); }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs font-medium">Employee (requester)</div>
              {w.levels.map((l) => (
                <div key={l.level}>
                  <div className="flex justify-center py-0.5"><ArrowDown className="h-3.5 w-3.5 text-muted-foreground" /></div>
                  <div className="rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs flex items-center gap-2">
                    <span className="font-semibold">L{l.level}</span>
                    <span>{l.role}</span>
                    <span className="ml-auto text-muted-foreground">SLA {l.slaDays}d{l.optional ? " · optional" : ""}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}

function WorkflowDialog({ onDone }: { onDone: () => void }) {
  const [mod, setMod] = useState<ApprovalModule>("Leave");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [levels, setLevels] = useState<ApprovalLevel[]>([{ level: 1, role: "Reporting Manager", slaDays: 2, optional: false }]);

  const setRole = (i: number, role: ApproverRole) =>
    setLevels((p) => p.map((l, x) => (x === i ? { ...l, role } : l)));
  const setSla = (i: number, slaDays: number) =>
    setLevels((p) => p.map((l, x) => (x === i ? { ...l, slaDays } : l)));
  const setOptional = (i: number, optional: boolean) =>
    setLevels((p) => p.map((l, x) => (x === i ? { ...l, optional } : l)));
  const addLevel = () =>
    setLevels((p) => [...p, { level: p.length + 1, role: "HR", slaDays: 2, optional: false }]);
  const removeLevel = (i: number) =>
    setLevels((p) => p.filter((_, x) => x !== i).map((l, x) => ({ ...l, level: x + 1 })));

  return (
    <DialogContent className="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>New approval workflow</DialogTitle>
        <DialogDescription>Define the ordered approval chain for a request type.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Module *</Label>
            <Select value={mod} onValueChange={(v) => setMod(v as ApprovalModule)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{APPROVAL_MODULES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Workflow name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Senior Leave Approval" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Description</Label>
          <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Approval levels</Label>
            <Button size="sm" variant="outline" className="ml-auto" onClick={addLevel}><Plus className="h-3.5 w-3.5" /> Add level</Button>
          </div>
          {levels.map((l, i) => (
            <div key={i} className="flex flex-wrap items-end gap-2 rounded-lg border border-border p-3">
              <div className="text-xs font-semibold w-8 pb-2">L{l.level}</div>
              <div className="space-y-1.5 flex-1 min-w-[160px]">
                <Label className="text-[10px] text-muted-foreground">Approver</Label>
                <Select value={l.role} onValueChange={(v) => setRole(i, v as ApproverRole)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{APPROVER_ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 w-24">
                <Label className="text-[10px] text-muted-foreground">SLA (days)</Label>
                <Input type="number" min={1} value={l.slaDays} onChange={(e) => setSla(i, Number(e.target.value) || 1)} />
              </div>
              <div className="flex items-center gap-2 pb-2">
                <Switch checked={l.optional} onCheckedChange={(v) => setOptional(i, v)} />
                <span className="text-xs text-muted-foreground">Optional</span>
              </div>
              {levels.length > 1 && (
                <Button size="icon" variant="ghost" className="h-9 w-9 text-destructive" onClick={() => removeLevel(i)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button disabled={!name.trim()} className="bg-gradient-emerald text-white"
          onClick={() => {
            addWorkflow({ module: mod, name: name.trim(), description: description.trim(), active: true, levels });
            toast.success("Approval workflow created");
            onDone();
          }}>
          Create workflow
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
