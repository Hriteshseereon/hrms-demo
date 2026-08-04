import { useMemo, useState } from "react";
import { BookOpen, Plus, Check, RotateCcw, Paperclip, Play, FileText, HelpCircle, Upload } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEES } from "@/lib/employee-directory";
import { TRAININGS } from "@/lib/training-data";
import {
  addAssignment, assignTone, updateAssignment, useAssignments,
  useResources, type TrainingAssignment, type TrainingModuleItem,
} from "@/lib/training-assign";

export const kindIcon = (k: TrainingModuleItem["kind"]) =>
  k === "Video" ? Play : k === "Document" ? FileText : k === "Quiz" ? HelpCircle : Upload;

/** Manager / HR / Admin view — assign, track, evaluate and approve completion. */
export function TrainingAssignmentsTab() {
  const rows = useAssignments();
  const [status, setStatus] = useState("all");
  const [emp, setEmp] = useState("all");
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState<TrainingAssignment | null>(null);

  const filtered = useMemo(
    () => rows.filter((a) => (status === "all" || a.status === status) && (emp === "all" || a.empId === emp)),
    [rows, status, emp],
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Assigned", value: rows.length },
          { label: "In progress", value: rows.filter((a) => a.status === "In Progress").length },
          { label: "Awaiting review", value: rows.filter((a) => a.status === "Submitted" || a.status === "Under Review").length },
          { label: "Completed", value: rows.filter((a) => a.status === "Completed").length },
        ].map((s) => (
          <Card key={s.label} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className="text-2xl font-bold mt-1">{s.value}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Employee</Label>
          <Select value={emp} onValueChange={setEmp}>
            <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All employees</SelectItem>
              {EMPLOYEES.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["Not Started", "In Progress", "Submitted", "Under Review", "Completed", "Reassigned"].map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> Assign Training
            </Button>
          </DialogTrigger>
          <AssignDialog onDone={() => setOpen(false)} />
        </Dialog>
      </CardContent></Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Employee</th>
                <th className="p-3 text-left">Training</th>
                <th className="p-3 text-left">Due</th>
                <th className="p-3 text-left">Mandatory</th>
                <th className="p-3 text-left w-[180px]">Progress</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30 align-top">
                  <td className="p-3">{a.employee}<div className="text-xs text-muted-foreground">{a.empId}</div></td>
                  <td className="p-3">{a.training}<div className="text-xs text-muted-foreground">assigned by {a.assignedBy}</div></td>
                  <td className="p-3 text-xs text-muted-foreground">{a.dueDate}</td>
                  <td className="p-3">{a.mandatory ? <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">Mandatory</Badge> : <span className="text-xs text-muted-foreground">Optional</span>}</td>
                  <td className="p-3">
                    <Progress value={a.progress} />
                    <div className="text-xs text-muted-foreground mt-1">{a.progress}%{a.score ? ` · score ${a.score}` : ""}</div>
                  </td>
                  <td className="p-3"><Badge variant="outline" className={assignTone(a.status)}>{a.status}</Badge></td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <Button size="sm" variant="outline" onClick={() => setReview(a)}>Review</Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="p-10 text-center text-muted-foreground">No training assignments match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!review} onOpenChange={(o) => !o && setReview(null)}>
        <DialogContent className="sm:max-w-lg">
          {review && <ReviewPanel a={rows.find((x) => x.id === review.id) ?? review} onClose={() => setReview(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReviewPanel({ a, onClose }: { a: TrainingAssignment; onClose: () => void }) {
  const [score, setScore] = useState(a.score);
  const [evaluation, setEvaluation] = useState(a.evaluation);
  const [due, setDue] = useState(a.dueDate);

  return (
    <>
      <DialogHeader>
        <DialogTitle>{a.training}</DialogTitle>
        <DialogDescription>{a.employee} · due {a.dueDate}</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Modules</Label>
          {a.modules.map((m) => {
            const Icon = kindIcon(m.kind);
            return (
              <div key={m.id} className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">
                <Icon className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1">{m.title}<div className="text-xs text-muted-foreground">{m.kind} · {m.duration}</div></div>
                <Badge variant="outline" className={m.done ? "border-primary/30 bg-primary/10 text-primary" : ""}>
                  {m.done ? "Done" : "Pending"}
                </Badge>
              </div>
            );
          })}
        </div>
        {a.submission && (
          <div className="flex items-center gap-2 text-sm">
            <Paperclip className="h-4 w-4 text-muted-foreground" /> {a.submission}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Score</Label>
            <Input value={score} onChange={(e) => setScore(e.target.value)} placeholder="e.g. 88%" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Due date</Label>
            <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Evaluation</Label>
          <Textarea rows={3} value={evaluation} onChange={(e) => setEvaluation(e.target.value)} />
        </div>
      </div>
      <DialogFooter className="flex-wrap gap-2">
        <Button variant="outline"
          onClick={() => {
            updateAssignment(a.id, { status: "Reassigned", progress: 0, dueDate: due, evaluation, modules: a.modules.map((m) => ({ ...m, done: false })) });
            toast.success("Training reassigned"); onClose();
          }}>
          <RotateCcw className="h-4 w-4" /> Reassign
        </Button>
        <Button variant="outline"
          onClick={() => { updateAssignment(a.id, { score, evaluation, dueDate: due }); toast.success("Evaluation saved"); }}>
          Save
        </Button>
        <Button className="bg-gradient-emerald text-white"
          onClick={() => {
            updateAssignment(a.id, { status: "Completed", progress: 100, score, evaluation, dueDate: due });
            toast.success("Completion approved"); onClose();
          }}>
          <Check className="h-4 w-4" /> Approve completion
        </Button>
      </DialogFooter>
    </>
  );
}

function AssignDialog({ onDone }: { onDone: () => void }) {
  const [trainingId, setTrainingId] = useState("");
  const [empIds, setEmpIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState("");
  const [mandatory, setMandatory] = useState(true);

  const training = TRAININGS.find((t) => String(t.id) === trainingId);
  const valid = training && empIds.length > 0 && dueDate;

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Assign training</DialogTitle>
        <DialogDescription>Assign a programme to one or more employees with a due date.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Training *</Label>
          <Select value={trainingId} onValueChange={setTrainingId}>
            <SelectTrigger><SelectValue placeholder="Select training" /></SelectTrigger>
            <SelectContent>
              {TRAININGS.map((t) => <SelectItem key={String(t.id)} value={String(t.id)}>{String(t.title)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <div className="flex items-center">
            <Label className="text-xs text-muted-foreground">Employees *</Label>
            <Button size="sm" variant="ghost" className="ml-auto h-7 text-xs"
              onClick={() => setEmpIds(empIds.length === EMPLOYEES.length ? [] : EMPLOYEES.map((e) => e.id))}>
              {empIds.length === EMPLOYEES.length ? "Clear all" : "Select all"}
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 rounded-lg border border-border p-3 max-h-48 overflow-y-auto">
            {EMPLOYEES.map((e) => (
              <label key={e.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={empIds.includes(e.id)}
                  onCheckedChange={(v) => setEmpIds((p) => (v ? [...p, e.id] : p.filter((x) => x !== e.id)))} />
                {e.name}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Due date *</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <div className="text-sm font-medium">Mandatory</div>
              <div className="text-xs text-muted-foreground">Compliance training</div>
            </div>
            <Switch checked={mandatory} onCheckedChange={setMandatory} />
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button disabled={!valid} className="bg-gradient-emerald text-white"
          onClick={() => {
            empIds.forEach((id) => {
              const e = EMPLOYEES.find((x) => x.id === id)!;
              addAssignment({
                trainingId: String(training!.id), training: String(training!.title),
                empId: e.id, employee: e.name, assignedBy: "Org Admin",
                assignedOn: new Date().toISOString().slice(0, 10), dueDate, mandatory,
                status: "Not Started", progress: 0, score: "", evaluation: "", submission: "",
                modules: [
                  { id: "M1", title: "Course introduction", kind: "Video", duration: "12 min", url: "#", done: false },
                  { id: "M2", title: "Core content pack", kind: "Document", duration: "18 pages", url: "#", done: false },
                  { id: "M3", title: "Assessment", kind: "Quiz", duration: "15 min", url: "#", done: false },
                ],
              });
            });
            toast.success(`Training assigned to ${empIds.length} employee(s)`);
            onDone();
          }}>
          Assign
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

/** Getting Started resource library — product videos, docs, SOPs, FAQs, guides. */
export function GettingStartedTab() {
  const resources = useResources();
  const [cat, setCat] = useState("all");
  const rows = resources.filter((r) => cat === "all" || r.category === cat);

  return (
    <div className="space-y-4">
      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-center gap-3">
        <div>
          <h2 className="font-semibold flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /> Getting Started</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Product videos, documentation, SOPs, FAQs and user guides.</p>
        </div>
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="w-[200px] ml-auto"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All resources</SelectItem>
            {["Product Videos", "Documentation", "SOPs", "FAQs", "User Guides"].map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent></Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <Card key={r.id} className="shadow-card"><CardContent className="p-5 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{r.category}</Badge>
              <span className="text-xs text-muted-foreground ml-auto">{r.format}</span>
            </div>
            <h3 className="font-semibold">{r.title}</h3>
            <p className="text-xs text-muted-foreground">{r.description}</p>
            <div className="text-xs text-muted-foreground">{r.duration} · {r.audience}</div>
            <Button size="sm" variant="outline" className="w-full mt-1"
              onClick={() => toast.success(`Opening “${r.title}”`)}>
              Open resource
            </Button>
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}
