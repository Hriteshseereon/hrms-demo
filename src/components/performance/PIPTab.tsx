import { useState } from "react";
import { ClipboardX, Plus, Check, X, Archive, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEES } from "@/lib/employee-directory";
import { allReports } from "@/lib/reporting";
import {
  addPIP, addPIPReview, pipTone, updatePIP, usePIPs, type PIP, type PIPObjective,
} from "@/lib/pip-data";

/**
 * PIP lives inside the single admin app; who can see it is governed by RBAC and
 * the reporting hierarchy — a manager only ever sees their own reporting tree.
 */
export function PIPTab({ managerId }: { managerId?: string }) {
  const pips = usePIPs();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<PIP | null>(null);

  const scope = managerId ? allReports(managerId) : null;
  const rows = scope ? pips.filter((p) => scope.includes(p.empId)) : pips;
  const active = detail ? pips.find((p) => p.id === detail.id) ?? null : null;

  return (
    <div className="space-y-4">
      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-center gap-3">
        <div>
          <h2 className="font-semibold flex items-center gap-2"><ClipboardX className="h-4 w-4 text-primary" /> Performance Improvement Plans</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Structured improvement plans with objectives, scheduled reviews and a final evaluation.
            {managerId ? " You only see employees reporting to you." : ""}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> Create PIP
            </Button>
          </DialogTrigger>
          <PIPDialog managerId={managerId} onDone={() => setOpen(false)} />
        </Dialog>
      </CardContent></Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((p) => (
          <Card key={p.id} className="shadow-card hover:border-primary/30 transition cursor-pointer" onClick={() => setDetail(p)}>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={pipTone(p.status)}>{p.status}</Badge>
                <span className="text-xs text-muted-foreground ml-auto">{p.id}</span>
              </div>
              <h3 className="font-semibold">{p.employee}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2">{p.reason}</p>
              <div className="text-xs text-muted-foreground">
                {p.start} → {p.end} · raised by {p.raisedBy} · {p.objectives.filter((o) => o.done).length}/{p.objectives.length} objectives met
              </div>
            </CardContent>
          </Card>
        ))}
        {rows.length === 0 && (
          <Card className="shadow-card lg:col-span-2"><CardContent className="p-10 text-center text-muted-foreground">
            No improvement plans on record.
          </CardContent></Card>
        )}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="sm:max-w-2xl">{active && <PIPDetail pip={active} />}</DialogContent>
      </Dialog>
    </div>
  );
}

function PIPDetail({ pip }: { pip: PIP }) {
  const [mgr, setMgr] = useState(pip.managerRemarks);
  const [hr, setHr] = useState(pip.hrRemarks);
  const [evalText, setEvalText] = useState(pip.finalEvaluation);
  const [note, setNote] = useState("");

  return (
    <>
      <DialogHeader>
        <DialogTitle>{pip.employee} · {pip.id}</DialogTitle>
        <DialogDescription>{pip.start} → {pip.end} · raised by {pip.raisedBy}</DialogDescription>
      </DialogHeader>
      <div className="space-y-5 py-2 max-h-[65vh] overflow-y-auto pr-1">
        <div>
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Reason</Label>
          <p className="text-sm mt-1">{pip.reason}</p>
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Objectives</Label>
          {pip.objectives.map((o) => (
            <div key={o.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
              <Checkbox checked={o.done}
                onCheckedChange={() => updatePIP(pip.id, {
                  objectives: pip.objectives.map((x) => (x.id === o.id ? { ...x, done: !x.done } : x)),
                })} />
              <div>
                <div className={"text-sm " + (o.done ? "line-through text-muted-foreground" : "")}>{o.objective}</div>
                <div className="text-xs text-muted-foreground">Measure: {o.measure}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Scheduled reviews</Label>
          {pip.reviews.map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3">
              <div className="text-sm">{r.notes}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{r.by} · {r.date}</div>
            </div>
          ))}
          <div className="flex gap-2">
            <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a progress note" />
            <Button variant="outline" disabled={!note.trim()}
              onClick={() => {
                addPIPReview(pip.id, "Org Admin", note.trim(), new Date().toISOString().slice(0, 10));
                setNote(""); toast.success("Progress note added");
              }}>Add</Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Manager remarks</Label>
            <Textarea rows={3} value={mgr} onChange={(e) => setMgr(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">HR remarks</Label>
            <Textarea rows={3} value={hr} onChange={(e) => setHr(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Final evaluation</Label>
          <Textarea rows={2} value={evalText} onChange={(e) => setEvalText(e.target.value)} />
        </div>
        <Button variant="outline" size="sm"
          onClick={() => { updatePIP(pip.id, { managerRemarks: mgr, hrRemarks: hr, finalEvaluation: evalText }); toast.success("PIP updated"); }}>
          Save remarks
        </Button>
      </div>
      <DialogFooter className="flex-wrap gap-2">
        <Button variant="outline" onClick={() => { updatePIP(pip.id, { status: "Archived" }); toast.success("PIP archived"); }}>
          <Archive className="h-4 w-4" /> Archive
        </Button>
        <Button variant="outline" className="text-destructive"
          onClick={() => { updatePIP(pip.id, { status: "Failed" }); toast.success("PIP marked failed"); }}>
          <X className="h-4 w-4" /> Mark failed
        </Button>
        <Button className="bg-gradient-emerald text-white"
          onClick={() => { updatePIP(pip.id, { status: "Successful" }); toast.success("PIP marked successful"); }}>
          <Check className="h-4 w-4" /> Mark successful
        </Button>
      </DialogFooter>
    </>
  );
}

function PIPDialog({ managerId, onDone }: { managerId?: string; onDone: () => void }) {
  const scope = managerId ? allReports(managerId) : null;
  const people = scope ? EMPLOYEES.filter((e) => scope.includes(e.id)) : EMPLOYEES;

  const [empId, setEmpId] = useState("");
  const [reason, setReason] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [objectives, setObjectives] = useState<PIPObjective[]>([{ id: "OBJ-1", objective: "", measure: "", done: false }]);

  const emp = people.find((e) => e.id === empId);
  const valid = emp && reason.trim() && start && end && objectives.some((o) => o.objective.trim());

  return (
    <DialogContent className="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Create performance improvement plan</DialogTitle>
        <DialogDescription>Set objectives and a timeline. Reviews and evaluation are captured on the plan.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-2 sm:grid-cols-2 max-h-[60vh] overflow-y-auto pr-1">
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Employee *</Label>
          <Select value={empId} onValueChange={setEmpId}>
            <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
            <SelectContent>{people.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.role}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Start date *</Label>
          <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">End date *</Label>
          <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Reason *</Label>
          <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <div className="flex items-center">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Objectives</Label>
            <Button size="sm" variant="outline" className="ml-auto"
              onClick={() => setObjectives((p) => [...p, { id: `OBJ-${p.length + 1}`, objective: "", measure: "", done: false }])}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
          {objectives.map((o, i) => (
            <div key={o.id} className="flex gap-2">
              <Input value={o.objective} placeholder="Objective"
                onChange={(e) => setObjectives((p) => p.map((x, y) => (y === i ? { ...x, objective: e.target.value } : x)))} />
              <Input value={o.measure} placeholder="Measure of success"
                onChange={(e) => setObjectives((p) => p.map((x, y) => (y === i ? { ...x, measure: e.target.value } : x)))} />
              {objectives.length > 1 && (
                <Button size="icon" variant="ghost" className="text-destructive shrink-0"
                  onClick={() => setObjectives((p) => p.filter((_, y) => y !== i))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button disabled={!valid} className="bg-gradient-emerald text-white"
          onClick={() => {
            addPIP({
              empId: emp!.id, employee: emp!.name, raisedBy: managerId ? "Reporting Manager" : "Org Admin",
              reason: reason.trim(), start, end, status: "Active",
              objectives: objectives.filter((o) => o.objective.trim()),
              reviews: [], managerRemarks: "", hrRemarks: "", finalEvaluation: "",
            });
            toast.success(`PIP created for ${emp!.name}`);
            onDone();
          }}>
          Create PIP
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
